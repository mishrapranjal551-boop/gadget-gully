import Link from "next/link";
import { AccessoryBrowser } from "@/components/accessory-browser";
import { Sparkle } from "@/components/icons";
import { PhoneCard } from "@/components/phone-card";
import { PhoneAd, phoneOfTheDay } from "@/components/phone-ad";
import { BUDGETS } from "@/lib/advisor-options";
import { listExchangeOffers } from "@/lib/cart";
import { cardExtras, ramsInStock } from "@/lib/cards";
import { ShowMore } from "@/components/show-more";
import { filterOptions, listPhones, PAGE_SIZE, readShow } from "@/lib/catalog";
import { myLikes } from "@/lib/wishlist";

type Search = Promise<Record<string, string | string[] | undefined>>;
const TABS = [["/", "Phones"], ["/?tab=accessories", "Audio & Accessories"]];
export default async function Home({ searchParams }: { searchParams: Search }) {
  const search = await searchParams, accessories = [search.tab].flat()[0] === "accessories";
  return (
    <div className="wrap overflow-x-clip pt-5">
      <nav aria-label="Phones or accessories" className="relative grid grid-cols-2 rounded-full border border-line bg-panel p-1 sm:w-96">
        {/* The orange part slides to the open tab. */}
        <span aria-hidden className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-accent transition-transform duration-300 ease-out motion-reduce:transition-none ${accessories ? "translate-x-full" : ""}`} />
        {TABS.map(([href, label], i) => <Link key={href} href={href} scroll={false} aria-current={accessories === (i === 1) ? "page" : undefined} className="relative grid min-h-11 place-items-center rounded-full px-2 text-center font-semibold text-soft transition-colors duration-300 hover:text-ink aria-[current=page]:text-on-accent">{label}</Link>)}
      </nav>
      <div key={String(accessories)} className={`mt-5 ${accessories ? "animate-from-right" : "animate-from-left"}`}>
        {accessories ? <><h1>Audio and accessories</h1><p className="mt-2 text-lg text-soft">Earbuds, speakers and home theatre, plus cases, glass and chargers.</p><AccessoryBrowser base="/?tab=accessories" search={search} /></> : <PhonesTab show={readShow(search.show)} />}
      </div>
    </div>
  );
}

async function PhonesTab({ show }: { show: number }) {
  const [phones, { brands }, rams, offers, likes] = await Promise.all([listPhones({ q: "", brand: [], maxPrice: null, ram: [] }), filterOptions(), ramsInStock(), listExchangeOffers(), myLikes()]);
  const shown = phones.slice(0, show), extras = await cardExtras(shown.map((p) => p.id));
  const featured = phoneOfTheDay(phones);
  return (
    <>
      <div className={`grid gap-4 ${featured ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
      {featured && <PhoneAd phone={featured} offers={offers} />}
      <section aria-labelledby="advisor" className="flex items-center rounded-2xl bg-accent px-5 text-on-accent sm:px-8">
        <div className="py-7">
          <h1 id="advisor" className="max-w-lg">Say what you&apos;ll spend. AI picks two phones.</h1>
          <p className="mt-2 max-w-md text-lg">The AI Phone Advisor chooses only from phones in stock. Start with your budget:</p>
          <ul className="mt-4 flex flex-wrap gap-2">{Object.entries(BUDGETS).map(([key, b]) => <li key={key}><Link className="inline-flex min-h-11 items-center rounded-full border border-canvas/60 px-4 font-semibold transition-colors hover:bg-canvas hover:text-accent focus-visible:outline-canvas" href={`/advisor?budget=${key}`}>{b.label}</Link></li>)}</ul>
          <Link className="btn btn-dark mt-5 focus-visible:outline-canvas" href="/advisor"><Sparkle />Open AI Phone Advisor</Link>
        </div>
      </section>
      </div>
      <nav aria-label="Quick filters" className="mt-5 flex gap-x-8 gap-y-3 max-sm:flex-col sm:flex-wrap">
        {([["Brand", brands.map((b) => [b, `brand=${encodeURIComponent(b)}`])], ["RAM", rams.map((r) => [`${r} GB`, `ram=${r}`])]] as [string, string[][]][]).map(([label, chips]) =>
          <div key={label} className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0"><span className="mr-1 text-sm font-semibold text-soft">{label}</span>{chips.map(([text, search]) => <Link key={text} className="choice shrink-0" href={`/phones?${search}`}>{text}</Link>)}</div>)}
      </nav>
      <section className="mt-9">
        <h2>Phones in the shop</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{shown.map((p) => <PhoneCard key={p.id} phone={p} extras={extras.get(p.id)} liked={likes.phones.has(p.id)} />)}</ul>
        <ShowMore shown={shown.length} total={phones.length} step={PAGE_SIZE} />
      </section>
    </>
  );
}
