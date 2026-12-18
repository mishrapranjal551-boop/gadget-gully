import { DashboardLink } from "@/components/back-link";
import Link from "next/link";

export default function Page() {
  return <div className="wrap max-w-xl pt-4"><DashboardLink /><h1 className="mt-10">Page not found</h1><p className="mt-3 text-lg text-soft">The address may be wrong, or the item is no longer sold.</p><Link className="btn mt-6" href="/phones">See phones</Link></div>;
}
