import { respond } from "@/lib/api";
import { listAccessories, parseIds } from "@/lib/catalog";

export const GET = (request: Request) => respond(async () => {
  const params = new URL(request.url).searchParams;
  return { accessories: await listAccessories({ phone_id: parseIds(params.get("phone_id"))[0], category: params.get("category") || null }) };
});
