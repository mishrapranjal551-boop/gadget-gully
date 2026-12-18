import { AccessoryInput, saveAccessory } from "@/lib/admin";
import { adminOr403, idFrom, readBody, respond } from "@/lib/api";

export const PUT = (request: Request, { params }: { params: Promise<{ id: string }> }) => respond(async () => {
  await adminOr403();
  return saveAccessory(await readBody(request, AccessoryInput), await idFrom(params));
});
