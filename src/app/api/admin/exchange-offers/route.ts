import { ExchangeInput, saveExchangeOffers } from "@/lib/admin";
import { adminOr403, readBody, respond } from "@/lib/api";
import { listExchangeOffers } from "@/lib/cart";

export const GET = () => respond(async () => { await adminOr403(); return { exchange_offers: await listExchangeOffers() }; });
export const PUT = (request: Request) => respond(async () => {
  await adminOr403();
  return saveExchangeOffers(await readBody(request, ExchangeInput));
});
