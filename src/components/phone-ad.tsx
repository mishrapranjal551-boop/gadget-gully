import Link from "next/link";
import { EMI_MONTHS, monthly } from "@/lib/emi";
import { colorOf, money, tintOf } from "@/lib/format";
import type { ExchangeOffer, PhoneCard } from "@/lib/types";
import { Icon } from "./icons";
import { Picture } from "./picture";

/** How far a picture's color is from grey. */
function colorfulness(image_url: string) {
  const hex = colorOf(image_url);
  if (!hex) return 0;
  const parts = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return Math.max(...parts) - Math.min(...parts);
}
/** The ad shows one of the 5 most colorful phones in stock, a different one each day. */
export function phoneOfTheDay(phones: PhoneCard[]) {
  const best = phones.filter((p) => p.min_price && colorOf(p.image_url)).sort((a, b) => colorfulness(b.image_url) - colorfulness(a.image_url)).slice(0, 5);
  return best[Math.floor(Date.now() / 86_400_000) % best.length];
}

/** Every figure comes from the database: the lowest price in stock, its EMI and the best exchange offer. */
export function PhoneAd({ phone: p, offers }: { phone: PhoneCard; offers: ExchangeOffer[] }) {
  const price = p.min_price!, months = Math.max(...EMI_MONTHS), exchange = Math.min(price, Math.max(0, ...offers.map((o) => o.discount)));
  const points = [`${money(monthly(price, months))} a month for ${months} months, no interest`, ...(exchange ? [`Up to ${money(exchange)} off with your old phone`] : []), `${p.camera_mp} MP camera, ${p.battery_mah} mAh battery`];
  return (
    <section aria-labelledby="ad" data-testid="phone-ad" className="grid grid-cols-[1fr_8.500rem] items-center gap-3 overflow-hidden rounded-2xl border border-accent/60 bg-panel pl-5 sm:grid-cols-[1fr_15rem] sm:pl-8">
      <div className="py-6">
        <p className="font-semibold text-accent">Phone of the day</p>
        <h2 id="ad" className="mt-1 text-3xl font-extrabold sm:text-4xl">{p.brand} {p.model}</h2>
        <p className="mt-2 text-soft">From <b className="text-2xl text-ink">{money(price)}</b></p>
        <ul className="mt-3 grid gap-1.5 text-sm">{points.map((t) => <li key={t} className="flex gap-2"><span className="text-ok"><Icon name="check" className="size-5" /></span>{t}</li>)}</ul>
        <Link className="btn mt-5" href={`/phones/${p.id}`}>Shop now<span className="sr-only">: {p.brand} {p.model}</span></Link>
      </div>
      <div className="stage grid h-full place-items-center content-center" style={tintOf(p.image_url)}>
        <Picture src={p.image_url} alt={`${p.brand} ${p.model}`} className="float h-56 sm:h-72" />
        <span aria-hidden className="float-shadow mt-3 h-3 w-24 rounded-[50%] bg-black/60" />
      </div>
    </section>
  );
}
