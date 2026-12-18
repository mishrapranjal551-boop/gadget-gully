import { z } from "zod";
import { ApiError, readBody, respond } from "@/lib/api";
import { startSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { Email, hashPassword, NewPassword } from "@/lib/password";
import type { User } from "@/lib/types";

const SignUp = z.object({
  name: z.string("Enter your name.").trim().min(2, "Enter your name.").max(60, "Use a shorter name."),
  email: Email,
  password: NewPassword,
});

export const POST = (request: Request) => respond(async () => {
  const { name, email, password } = await readBody(request, SignUp);
  // New accounts are always shoppers. The role is never taken from the request.
  const [user] = await query<User>(
    "insert into users (name, email, password_hash) values ($1, $2, $3) on conflict do nothing returning id, name, email, role",
    [name, email, await hashPassword(password)]);
  if (!user) throw new ApiError(409, "That email already has an account. Log in instead.");
  await startSession(user.id);
  return { user };
}, 201);
