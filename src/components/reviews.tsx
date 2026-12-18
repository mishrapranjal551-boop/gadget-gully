import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { day } from "@/lib/format";
import { getReviews, getSummary, hasBought, MIN_REVIEWS } from "@/lib/reviews";
import { CustomersSay } from "./customers-say";
import { Stars } from "./icons";
import { ReviewForm } from "./review-form";

export async function Reviews({ phone_id }: { phone_id: number }) {
  const [user, { reviews, review_count, average_rating, reviews_key }, summary] = await Promise.all([currentUser(), getReviews(phone_id), getSummary(phone_id)]);
  const canReview = user ? await hasBought(user.id, phone_id) : false;
  return (
    <section id="reviews" aria-labelledby="reviews-title"><h2 id="reviews-title">Reviews</h2>
      <div className="mt-2 flex flex-wrap items-center gap-3">{average_rating !== null && <Stars rating={average_rating} className="text-2xl" />}<p className="text-lg" data-testid="rating">{review_count ? <><b>{average_rating?.toFixed(1)} out of 5</b> from {review_count} {review_count === 1 ? "review" : "reviews"}</> : "No reviews yet."}</p></div>
      <div className={`mt-5 grid items-start gap-6 ${review_count ? "lg:grid-cols-[1fr_22rem]" : "max-w-xl"}`}>
        {review_count > 0 && <div className="grid gap-6">
          {review_count >= MIN_REVIEWS && <CustomersSay key={reviews_key} phone_id={phone_id} saved={summary} up_to_date={summary.reviews_key === reviews_key} />}
          <ul className="card px-5">{reviews.map((r) => <li key={r.id} className="border-b border-line py-4 last:border-0" data-testid="review"><p><Stars rating={r.rating} /> <b className="ml-2">{r.user_name}</b> <span className="text-soft">{day(r.updated_at)}</span></p><p className="mt-1 break-words whitespace-pre-line">{r.body}</p></li>)}</ul>
        </div>}
        {canReview ? <ReviewForm phone_id={phone_id} mine={reviews.find((r) => r.user_id === user?.id)} />
          : user ? <p className="card p-5">Only shoppers who bought this phone can review it.</p>
          : <p className="card p-5"><Link className="link" href={`/login?next=${encodeURIComponent(`/phones/${phone_id}#reviews`)}`}>Log in</Link> to review a phone you bought here.</p>}
      </div>
    </section>
  );
}
