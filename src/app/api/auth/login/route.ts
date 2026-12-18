import bcrypt from "bcryptjs";
import { z } from "zod";
import { ApiError, readBody, respond } from "@/lib/api";
import { startSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { checkGuesses, countGuess, guesserOf } from "@/lib/limits";
import type { User } from "@/lib/types";

const LogIn = z.object({ email: z.string("Enter your email.").trim().toLowerCase(), password: z.string("Enter your password.").max(200) });
// Compared when the email is unknown, so both cases take about the same time.
const spareHash = bcrypt.hash("no account uses this", 12);

export const POST = (request: Request) => respond(async () => {
  const { email, password } = await readBody(request, LogIn);
  const guesser = guesserOf(request, email);
  await checkGuesses(guesser);
  const [row] = await query<User & { password_hash: string }>("select id, name, email, role, password_hash from users where lower(email) = $1", [email]);
  const matches = await bcrypt.compare(password, row?.password_hash ?? (await spareHash));
  if (!row || !matches) { await countGuess(guesser); throw new ApiError(401, "The email or password is wrong."); }
  await startSession(row.id);
  const { password_hash: _, ...user } = row;
  return { user };
});
