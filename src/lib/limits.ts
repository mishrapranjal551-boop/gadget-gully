import "server-only";
import { createHmac } from "node:crypto";
import { ApiError } from "./api";
import { currentUser } from "./auth";
import { query } from "./db";

/** Who is asking: the user, or a scrambled form of the visitor's address, which is never stored as it is. */
export async function visitorOf(request: Request) {
  const user = await currentUser();
  if (user) return `user ${user.id}`;
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHmac("sha256", process.env.SESSION_SECRET!).update(address).digest("hex").slice(0, 24);
}

/** Stops password guessing: after 10 wrong passwords for one email, that visitor waits an hour. A right password is not counted. */
export async function checkGuesses(visitor: string) {
  const [{ tries }] = await query<{ tries: number }>("select count(*)::int as tries from service_calls where service = 'wrong password' and visitor = $1 and created_at > now() - interval '1 hour'", [visitor]);
  if (tries >= 10) throw new ApiError(429, "Too many wrong passwords. Try again in an hour, or reset your password.");
}
export const countGuess = (visitor: string) => query("insert into service_calls (service, visitor) values ('wrong password', $1)", [visitor]);
/** The address and the email together, scrambled, so one visitor can't lock out another. */
export const guesserOf = (request: Request, email: string) =>
  createHmac("sha256", process.env.SESSION_SECRET!).update(`${request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"} ${email}`).digest("hex").slice(0, 24);

/** Refuses when this visitor (in an hour) or everyone together (in a day) has used a service too often. */
export async function countCall(service: string, visitor: string, perHour: number, perDay: number) {
  await query("delete from service_calls where created_at < now() - interval '1 day'");
  const [used] = await query<{ mine: number; everyone: number }>(
    `select count(*) filter (where visitor = $2 and created_at > now() - interval '1 hour')::int as mine, count(*)::int as everyone
     from service_calls where service = $1`, [service, visitor]);
  if (used.mine >= perHour) throw new ApiError(429, "You have used this many times. Try again in an hour.");
  if (used.everyone >= perDay) throw new ApiError(429, "This is very busy today. Try again tomorrow.");
  await query("insert into service_calls (service, visitor) values ($1, $2)", [service, visitor]);
}
