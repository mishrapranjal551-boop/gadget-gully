export const MAX_COMPARE = 3;
export const compareHref = (ids: number[]) => `/compare?ids=${ids.join(",")}`;

/** Which values are best in a row. None, if there is nothing to choose between. */
export function best(values: (number | null)[], wins: "high" | "low") {
  const real = values.filter((v) => v !== null);
  if (real.length < 2 || new Set(real).size < 2) return values.map(() => false);
  const top = wins === "high" ? Math.max(...real) : Math.min(...real);
  return values.map((v) => v === top);
}
