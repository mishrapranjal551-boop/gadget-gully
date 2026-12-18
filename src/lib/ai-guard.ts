/** Checks made on every sentence the AI writes, before a shopper can see it. */
const numbers = (text: string) => text.replace(/(\d),(?=\d)/g, "$1").match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
const CONTACT = /https?:|www\.|\S@\S|\b[a-z0-9-]+\.(com|in|net|org|io|shop)\b|\bwhatsapp\b|\btelegram\b|\b(coupon|promo) code\b/i;
const OTHER_BRANDS = ["motorola", "moto", "vivo", "iqoo", "oppo", "realme", "poco", "huawei", "nokia", "sony", "lava", "micromax", "tecno", "infinix", "asus", "lenovo", "htc", "blackberry", "fairphone"];

/**
 * Returns what is wrong with the text, or null when it is fine.
 * facts is the store data the AI was given: any number or other brand in the text must come from it.
 */
export function problemWith(text: string, facts: unknown, maxLength: number): string | null {
  const given = JSON.stringify(facts), known = new Set(numbers(given));
  if (!text.trim()) return "empty";
  if (text.length > maxLength) return "too long";
  if (CONTACT.test(text)) return "contains a link, contact or code";
  const invented = numbers(text).find((n) => !known.has(n));
  if (invented !== undefined) return `number not in the store data: ${invented}`;
  const brand = OTHER_BRANDS.find((b) => new RegExp(`\\b${b}\\b`, "i").test(text) && !new RegExp(`\\b${b}\\b`, "i").test(given));
  return brand ? `brand we don't sell: ${brand}` : null;
}

/** A product in the store. names are the ways a text can call it. */
export type Known = { key: string; names: string[]; prices: number[]; battery_mah?: number };

/** Which products a text names, and where. "iPhone 16 Pro" never counts as "iPhone 16". */
export function mentions(text: string, products: Known[]) {
  const all = products.flatMap((p) => p.names.map((name) => ({ name, p }))).sort((a, b) => b.name.length - a.name.length);
  const found: { at: number; p: Known }[] = [];
  let rest = text;
  for (const { name, p } of all) {
    rest = rest.replace(new RegExp(`(?<!\\w)${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\w)`, "gi"), (hit, at: number) => { found.push({ at, p }); return "\0".repeat(hit.length); });
  }
  return found.sort((a, b) => a.at - b.at);
}

/** Removes "under ₹20,000" and the like when the shopper named that amount. A bare "it costs ₹100" stays and is checked. */
export function withoutLimits(text: string, question: string) {
  const asked = new Set([...question.replace(/(\d),(?=\d)/g, "$1").matchAll(/(\d+(?:\.\d+)?)\s*(k\b)?/gi)].map(([, n, k]) => Number(n) * (k ? 1000 : 1)));
  return text.replace(/\b(under|below|over|above|within|up to|less than|more than|at most|at least|budget of)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)(\s*k\b)?/gi,
    (whole, word: string, n: string, k?: string) => (asked.has(Number(n.replaceAll(",", "")) * (k ? 1000 : 1)) ? word : whole));
}

/** Every price and battery size must belong to the product named next to it, so two phones can't swap prices. */
export function mixedUp(text: string, named: ReturnType<typeof mentions>, accessoryPrices: number[]): string | null {
  const owner = (at: number) => (named.filter((m) => m.at < at).at(-1) ?? named[0])?.p;
  for (const m of text.matchAll(/(?:₹|\brs\.?|\binr)\s*(\d[\d,]*)/gi)) {
    const price = Number(m[1].replaceAll(",", "")), p = owner(m.index);
    if (!p?.prices.includes(price) && !accessoryPrices.includes(price)) return `price ${price} does not belong to ${p?.key ?? "any product named"}`;
  }
  for (const m of text.matchAll(/(\d[\d,]*)\s*mah/gi)) {
    const p = owner(m.index);
    if (p && p.battery_mah !== Number(m[1].replaceAll(",", ""))) return `battery ${m[1]} does not belong to ${p.key}`;
  }
  return null;
}
