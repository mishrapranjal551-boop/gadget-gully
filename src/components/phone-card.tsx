import Link from "next/link";
import type { CardExtras } from "@/lib/cards";
import { money, tintOf } from "@/lib/format";
import type { PhoneCard as Card } from "@/lib/types";
import { AddButton } from "./add-button";
import { CompareCheck } from "./compare";
import { Icon, Stars } from "./icons";
import { LikeButton } from "./like-button";
import { Picture } from "./picture";

export function PhoneCard({ phone: p, extras, liked }: { phone: Card; extras?: CardExtras; liked: boolean }) {
  const v = extras?.default_variant;
  const name = `${p.brand} ${p.model}`, colors = extras?.colors ?? [];
  const specs = [["screen", `${p.screen_inches}″`, `${p.screen_inches} inch screen`], ["battery", `${p.battery_mah} mAh`, `${p.battery_mah} mAh battery`], ["camera", `${p.camera_mp} MP`, `${p.camera_mp} MP camera`]] as const;
  return (
    <li className="card lift relative flex flex-col p-3 sm:p-4" data-testid="phone-card">
      <div className="stage rounded-xl p-4" style={tintOf(p.image_url)}><Picture src={p.image_url} alt="" className="h-36 w-full sm:h-44" /></div>
      <LikeButton product={{ phone_id: p.id }} name={name} liked={liked} className="absolute top-4 right-4 z-10 sm:top-5 sm:right-5" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="badge max-sm:px-2 max-sm:text-xs">{p.brand}</span>
        {colors.length > 0 && <span role="img" aria-label={`Colors: ${colors.map((c) => c.color).join(", ")}`} className="flex gap-1">{colors.map((c) => <span key={c.color} title={c.color} className="size-3 rounded-full sm:size-3.5 border border-canvas ring-1 ring-ink/40" style={{ background: c.color_hex }} />)}</span>}
      </div>
      <h3 className="mt-2 text-lg"><Link href={`/phones/${p.id}`} aria-label={name} className="after:absolute after:inset-0 after:rounded-2xl">{p.model}</Link></h3>
      <p className="mt-1 flex min-h-6 items-center text-sm text-soft">{extras?.review_count ? <span className="badge"><Stars rating={extras.average_rating!} className="text-sm" />{extras.average_rating!.toFixed(1)} ({extras.review_count})</span> : "No reviews yet"}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">{specs.map(([icon, text, full]) => <li key={icon} className="inline-flex items-center gap-1 rounded-md bg-mist px-1.5 py-1 text-xs font-medium text-soft"><Icon name={icon} className="size-3.5" /><span aria-hidden>{text}</span><span className="sr-only">{full}</span></li>)}</ul>
      {extras?.highlights[0] && <p className="mt-2 text-sm text-soft">{extras.highlights[0]}</p>}
      <div className="mt-auto grid gap-2.5 pt-4">
        {p.min_price ? <div><p className="text-soft">From <b className="text-xl text-accent">{money(p.min_price)}</b></p>{v && <p className="text-sm text-soft">{v.ram_gb} GB RAM, {v.storage_gb} GB, {v.color}</p>}</div> : <p className="font-semibold text-bad">Sold out</p>}
        <AddButton product={{ variant_id: v?.id ?? 0 }} stock={v?.stock ?? 0} className="btn z-10 w-full px-2"><span>Add to Cart<span className="sr-only"> {name}</span></span></AddButton>
        <CompareCheck id={p.id} name={name} image_url={p.image_url} className="z-10 w-full" />
      </div>
    </li>
  );
}
