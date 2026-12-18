import { idFrom, readBody, respond, userOr401 } from "@/lib/api";
import { getCart, setQuantity, SetQuantity } from "@/lib/cart";
import { query } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };
export const PATCH = (request: Request, { params }: Context) => respond(async () => {
  const user = await userOr401();
  return setQuantity(user.id, await idFrom(params), (await readBody(request, SetQuantity)).quantity);
});
export const DELETE = (_: Request, { params }: Context) => respond(async () => {
  const user = await userOr401();
  await query("delete from cart_items where id = $1 and user_id = $2", [await idFrom(params), user.id]);
  return getCart(user.id);
});
