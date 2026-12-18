import Link from "next/link";
import { LOW_STOCK, StockBadge } from "@/components/stock-badge";
import { requireAdmin } from "@/lib/auth";
import { listAccessories } from "@/lib/catalog";
import { money } from "@/lib/format";

export const metadata = { title: "Admin: accessories" };
export default async function AdminAccessories() {
  await requireAdmin("/admin/accessories");
  const accessories = await listAccessories();
  return (
    <><div className="flex flex-wrap items-center justify-between gap-4"><h1>Accessories</h1><Link className="btn" href="/admin/accessories/new">Add an accessory</Link></div>
      <div className="card relative mt-4 overflow-x-auto"><table className="sheet min-w-[38rem]"><thead><tr><th>Accessory</th><th>Category</th><th>Fits</th><th>Price</th><th>In stock</th></tr></thead>
        <tbody>{accessories.map((a) => <tr key={a.id}><td><Link className="link" href={`/admin/accessories/${a.id}`}>{a.name}</Link></td><td>{a.category}</td><td>{a.phones.length === 1 ? "1 phone" : `${a.phones.length} phones`}</td><td>{money(a.price)}</td><td>{a.stock > LOW_STOCK ? a.stock : <StockBadge stock={a.stock} />}</td></tr>)}</tbody></table></div></>
  );
}
