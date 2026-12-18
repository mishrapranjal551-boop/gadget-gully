"use client";
import { useState } from "react";
import { EMI_MONTHS, monthly } from "@/lib/emi";
import { imageInColor, money } from "@/lib/format";
import type { PhoneDetail, PhoneVariant } from "@/lib/types";
import { fitsNow, snapTo, type Choice } from "@/lib/variants";
import { AddButton } from "./add-button";
import { CompareCheck } from "./compare";
import { LikeButton } from "./like-button";
import { Picture } from "./picture";
import { StockBadge } from "./stock-badge";

const GROUPS: { choice: Choice; label: string; show: (v: PhoneVariant) => string }[] = [
  { choice: "color", label: "Color", show: (v) => v.color },
  { choice: "ram_gb", label: "RAM", show: (v) => `${v.ram_gb} GB` },
  { choice: "storage_gb", label: "Storage", show: (v) => `${v.storage_gb} GB` },
];

export function VariantPicker({ phone, variant_id, liked }: { phone: PhoneDetail; variant_id?: number; liked: boolean }) {
  const all = phone.phone_variants, name = `${phone.brand} ${phone.model}`;
  const [now, setNow] = useState(() => all.find((v) => v.id === variant_id) ?? all.find((v) => v.stock > 0) ?? all[0]);
  const [moved, setMoved] = useState(""), [months, setMonths] = useState<number>(EMI_MONTHS[0]);

  function pick(group: (typeof GROUPS)[number], option: PhoneVariant) {
    const next = snapTo(all, now, group.choice, option[group.choice]);
    const others = GROUPS.filter((g) => g.choice !== group.choice && next[g.choice] !== now[g.choice]);
    setMoved(others.length ? `${group.show(next)} isn't sold with your other choices, so we switched to ${others.map((g) => `${g.show(next)}${g.choice === "color" ? "" : ` ${g.label === "RAM" ? "RAM" : "storage"}`}`).join(" and ")}.` : "");
    setNow(next);
    history.replaceState(null, "", `?variant=${next.id}`);
  }
  return (
    <div className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
      <div className="stage grid place-items-center rounded-2xl border border-line p-8 md:sticky md:top-(--below-header)" style={{ "--tint": now.color_hex } as React.CSSProperties}>
        <Picture src={imageInColor(phone.image_url, now.color_hex)} alt={`${name} in ${now.color}`} className="h-72 w-full drop-shadow-2xl md:h-[27rem]" />
      </div>
      <div className="card p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3"><h1>{name}</h1><LikeButton product={{ phone_id: phone.id }} name={name} liked={liked} className="shrink-0" /></div>
        <p className="mt-2 text-soft">{phone.screen_inches} inch {phone.screen}, {phone.refresh_hz} Hz</p>
        <div className="mt-5" aria-live="polite">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2"><span key={now.id} className="animate-fade text-4xl font-bold tracking-tight text-accent" data-testid="price">{money(now.price)}</span><StockBadge stock={now.stock} testid="stock" /></p>
        </div>
        <fieldset className="mt-4" data-testid="emi"><legend className="label">Or pay monthly, with no interest</legend>
          <div className="grid grid-cols-3 gap-2">{EMI_MONTHS.map((m) => <label key={m} className="relative rounded-xl border border-edge bg-mist px-3 py-2.5 transition-all duration-200 hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" className="sr-only" name="emi" checked={months === m} onChange={() => setMonths(m)} /><span className="block text-sm text-soft">{m} months</span><b className="font-semibold">{money(monthly(now.price, m))}</b></label>)}</div>
          <p className="mt-2 text-sm text-soft" aria-live="polite" data-testid="emi-note">About {money(monthly(now.price, months))} a month for {months} months. This is a preview; you pay the full price at checkout.</p>
        </fieldset>
        {GROUPS.map((group) => {
          const options = all.filter((v, i) => all.findIndex((o) => o[group.choice] === v[group.choice]) === i)
            .sort((a, b) => (group.choice === "color" ? a.id - b.id : Number(a[group.choice]) - Number(b[group.choice])));
          return (
            <fieldset key={group.choice} className="mt-5"><legend className="label">{group.label}</legend>
              <div className={`flex flex-wrap ${group.choice === "color" ? "gap-x-1 gap-y-2" : "gap-2"}`}>{options.map((v) => {
                const easy = fitsNow(all, now, group.choice, v[group.choice]), on = v[group.choice] === now[group.choice], title = easy ? undefined : "Picking this changes another choice";
                const radio = <input type="radio" className="sr-only" name={group.choice} checked={on} onChange={() => pick(group, v)} />;
                return group.choice === "color" ? (
                  <label key={v.id} title={title} className={`group relative grid w-21 justify-items-center gap-1.5 rounded-xl py-1.5 text-center text-sm leading-tight has-focus-visible:outline-3 has-focus-visible:outline-accent ${on ? "font-semibold" : "text-soft"}`}>
                    {radio}<span aria-hidden className={`size-10 rounded-full border border-ink/30 ring-offset-3 ring-offset-panel transition-all duration-200 group-hover:ring-2 ${on ? "" : "ring-edge"} ${easy ? "" : "opacity-60"}`} style={{ background: v.color_hex, boxShadow: on ? `0 0 0 3px var(--color-panel), 0 0 0 5px var(--color-accent), 0 0 22px 4px color-mix(in srgb, ${v.color_hex} 60%, white)` : undefined }} />{v.color}
                  </label>
                ) : (
                  <label key={v.id} className={`choice ${easy ? "" : "moves"}`} title={title}>
                    {radio}{group.show(v)}
                  </label>
                );
              })}</div>
            </fieldset>
          );
        })}
        <p role="status" className="mt-4 rounded-xl bg-accent-soft px-4 py-2.5 empty:hidden" data-testid="moved">{moved}</p>
        <div className="mt-6 grid gap-2.5">
          <AddButton key={now.id} product={{ variant_id: now.id }} stock={now.stock} className="btn min-h-13 w-full text-lg" />
          <CompareCheck id={phone.id} name={name} image_url={phone.image_url} />
        </div>
      </div>
    </div>
  );
}
