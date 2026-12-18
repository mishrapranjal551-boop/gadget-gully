import { readBody, respond, userOr401 } from "@/lib/api";
import { countCall } from "@/lib/limits";
import { findAddress, Position } from "@/lib/location";

export const POST = (request: Request) => respond(async () => {
  const user = await userOr401();
  const position = await readBody(request, Position);
  await countCall("location", `user ${user.id}`, 20, 1000);
  return findAddress(position);
});
