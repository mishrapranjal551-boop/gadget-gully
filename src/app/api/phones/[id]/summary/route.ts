import { idFrom, respond } from "@/lib/api";
import { refreshSummary } from "@/lib/reviews";

export const maxDuration = 60;
export const POST = (_: Request, { params }: { params: Promise<{ id: string }> }) => respond(async () => refreshSummary(await idFrom(params)));
