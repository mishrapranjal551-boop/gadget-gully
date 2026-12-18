import { respond } from "@/lib/api";
import { listPhones, readFilters } from "@/lib/catalog";

export const GET = (request: Request) => respond(async () => ({ phones: await listPhones(readFilters(new URL(request.url).searchParams)) }));
