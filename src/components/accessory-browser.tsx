import Link from "next/link";
import { AUDIO_KINDS, audioKind } from "@/lib/audio";
import { accessoryCards, PAGE_SIZE, readShow } from "@/lib/catalog";
import { ACCESSORY_CATEGORIES } from "@/lib/types";
import { myLikes } from "@/lib/wishlist";
import { AccessoryCard } from "./accessory-card";
import { ShowMore } from "./show-more";

type Search = Record<string, string | string[] | undefined>;

/** The accessories with their filters. base is the page it stands on: "/?tab=accessories" or "/accessories". */
export async function AccessoryBrowser({ base, search }: { base: string; search: Search }) {
  const first = (key: string) => [search[key]].flat()[0];
  const kind = AUDIO_KINDS.find((k) => k === first("audio")) ?? null;
  const category = kind ? "Audio" : ACCESSORY_CATEGORIES.find((c) => c === first("category")) ?? null;
  const [all, likes] = await Promise.all([accessoryCards(category), myLikes()]);
  const wanted = kind ? all.filter((a) => audioKind(a.name) === kind) : [...all.filter((a) => a.category === "Audio"), ...all.filter((a) => a.category !== "Audio")];
  const shown = wanted.slice(0, readShow(search.show));
  const href = (more: Record<string, string>) => { const q = new URLSearchParams(more).toString(); return q ? `${base}${base.includes("?") ? "&" : "?"}${q}` : base; };
  const row = (label: string, chips: [text: string, href: string, on: boolean][]) =>
    <nav aria-label={label} className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-1"><span aria-hidden className="mr-1 w-18 shrink-0 text-sm font-semibold text-soft">{label}</span>{chips.map(([text, to, on]) => <Link key={text} href={to} scroll={false} aria-current={on ? "page" : undefined} className="choice shrink-0">{text}</Link>)}</nav>;
  return (
    <>
      <div className="mt-4 grid grid-cols-1 gap-2">
        {row("Category", [["All", href({}), !category], ...ACCESSORY_CATEGORIES.map((c): [string, string, boolean] => [c, href({ category: c }), c === category])])}
        {row("Audio type", [["All Audio", href({ category: "Audio" }), category === "Audio" && !kind], ...AUDIO_KINDS.map((k): [string, string, boolean] => [k, href({ category: "Audio", audio: k }), k === kind])])}
      </div>
      {shown.length ? <ul key={`${category}${kind}`} className="mt-5 grid animate-fade grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{shown.map((a) => <AccessoryCard key={a.id} accessory={a} phone_count={a.phone_count} liked={likes.accessories.has(a.id)} />)}</ul>
        : <p className="mt-8 text-lg text-soft">Nothing here yet. Try another type.</p>}
      {shown.length > 0 && <ShowMore shown={shown.length} total={wanted.length} step={PAGE_SIZE} />}
    </>
  );
}
