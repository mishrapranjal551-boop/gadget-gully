/** Chooses the few products a question is about, so the whole store is never sent to the AI. */
import { audioKind } from "./audio";
import type { Accessory, Details, Phone, PhoneVariant } from "./types";

export const MAX_PHONES = 10, MAX_ACCESSORIES = 12;
type P = Phone & Details & { phone_variants: PhoneVariant[] };
type A = Accessory & { phone_ids: number[] };

/** The highest price a question names, such as "under 60k" or "below ₹20,000". */
export function limitIn(question: string) {
  const m = question.match(/(?:under|below|within|up ?to|less than|at most|budget(?: of| is)?|max(?:imum)?)\s*(?:of\s*)?(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/i);
  return m ? Number(m[1].replaceAll(",", "")) * (m[2] ? 1000 : 1) : null;
}

const cheapest = (p: P) => Math.min(...p.phone_variants.map((v) => v.price));
/** What the list is sorted by, so the AI can say "biggest" or "cheapest" only when the list really shows it. */
const TOPICS: { words: RegExp; text: string; value: (p: P) => number }[] = [
  { words: /batter|backup|mah/i, text: "biggest battery first", value: (p) => p.battery_mah },
  { words: /camera|photo|picture|selfie|megapixel|\bmp\b/i, text: "highest main camera MP first", value: (p) => p.camera_mp },
  { words: /gam(e|ing)|\bram\b|fast(est)? phone|performance/i, text: "most RAM first", value: (p) => Math.max(...p.phone_variants.map((v) => v.ram_gb)) * 1000 + p.refresh_hz },
  { words: /compact|small|one hand/i, text: "smallest screen first", value: (p) => -p.screen_inches },
  { words: /big(gest)? screen|large(st)? screen|big(gest)? display/i, text: "biggest screen first", value: (p) => p.screen_inches },
  { words: /storage/i, text: "most storage first", value: (p) => Math.max(...p.phone_variants.map((v) => v.storage_gb)) },
  { words: /expensive|premium|flagship/i, text: "highest price first", value: (p) => cheapest(p) },
  { words: /cheap|lowest|budget phone|affordable|least/i, text: "lowest price first", value: (p) => -cheapest(p) },
];
const KINDS: { words: RegExp; is: (a: A) => boolean }[] = [
  { words: /\b(case|cover)s?\b/i, is: (a) => a.category === "Case" },
  { words: /glass|guard|protector|tempered/i, is: (a) => a.category === "Screen Guard" },
  { words: /charger|adapter|adaptor|\bgan\b/i, is: (a) => a.category === "Charger" },
  { words: /earbud|earphone|headphone|\bbuds\b|\banc\b|\btws\b|noise cancel/i, is: (a) => a.category === "Audio" && audioKind(a.name) === "Earbuds" },
  { words: /speaker/i, is: (a) => a.category === "Audio" && audioKind(a.name) === "Speakers" },
  { words: /sound ?bar|home theat|surround/i, is: (a) => a.category === "Audio" && audioKind(a.name) === "Home Theatre" },
  { words: /\baudio\b|music/i, is: (a) => a.category === "Audio" },
  { words: /accessor/i, is: () => true },
];

/** "Is there an Apple phone under ₹10,000?" when there is none: the store's data answers that exactly, without the AI. */
export function noneWithin<Phones extends P>(question: string, phones: Phones[]) {
  const limit = limitIn(question), has = (word: string) => new RegExp(`\\b${word}\\b`, "i").test(question);
  if (limit === null || KINDS.some((k) => k.words.test(question))) return null;
  const brands = [...new Set(phones.map((p) => p.brand))].filter(has);
  if (!brands.length && !/\b(phone|mobile|smartphone)s?\b/i.test(question)) return null;
  const wanted = phones.filter((p) => !brands.length || brands.includes(p.brand)).sort((a, b) => cheapest(a) - cheapest(b));
  return wanted.length && cheapest(wanted[0]) > limit ? { limit, brands, closest: wanted[0] } : null;
}

/** named holds the products the question names. They always come first. */
export function shortlist<Phones extends P, Accessories extends A>(question: string, phones: Phones[], accessories: Accessories[], named: { phones: Set<number>; accessories: Set<number> }) {
  const limit = limitIn(question), topic = TOPICS.find((t) => t.words.test(question));
  const words = new Set(question.toLowerCase().match(/[a-z0-9+]+/g) ?? []), ram = Number(question.match(/(\d{1,2})\s*gb ram/i)?.[1] ?? 0);
  const hits = (text: string) => (text.toLowerCase().match(/[a-z0-9+]+/g) ?? []).filter((w) => w.length > 1 && words.has(w)).length;
  const affordable = (p: P) => p.phone_variants.filter((v) => limit === null || v.price <= limit);
  // Without a topic: the best phone for the money, or the most popular order of the store.
  const value = topic?.value ?? (limit === null ? () => 0 : (p: P) => Math.max(0, ...affordable(p).map((v) => v.price)));
  const score = (p: P) => (named.phones.has(p.id) ? 1000 : 0) + hits(`${p.brand} ${p.model}`) * 50 - (affordable(p).length ? 0 : 400) - (ram && !p.phone_variants.some((v) => v.ram_gb === ram) ? 200 : 0);
  const chosen = [...phones].sort((a, b) => score(b) - score(a) || value(b) - value(a) || a.id - b.id).slice(0, MAX_PHONES);

  const kinds = KINDS.filter((k) => k.words.test(question));
  const fitting = (a: A) => !named.phones.size || a.phone_ids.some((id) => named.phones.has(id));
  const extras = accessories.filter((a) => named.accessories.has(a.id) || (kinds.some((k) => k.is(a)) && fitting(a) && (limit === null || a.price <= limit)));
  const cheap = /cheap|lowest|affordable/i.test(question);
  const rank = (a: A) => (named.accessories.has(a.id) ? 1000 : 0) + hits(`${a.name} ${a.highlights.join(" ")}`) * 10 + (named.phones.size && a.phone_ids.length === 1 ? 5 : 0);
  return {
    phones: chosen,
    accessories: extras.sort((a, b) => (cheap ? a.price - b.price : 0) || rank(b) - rank(a) || (limit === null ? 0 : b.price - a.price) || a.id - b.id).slice(0, MAX_ACCESSORIES),
    sorted_by: topic?.text ?? (limit === null ? "no special order" : "highest price within the limit first"),
  };
}
