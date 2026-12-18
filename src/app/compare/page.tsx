import Link from "next/link";
import { DashboardLink } from "@/components/back-link";
import { ComparePicker, CompareSync } from "@/components/compare";
import { Picture } from "@/components/picture";
import { listPhones, parseIds, phonesByIds } from "@/lib/catalog";
import { best, compareHref, MAX_COMPARE } from "@/lib/compare";
import { money, tintOf } from "@/lib/format";
import type { PhoneWithVariants } from "@/lib/types";

export const metadata = { title: "Compare phones" };
type Row = { label: string; show: (p: PhoneWithVariants) => string; value?: (p: PhoneWithVariants) => number | null; wins?: "high" | "low" };
const most = (key: "ram_gb" | "storage_gb") => (p: PhoneWithVariants) => Math.max(...p.phone_variants.map((v) => v[key]));
const minPrice = (p: PhoneWithVariants) => p.phone_variants.filter((v) => v.stock > 0)[0]?.price ?? null;
const ROWS: Row[] = [
  { label: "Price from", show: (p) => { const m = minPrice(p); return m ? money(m) : "Sold out"; }, value: minPrice, wins: "low" },
  { label: "Processor", show: (p) => p.specs.find((s) => s.label === "Processor")?.value ?? "Not listed" },
  { label: "Screen", show: (p) => `${p.screen_inches} inch ${p.screen}` },
  { label: "Refresh rate", show: (p) => `${p.refresh_hz} Hz`, value: (p) => p.refresh_hz },
  { label: "Battery", show: (p) => `${p.battery_mah} mAh`, value: (p) => p.battery_mah },
  { label: "Main camera", show: (p) => `${p.camera_mp} MP`, value: (p) => p.camera_mp },
  { label: "All cameras", show: (p) => p.camera },
  { label: "Front camera", show: (p) => p.specs.find((s) => s.label === "Front Camera")?.value ?? "Not listed" },
  { label: "Most RAM", show: (p) => `${most("ram_gb")(p)} GB`, value: most("ram_gb") },
  { label: "Most storage", show: (p) => `${most("storage_gb")(p)} GB`, value: most("storage_gb") },
];

export default async function Compare({ searchParams }: { searchParams: Promise<{ ids?: string | string[] }> }) {
  const asked = parseIds([(await searchParams).ids].flat()[0]);
  const [found, all] = await Promise.all([phonesByIds(asked.slice(0, MAX_COMPARE)), listPhones({ q: "", brand: [], maxPrice: null, ram: [] })]);
  const phones = found.filter((p) => p.phone_variants.length), ids = phones.map((p) => p.id);
  const named = (p: { id: number; brand: string; model: string; image_url: string }) => ({ id: p.id, name: `${p.brand} ${p.model}`, image_url: p.image_url });
  return (
    <div className="wrap pt-4">
      <DashboardLink />
      <CompareSync shown={phones.map(named)} />
      <h1 className="mt-4">Compare phones</h1>
      {asked.length > MAX_COMPARE && <p role="alert" className="problem mt-4">You can compare 3 phones at most, so only the first 3 are shown.</p>}
      {ids.length < MAX_COMPARE && <div className="mt-5"><ComparePicker ids={ids} options={all.filter((p) => !ids.includes(p.id)).map(named)} /></div>}
      {phones.length > 0 ? (
        <>
          {phones.length > 1 && <p className="mt-5 flex items-center gap-2 text-sm text-soft"><span className="size-4 rounded border border-ok/40 bg-ok-soft" aria-hidden />Best in the row</p>}
          <table role="table" className="compare card mt-3" style={{ "--phones": phones.length } as React.CSSProperties}>
            <thead role="rowgroup">
              <tr role="row" className="pictures"><td role="cell" className="corner" />{phones.map((p) => <td role="cell" key={p.id}><div className="stage rounded-xl p-3" style={tintOf(p.image_url)}><Picture src={p.image_url} alt="" className="h-24 w-full sm:h-36" /></div></td>)}</tr>
              <tr role="row" className="names"><td role="cell" className="corner" />{phones.map((p) => (
                <th key={p.id} role="columnheader" scope="col"><Link href={`/phones/${p.id}`} className="block font-head font-bold underline-offset-4 hover:underline sm:text-lg">{p.brand} {p.model}</Link>
                  <Link className="link text-sm font-normal" href={compareHref(ids.filter((i) => i !== p.id))}>Remove<span className="sr-only"> {p.brand} {p.model}</span></Link></th>
              ))}</tr>
            </thead>
            <tbody role="rowgroup">{ROWS.map((r) => { const wins = r.value ? best(phones.map(r.value), r.wins ?? "high") : []; return (
              <tr role="row" key={r.label}><th role="rowheader" scope="row">{r.label}</th>{phones.map((p, i) => <td role="cell" key={p.id} data-best={wins[i] || undefined}>{r.show(p)}{wins[i] && <span className="sr-only"> best</span>}</td>)}</tr>
            ); })}</tbody>
          </table>
        </>
      ) : <div className="card mt-6 grid justify-items-center px-6 py-14 text-center"><h2>Nothing to compare yet</h2><p className="mt-2 max-w-sm text-soft">Choose up to 3 phones above, or press Compare on any phone card.</p><Link className="btn mt-5" href="/phones">See phones</Link></div>}
    </div>
  );
}
