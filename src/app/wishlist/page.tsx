import Link from "next/link";
import { AccessoryCard } from "@/components/accessory-card";
import { DashboardLink } from "@/components/back-link";
import { PhoneCard } from "@/components/phone-card";
import { requireUser } from "@/lib/auth";
import { cardExtras } from "@/lib/cards";
import { accessoryCards, listPhones } from "@/lib/catalog";
import { wishlistOf } from "@/lib/wishlist";

export const metadata = { title: "Your wishlist" };
export default async function Wishlist() {
  const user = await requireUser("/wishlist"), { phone_ids, accessory_ids } = await wishlistOf(user.id);
  const [all, accessories, extras] = await Promise.all([phone_ids.length ? listPhones({ q: "", brand: [], maxPrice: null, ram: [] }) : [], accessory_ids.length ? accessoryCards(null, accessory_ids) : [], cardExtras(phone_ids)]);
  const grid = "mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4";
  return (
    <div className="wrap pt-4"><DashboardLink /><h1 className="mt-4">Your wishlist</h1>
      {!phone_ids.length && !accessory_ids.length && <><p className="mt-3 text-lg text-soft">Nothing saved yet. Tap the heart on a product to keep it here.</p><Link className="btn mt-6" href="/phones">See phones</Link></>}
      {phone_ids.length > 0 && <section className="mt-7"><h2>Phones</h2><ul className={grid}>{phone_ids.flatMap((id) => all.find((p) => p.id === id) ?? []).map((p) => <PhoneCard key={p.id} phone={p} extras={extras.get(p.id)} liked />)}</ul></section>}
      {accessory_ids.length > 0 && <section className="mt-9"><h2>Accessories</h2><ul className={grid}>{accessory_ids.flatMap((id) => accessories.find((a) => a.id === id) ?? []).map((a) => <AccessoryCard key={a.id} accessory={a} phone_count={a.phone_count} liked />)}</ul></section>}
    </div>
  );
}
