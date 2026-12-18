import type { Details } from "@/lib/types";

/** The part of the admin forms about what a shopper reads on the product page. */
export function DetailsFields({ details: d, example }: { details?: Details; example: string }) {
  return (
    <div className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6"><h2 className="sm:col-span-2">Product details</h2>
      <label><span className="label">Highlights</span><textarea className="field min-h-32" name="highlights" defaultValue={d?.highlights.join("\n")} /><span className="text-sm text-soft">One on each line. The first two also show on the card.</span></label>
      <label><span className="label">Specs</span><textarea className="field min-h-32" name="specs" defaultValue={d?.specs.map((s) => `${s.label}: ${s.value}`).join("\n")} placeholder={example} /><span className="text-sm text-soft">One on each line, like {example}</span></label>
      <label><span className="label">In the box</span><input className="field" name="in_the_box" defaultValue={d?.in_the_box} maxLength={300} /></label>
      <label><span className="label">Warranty</span><input className="field" name="warranty" defaultValue={d?.warranty} maxLength={160} /></label>
    </div>
  );
}
const lines = (text: unknown) => String(text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
/** Turns the text of the form into the fields of the API. A spec line without a colon is refused by the server. */
export const readDetails = (form: FormData) => ({
  highlights: lines(form.get("highlights")), in_the_box: String(form.get("in_the_box") ?? ""), warranty: String(form.get("warranty") ?? ""),
  specs: lines(form.get("specs")).map((l) => { const at = l.indexOf(":"); return at < 0 ? { label: l, value: "" } : { label: l.slice(0, at).trim(), value: l.slice(at + 1).trim() }; }),
});
