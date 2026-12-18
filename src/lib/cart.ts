import "server-only";
import { z } from "zod";
import { ApiError } from "./api";
import { query, transaction, type Runner } from "./db";
import { discountFor } from "./exchange";
import { imageInColor } from "./format";
import { EXCHANGE_CONDITIONS, type Cart, type CartItem, type ExchangeOffer, type Order } from "./types";

export async function getCart(user_id: number, runner?: Runner): Promise<Cart> {
  const cart_items = await query<CartItem>(
    `select c.id, c.variant_id, c.accessory_id, p.id as phone_id, c.quantity,
            coalesce(p.brand || ' ' || p.model, a.name) as name,
            coalesce(v.ram_gb || ' GB RAM, ' || v.storage_gb || ' GB, ' || v.color, a.category::text) as detail,
            coalesce(p.image_url, a.image_url) as image_url, v.color_hex,
            coalesce(v.price, a.price) as price, coalesce(v.stock, a.stock) as stock
     from cart_items c
     left join phone_variants v on v.id = c.variant_id left join phones p on p.id = v.phone_id
     left join accessories a on a.id = c.accessory_id
     where c.user_id = $1 order by c.id`, [user_id], runner);
  return { cart_items, total: cart_items.reduce((sum, i) => sum + i.price * i.quantity, 0) };
}

export async function cartCount(user_id: number) {
  const [row] = await query<{ count: number }>("select coalesce(sum(quantity), 0)::int as count from cart_items where user_id = $1", [user_id]);
  return row.count;
}

const id = z.number().int().positive().max(2_147_483_647);
export const AddToCart = z.union([z.strictObject({ variant_id: id }), z.strictObject({ accessory_id: id })], "Choose one product to add.");

/** Adds one. The quantity never goes above the stock in the database. */
export async function addToCart(user_id: number, input: z.infer<typeof AddToCart>) {
  const [column, table, product_id] = "variant_id" in input
    ? ["variant_id", "phone_variants", input.variant_id] as const : ["accessory_id", "accessories", input.accessory_id] as const;
  const [product] = await query<{ stock: number }>(`select stock from ${table} where id = $1`, [product_id]);
  if (!product) throw new ApiError(404, "This product is no longer sold.");
  if (product.stock < 1) throw new ApiError(409, "This is sold out.");
  const [item] = await query<{ quantity: number }>(
    `insert into cart_items (user_id, ${column}, quantity) values ($1, $2, 1)
     on conflict (user_id, ${column}) do update set quantity = cart_items.quantity + 1 where cart_items.quantity < $3
     returning quantity`, [user_id, product_id, product.stock]);
  if (!item) throw new ApiError(409, `Your cart already has all ${product.stock} in stock.`);
  return { quantity: item.quantity, cart_count: await cartCount(user_id) };
}

export const SetQuantity = z.object({ quantity: z.number().int().min(1, "The quantity must be at least 1.").max(1_000_000) });

export async function setQuantity(user_id: number, item_id: number, wanted: number) {
  const item = (await getCart(user_id)).cart_items.find((i) => i.id === item_id);
  if (!item) throw new ApiError(404, "This item is not in your cart.");
  if (item.stock < 1) throw new ApiError(409, "This is sold out. Remove it to continue.");
  const quantity = Math.min(wanted, item.stock);
  await query("update cart_items set quantity = $1 where id = $2 and user_id = $3", [quantity, item_id, user_id]);
  return { ...(await getCart(user_id)), message: quantity < wanted ? `Only ${item.stock} in stock, so the quantity is ${quantity}.` : null };
}

export const PAYMENT_METHODS = { upi_test: "Test UPI payment", cod: "Cash on delivery", declined_test: "Test a declined payment" } as const;
export const Checkout = z.object({
  full_name: z.string().trim().min(2, "Enter the name for delivery.").max(80, "Use a shorter name."),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
  address: z.string().trim().min(8, "Enter your house number and street.").max(300, "Use a shorter address."),
  city: z.string().trim().min(2, "Enter your city.").max(80, "Use a shorter city name."),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit pincode."),
  payment_method: z.enum(["upi_test", "cod", "declined_test"], "Choose how to pay."),
  exchange_offer: z.object({ old_model: z.string().max(80), condition: z.enum(EXCHANGE_CONDITIONS) }, "Choose your old phone and its condition.").nullish(),
  /** The total the shopper saw. It is only compared with the real total, never used as the price. */
  expected_total: z.number().int(),
});

export const listExchangeOffers = () => query<ExchangeOffer>("select old_model, condition, discount from exchange_offers order by old_model, condition");

export async function checkout(user_id: number, input: z.infer<typeof Checkout>) {
  return transaction(async (tx) => {
    // Locking the user first means a double click cannot place two orders.
    await query("select id from users where id = $1 for update", [user_id], tx);
    const before = await getCart(user_id, tx);
    if (!before.cart_items.length) throw new ApiError(400, "Your cart is empty. Add something before you check out.");

    // Lock stock in a fixed order, so two checkouts cannot block each other, then read the final values.
    await query("select id from phone_variants where id = any ($1::int[]) order by id for update", [before.cart_items.flatMap((i) => i.variant_id ?? [])], tx);
    await query("select id from accessories where id = any ($1::int[]) order by id for update", [before.cart_items.flatMap((i) => i.accessory_id ?? [])], tx);
    const { cart_items, total: subtotal } = await getCart(user_id, tx);
    const short = cart_items.find((i) => i.stock < i.quantity);
    if (short) throw new ApiError(409, short.stock ? `${short.name}: only ${short.stock} left. Change the quantity in your cart.` : `${short.name} is sold out. Remove it from your cart.`);
    // The discount always comes from the admin's table, never from the browser.
    let offer: ExchangeOffer | null = null;
    if (input.exchange_offer) {
      if (!cart_items.some((i) => i.variant_id)) throw new ApiError(400, "An exchange needs a new phone in your cart.");
      const { old_model, condition } = input.exchange_offer;
      [offer = null] = await query<ExchangeOffer>("select old_model, condition, discount from exchange_offers where old_model = $1 and condition = $2", [old_model, condition], tx);
      if (!offer) throw new ApiError(409, "This exchange offer has ended. Reload the page to see the current offers.");
    }
    const exchange_discount = discountFor(cart_items, offer), total = subtotal - exchange_discount;
    if (total !== input.expected_total) throw new ApiError(409, "Your cart or a price has changed. Reload the page to see the new total.");
    if (input.payment_method === "declined_test") throw new ApiError(402, "The test payment was declined. No order was placed and your cart is unchanged.");

    const [order] = await query<Pick<Order, "id">>(
      `insert into orders (user_id, full_name, mobile, address, city, pincode, payment_method, total, exchange_old_model, exchange_condition, exchange_discount)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
      [user_id, input.full_name, input.mobile, input.address, input.city, input.pincode, PAYMENT_METHODS[input.payment_method], total, offer?.old_model ?? null, offer?.condition ?? null, exchange_discount], tx);
    for (const i of cart_items) {
      await query(
        `insert into order_items (order_id, variant_id, accessory_id, name, detail, image_url, unit_price, quantity, phone_id)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id, i.variant_id, i.accessory_id, i.name, i.detail, imageInColor(i.image_url, i.color_hex), i.price, i.quantity, i.phone_id], tx);
      await query(`update ${i.variant_id ? "phone_variants" : "accessories"} set stock = stock - $1 where id = $2`, [i.quantity, i.variant_id ?? i.accessory_id], tx);
    }
    await query("delete from cart_items where user_id = $1", [user_id], tx);
    return { order_id: order.id };
  });
}

const ORDER = `select o.*, (select json_agg(i order by i.id) from order_items i where i.order_id = o.id) as order_items`;
export const listOrders = (user_id: number) => query<Order>(`${ORDER} from orders o where o.user_id = $1 order by o.id desc`, [user_id]);
/** Always filtered by user, so another shopper's order looks like one that does not exist. */
export async function getOrder(user_id: number, order_id: number): Promise<Order | null> {
  return (await query<Order>(`${ORDER} from orders o where o.user_id = $1 and o.id = $2`, [user_id, order_id]))[0] ?? null;
}
