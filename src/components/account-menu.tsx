"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useReady } from "@/lib/ready";
import type { User } from "@/lib/types";
import { Icon } from "./icons";
import { LogOut } from "./log-out";

const item = "flex min-h-11 w-full items-center rounded-lg px-3 font-medium hover:bg-mist";

/** Account and, for admins, the admin pages. On small screens it also holds the shop links. */
export function AccountMenu({ user }: { user: Pick<User, "name" | "role"> | null }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), path = usePathname(), ready = useReady();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); box.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", escape); };
  }, [open]);
  return (
    <div ref={box} className={`relative ${user ? "" : "lg:hidden"}`}>
      <button type="button" disabled={!ready} aria-expanded={open} aria-label={user ? "Account menu" : "Menu"} onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2 rounded-xl px-2.5 font-medium hover:bg-mist">
        <Icon name={user ? "user" : "menu"} />{user && <span className="hidden max-w-28 truncate xl:inline">{user.name.split(" ")[0]}</span>}{user && <Icon name="down" className="hidden size-4 lg:block" />}
      </button>
      {open && <nav aria-label="Account" className="card absolute right-0 z-40 mt-2 w-60 p-2 shadow-lift" onClick={(e) => { if ((e.target as Element).closest("a")) setOpen(false); }}>
        <div className="border-b border-line pb-2 lg:hidden"><Link className={item} href="/phones">Phones</Link><Link className={item} href="/accessories">Accessories</Link></div>
        {user ? <>
          <p className="px-3 pt-3 pb-1 text-sm text-soft">{user.name}, {user.role === "admin" ? "admin" : "shopper"}</p>
          {user.role === "admin" && <Link className={item} href="/admin">Admin</Link>}
          <Link className={item} href="/wishlist">Wishlist</Link><Link className={item} href="/orders">Orders</Link><LogOut className={`${item} text-bad`} />
        </> : <div className="pt-2"><Link className={item} href="/login">Log in</Link><Link className={item} href="/signup">Create an account</Link></div>}
      </nav>}
    </div>
  );
}
