import type { CartItem, ExchangeOffer } from "./types";

/** One old phone per order. The discount never goes above the price of the new phones. */
export function discountFor(cart_items: CartItem[], offer: ExchangeOffer | null) {
  const phones = cart_items.filter((i) => i.variant_id).reduce((sum, i) => sum + i.price * i.quantity, 0);
  return offer ? Math.min(offer.discount, phones) : 0;
}
