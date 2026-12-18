import { listAllOrders } from "@/lib/admin";
import { adminOr403, respond } from "@/lib/api";

export const GET = () => respond(async () => { await adminOr403(); return { orders: await listAllOrders() }; });
