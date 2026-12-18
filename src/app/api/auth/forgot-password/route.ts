import { z } from "zod";
import { readBody, respond } from "@/lib/api";
import { countCall, visitorOf } from "@/lib/limits";
import { Email, requestReset } from "@/lib/password";

export const POST = (request: Request) => respond(async () => {
  const { email } = await readBody(request, z.object({ email: Email }));
  await countCall("password reset", await visitorOf(request), 20, 1000);
  return requestReset(email);
});
