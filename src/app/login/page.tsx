import { redirect } from "next/navigation";
import { AccountForm } from "@/components/account-form";
import { currentUser, safePath } from "@/lib/auth";

export const metadata = { title: "Log in" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[]; changed?: string }> }) {
  const { next: wanted, changed } = await searchParams, next = safePath(wanted);
  if (await currentUser()) redirect(next);
  return <AccountForm isNew={false} next={next} changed={changed === "1"} />;
}
