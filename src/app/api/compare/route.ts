import { ApiError, respond } from "@/lib/api";
import { parseIds, phonesByIds } from "@/lib/catalog";
import { MAX_COMPARE } from "@/lib/compare";

export const GET = (request: Request) => respond(async () => {
  const ids = parseIds(new URL(request.url).searchParams.get("ids"));
  if (ids.length > MAX_COMPARE) throw new ApiError(400, `You can compare ${MAX_COMPARE} phones at most.`);
  return { phones: await phonesByIds(ids) };
});
