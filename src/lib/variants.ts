import type { PhoneVariant } from "./types";

export type Choice = "color" | "ram_gb" | "storage_gb";
const CHOICES: Choice[] = ["color", "ram_gb", "storage_gb"];

/** The variant to show after picking one value. It always exists: other choices move only if they have to. */
export function snapTo(variants: PhoneVariant[], now: PhoneVariant, choice: Choice, value: string | number): PhoneVariant {
  const score = (v: PhoneVariant) => CHOICES.filter((c) => c !== choice && v[c] === now[c]).length * 2 + (v.stock > 0 ? 1 : 0);
  return variants.filter((v) => v[choice] === value).sort((a, b) => score(b) - score(a) || a.price - b.price)[0] ?? now;
}

/** True when the value can be picked without changing the other two choices. */
export const fitsNow = (variants: PhoneVariant[], now: PhoneVariant, choice: Choice, value: string | number) =>
  variants.some((v) => v[choice] === value && CHOICES.every((c) => c === choice || v[c] === now[c]));
