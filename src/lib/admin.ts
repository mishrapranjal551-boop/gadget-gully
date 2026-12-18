import "server-only";
import { z } from "zod";
import { ApiError } from "./api";
import { query, transaction, type Runner } from "./db";
import { ACCESSORY_CATEGORIES, EXCHANGE_CONDITIONS, type AdminOrder, type Details } from "./types";

const id = z.number().int().positive().max(2_147_483_647);
const text = (label: string, max = 120) => z.string().trim().min(1, `Enter the ${label}.`).max(max, `The ${label} is too long.`);
const whole = (label: string, min: number, max: number) =>
  z.number(`Enter the ${label} as a number.`).int(`Use a whole number for the ${label}.`).min(min, `The ${label} must be at least ${min}.`).max(max, `The ${label} must be at most ${max}.`);
const image = z.string().trim().max(500).regex(/^(|\/images\/[a-z0-9/-]+\.(svg|png|jpg|webp)|https:\/\/\S+)$/, "Use an image address that starts with https:// or /images/, or leave it empty.");
const price = whole("price", 1, 1_000_000), stock = whole("stock", 0, 100_000);

const details = {
  highlights: z.array(text("highlight", 80)).max(8, "Use at most 8 highlights.").optional(),
  specs: z.array(z.object({ label: text("name of each spec", 40), value: text("value of each spec", 160) })).max(20, "Use at most 20 specs.").optional(),
  in_the_box: z.string().trim().max(300, "The box contents are too long.").optional(), warranty: z.string().trim().max(160, "The warranty is too long.").optional(),
};
const saveDetails = (table: "phones" | "accessories", id: number, d: Partial<Details>, tx: Runner) => query(
  `update ${table} set highlights = coalesce($2, highlights), specs = coalesce($3::jsonb, specs), in_the_box = coalesce($4, in_the_box), warranty = coalesce($5, warranty) where id = $1`,
  [id, d.highlights ?? null, d.specs ? JSON.stringify(d.specs) : null, d.in_the_box ?? null, d.warranty ?? null], tx);

export const PhoneInput = z.object({
  ...details,
  brand: text("brand", 40), model: text("model", 60), image_url: image, screen: text("screen type"),
  screen_inches: z.number("Enter the screen size as a number.").min(3, "Check the screen size.").max(12, "Check the screen size."),
  refresh_hz: whole("refresh rate", 30, 500), battery_mah: whole("battery", 500, 20_000), camera: text("camera"), camera_mp: whole("main camera", 1, 1000),
  phone_variants: z.array(z.object({
    id: id.optional(), ram_gb: whole("RAM", 1, 64), storage_gb: whole("storage", 8, 4096), color: text("color name", 40),
    color_hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a color."), price, stock,
  })).min(1, "Add at least one variant.").max(40, "Use at most 40 variants."),
}).refine(({ phone_variants: v }) => new Set(v.map((x) => `${x.ram_gb}/${x.storage_gb}/${x.color.toLowerCase()}`)).size === v.length, "Two variants have the same color, RAM and storage.");

export const AccessoryInput = z.object({
  ...details,
  name: text("name"), category: z.enum(ACCESSORY_CATEGORIES, "Choose a category."), image_url: image, price, stock,
  phone_ids: z.array(id).min(1, "Choose at least one phone it fits.").transform((ids) => [...new Set(ids)]),
});

const duplicate = (message: string) => (error: unknown): never => {
  if ((error as { code?: string }).code === "23505") throw new ApiError(409, message);
  throw error;
};

export function savePhone(input: z.infer<typeof PhoneInput>, phone_id?: number) {
  return transaction(async (tx) => {
    const values = [input.brand, input.model, input.image_url || "/images/placeholder.svg",
      input.screen, input.screen_inches, input.refresh_hz, input.battery_mah, input.camera, input.camera_mp];
    const [phone] = phone_id
      ? await query<{ id: number }>(`update phones set brand=$1, model=$2, image_url=$3, screen=$4, screen_inches=$5, refresh_hz=$6, battery_mah=$7, camera=$8, camera_mp=$9 where id=$10 returning id`, [...values, phone_id], tx)
      : await query<{ id: number }>(`insert into phones (brand, model, image_url, screen, screen_inches, refresh_hz, battery_mah, camera, camera_mp) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`, values, tx);
    if (!phone) throw new ApiError(404, "This phone no longer exists.");
    await saveDetails("phones", phone.id, input, tx);
    await query("delete from phone_variants where phone_id = $1 and not (id = any ($2::int[]))", [phone.id, input.phone_variants.flatMap((v) => v.id ?? [])], tx);
    for (const v of input.phone_variants) {
      const row = [phone.id, v.ram_gb, v.storage_gb, v.color, v.color_hex, v.price, v.stock];
      if (v.id) await query("update phone_variants set ram_gb=$2, storage_gb=$3, color=$4, color_hex=$5, price=$6, stock=$7 where phone_id=$1 and id=$8", [...row, v.id], tx);
      else await query("insert into phone_variants (phone_id, ram_gb, storage_gb, color, color_hex, price, stock) values ($1,$2,$3,$4,$5,$6,$7)", row, tx);
    }
    return { id: phone.id };
  }).catch(duplicate("A phone or variant with these details already exists."));
}

export function saveAccessory(input: z.infer<typeof AccessoryInput>, accessory_id?: number) {
  return transaction(async (tx) => {
    const known = await query("select id from phones where id = any ($1::int[])", [input.phone_ids], tx);
    if (known.length !== input.phone_ids.length) throw new ApiError(400, "One of the phones no longer exists. Reload the page.");
    const values = [input.name, input.category, input.image_url || `/images/placeholder-${input.category.toLowerCase().replace(" ", "-")}.svg`, input.price, input.stock];
    const [accessory] = accessory_id
      ? await query<{ id: number }>("update accessories set name=$1, category=$2, image_url=$3, price=$4, stock=$5 where id=$6 returning id", [...values, accessory_id], tx)
      : await query<{ id: number }>("insert into accessories (name, category, image_url, price, stock) values ($1,$2,$3,$4,$5) returning id", values, tx);
    if (!accessory) throw new ApiError(404, "This accessory no longer exists.");
    await saveDetails("accessories", accessory.id, input, tx);
    await query("delete from accessory_compatibility where accessory_id = $1", [accessory.id], tx);
    await query("insert into accessory_compatibility (accessory_id, phone_id) select $1, unnest($2::int[])", [accessory.id, input.phone_ids], tx);
    return { id: accessory.id };
  }).catch(duplicate("An accessory with this name already exists."));
}

export const ExchangeInput = z.object({
  exchange_offers: z.array(z.object({ old_model: text("old phone", 80), condition: z.enum(EXCHANGE_CONDITIONS, "Choose a condition."), discount: whole("discount", 1, 200_000) })).max(500, "Use at most 500 rows."),
}).refine(({ exchange_offers: o }) => new Set(o.map((x) => `${x.old_model.toLowerCase()}/${x.condition}`)).size === o.length, "Two rows have the same phone and condition.");

/** Replaces the whole table. Old orders keep their own copy of the offer they used. */
export function saveExchangeOffers({ exchange_offers }: z.infer<typeof ExchangeInput>) {
  return transaction(async (tx) => {
    await query("lock table exchange_offers in share row exclusive mode", [], tx);
    await query("delete from exchange_offers", [], tx);
    for (const o of exchange_offers) await query("insert into exchange_offers (old_model, condition, discount) values ($1,$2,$3)", [o.old_model, o.condition, o.discount], tx);
    return { exchange_offers };
  });
}

export const listAllOrders = () => query<AdminOrder>(
  `select o.*, u.name as user_name, u.email as user_email,
          (select json_agg(i order by i.id) from order_items i where i.order_id = o.id) as order_items
   from orders o join users u on u.id = o.user_id order by o.id desc limit 500`);
