import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddButton } from "@/components/add-button";
import { BackLink, DashboardLink } from "@/components/back-link";
import { LikeButton } from "@/components/like-button";
import { Picture } from "@/components/picture";
import { ProductDetails } from "@/components/product-details";
import { StockBadge } from "@/components/stock-badge";
import { listAccessories, parseIds } from "@/lib/catalog";
import { money } from "@/lib/format";
import { myLikes } from "@/lib/wishlist";

type Props = { params: Promise<{ id: string }> };
const load = async (params: Props["params"]) => { const [id] = parseIds((await params).id); return id ? (await listAccessories({ id }))[0] : undefined; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await load(params);
  return a ? { title: a.name } : {};
}

export default async function AccessoryPage({ params }: Props) {
  const [a, likes] = await Promise.all([load(params), myLikes()]);
  if (!a) notFound();
  return (
    <div className="wrap grid grid-cols-1 gap-12 pt-4">
      <div><div className="mb-4 flex flex-wrap items-center gap-x-4"><DashboardLink /><BackLink otherwise={["/accessories", "accessories"]} /></div>
        <div className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <div className="stage grid place-items-center rounded-2xl border border-line p-8"><Picture src={a.image_url} alt={a.name} className="h-64 w-full drop-shadow-2xl md:h-80" /></div>
          <div className="card p-5 sm:p-7">
            <span className="badge">{a.category}</span>
            <div className="mt-3 flex items-start justify-between gap-3"><h1>{a.name}</h1><LikeButton product={{ accessory_id: a.id }} name={a.name} liked={likes.accessories.has(a.id)} className="shrink-0" /></div>
            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2"><span className="text-4xl font-bold tracking-tight text-accent" data-testid="price">{money(a.price)}</span><StockBadge stock={a.stock} testid="stock" /></p>
            <div className="mt-6"><AddButton product={{ accessory_id: a.id }} stock={a.stock} className="btn min-h-13 w-full text-lg" /></div>
          </div>
        </div>
      </div>
      <section aria-labelledby="specs"><h2 id="specs">Product details</h2><ProductDetails details={a} /></section>
      <section aria-labelledby="fits"><h2 id="fits">Fits {a.phones.length === 1 ? "1 phone" : `${a.phones.length} phones`}</h2>
        <ul className="mt-4 flex flex-wrap gap-2">{a.phones.map((p) => <li key={p.id}><Link className="choice" href={`/phones/${p.id}`}>{p.brand} {p.model}</Link></li>)}</ul>
      </section>
    </div>
  );
}
