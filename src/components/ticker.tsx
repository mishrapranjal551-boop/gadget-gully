"use client";
import { useEffect, useState } from "react";

const OFFERS = ["Instant Exchange Offer", "0-Cost EMI Preview", "AI Phone Advisor"];
/** The slim line above the navbar. Small screens show one offer at a time. It rests between changes, because a strip that never stops keeps the processor busy on every page. */
export function Ticker() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!matchMedia("(width < 40rem) and (prefers-reduced-motion: no-preference)").matches) return;
    const timer = setInterval(() => setNow((n) => (n + 1) % OFFERS.length), 4000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="border-b border-line bg-black py-1.5 text-center text-sm font-semibold text-accent">
      <p className="max-sm:sr-only">{OFFERS.join(" • ")}</p>
      <p key={now} aria-hidden className="animate-fade sm:hidden">{OFFERS[now]}</p>
    </div>
  );
}
