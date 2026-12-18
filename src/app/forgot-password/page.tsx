import { DashboardLink } from "@/components/back-link";
import { ForgotForm } from "@/components/forgot-form";

export const metadata = { title: "Forgot password" };
export default function Page() {
  return <div className="wrap max-w-md pt-4"><DashboardLink /><div className="card mt-4 p-6 sm:p-8"><h1>Forgot password</h1><ForgotForm /></div></div>;
}
