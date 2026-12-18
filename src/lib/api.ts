import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "./auth";

/** An expected problem, with a message that is safe to show to the user. */
export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

// Stock and prices change, so no answer may be kept by a browser or a proxy.
const headers = { "Cache-Control": "no-store" };

/** Runs a route and turns problems into { error } answers. Unexpected ones are logged, not shown. */
export async function respond(work: () => Promise<unknown>, status = 200) {
  try {
    return NextResponse.json(await work(), { status, headers });
  } catch (error) {
    if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status, headers });
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.issues[0].message }, { status: 400, headers });
    console.error(error);
    return NextResponse.json({ error: "The store could not finish this. Try again." }, { status: 500, headers });
  }
}

export async function readBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  const body = await request.json().catch(() => { throw new ApiError(400, "The request was not valid JSON."); });
  return schema.parse(body);
}

const Id = z.coerce.number().int().positive().max(2_147_483_647);
export async function idFrom(params: Promise<{ id: string }>) {
  const id = Id.safeParse((await params).id);
  if (!id.success) throw new ApiError(404, "Not found.");
  return id.data;
}

export async function userOr401() {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Log in to continue.");
  return user;
}
export async function adminOr403() {
  const user = await userOr401();
  if (user.role !== "admin") throw new ApiError(403, "Only admins can do this.");
  return user;
}
