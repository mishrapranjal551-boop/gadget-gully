"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { call } from "@/lib/client";
import { useReady } from "@/lib/ready";
import { useToast } from "./toast";

/** The heart on every product. Someone who isn't logged in is sent to log in, and comes back here. */
export function LikeButton({ product, name, liked, className = "" }: { product: { phone_id: number } | { accessory_id: number }; name: string; liked: boolean; className?: string }) {
  const router = useRouter(), ready = useReady(), toast = useToast(), [on, setOn] = useState(liked), [busy, setBusy] = useState(false);
  useEffect(() => setOn(liked), [liked]);
  async function toggle() {
    const next = !on;
    setOn(next); // at once; undone if the store says no
    setBusy(true);
    const { error } = await call("/api/wishlist", "POST", { ...product, liked: next });
    if (error === undefined) { toast({ text: next ? "Saved to your wishlist" : "Removed from your wishlist" }); router.refresh(); }
    else { setOn(!next); toast({ text: error, bad: true }); }
    setBusy(false);
  }
  return (
    <button type="button" aria-pressed={on} aria-label={`Like ${name}`} disabled={!ready || busy} onClick={toggle}
      className={`grid size-10 place-items-center rounded-full border transition-colors duration-200 hover:border-accent ${on ? "border-accent bg-accent-soft text-accent" : "border-edge bg-canvas/80 text-ink"} ${className}`}>
      <svg key={String(on)} aria-hidden viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.900" strokeLinejoin="round" className={`size-5 ${on && !liked ? "animate-pop" : ""}`}><path d="M12 20.500S3.500 15.400 3.500 9.300A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.800C20.500 15.400 12 20.500 12 20.500Z" /></svg>
    </button>
  );
}
