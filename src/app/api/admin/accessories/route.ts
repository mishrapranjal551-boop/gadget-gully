import { AccessoryInput, saveAccessory } from "@/lib/admin";
import { adminOr403, readBody, respond } from "@/lib/api";

export const POST = (request: Request) => respond(async () => {
  await adminOr403();
  return saveAccessory(await readBody(request, AccessoryInput));
}, 201);
