"use client";
import { DashboardLink } from "./back-link";
import { useReady } from "@/lib/ready";
import { useRef, useState, type FormEvent } from "react";
import { call } from "@/lib/client";
import { discountFor } from "@/lib/exchange";
import { money } from "@/lib/format";
import type { Cart, ExchangeOffer } from "@/lib/types";
import { ExchangePicker } from "./exchange-picker";
import { Spinner } from "./icons";
import { UseLocation } from "./use-location";

// Nothing is paid, so each tab only says what will happen. There are no card fields.
const ABOUT: Record<string, string> = { upi_test: "Pretends that a UPI app approved the payment. No app opens.", cod: "Pay in cash when the order arrives. This is a demo, so nothing is delivered.", declined_test: "Shows what happens when a bank says no. Your cart stays as it is." };

export function CheckoutForm({ cart, offers, name, methods }: { cart: Cart; offers: ExchangeOffer[]; name: string; methods: [string, string][] }) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false), ready = useReady();
  const [oldPhone, setOldPhone] = useState(""), [offer, setOffer] = useState<ExchangeOffer | null>(null), [method, setMethod] = useState(methods[0][0]);
  const city = useRef<HTMLInputElement>(null), pincode = useRef<HTMLInputElement>(null);
  const discount = discountFor(cart.cart_items, offer), total = cart.total - discount;
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (oldPhone && !offer) return setError("Choose the condition of your old phone, or pick \"No exchange\".");
    setBusy(true);
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const result = await call<{ order_id: number }>("/api/checkout", "POST", { ...form, exchange_offer: offer && { old_model: offer.old_model, condition: offer.condition }, expected_total: total });
    if (result.data) return window.location.assign(`/orders/${result.data.order_id}?placed=1`);
    setError(result.error);
    setBusy(false);
  }
  return (
    <form method="post" onSubmit={send} className="wrap pt-4">
      <DashboardLink /><h1 className="mt-4">Checkout</h1>
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="grid min-w-0 gap-5">
          <section className="card grid gap-4 p-5 sm:p-6 sm:grid-cols-2" aria-labelledby="address"><h2 id="address" className="sm:col-span-2">Shipping Address</h2>
            <label><span className="label">Full name</span><input className="field" name="full_name" defaultValue={name} autoComplete="name" required maxLength={80} /></label>
            <label><span className="label">Mobile number</span><input className="field" name="mobile" inputMode="numeric" autoComplete="tel-national" pattern="[6-9][0-9]{9}" title="10 digits, starting with 6, 7, 8 or 9" required /></label>
            <label className="sm:col-span-2"><span className="label">House number and street</span><input className="field" name="address" autoComplete="street-address" required minLength={8} maxLength={300} /></label>
            <UseLocation onFound={(found) => { if (found.city) city.current!.value = found.city; if (found.pincode) pincode.current!.value = found.pincode; }} />
            <label><span className="label">City</span><input className="field" name="city" ref={city} autoComplete="address-level2" required maxLength={80} /></label>
            <label><span className="label">Pincode</span><input className="field" name="pincode" ref={pincode} inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" title="6 digits" required /></label>
          </section>
          {offers.length > 0 && <ExchangePicker offers={offers} model={oldPhone} offer={offer} onChange={(model, next) => { setOldPhone(model); setOffer(next); setError(""); }} />}
          <section className="card p-5 sm:p-6" aria-labelledby="payment"><h2 id="payment">Payment</h2><p className="mt-1 text-soft">This is a demo store. No money is taken.</p>
            <fieldset className="mt-4"><legend className="sr-only">Payment method</legend>
              <div className="grid gap-1 rounded-xl bg-mist p-1 sm:grid-cols-3">{methods.map(([value, label]) => <label key={value} className="grid min-h-11 place-items-center rounded-lg px-3 py-2 text-center text-sm leading-tight font-medium text-soft hover:text-ink transition-colors has-checked:bg-accent has-checked:font-semibold has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" className="sr-only" name="payment_method" value={value} checked={method === value} onChange={() => setMethod(value)} />{label}</label>)}</div>
            </fieldset>
            <p className="mt-3 text-sm text-soft" aria-live="polite">{ABOUT[method]}</p>
          </section>
        </div>
        <section aria-labelledby="receipt" className="card p-5 sm:p-6 lg:sticky lg:top-(--below-header)"><h2 id="receipt">Price Breakdown</h2>
          <ul className="mt-4 grid gap-3">{cart.cart_items.map((i) => <li key={i.id} className="flex justify-between gap-4"><span>{i.name}{i.quantity > 1 && ` × ${i.quantity}`}<span className="block text-sm text-soft">{i.detail}</span></span><span>{money(i.price * i.quantity)}</span></li>)}</ul>
          <dl className="mt-4 grid gap-2 border-t border-line pt-4">
            <div className="flex justify-between gap-4"><dt className="text-soft">Subtotal</dt><dd>{money(cart.total)}</dd></div>
            <div className={`flex justify-between gap-4 ${offer ? "text-ok-dark" : ""}`}><dt className={offer ? "" : "text-soft"}>Exchange Discount{offer && <span className="block text-sm">{offer.old_model}, {offer.condition}</span>}</dt><dd data-testid="discount">{discount ? `−${money(discount)}` : money(0)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-soft">Delivery</dt><dd>Free</dd></div>
            <div className="mt-1 flex justify-between gap-4 border-t border-line pt-3 text-xl font-bold"><dt>Final Total</dt><dd data-testid="total">{money(total)}</dd></div>
          </dl>
          {error && <p role="alert" className="problem mt-4">{error}</p>}
          <button className="btn mt-5 min-h-13 w-full text-lg" disabled={busy || !ready}>{busy && <Spinner />}{busy ? "Placing order" : "Place order"}</button>
        </section>
      </div>
    </form>
  );
}
