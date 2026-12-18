import { respond } from "@/lib/api";
import { currentUser } from "@/lib/auth";

export const GET = () => respond(async () => ({ user: await currentUser() }));
