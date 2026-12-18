import "server-only";
import bcrypt from "bcryptjs";
import { createHmac, randomInt } from "node:crypto";
import { z } from "zod";
import { ApiError } from "./api";
import { query, transaction } from "./db";

export const Email = z.string("Enter your email.").trim().toLowerCase().pipe(z.email("Enter a valid email address."));
export const NewPassword = z.string("Enter a password.").min(8, "Use at least 8 characters for the password.")
  .refine((p) => new TextEncoder().encode(p).length <= 72, "Use a shorter password."); // bcrypt reads 72 bytes
export const hashPassword = (password: string) => bcrypt.hash(password, 12);

const MINUTES = 10, TRIES = 5;
const newCode = () => String(randomInt(1_000_000)).padStart(6, "0");
const hashCode = (user_id: number, code: string) => createHmac("sha256", process.env.SESSION_SECRET!).update(`reset ${user_id} ${code}`).digest("hex");

/**
 * Makes a one-time code. This student store sends no email, so in demo mode the code is shown on the page instead.
 * Anyone who knows an email could then use it, so demo mode is off unless DEMO_PASSWORD_RESET=on, and it never works for admins.
 * An unknown or admin email gets a code that does nothing, so the answer never tells which emails have an account.
 */
export async function requestReset(email: string) {
  if (process.env.DEMO_PASSWORD_RESET !== "on") throw new ApiError(503, "Resetting a password is turned off on this store.");
  const code = newCode(), [user] = await query<{ id: number }>("select id from users where lower(email) = $1 and role = 'user'", [email]);
  if (user) await query(
    `insert into password_resets (user_id, code_hash, expires_at) values ($1, $2, now() + make_interval(mins => $3))
     on conflict (user_id) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0`, [user.id, hashCode(user.id, code), MINUTES]);
  return { demo_code: code, minutes: MINUTES };
}

export const Reset = z.object({ email: Email, code: z.string("Enter the code.").trim().regex(/^\d{6}$/, "Enter the 6-digit code."), password: NewPassword });
export async function resetPassword({ email, code, password }: z.infer<typeof Reset>) {
  const wrong = new ApiError(400, "That code is wrong or has expired. Ask for a new one.");
  // The try is counted before the code is checked, so many guesses at once can't get around the limit.
  const [row] = await query<{ user_id: number; code_hash: string }>(
    `update password_resets r set attempts = attempts + 1 from users u
     where u.id = r.user_id and lower(u.email) = $1 and u.role = 'user' and r.expires_at > now() and r.attempts < $2 returning r.user_id, r.code_hash`, [email, TRIES]);
  if (!row || row.code_hash !== hashCode(row.user_id, code)) throw wrong;
  const password_hash = await hashPassword(password);
  await transaction(async (tx) => {
    const used = await query("delete from password_resets where user_id = $1 and code_hash = $2 returning user_id", [row.user_id, row.code_hash], tx);
    if (!used.length) throw wrong; // the same code was used a moment ago
    await query("update users set password_hash = $1, session_version = session_version + 1 where id = $2", [password_hash, row.user_id], tx);
  });
  return { ok: true };
}
