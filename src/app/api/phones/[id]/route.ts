import { ApiError, idFrom, respond } from "@/lib/api";
import { getPhone } from "@/lib/catalog";

export const GET = (_: Request, { params }: { params: Promise<{ id: string }> }) => respond(async () => {
  const phone = await getPhone(await idFrom(params));
  if (!phone) throw new ApiError(404, "Phone not found.");
  return { phone };
});
