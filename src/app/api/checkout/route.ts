import { readBody, respond, userOr401 } from "@/lib/api";
import { Checkout, checkout } from "@/lib/cart";

export const POST = (request: Request) => respond(async () => {
  const user = await userOr401();
  return checkout(user.id, await readBody(request, Checkout));
}, 201);
