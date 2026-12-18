import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardLink } from "@/components/back-link";
import { Picture } from "@/components/picture";
import { requireUser } from "@/lib/auth";
import { getOrder } from "@/lib/cart";
import { parseIds } from "@/lib/catalog";
import { day, money } from "@/lib/format";

export const metadata = { title: "Order" };
export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const [order_id] = parseIds(id);
  const order = order_id ? await getOrder(user.id, order_id) : null;
  if (!order) notFound();
  return (
    <div className="wrap max-w-3xl pt-4">
      <div className="mb-4"><DashboardLink /></div>
      {(await searchParams).placed && <p role="status" className="mb-6 rounded-xl bg-ok-soft p-4 text-lg font-semibold text-ok-dark">Order placed. Thank you!</p>}
      <h1>Order {order.id}</h1><p className="mt-2 text-soft">{day(order.created_at)}, {order.payment_method}</p>
      <div className="card mt-5 px-5 pb-5"><ul>{order.order_items.map((i) => (
        <li key={i.id} className="flex items-center gap-4 border-b border-line py-4"><Picture src={i.image_url} alt="" className="size-18 shrink-0 stage rounded-xl p-2" /><div className="grow"><p className="font-semibold">{i.name}</p>{i.phone_id && <Link className="link text-sm" href={`/phones/${i.phone_id}#reviews`}>Write a review</Link>}<p className="text-soft">{i.detail}</p><p className="text-soft">{i.quantity} × {money(i.unit_price)}</p></div><p>{money(i.unit_price * i.quantity)}</p></li>
      ))}</ul>
      {order.exchange_old_model && <p className="mt-4 flex justify-between gap-4 text-ok-dark"><span>Exchange: {order.exchange_old_model}, {order.exchange_condition}</span><span>−{money(order.exchange_discount)}</span></p>}
      <p className="mt-4 flex justify-between text-xl font-semibold"><span>Total</span><span>{money(order.total)}</span></p></div>
      <h2 className="mt-8">Shipping Address</h2><p className="card mt-3 p-5">{order.full_name}<br />{order.address}<br />{order.city} {order.pincode}<br />{order.mobile}</p>
      <Link className="link mt-8 inline-block" href="/orders">All your orders</Link>
    </div>
  );
}
