"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { imageInColor, money } from "@/lib/format";
import { useReady } from "@/lib/ready";
import type { StoreAnswer } from "@/lib/types";
import { AddSmall } from "./add-button";
import { Sparkle, Spinner } from "./icons";
import { Picture } from "./picture";

const EXAMPLES = ["Which phone has the biggest battery?", "Compare the Galaxy S24 and iPhone 15", "Which case fits the Pixel 8a?"];

export function AskBox() {
  const [question, setQuestion] = useState(""), [reply, setReply] = useState<StoreAnswer & { asked: string }>(), [error, setError] = useState(""), [busy, setBusy] = useState(false), ready = useReady();
  async function send(text: string) {
    setQuestion(text); setBusy(true); setError(""); setReply(undefined);
    const result = await call<StoreAnswer>("/api/ask", "POST", { question: text });
    if (result.data) setReply({ ...result.data, asked: text }); else setError(result.error);
    setBusy(false);
  }
  return (
    <section id="ask" aria-labelledby="ask-title" className="card mt-12 p-5 sm:p-7"><h2 id="ask-title">Ask about a phone or accessory</h2>
      <p className="mt-2 text-soft">Ask about price, features or what fits. The AI answers only from what we have in stock.</p>
      <form method="post" onSubmit={(e: FormEvent) => { e.preventDefault(); send(question); }} className="mt-4 flex flex-wrap gap-3">
        <label className="min-w-60 grow"><span className="sr-only">Your question</span><input className="field" name="question" value={question} onChange={(e) => setQuestion(e.target.value)} required minLength={5} maxLength={300} placeholder="Which phone under ₹20,000 has 8 GB RAM?" autoComplete="off" /></label>
        <button className="btn px-7" disabled={busy || !ready}>{busy && <Spinner className="size-4" />}{busy ? "Checking" : "Ask"}</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">{EXAMPLES.map((e) => <button key={e} type="button" className="choice min-h-10 text-left text-sm" disabled={busy || !ready} onClick={() => send(e)}>{e}</button>)}</div>
      <p className="mt-3 text-sm text-soft">Questions are sent to Google Gemini. Don&apos;t include personal details.</p>
      <div aria-live="polite" aria-busy={busy} className="mt-5 empty:hidden">
        {busy && <><p className="text-soft">Checking the store.</p><div aria-hidden className="mt-3 grid gap-2.5"><div className="skeleton h-4" /><div className="skeleton h-4 w-3/4" /><div className="skeleton h-18" /></div></>}
        {error && <p className="problem">{error}</p>}
        {reply && <div data-testid="answer" className="ai-card rounded-2xl p-4 sm:p-5"><p className="text-sm text-soft">{reply.asked}</p><p className="mt-2 text-lg" data-testid="answer-text">{reply.answer}</p>
          {(reply.type === "answer" || reply.type === "unknown") && <p className="mt-2 flex items-center gap-1.5 text-sm text-soft"><Sparkle className="size-3.5 text-accent" />AI-generated from store data</p>}
          {reply.type === "store" && <p className="mt-2 text-sm text-soft">Looked up in the store's data, without AI</p>}
          <ul className="mt-4 grid gap-3">{reply.products.map((p) => (
            <li key={p.variant_id ?? `a${p.accessory_id}`} className="grid grid-cols-[4.500rem_1fr] items-center card gap-4 p-3 sm:grid-cols-[4.500rem_1fr_auto] sm:p-4" data-testid="answer-product">
              <Picture src={imageInColor(p.image_url, p.color_hex)} alt="" className="size-18 stage rounded-xl p-2" />
              <div><p className="font-semibold">{p.phone_id ? <Link className="link" href={`/phones/${p.phone_id}?variant=${p.variant_id}`}>{p.name}</Link> : <Link className="link" href={`/accessories/${p.accessory_id}`}>{p.name}</Link>}</p><p className="text-sm text-soft">{p.detail}</p><p className="text-sm text-soft">{p.facts}</p><p className="font-semibold">{money(p.price)}</p></div>
              <div className="max-sm:col-start-2"><AddSmall product={p.variant_id ? { variant_id: p.variant_id } : { accessory_id: p.accessory_id! }} stock={1} name={p.name} /></div>
            </li>
          ))}</ul></div>}
      </div>
    </section>
  );
}
