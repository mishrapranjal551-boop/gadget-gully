import { CartView } from "@/components/cart-view";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";

export const metadata = { title: "Cart" };
export default async function CartPage() {
  const user = await requireUser("/cart");
  return <CartView cart={await getCart(user.id)} />;
}
