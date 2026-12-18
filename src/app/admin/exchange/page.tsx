import { ExchangeForm } from "@/components/exchange-form";
import { requireAdmin } from "@/lib/auth";
import { listExchangeOffers } from "@/lib/cart";

export const metadata = { title: "Admin: exchange offers" };
export default async function AdminExchange() {
  await requireAdmin("/admin/exchange");
  return <><h1>Exchange offers</h1><p className="mt-2 max-w-2xl text-soft">A shopper who buys a phone can hand in one old phone and gets the fixed discount set here.</p><ExchangeForm offers={await listExchangeOffers()} /></>;
}
