import Link from "next/link";
import { DashboardLink } from "@/components/back-link";
import { Filters } from "@/components/filters";
import { Icon } from "@/components/icons";
import { PhoneCard } from "@/components/phone-card";
import { cardExtras } from "@/lib/cards";
import { ShowMore } from "@/components/show-more";
import { filterOptions, listPhones, PAGE_SIZE, readFilters, readShow } from "@/lib/catalog";
import { myLikes } from "@/lib/wishlist";

export const metadata = { title: "Phones" };
export default async function Phones({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = new URLSearchParams(Object.entries(await searchParams).flatMap(([k, v]) => [v ?? []].flat().map((x) => [k, x])));
  const [options, phones, likes] = await Promise.all([filterOptions(), listPhones(readFilters(params)), myLikes()]);
  const shown = phones.slice(0, readShow(params.get("show") ?? undefined)), extras = await cardExtras(shown.map((p) => p.id));
  return (
    <div className="wrap pt-4">
      <DashboardLink /><h1 className="mt-4">Phones</h1>
      <Filters {...options} count={phones.length}>
        {phones.length ? <><ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">{shown.map((p) => <PhoneCard key={p.id} phone={p} extras={extras.get(p.id)} liked={likes.phones.has(p.id)} />)}</ul><ShowMore shown={shown.length} total={phones.length} step={PAGE_SIZE} /></>
          : <div className="card grid justify-items-center px-6 py-14 text-center"><span className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent"><Icon name="search" className="size-6" /></span>
              <h2 className="mt-4">No phones match</h2><p className="mt-2 max-w-sm text-soft">No phone in stock matches all of these. Raise the price, or start again with every phone.</p><Link className="btn mt-5" href="/phones">Reset Filters</Link></div>}
      </Filters>
    </div>
  );
}
