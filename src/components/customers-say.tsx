"use client";
import { useEffect, useState } from "react";
import { call } from "@/lib/client";
import type { ReviewSummary } from "@/lib/types";
import { Sparkle } from "./icons";

const COLORS: Record<string, string> = { great: "badge-ok", good: "badge-ok", average: "badge-warn", poor: "badge-bad" };
/** Shows the saved summary. If the reviews have changed since, it asks for a new one. */
export function CustomersSay({ phone_id, saved, up_to_date }: { phone_id: number; saved: ReviewSummary; up_to_date: boolean }) {
  const [now, setNow] = useState(saved), [state, setState] = useState<"done" | "working" | "failed">(up_to_date ? "done" : "working");
  useEffect(() => {
    if (up_to_date) return;
    let open = true;
    (async () => {
      // Another visitor may already be waiting for the same summary, so check back for a while.
      for (let i = 0; open && i < 12; i++) {
        const { data } = await call<ReviewSummary & { up_to_date: boolean }>(`/api/phones/${phone_id}/summary`, "POST");
        if (!open) return;
        if (!data) break;
        if (data.up_to_date) { setNow(data); setState("done"); return; }
        await new Promise((wait) => setTimeout(wait, 3000));
      }
      if (open) setState("failed");
    })();
    return () => { open = false; };
  }, [phone_id, up_to_date]);
  return (
    <div className="ai-card rounded-2xl p-5 sm:p-6" aria-live="polite" data-testid="customers-say">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-lg"><span className="text-accent"><Sparkle /></span>Customers Say</h3>{now.summary && <span className="badge">AI-generated from customer reviews</span>}</div>
      {now.summary && <><p className="mt-2">{now.summary}</p><ul className="mt-3 flex flex-wrap gap-2">{now.tags.map((t) => <li key={t} className={`badge ${COLORS[t.split(": ")[1]] ?? ""}`}>{t}</li>)}</ul></>}
      {state === "done" && !now.summary && <p className="mt-2 text-soft">The reviews don&apos;t say enough about this phone to summarize yet.</p>}
      {state === "working" && !now.summary && <div aria-hidden className="mt-3 grid gap-2"><div className="skeleton h-4" /><div className="skeleton h-4 w-4/5" /><div className="skeleton h-6 w-2/5" /></div>}
      {state === "working" && <p className="mt-2 text-sm text-soft">{now.summary ? "Updating with the newest reviews." : "Summarizing the reviews."}</p>}
      {state === "failed" && <p className="mt-2 text-soft">{now.summary ? "The newest reviews aren't included yet." : "The summary isn't available right now."}</p>}
    </div>
  );
}
