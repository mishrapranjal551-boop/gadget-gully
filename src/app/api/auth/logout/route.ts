import { respond } from "@/lib/api";
import { endSession } from "@/lib/auth";

export const POST = () => respond(async () => { await endSession(); return { ok: true }; });
