import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { requireUser } from "@/lib/auth";
import { getCart, listExchangeOffers, PAYMENT_METHODS } from "@/lib/cart";

export const metadata = { title: "Checkout" };
export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cart = await getCart(user.id);
  if (!cart.cart_items.length || cart.cart_items.some((i) => i.stock < i.quantity)) redirect("/cart");
  const offers = cart.cart_items.some((i) => i.variant_id) ? await listExchangeOffers() : [];
  return <CheckoutForm cart={cart} offers={offers} name={user.name} methods={Object.entries(PAYMENT_METHODS)} />;
}
