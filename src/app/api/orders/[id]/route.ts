import { ApiError, idFrom, respond, userOr401 } from "@/lib/api";
import { getOrder } from "@/lib/cart";

export const GET = (_: Request, { params }: { params: Promise<{ id: string }> }) => respond(async () => {
  const user = await userOr401();
  const order = await getOrder(user.id, await idFrom(params));
  if (!order) throw new ApiError(404, "Order not found.");
  return { order };
});
