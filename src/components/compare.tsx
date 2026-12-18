"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { compareHref, MAX_COMPARE } from "@/lib/compare";
import { Icon } from "./icons";
import { Picture } from "./picture";
import { useToast } from "./toast";

type Item = { id: number; name: string; image_url?: string };
type Store = { items: Item[]; ready: boolean; full: boolean; toggle: (item: Item) => void; replace: (items: Item[]) => void };
const Context = createContext<Store>({ items: [], ready: false, full: false, toggle() {}, replace() {} });
const KEY = "gg-compare";
const read = (): Item[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((i) => Number.isInteger(i?.id) && typeof i?.name === "string").slice(0, MAX_COMPARE) : [];
  } catch { return []; }
};

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]), [ready, setReady] = useState(false), [full, setFull] = useState(false);
  const path = usePathname(), toast = useToast();
  useEffect(() => { setItems(read()); setReady(true); }, []);
  useEffect(() => setFull(false), [path]);
  const replace = (next: Item[]) => {
    setItems(next);
    setFull(false);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Storage is off: the list lasts until reload. */ }
  };
  const toggle = (item: Item) => {
    if (items.some((i) => i.id === item.id)) replace(items.filter((i) => i.id !== item.id));
    else if (items.length >= MAX_COMPARE) setFull(true);
    else { replace([...items, item]); toast({ text: "Added to compare" }); }
  };
  const showBar = items.length > 0 && !/^\/(compare|cart|checkout|orders|admin|login|signup)/.test(path);
  return (
    <Context value={{ items, ready, full, toggle, replace }}>
      {children}
      {showBar && (
        <aside aria-label="Phones to compare" className="pointer-events-none sticky bottom-3 z-30 animate-rise px-3">
          <div className="pointer-events-auto mx-auto max-w-2xl rounded-2xl border border-accent bg-black p-3 shadow-lift">
            {full && <p role="alert" className="mb-2 rounded-lg bg-warn-soft px-3 py-2 text-sm font-medium text-warn-dark">You can compare 3 phones at most. Remove one to add another.</p>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <ul className="flex gap-2">{items.map((i) => (
                <li key={i.id} className="relative"><Picture src={i.image_url ?? "/images/placeholder.svg"} alt={i.name} className="size-12 stage rounded-lg p-1" />
                  <button aria-label={`Remove ${i.name} from compare`} title={i.name} onClick={() => toggle(i)} className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border border-edge bg-mist text-soft hover:text-bad"><Icon name="close" className="size-3" /></button></li>
              ))}</ul>
              <p className="font-medium" data-testid="compare-count">{items.length}/{MAX_COMPARE} selected</p>
              <div className="ml-auto flex items-center gap-1"><button className="min-h-11 rounded-xl px-3 font-medium text-soft hover:bg-mist" onClick={() => replace([])}>Clear</button><Link className="btn font-bold" href={compareHref(items.map((i) => i.id))}>Compare Now</Link></div>
            </div>
          </div>
        </aside>
      )}
    </Context>
  );
}

/** How many phones are chosen, for the navbar. */
export function CompareCount() {
  const { items } = useContext(Context);
  return <span key={items.length} className={`count ${items.length ? "animate-pop" : ""}`} data-testid="compare-badge">{items.length}/{MAX_COMPARE}</span>;
}

export function CompareCheck({ id, name, image_url, className = "" }: Item & { className?: string }) {
  const { items, toggle } = useContext(Context), on = items.some((i) => i.id === id);
  return (
    <label className={`relative inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-all duration-200 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${on ? "border-accent bg-accent text-on-accent shadow-lg shadow-orange-500/20" : "border-edge bg-mist hover:border-accent hover:text-accent"} ${className}`}>
      <input type="checkbox" className="absolute inset-0 size-full cursor-pointer opacity-0" checked={on} onChange={() => toggle({ id, name, image_url })} aria-label={`Compare ${name}`} />
      <Icon name={on ? "check" : "plus"} className="size-4" />{on ? "Added" : "Compare"}
    </label>
  );
}

/** Keeps the saved list and the address of /compare the same. */
export function CompareSync({ shown }: { shown: Item[] }) {
  const { items, ready, replace } = useContext(Context);
  const router = useRouter(), inUrl = useSearchParams().has("ids");
  const key = shown.map((i) => i.id).join();
  useEffect(() => {
    if (!ready) return;
    if (inUrl) { if (key !== items.map((i) => i.id).join()) replace(shown); }
    else if (items.length) router.replace(compareHref(items.map((i) => i.id)));
    // Only the address decides, so later changes to the saved list must not run this again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, inUrl, key]);
  return null;
}

export function ComparePicker({ ids, options }: { ids: number[]; options: Item[] }) {
  const router = useRouter();
  return (
    <label className="block max-w-xs"><span className="label">Add a phone</span>
      <select className="field" value="" onChange={(e) => router.push(compareHref([...ids, Number(e.target.value)]))}>
        <option value="" disabled>Choose a phone</option>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </label>
  );
}
