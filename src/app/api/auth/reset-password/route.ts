import { readBody, respond } from "@/lib/api";
import { countCall, visitorOf } from "@/lib/limits";
import { Reset, resetPassword } from "@/lib/password";

export const POST = (request: Request) => respond(async () => {
  const input = await readBody(request, Reset);
  await countCall("new password", await visitorOf(request), 30, 2000);
  return resetPassword(input);
});
