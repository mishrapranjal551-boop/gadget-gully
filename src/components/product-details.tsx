import type { Details } from "@/lib/types";
import { Icon } from "./icons";

/** Highlights, specs, what is in the box and the warranty. Something the admin has not filled in says so. */
export function ProductDetails({ details: d, rows = [] }: { details: Details; rows?: [label: string, value: string][] }) {
  const all = [...rows, ...d.specs.map((s): [string, string] => [s.label, s.value]), ["In the Box", d.in_the_box || "Not listed"], ["Warranty", d.warranty || "Not listed"]];
  return (
    <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_20rem]">
      <div className="card overflow-hidden"><table className="sheet" data-testid="specs"><tbody>{all.map(([label, value]) => <tr key={label}><th scope="row" className="w-32 font-normal text-soft sm:w-48">{label}</th><td>{value}</td></tr>)}</tbody></table></div>
      {d.highlights.length > 0 && <div className="card p-5 max-lg:order-first" data-testid="highlights"><h3 className="text-lg">Highlights</h3><ul className="mt-3 grid gap-2">{d.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-accent"><Icon name="check" /></span>{h}</li>)}</ul></div>}
    </div>
  );
}
