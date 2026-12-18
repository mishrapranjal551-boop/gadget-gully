import { ApiError, idFrom, readBody, respond, userOr401 } from "@/lib/api";
import { getPhone } from "@/lib/catalog";
import { getReviews, getSummary, ReviewInput, saveReview } from "@/lib/reviews";

type Context = { params: Promise<{ id: string }> };
async function phoneId({ params }: Context) {
  const id = await idFrom(params);
  if (!(await getPhone(id))) throw new ApiError(404, "Phone not found.");
  return id;
}
export const GET = (_: Request, context: Context) => respond(async () => {
  const id = await phoneId(context);
  const [reviews, summary] = await Promise.all([getReviews(id), getSummary(id)]);
  return { ...reviews, reviews: reviews.reviews.map(({ user_id: _, ...r }) => r), review_summary: summary };
});
export const POST = (request: Request, context: Context) => respond(async () => {
  const user = await userOr401();
  return saveReview(user.id, await phoneId(context), await readBody(request, ReviewInput));
}, 201);
