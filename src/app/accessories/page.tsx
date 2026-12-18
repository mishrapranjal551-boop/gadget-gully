import { AccessoryBrowser } from "@/components/accessory-browser";
import { DashboardLink } from "@/components/back-link";

export const metadata = { title: "Audio and accessories" };
export default async function Accessories({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <div className="wrap pt-4"><DashboardLink /><h1 className="mt-4">Audio and accessories</h1><AccessoryBrowser base="/accessories" search={await searchParams} /></div>;
}
