"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { money } from "@/lib/format";
import { useSearching } from "@/lib/searching";
import { Icon, Spinner } from "./icons";

/** Every change goes straight into the address, so a filtered list can be shared or reloaded. The search words come from the navbar. */
export function Filters({ brands, rams, count, children }: { brands: string[]; rams: number[]; count: number; children: ReactNode }) {
  const router = useRouter(), params = useSearchParams(), current = params.toString();
  const form = useRef<HTMLFormElement>(null), sent = useRef(current), timer = useRef<number>(undefined);
  const [version, setVersion] = useState(0), [open, setOpen] = useState(false), [moving, start] = useTransition(), searching = useSearching(), pending = moving || searching;

  // The address changed some other way (back button, search, a removed chip), so show its values in the boxes.
  useEffect(() => { if (current !== sent.current) { sent.current = current; setVersion((v) => v + 1); } }, [current]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (next: URLSearchParams) => start(() => router.replace(next.size ? `/phones?${next}` : "/phones", { scroll: false }));
  function apply() {
    window.clearTimeout(timer.current);
    if (!form.current) return;
    const next = new URLSearchParams(), q = new URLSearchParams(window.location.search).get("q");
    if (q) next.set("q", q);
    for (const [name, value] of new FormData(form.current)) {
      const text = String(value).trim();
      if (text && (name !== "maxPrice" || /^\d{1,9}$/.test(text))) next.append(name, text);
    }
    sent.current = next.toString();
    go(next);
  }
  const soon = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(apply, 300); };
  const without = (name: string, value: string) => { window.clearTimeout(timer.current); const next = new URLSearchParams(params); next.delete(name, value); next.delete("show"); go(next); };
  const on = [...params].filter(([name, value]) => value && ["q", "brand", "ram", "maxPrice"].includes(name))
    .map(([name, value]) => ({ name, value, text: name === "q" ? `“${value}”` : name === "ram" ? `${value} GB RAM` : name === "maxPrice" && Number(value) ? `Up to ${money(Number(value))}` : value }));
  const check = "flex min-h-10 items-center gap-2.5", box = "size-5 accent-accent";
  return (
    <div className="mt-5 grid items-start gap-6 lg:grid-cols-[15rem_1fr] lg:gap-8">
      <form key={version} ref={form} onSubmit={(e) => { e.preventDefault(); apply(); }} onChange={soon} aria-label="Filters" className="lg:rounded-2xl lg:border lg:border-line lg:bg-panel lg:p-5">
        <button type="button" className="btn btn-line w-full lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Hide filters" : "Show filters"}<Icon name="down" className={`size-4 ${open ? "rotate-180" : ""}`} /></button>
        <div className={`${open ? "grid" : "hidden"} gap-5 max-lg:mt-3 max-lg:rounded-2xl max-lg:border max-lg:border-line max-lg:bg-panel max-lg:p-5 lg:grid`}>
          <label><span className="label">Highest price in ₹</span><input className="field" name="maxPrice" inputMode="numeric" defaultValue={params.get("maxPrice") ?? ""} placeholder="30000" /></label>
          <fieldset><legend className="label">RAM</legend><div className="grid grid-cols-2 gap-x-4">{rams.map((r) => <label key={r} className={check}><input type="checkbox" className={box} name="ram" value={r} defaultChecked={params.getAll("ram").includes(String(r))} />{r} GB</label>)}</div></fieldset>
          <fieldset><legend className="label">Brand</legend><div className="grid grid-cols-2 gap-x-4 lg:grid-cols-1">{brands.map((b) => <label key={b} className={check}><input type="checkbox" className={box} name="brand" value={b} defaultChecked={params.getAll("brand").includes(b)} />{b}</label>)}</div></fieldset>
        </div>
      </form>
      <section aria-label="Results" aria-busy={pending}>
        <div className="mb-4 flex min-h-11 flex-wrap items-center gap-2">
          <p role="status" className="mr-2 font-medium text-soft" data-testid="result-count">{count === 1 ? "1 phone" : `${count} phones`}</p>
          {on.map((f) => <button key={`${f.name}${f.value}`} type="button" aria-label={`Remove filter ${f.text}`} onClick={() => without(f.name, f.value)} className="inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full bg-accent-soft pr-2.5 pl-3.5 text-sm font-medium text-accent hover:bg-line" data-testid="active-filter"><span className="truncate">{f.text}</span><Icon name="close" className="size-3.5" /></button>)}
          {on.length > 0 && <button type="button" className="link min-h-9 px-1 text-sm font-medium" onClick={() => { window.clearTimeout(timer.current); go(new URLSearchParams()); }}>Clear all</button>}
          {pending && <span className="text-accent"><Spinner /></span>}
        </div>
        {pending && <div aria-hidden className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="card grid gap-3 p-3 sm:p-4"><div className="skeleton h-44 sm:h-52" /><div className="skeleton h-5 w-1/2" /><div className="skeleton h-6 w-4/5" /><div className="skeleton h-6 w-3/5" /><div className="skeleton h-11" /></div>)}</div>}
        <div hidden={pending}>{children}</div>
      </section>
    </div>
  );
}
