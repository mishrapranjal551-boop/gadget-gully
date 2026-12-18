import { listAllOrders } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { adminNumbers } from "@/lib/cards";
import { day, money } from "@/lib/format";

export const metadata = { title: "Admin: dashboard" };
export default async function AdminOrders() {
  await requireAdmin("/admin");
  const [orders, numbers] = await Promise.all([listAllOrders(), adminNumbers()]);
  const cards = [["Total Phones", numbers.phones, "models in the shop"], ["Total Orders", numbers.orders, "since the shop opened"], ["Low Stock Alerts", numbers.low_stock, `phone variants and accessories with 5 or fewer left, ${numbers.sold_out} of them out of stock`]] as const;
  return (
    <><h1>Dashboard</h1>
      <dl className="mt-5 grid gap-3 sm:grid-cols-3 sm:gap-5">{cards.map(([label, number, about], i) => <div key={label} className={`card lift p-5 ${i === 2 && number ? "border-warn-dark/50! bg-warn-soft!" : ""}`}><dt className="font-medium text-soft">{label}</dt><dd className="mt-1"><span className="block text-3xl font-bold" data-testid="kpi">{number}</span><span className="text-sm text-soft">{about}</span></dd></div>)}</dl>
      <h2 className="mt-9">Orders</h2>
      {!orders.length ? <p className="card mt-4 p-6 text-soft">No orders yet. They appear here when a shopper checks out.</p> : (
        <div className="card relative mt-4 overflow-x-auto"><table className="sheet min-w-[46rem]"><thead><tr><th>Order</th><th>Shopper</th><th>Items</th><th>Deliver to</th><th>Total</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.id}><td>{o.id}<br /><span className="whitespace-nowrap text-soft">{day(o.created_at)}</span></td><td>{o.user_name}<br /><span className="text-soft">{o.user_email}</span></td>
              <td><ul>{o.order_items.map((i) => <li key={i.id}>{i.quantity} × {i.name}<span className="block text-sm text-soft">{i.detail}</span></li>)}</ul></td>
              <td>{o.full_name}, {o.mobile}<br />{o.address}, {o.city} {o.pincode}</td><td>{money(o.total)}<br /><span className="text-sm text-soft">{o.payment_method}{o.exchange_old_model && <><br />Exchange: {o.exchange_old_model}, {o.exchange_condition}, −{money(o.exchange_discount)}</>}</span></td></tr>
          ))}</tbody></table></div>
      )}</>
  );
}
