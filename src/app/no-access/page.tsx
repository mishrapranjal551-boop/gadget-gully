import { DashboardLink } from "@/components/back-link";
import Link from "next/link";

export default function Page() {
  return <div className="wrap max-w-xl pt-4"><DashboardLink /><h1 className="mt-10">Admins only</h1><p className="mt-3 text-lg text-soft">Your account is a shopper account, so it can&apos;t open the admin pages.</p><Link className="btn mt-6" href="/phones">See phones</Link></div>;
}
