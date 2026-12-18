"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { User } from "@/lib/types";
import { CompareCount } from "./compare";
import { Sparkle } from "./icons";

/** A dot that pulses once every few seconds. Pulsing without a pause would keep the processor busy on every page. */
function LiveDot() {
  const [beat, setBeat] = useState(0);
  useEffect(() => { const timer = setInterval(() => setBeat((b) => b + 1), 5000); return () => clearInterval(timer); }, []);
  return <span className="live" aria-hidden><span key={beat} /></span>;
}

/** The main places of the store, on every page. The one the shopper is in is orange. */
export function ModeBar({ role }: { role: User["role"] | null }) {
  const path = usePathname(), tab = useSearchParams().get("tab"), list = useRef<HTMLUListElement>(null);
  const under = (href: string) => path === href || path.startsWith(`${href}/`);
  const accessories = under("/accessories") || (path === "/" && tab === "accessories");
  const modes: [href: string, label: ReactNode, active: boolean][] = [
    ["/", "Store Dashboard", path === "/" && !accessories],
    ["/?tab=accessories", "Audio & Accessories", accessories],
    ["/compare", <>Compare <CompareCount /></>, under("/compare")],
    ["/advisor", <><Sparkle className="size-4" />AI Advisor<LiveDot /></>, under("/advisor")],
    ...(role ? [["/orders", "My Orders", under("/orders")] as [string, string, boolean]] : []),
    ...(role === "admin" ? [["/admin", "Admin Dashboard", under("/admin")] as [string, string, boolean]] : []),
  ];
  const active = modes.find((m) => m[2])?.[0];
  useEffect(() => { // On a small screen the bar scrolls sideways, so bring the orange pill into view.
    const box = list.current, pill = box?.querySelector<HTMLElement>("[aria-current]");
    if (box && pill) box.scrollTo({ left: pill.offsetLeft - (box.clientWidth - pill.offsetWidth) / 2 });
  }, [active]);
  return (
    <nav aria-label="Store sections" className="sticky top-14 z-40 border-b border-line bg-canvas/95 lg:static">
      <ul ref={list} className="wrap relative flex h-13 items-center gap-2 overflow-x-auto [scrollbar-width:none]">{modes.map(([href, label, on]) =>
        <li key={href} className="shrink-0"><Link href={href} aria-current={on ? "page" : undefined} className="mode">{label}</Link></li>)}</ul>
    </nav>
  );
}

/** The Phones link in the top row, orange on the phone pages. */
export function PhonesLink({ className }: { className: string }) {
  const on = usePathname().startsWith("/phones");
  return <Link href="/phones" aria-current={on ? "page" : undefined} className={`${className} ${on ? "text-accent" : ""}`}>Phones</Link>;
}
