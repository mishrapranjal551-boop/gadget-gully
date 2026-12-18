"use client";
import { money } from "@/lib/format";
import { EXCHANGE_CONDITIONS, type ExchangeOffer } from "@/lib/types";

const MEANS = { "Like new": "Works perfectly, no marks", Good: "Works, with light scratches", Damaged: "Cracked, or something doesn't work" };

export function ExchangePicker({ offers, model, offer, onChange }: { offers: ExchangeOffer[]; model: string; offer: ExchangeOffer | null; onChange: (model: string, offer: ExchangeOffer | null) => void }) {
  const choices = offers.filter((o) => o.old_model === model).sort((a, b) => EXCHANGE_CONDITIONS.indexOf(a.condition) - EXCHANGE_CONDITIONS.indexOf(b.condition));
  return (
    <section className="card p-5 sm:p-6" aria-labelledby="exchange">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="exchange">Exchange your old phone</h2><span className="badge badge-ok">Up to {money(Math.max(...offers.map((o) => o.discount)))} off</span></div>
      <label className="mt-4 block max-w-sm"><span className="label">Old phone</span>
        <select className="field" value={model} onChange={(e) => onChange(e.target.value, null)}><option value="">No exchange</option>{[...new Set(offers.map((o) => o.old_model))].map((m) => <option key={m}>{m}</option>)}</select>
      </label>
      {model && <fieldset className="mt-4"><legend className="label">Its condition</legend>
        <div className="grid gap-2 sm:grid-cols-3">{choices.map((o) => (
          <label key={o.condition} className="flex flex-col items-start gap-1 rounded-xl border border-edge p-3.5 hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-3 has-focus-visible:outline-accent">
            <input type="radio" className="sr-only" name="condition" checked={offer === o} onChange={() => onChange(model, o)} /><span className="font-semibold">{o.condition}</span><span className="text-sm text-soft">{MEANS[o.condition]}</span><span className="badge badge-ok mt-auto">{money(o.discount)} off</span>
          </label>))}</div>
      </fieldset>}
    </section>
  );
}
