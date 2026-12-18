import { PhoneInput, savePhone } from "@/lib/admin";
import { adminOr403, idFrom, readBody, respond } from "@/lib/api";

export const PUT = (request: Request, { params }: { params: Promise<{ id: string }> }) => respond(async () => {
  await adminOr403();
  return savePhone(await readBody(request, PhoneInput), await idFrom(params));
});
