"use client";
import { DashboardLink } from "./back-link";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call } from "@/lib/client";
import { imageInColor, money } from "@/lib/format";
import type { Cart } from "@/lib/types";
import { Icon, Spinner } from "./icons";
import { Picture } from "./picture";

export function CartView({ cart: first }: { cart: Cart }) {
  const router = useRouter();
  const [cart, setCart] = useState(first), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  async function change(path: string, method: string, body?: unknown) {
    setBusy(true);
    const { data, error } = await call<Cart & { message?: string | null }>(path, method, body);
    if (data) { setCart(data); router.refresh(); }
    setNote(error ?? data?.message ?? "");
    setBusy(false);
  }
  if (!cart.cart_items.length)
    return <div className="wrap pt-4"><DashboardLink /><div className="card mt-4 grid justify-items-center px-6 py-16 text-center"><span className="grid size-16 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="cart" className="size-7" /></span><h1 className="mt-4">Your cart is empty</h1><p className="mt-2 text-lg text-soft">Pick a phone and we&apos;ll show you what fits it.</p><Link className="btn mt-6" href="/phones">See phones</Link></div></div>;
  const blocked = cart.cart_items.some((i) => i.stock < i.quantity);
  return (
    <div className="wrap pt-4">
      <DashboardLink /><h1 className="mt-4 flex items-center gap-3">Cart{busy && <span className="text-accent"><Spinner /></span>}</h1>
      <p role="status" className="problem mt-4 empty:hidden">{note}</p>
      <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <ul className="card px-4 sm:px-5">{cart.cart_items.map((i) => (
          <li key={i.id} className="grid grid-cols-[4rem_1fr] gap-x-4 gap-y-3 border-b border-line py-5 last:border-0 sm:grid-cols-[5rem_1fr_auto]">
            <Picture src={imageInColor(i.image_url, i.color_hex)} alt="" className="size-16 rounded-xl sm:size-20 stage p-2" />
            <div>
              <p className="font-semibold">{i.phone_id ? <Link className="link" href={`/phones/${i.phone_id}?variant=${i.variant_id}`}>{i.name}</Link> : i.name}</p>
              <p className="text-sm text-soft">{i.detail}</p><p className="mt-1 font-semibold">{money(i.price)}</p>
              {i.stock < i.quantity && <p className="font-semibold text-bad">{i.stock ? `Only ${i.stock} left. Lower the quantity.` : "Sold out. Remove it to continue."}</p>}
            </div>
            <div className="flex items-center gap-2 max-sm:col-start-2">
              <button className="size-11 rounded-xl border border-edge text-xl hover:border-accent disabled:opacity-40" aria-label={`One less ${i.name}`} disabled={busy || i.quantity <= 1} onClick={() => change(`/api/cart/${i.id}`, "PATCH", { quantity: i.quantity - 1 })}>−</button>
              <span className="w-7 text-center font-semibold" aria-label={`Quantity of ${i.name}`}>{i.quantity}</span>
              <button className="size-11 rounded-xl border border-edge text-xl hover:border-accent disabled:opacity-40" aria-label={`One more ${i.name}`} title={i.quantity >= i.stock ? "That is all we have in stock" : undefined} disabled={busy || i.quantity >= i.stock} onClick={() => change(`/api/cart/${i.id}`, "PATCH", { quantity: i.quantity + 1 })}>+</button>
              <button className="link ml-auto min-h-11 sm:ml-3" disabled={busy} onClick={() => change(`/api/cart/${i.id}`, "DELETE")}>Remove<span className="sr-only"> {i.name}</span></button>
            </div>
          </li>
        ))}</ul>
        <div className="card p-5 lg:sticky lg:top-(--below-header)">
          <p className="flex justify-between text-xl font-semibold"><span>Total</span><span data-testid="total">{money(cart.total)}</span></p>
          <p className="mt-1 text-soft">Delivery is free.</p>
          {blocked ? <p className="mt-4 font-semibold text-bad">Fix the items marked in red to check out.</p> : <Link className="btn mt-4 w-full" href="/checkout">Check out</Link>}
        </div>
      </div>
    </div>
  );
}
