import { AdvisorForm } from "@/components/advisor-form";
import { AskBox } from "@/components/ask-box";
import { DashboardLink } from "@/components/back-link";
import { BUDGETS, MAIN_USES, type Budget, type MainUse } from "@/lib/advisor-options";
import { filterOptions } from "@/lib/catalog";

export const metadata = { title: "AI Phone Advisor" };
type Search = Record<"budget" | "use" | "brand", string | string[] | undefined>;
export default async function Advisor({ searchParams }: { searchParams: Promise<Search> }) {
  const [{ brands }, { budget, use, brand }] = await Promise.all([filterOptions(), searchParams]);
  const start = {
    budget: Object.hasOwn(BUDGETS, String(budget)) ? (budget as Budget) : null,
    main_use: Object.hasOwn(MAIN_USES, String(use)) ? (use as MainUse) : null,
    brand: brands.find((b) => b === brand) ?? null,
  };
  return <div className="wrap pt-4"><DashboardLink /><h1 className="mt-4">AI Phone Advisor</h1><p className="mt-2 text-lg text-soft">Answer 3 questions. AI picks two phones from the ones in stock, and tells you when it doesn&apos;t know. Or <a className="link" href="#ask">ask your own question</a>.</p><AdvisorForm brands={brands} start={start} /><AskBox /></div>;
}
