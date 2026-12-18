"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Children, useState, useTransition, type ReactNode } from "react";
import { useReady } from "@/lib/ready";
import { Spinner } from "./icons";

function Foot({ shown, total, pending = false, onMore }: { shown: number; total: number; pending?: boolean; onMore: () => void }) {
  const ready = useReady();
  return (
    <div className="mt-7 grid justify-items-center gap-3">
      <p role="status" className="text-soft" data-testid="showing">Showing {Math.min(shown, total)} of {total} {total === 1 ? "product" : "products"}</p>
      {shown < total && <button type="button" className="btn btn-line min-w-44" disabled={!ready || pending} onClick={onMore}>{pending && <Spinner className="size-4" />}Show More</button>}
    </div>
  );
}

/** Adds 12 products to a list. How many are shown stays in the address, so "back" and a reload keep them. */
export function ShowMore({ shown, total, step }: { shown: number; total: number; step: number }) {
  const router = useRouter(), path = usePathname(), params = useSearchParams(), [pending, start] = useTransition();
  return <Foot shown={shown} total={total} pending={pending} onMore={() => {
    const next = new URLSearchParams(params);
    next.set("show", String(shown + step));
    start(() => router.replace(`${path}?${next}`, { scroll: false }));
  }} />;
}

/** The same button for a list inside a page, such as the accessories of a phone. */
export function MoreList({ children, className, step }: { children: ReactNode; className: string; step: number }) {
  const all = Children.toArray(children), [shown, setShown] = useState(step);
  return <><ul className={className}>{all.slice(0, shown)}</ul>{all.length > step && <Foot shown={shown} total={all.length} onMore={() => setShown(shown + step)} />}</>;
}
