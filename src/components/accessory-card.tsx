import Link from "next/link";
import { audioSpecs } from "@/lib/audio";
import { money } from "@/lib/format";
import type { Accessory } from "@/lib/types";
import { AddSmall } from "./add-button";
import { Icon } from "./icons";
import { LikeButton } from "./like-button";
import { Picture } from "./picture";

/** One accessory. On a phone's own page it says that it fits; elsewhere it says how many phones it fits. */
export function AccessoryCard({ accessory: a, phone_count, liked }: { accessory: Accessory; phone_count?: number; liked: boolean }) {
  const audio = a.category === "Audio", specs = a.highlights.length ? a.highlights.slice(0, 2) : audio ? audioSpecs(a.name) : [];
  return (
    <li className={`card lift relative flex flex-col p-3 sm:p-4 ${audio ? "studio" : ""}`} data-testid="accessory">
      <Picture src={a.image_url} alt="" className="stage h-32 w-full rounded-xl p-2" />
      <LikeButton product={{ accessory_id: a.id }} name={a.name} liked={liked} className="absolute top-4 right-4 z-10 sm:top-5 sm:right-5" />
      <p className="mt-3 flex flex-wrap gap-1.5">
        <span className="badge">{audio && <span className="eq" aria-hidden><i /><i /><i /></span>}{a.category}</span>
        {specs.map((s) => <span key={s} className="spec">{s}</span>)}
        {phone_count === undefined && <span className="badge badge-ok whitespace-nowrap max-sm:px-2 max-sm:text-xs"><Icon name="check" className="size-3.5" />Fits this phone</span>}
      </p>
      <h3 className="mt-2 leading-snug"><Link href={`/accessories/${a.id}`} className="after:absolute after:inset-0 after:rounded-2xl">{a.name}</Link></h3>
      {phone_count !== undefined && <p className="mt-1 text-sm text-soft">Fits {phone_count === 1 ? "1 phone" : `${phone_count} phones`}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3"><b>{money(a.price)}</b><AddSmall product={{ accessory_id: a.id }} stock={a.stock} name={a.name} className="btn z-10 max-sm:w-full" /></div>
    </li>
  );
}
