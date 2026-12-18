import { respond, userOr401 } from "@/lib/api";
import { listOrders } from "@/lib/cart";

export const GET = () => respond(async () => ({ orders: await listOrders((await userOr401()).id) }));
