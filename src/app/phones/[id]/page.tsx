import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccessoryCard } from "@/components/accessory-card";
import { MoreList } from "@/components/show-more";
import { ProductDetails } from "@/components/product-details";
import { BackLink, DashboardLink } from "@/components/back-link";
import { Reviews } from "@/components/reviews";
import { VariantPicker } from "@/components/variant-picker";
import { getPhone, PAGE_SIZE, parseIds } from "@/lib/catalog";
import { myLikes } from "@/lib/wishlist";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ variant?: string | string[] }> };
const load = async (params: Props["params"]) => { const [id] = parseIds((await params).id); return id ? getPhone(id) : null; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const phone = await load(params);
  return phone ? { title: `${phone.brand} ${phone.model}` } : {};
}

export default async function PhonePage({ params, searchParams }: Props) {
  const [phone, likes] = await Promise.all([load(params), myLikes()]);
  if (!phone?.phone_variants.length) notFound();
  const { variant } = await searchParams;
  const list = (key: "ram_gb" | "storage_gb") => [...new Set(phone.phone_variants.map((v) => v[key]))].sort((a, b) => a - b).map((n) => `${n} GB`).join(", ");
  const watts = phone.specs.find((s) => s.label === "Charging")?.value;
  const specs: [string, string][] = [["Display", `${phone.screen_inches} inch ${phone.screen}, ${phone.refresh_hz} Hz`], ["Rear Camera", phone.camera], ["Battery & Charging", `${phone.battery_mah} mAh${watts ? `, ${watts}` : ""}`], ["RAM", list("ram_gb")], ["Storage", list("storage_gb")]];
  return (
    <div className="wrap grid gap-12 pt-4">
      <div><div className="mb-4 flex flex-wrap items-center gap-x-4"><DashboardLink /><BackLink /></div><VariantPicker phone={phone} liked={likes.phones.has(phone.id)} variant_id={parseIds([variant].flat()[0])[0]} /></div>
      <section aria-labelledby="fits"><h2 id="fits">Compatible Accessories</h2>{phone.accessories.length > 0 && <p className="mt-1 text-soft">Everything here fits the {phone.brand} {phone.model}.</p>}
        {phone.accessories.length ? (
          <MoreList step={PAGE_SIZE} className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{phone.accessories.map((a) => <AccessoryCard key={a.id} accessory={a} liked={likes.accessories.has(a.id)} />)}</MoreList>
        ) : <p className="mt-3 text-soft">No accessories for this phone yet.</p>}
      </section>
      <section aria-labelledby="specs" ><h2 id="specs">Specs</h2>
        <ProductDetails rows={specs} details={{ ...phone, specs: phone.specs.filter((s) => s.label !== "Charging") }} />
      </section>
      <Reviews phone_id={phone.id} />
    </div>
  );
}
