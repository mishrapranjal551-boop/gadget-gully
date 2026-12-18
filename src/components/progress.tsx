"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** A thin bar at the top while the next page loads. */
export function Progress() {
  const path = usePathname(), search = useSearchParams().toString(), [busy, setBusy] = useState(false);
  useEffect(() => setBusy(false), [path, search]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a");
      if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || link.target || link.origin !== location.origin) return;
      if (link.pathname !== location.pathname || link.search !== location.search) setBusy(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setBusy(false), 10_000);
    return () => clearTimeout(timer);
  }, [busy]);
  return busy ? <div aria-hidden className="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-accent" /> : null;
}
