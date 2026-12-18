import "./globals.css";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import Link from "next/link";
import { TrailProvider } from "@/components/back-link";
import { AccountMenu } from "@/components/account-menu";
import { CompareProvider } from "@/components/compare";
import { Icon } from "@/components/icons";
import { ModeBar, PhonesLink } from "@/components/mode-bar";
import { Progress } from "@/components/progress";
import { SearchBar } from "@/components/search-bar";
import { Ticker } from "@/components/ticker";
import { ToastProvider } from "@/components/toast";
import { currentUser } from "@/lib/auth";
import { cartCount } from "@/lib/cart";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const geist = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-geist" }); // latin-ext has the rupee sign
// Every page reads the database on every visit, so a phone the admin adds shows up at once.
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "GadgetGully: phones and accessories that fit", template: "%s | GadgetGully" },
  description: "Compare phones, pick a variant and add accessories that fit it.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const count = user ? await cartCount(user.id) : 0;
  const nav = "inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 font-medium whitespace-nowrap transition-colors hover:bg-mist hover:text-accent", bubble = "grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-on-accent animate-pop";
  return (
    <html lang="en-IN" className={`${bricolage.variable} ${geist.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-panel focus:p-3">Skip to content</a>
        <Progress />
        <ToastProvider><CompareProvider>
          <Ticker />
          {/* On small screens the header has no box of its own: the logo row and the sections stay in view while the search scrolls away. */}
          <header className="max-lg:contents lg:sticky lg:top-0 lg:z-40 lg:bg-canvas/95">
            <div className="max-lg:sticky max-lg:top-0 max-lg:z-41 max-lg:bg-canvas/95"><div className="wrap flex h-14 items-center justify-between gap-3 lg:h-16">
              <Link href="/" className="inline-flex items-center gap-1 rounded-lg font-head text-xl font-extrabold tracking-tight sm:text-2xl">Gadget<span className="rounded-lg bg-accent px-1.5 py-0.5 text-on-accent">Gully</span></Link>
              <nav aria-label="Shop" className="flex items-center">
                <PhonesLink className={`${nav} max-lg:hidden`} />
                <Link className={nav} href="/cart"><Icon name="cart" /><span className="max-lg:sr-only">Cart</span>{count > 0 && <span key={count} className={bubble} data-testid="cart-count">{count}</span>}</Link>
                {!user && <Link className={`${nav} max-lg:hidden`} href="/login">Log in</Link>}
                <AccountMenu user={user && { name: user.name, role: user.role }} />
              </nav>
            </div></div>
            <div className="px-4 pb-2 sm:px-6 lg:px-0 lg:absolute lg:top-2.5 lg:left-1/2 lg:w-80 lg:-translate-x-1/2 lg:pb-0 xl:w-md"><SearchBar /></div>
            <ModeBar role={user?.role ?? null} />
          </header>
          <main id="main" className="grow pb-16"><TrailProvider>{children}</TrailProvider></main>
          <footer className="border-t border-line bg-black py-6"><p className="wrap text-sm text-soft">GadgetGully is a student project. Payments are simulated and nothing is delivered.</p></footer>
        </CompareProvider></ToastProvider>
      </body>
    </html>
  );
}
