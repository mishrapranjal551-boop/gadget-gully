"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardLink } from "./back-link";

const TABS = [["/admin", "Dashboard"], ["/admin/phones", "Phones"], ["/admin/accessories", "Accessories"], ["/admin/exchange", "Exchange"]];
export function AdminTabs() {
  const path = usePathname();
  return <><div className="mb-2 flex flex-wrap gap-2"><DashboardLink label="Store Dashboard" /><Link href="/admin" className="back">Admin Overview</Link></div><nav aria-label="Admin" className="mb-7 flex gap-x-1 overflow-x-auto border-b border-line">{TABS.map(([href, label]) => <Link key={href} href={href} aria-current={path === href || (href !== "/admin" && path.startsWith(href)) ? "page" : undefined} className="-mb-px inline-flex min-h-12 items-center border-b-2 border-transparent px-4 font-medium text-soft hover:text-ink focus-visible:-outline-offset-3 aria-[current=page]:border-accent aria-[current=page]:text-accent">{label}</Link>)}</nav></>;
}
