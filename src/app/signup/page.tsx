import { redirect } from "next/navigation";
import { AccountForm } from "@/components/account-form";
import { currentUser, safePath } from "@/lib/auth";

export const metadata = { title: "Create an account" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safePath((await searchParams).next);
  if (await currentUser()) redirect(next);
  return <AccountForm isNew={true} next={next} />;
}
