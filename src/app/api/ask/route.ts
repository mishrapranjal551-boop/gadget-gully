import { readBody, respond } from "@/lib/api";
import { answerQuestion, QuestionInput } from "@/lib/ask";
import { countCall, visitorOf } from "@/lib/limits";

export const maxDuration = 60;
export const POST = (request: Request) => respond(async () => {
  const input = await readBody(request, QuestionInput);
  return answerQuestion(input, async () => countCall("ask", await visitorOf(request), 30, 300));
});
