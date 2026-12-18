import Link from "next/link";
import { LOW_STOCK } from "@/components/stock-badge";
import { requireAdmin } from "@/lib/auth";
import { listPhones, phonesByIds } from "@/lib/catalog";
import { money } from "@/lib/format";

export const metadata = { title: "Admin: phones" };
export default async function AdminPhones() {
  await requireAdmin("/admin/phones");
  const cards = await listPhones({ q: "", brand: [], maxPrice: null, ram: [] });
  const phones = await phonesByIds(cards.map((c) => c.id));
  return (
    <><div className="flex flex-wrap items-center justify-between gap-4"><h1>Phones</h1><Link className="btn" href="/admin/phones/new">Add a phone</Link></div>
      <div className="card relative mt-4 overflow-x-auto"><table className="sheet min-w-[34rem]"><thead><tr><th>Phone</th><th>Variants</th><th>Prices</th><th>In stock</th></tr></thead>
        <tbody>{phones.map((p) => { const prices = p.phone_variants.map((v) => v.price), low = Math.min(...prices), high = Math.max(...prices), low_stock = p.phone_variants.filter((v) => v.stock <= LOW_STOCK).length; return (
          <tr key={p.id}><td><Link className="link" href={`/admin/phones/${p.id}`}>{p.brand} {p.model}</Link></td><td>{prices.length}</td><td>{low === high ? money(low) : `${money(low)} to ${money(high)}`}</td><td><span className="mr-3">{p.phone_variants.reduce((n, v) => n + v.stock, 0)}</span>{low_stock > 0 && <span className="badge badge-warn">{low_stock} {low_stock === 1 ? "variant" : "variants"} low</span>}</td></tr>
        ); })}</tbody></table></div></>
  );
}
