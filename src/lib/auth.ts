import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { query } from "./db";
import type { User } from "./types";

const COOKIE = "gg_session";
const WEEK = 60 * 60 * 24 * 7;

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  return new TextEncoder().encode(secret);
}

/** The cookie carries session_version. A password reset raises that number, so older cookies stop working. */
export async function startSession(user_id: number) {
  const [{ session_version }] = await query<{ session_version: number }>("select session_version from users where id = $1", [user_id]);
  const token = await new SignJWT({ session_version }).setProtectedHeader({ alg: "HS256" }).setSubject(String(user_id)).setIssuedAt().setExpirationTime(`${WEEK}s`).sign(key());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: WEEK, secure: process.env.SECURE_COOKIES === "on" });
}
export const endSession = async () => void (await cookies()).delete(COOKIE);

/** The logged-in user without password_hash, or null. The role is read from the database each time. */
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const payload = await jwtVerify(token, key(), { algorithms: ["HS256"] }).then((r) => r.payload, () => null);
  if (!payload) return null;
  const [user] = await query<User>("select id, name, email, role from users where id = $1 and session_version = $2", [Number(payload.sub), Number(payload.session_version ?? 0)]);
  return user ?? null;
});

/** For pages. API routes use userOr401 and adminOr403 in api.ts. */
export async function requireUser(path: string) {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  return user;
}
export async function requireAdmin(path: string) {
  const user = await requireUser(path);
  if (user.role !== "admin") redirect("/no-access");
  return user;
}

/** Only allow redirects to our own pages. */
export const safePath = (value: unknown) => (typeof value === "string" && /^\/(?![/\\])[^\\\s]*$/.test(value) ? value : "/");
