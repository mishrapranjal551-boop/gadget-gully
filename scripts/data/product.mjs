/** Every accessory is made here, so one with a missing field stops the seed instead of reaching the store. */
export function product({ name, category, color, price, stock, fits, drawing, highlights, specs, in_the_box, warranty }) {
  const p = { name, category, color, price, stock, fits, drawing, in_the_box, warranty,
    highlights: highlights.filter(Boolean), specs: Object.entries(specs).map(([label, value]) => ({ label, value })) };
  const missing = Object.entries(p).filter(([, value]) => value === undefined || value.length === 0).map(([key]) => key);
  if (missing.length || !/^[0-9a-f]{6}$/.test(color) || !(price > 0) || !(stock >= 0) || p.specs.some((s) => !s.value))
    throw new Error(`Check ${name}: ${missing.join(", ") || "color, price, stock or specs"}.`);
  return p;
}
