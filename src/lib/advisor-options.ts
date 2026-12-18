/** The only answers a shopper can give, so no free text ever reaches the AI. min is used only where there is no upper limit. */
export const BUDGETS = {
  under_25k: { label: "Under ₹25k", min: 0, max: 25_000 },
  "25k_50k": { label: "₹25k-₹50k", min: 0, max: 50_000 },
  "50k_80k": { label: "₹50k-₹80k", min: 0, max: 80_000 },
  over_80k: { label: "₹80k+", min: 80_000, max: null },
} as const;
export const MAIN_USES = { photography: "Photography", gaming: "Gaming & Performance", battery: "All-Day Battery", compact: "Everyday Compact" } as const;
export const REFINERS = { cheaper: "Cheaper options", battery: "Bigger battery" } as const;
export type Budget = keyof typeof BUDGETS;
export type MainUse = keyof typeof MAIN_USES;
export type Refiner = keyof typeof REFINERS;
