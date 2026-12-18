import "server-only";
import { z } from "zod";
import { ApiError } from "./api";

/** Tried in this order. Light models answer in seconds; the larger ones often time out on the free plan. The second one answers when the first is busy, over its free limit or retired. */
const MODELS = ["gemini-flash-lite-latest", "gemini-3.1-flash-lite"];
type Reply = { candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[]; error?: { message?: string } };

/**
 * Asks Google Gemini for an answer in a fixed shape. check returns what is wrong with an answer, or null.
 * A refused answer is never shown: the next model is asked instead. Any problem becomes one plain message; the details are only logged.
 */
export async function ask<T extends z.ZodType>(shape: T, instructions: string, data: unknown, check: (answer: z.infer<T>) => string | null): Promise<z.infer<T>> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) console.error("AI request failed: GEMINI_API_KEY is not set.");
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: instructions }] },
    contents: [{ role: "user", parts: [{ text: JSON.stringify(data) }] }],
    generationConfig: { responseMimeType: "application/json", responseJsonSchema: z.toJSONSchema(shape) },
  });
  if (key) for (const model of MODELS) {
    try {
      const response = await fetch(`${process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com"}/v1beta/models/${model}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body, signal: AbortSignal.timeout(12_000), cache: "no-store",
      });
      const reply = (await response.json()) as Reply;
      if (!response.ok) throw new Error(`${response.status} ${reply.error?.message ?? ""}`);
      const answer = reply.candidates?.[0];
      if (answer?.finishReason !== "STOP") throw new Error(`No full answer (${answer?.finishReason ?? "empty"}).`);
      const parsed = shape.parse(JSON.parse(answer.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("") ?? ""));
      const problem = check(parsed);
      if (problem) throw new Error(`Answer refused: ${problem}.`);
      return parsed;
    } catch (error) {
      console.error(`AI request failed (${model}):`, error instanceof Error ? error.message : error);
    }
  }
  throw new ApiError(503, "The AI isn't available right now. Try again in a few minutes.");
}
