"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { useReady } from "@/lib/ready";
import { Spinner } from "./icons";

export function ReviewForm({ phone_id, mine }: { phone_id: number; mine?: { rating: number; body: string } }) {
  const router = useRouter(), ready = useReady();
  const [rating, setRating] = useState(mine?.rating ?? 0), [busy, setBusy] = useState(false), [note, setNote] = useState<{ text: string; bad?: boolean }>();
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rating) return setNote({ text: "Choose 1 to 5 stars.", bad: true });
    setBusy(true);
    const { error } = await call(`/api/phones/${phone_id}/reviews`, "POST", { rating, body: new FormData(event.currentTarget).get("body") });
    setNote(error === undefined ? { text: "Your review is saved. Thank you!" } : { text: error, bad: true });
    if (error === undefined) router.refresh();
    setBusy(false);
  }
  return (
    <form method="post" onSubmit={send} className="grid card gap-4 p-5">
      <h3>{mine ? "Change your review" : "Write a review"}</h3>
      <fieldset><legend className="label">Your rating</legend><div className="flex">{[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className="grid size-11 place-items-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" className="sr-only" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} /><span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span><span aria-hidden className={`text-3xl leading-none ${n <= rating ? "text-[#f59e0b]" : "text-edge"}`}>★</span></label>
      ))}</div></fieldset>
      <label><span className="label">Your review</span><textarea className="field" name="body" rows={4} required minLength={10} maxLength={1000} defaultValue={mine?.body} /></label>
      {note && <p role="status" className={note.bad ? "problem" : "font-semibold text-ok-dark"}>{note.text}</p>}
      <button className="btn justify-self-start" disabled={busy || !ready}>{busy && <Spinner className="size-4" />}{busy ? "Saving" : mine ? "Save changes" : "Post review"}</button>
    </form>
  );
}
