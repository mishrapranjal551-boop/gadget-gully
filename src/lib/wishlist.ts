import "server-only";
import { z } from "zod";
import { ApiError } from "./api";
import { currentUser } from "./auth";
import { query } from "./db";

const id = z.number().int().positive().max(2_147_483_647);
/** liked says how it should end up, so a click sent twice does no harm. */
export const Like = z.union([z.strictObject({ phone_id: id, liked: z.boolean() }), z.strictObject({ accessory_id: id, liked: z.boolean() })], "Choose one product to like.");

export async function setLiked(user_id: number, input: z.infer<typeof Like>) {
  const [column, table, product_id] = "phone_id" in input ? ["phone_id", "phones", input.phone_id] as const : ["accessory_id", "accessories", input.accessory_id] as const;
  if (!input.liked) await query(`delete from wishlist where user_id = $1 and ${column} = $2`, [user_id, product_id]);
  else {
    if (!(await query(`select 1 from ${table} where id = $1`, [product_id])).length) throw new ApiError(404, "This product is no longer sold.");
    await query(`insert into wishlist (user_id, ${column}) values ($1, $2) on conflict do nothing`, [user_id, product_id]);
  }
  return { liked: input.liked };
}

/** The ids a user likes, newest first. */
export async function wishlistOf(user_id: number) {
  const rows = await query<{ phone_id: number | null; accessory_id: number | null }>("select phone_id, accessory_id from wishlist where user_id = $1 order by id desc", [user_id]);
  return { phone_ids: rows.flatMap((r) => r.phone_id ?? []), accessory_ids: rows.flatMap((r) => r.accessory_id ?? []) };
}

/** For the hearts on cards. A visitor who isn't logged in likes nothing yet. */
export async function myLikes() {
  const user = await currentUser(), { phone_ids, accessory_ids } = user ? await wishlistOf(user.id) : { phone_ids: [], accessory_ids: [] };
  return { phones: new Set(phone_ids), accessories: new Set(accessory_ids) };
}
