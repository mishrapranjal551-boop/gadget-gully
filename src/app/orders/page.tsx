import Link from "next/link";
import { DashboardLink } from "@/components/back-link";
import { requireUser } from "@/lib/auth";
import { listOrders } from "@/lib/cart";
import { day, money } from "@/lib/format";

export const metadata = { title: "Your orders" };
export default async function Orders() {
  const user = await requireUser("/orders");
  const orders = await listOrders(user.id);
  return (
    <div className="wrap max-w-4xl pt-4"><DashboardLink /><h1 className="mt-4">Your orders</h1>
      {!orders.length && <><p className="mt-3 text-lg">You haven&apos;t ordered anything yet.</p><Link className="btn mt-6" href="/phones">See phones</Link></>}
      <ul className="mt-5 grid gap-3">{orders.map((o) => (
        <li key={o.id} className="card lift flex flex-wrap justify-between gap-x-8 gap-y-1 p-5">
          <div><Link className="link font-semibold" href={`/orders/${o.id}`}>Order {o.id}</Link><p className="text-soft">{o.order_items.map((i) => i.name).join(", ")}</p></div>
          <p className="sm:text-right"><b>{money(o.total)}</b><br /><span className="text-soft">{day(o.created_at)}</span></p>
        </li>
      ))}</ul>
    </div>
  );
}
