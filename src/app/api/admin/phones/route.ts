import { PhoneInput, savePhone } from "@/lib/admin";
import { adminOr403, readBody, respond } from "@/lib/api";

export const POST = (request: Request) => respond(async () => {
  await adminOr403();
  return savePhone(await readBody(request, PhoneInput));
}, 201);
