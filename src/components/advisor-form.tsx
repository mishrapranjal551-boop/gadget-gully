"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BUDGETS, MAIN_USES, REFINERS, type Budget, type MainUse, type Refiner } from "@/lib/advisor-options";
import { call } from "@/lib/client";
import { compareHref } from "@/lib/compare";
import { imageInColor, money } from "@/lib/format";
import { useReady } from "@/lib/ready";
import type { Advice } from "@/lib/types";
import { AddButton } from "./add-button";
import { Sparkle, Spinner } from "./icons";
import { Picture } from "./picture";
import { StockBadge } from "./stock-badge";

type Answers = { budget: Budget | null; main_use: MainUse | null; brand: string | null };
const entries = <K extends string, V>(options: Record<K, V>) => Object.entries(options) as [K, V][];

function Question({ step, title, name, options, value, onPick }: { step: number; title: string; name: string; options: [string, string][]; value: string | null; onPick: (value: string) => void }) {
  return (
    <fieldset className="card p-4 sm:p-5"><legend className="sr-only">{title}</legend><p aria-hidden className="font-head text-lg font-bold"><span className="text-accent">{step}.</span> {title}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">{options.map(([key, label]) => <label key={key} className="choice min-h-14 justify-center rounded-xl! px-2! text-center leading-tight hover:-translate-y-0.5"><input type="radio" className="sr-only" name={name} value={key} checked={value === key} onChange={() => onPick(key)} />{label}</label>)}</div>
    </fieldset>
  );
}

export function AdvisorForm({ brands, start }: { brands: string[]; start: Answers }) {
  const [answers, setAnswers] = useState(start), [advice, setAdvice] = useState<Advice>(), [error, setError] = useState(""), [busy, setBusy] = useState(false), ready = useReady();
  const answer = (patch: Partial<Answers>) => {
    const next = { ...answers, ...patch }, search = new URLSearchParams();
    if (next.budget) search.set("budget", next.budget);
    if (next.main_use) search.set("use", next.main_use);
    if (next.brand) search.set("brand", next.brand);
    history.replaceState(null, "", `?${search}`); // the answers survive logging in or coming back
    setAnswers(next); setAdvice(undefined); setError("");
  };
  async function find(refine?: { by: Refiner; shown: number[] }) {
    if (!answers.budget || !answers.main_use) return setError(answers.budget ? "Choose your main use." : "Choose a budget.");
    setBusy(true); setError("");
    // The pulse shows for at least a moment, so a quick answer does not flash past.
    const [result] = await Promise.all([call<Advice>("/api/advisor", "POST", { ...answers, refine }), new Promise((done) => setTimeout(done, 700))]);
    if (result.data) setAdvice(result.data); else setError(result.error);
    setBusy(false);
  }
  const picks = advice?.recommendations ?? [];
  return (
    <>
      <form method="post" onSubmit={(e: FormEvent) => { e.preventDefault(); find(); }} className="mt-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <Question step={1} title="Budget" name="budget" options={entries(BUDGETS).map(([key, b]) => [key, b.label])} value={answers.budget} onPick={(v) => answer({ budget: v as Budget })} />
          <Question step={2} title="Main use" name="main_use" options={entries(MAIN_USES)} value={answers.main_use} onPick={(v) => answer({ main_use: v as MainUse })} />
          <Question step={3} title="Brand preference" name="brand" options={[["", "Any Brand"], ...brands.map((b): [string, string] => [b, b])]} value={answers.brand ?? ""} onPick={(v) => answer({ brand: v || null })} />
        </div>
        <button className="btn mt-5 px-7 text-lg max-sm:w-full" disabled={busy || !ready}>{busy ? <Spinner /> : <Sparkle />}{busy ? "Finding phones" : "Find my 2 phones"}</button>
        {error && <p role="alert" className="problem mt-4">{error}</p>}
      </form>
      <div aria-live="polite" aria-busy={busy} className="mt-8">
        {busy && <p className="mb-5 flex items-center gap-3 font-semibold text-accent"><span aria-hidden className="relative flex size-3"><span className="absolute size-full animate-ping rounded-full bg-accent motion-reduce:hidden" /><span className="size-3 rounded-full bg-accent" /></span>Scanning live inventory...</p>}
        {busy && <div aria-hidden className="grid gap-5 md:grid-cols-2">{[0, 1].map((i) => <div key={i} className="card grid gap-5 p-5 sm:grid-cols-[10rem_1fr]"><div className="skeleton h-52" /><div className="grid content-start gap-3"><div className="skeleton h-6 w-2/3" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-7 w-1/3" /><div className="skeleton h-16" /><div className="skeleton h-11" /></div></div>)}</div>}
        {advice && !busy && <section aria-labelledby="picks" className="animate-fade"><h2 id="picks">Your {picks.length === 1 ? "match" : "2 matches"}</h2>
          {advice.relaxedMatch && <p className="mt-3 rounded-xl bg-warn-soft px-4 py-3 text-warn-dark" data-testid="relaxed">{advice.notice}</p>}
          {advice.ai !== "answered" && <p className="mt-3 rounded-xl bg-accent-soft px-4 py-3" data-testid="no-ai">{advice.ai === "unsure" ? "The AI said it doesn't know which phones suit this best, so we matched these by their specs." : "The AI isn't available right now, so we matched these by their specs."}</p>}
          <ul className="mt-5 grid gap-5 md:grid-cols-2">{picks.map((p) => (
            <li key={p.variantId} className="card grid content-start gap-5 p-4 sm:p-5 lg:grid-cols-[10rem_1fr]" data-testid="recommendation">
              <div className="stage rounded-xl p-4" style={{ "--tint": p.color_hex } as React.CSSProperties}><Picture src={imageInColor(p.image_url, p.color_hex)} alt="" className="h-52 w-full" /></div>
              <div>
                <h3 className="text-xl">{p.brand} {p.model}</h3>
                <p className="text-soft">{p.ram_gb} GB RAM, {p.storage_gb} GB, {p.color}</p>
                <p className="mt-2 flex flex-wrap items-center gap-3"><span className="text-xl font-bold text-accent" data-testid="pick-price">{money(p.price)}</span><StockBadge stock={p.stock} /></p>
                <p className="mt-3" data-testid="reason">{p.reason}</p><p className="mt-2 flex items-center gap-1.5 text-sm text-soft">{p.reason_by === "ai" && <Sparkle className="size-3.5 text-accent" />}{p.reason_by === "ai" ? "AI-generated reason" : "Matched by specs, without AI"}</p>
                <div className="mt-4 flex flex-wrap items-start gap-2"><AddButton product={{ variant_id: p.variantId }} stock={p.stock} className="btn px-5" /><Link className="btn btn-line px-5" href={`/phones/${p.phoneId}?variant=${p.variantId}`}>View Phone</Link></div>
              </div>
            </li>
          ))}</ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {picks.length === 2 && <Link className="btn" href={compareHref(picks.map((p) => p.phoneId))}>Compare Both</Link>}
            {entries(REFINERS).map(([by, label]) => <button key={by} type="button" className="choice" disabled={busy} onClick={() => find({ by, shown: picks.map((p) => p.variantId) })}>{label}</button>)}
          </div>
        </section>}
      </div>
    </>
  );
}
