import { AdvisorInput, recommend } from "@/lib/advisor";
import { readBody, respond } from "@/lib/api";
import { countCall, visitorOf } from "@/lib/limits";

export const maxDuration = 60;
export const POST = (request: Request) => respond(async () => {
  const input = await readBody(request, AdvisorInput);
  // Over the limit, the shopper still gets an answer, matched by specs without AI.
  return recommend(input, async () => countCall("advisor", await visitorOf(request), 30, 300));
});
