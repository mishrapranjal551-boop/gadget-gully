import { readBody, respond, userOr401 } from "@/lib/api";
import { addToCart, AddToCart, getCart } from "@/lib/cart";

export const GET = () => respond(async () => getCart((await userOr401()).id));
export const POST = (request: Request) => respond(async () => {
  const user = await userOr401();
  return addToCart(user.id, await readBody(request, AddToCart));
}, 201);
