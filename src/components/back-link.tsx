"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Icon } from "./icons";

const KEY = "gg-trail";
const Context = createContext<string | null>(null);
const pathOf = (url: string) => url.split("?")[0];
type Trail = { here: string | null; previous: string | null };
const read = (): Trail => { try { return { here: null, previous: null, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") }; } catch { return { here: null, previous: null }; } };

/** Remembers the page before this one, with its filters or compared phones. It is kept in this tab, so a reload does not lose it. */
export function TrailProvider({ children }: { children: ReactNode }) {
  const path = usePathname(), search = useSearchParams().toString();
  const [previous, setPrevious] = useState<string | null>(null);
  useEffect(() => {
    if (["/login", "/signup", "/forgot-password"].includes(path)) return; // logging in is not a page to go back to
    const old = read(), here = search ? `${path}?${search}` : path;
    const trail = { here, previous: old.here && pathOf(old.here) !== path ? old.here : old.previous };
    try { sessionStorage.setItem(KEY, JSON.stringify(trail)); } catch { /* Storage is off: the link goes to all phones. */ }
    setPrevious(trail.previous);
  }, [path, search]);
  return <Context value={previous}>{children}</Context>;
}

const NAMES: Record<string, string> = { "/": "the store", "/compare": "compare", "/phones": "phones", "/advisor": "advisor", "/accessories": "accessories", "/cart": "cart", "/orders": "orders", "/wishlist": "wishlist" };

/** The way back to the front page, at the top left of every other page. */
export const DashboardLink = ({ label = "Back to Store Dashboard" }: { label?: string }) =>
  <Link href="/" className="back"><Icon name="down" className="size-4 rotate-90 text-accent" />{label}</Link>;

/** The way back to the page before this one. From the front page it shows nothing, because DashboardLink goes there. */
export function BackLink({ otherwise = ["/phones", "phones"] }: { otherwise?: [href: string, name: string] }) {
  const previous = useContext(Context), here = usePathname();
  if (previous === "/") return null;
  const name = previous?.startsWith("/?tab=accessories") ? "accessories" : previous ? NAMES[pathOf(previous)] ?? (pathOf(previous).startsWith("/orders/") ? "your order" : null) : null;
  const known = previous && name && pathOf(previous) !== here;
  return <Link href={known ? previous : otherwise[0]} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-soft underline-offset-4 hover:underline"><Icon name="down" className="size-4 rotate-90" />Back to {known ? name : otherwise[1]}</Link>;
}
