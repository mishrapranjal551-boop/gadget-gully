import { notFound } from "next/navigation";
import { AccessoryForm } from "@/components/accessory-form";
import { requireAdmin } from "@/lib/auth";
import { listAccessories, listPhones, parseIds } from "@/lib/catalog";

export const metadata = { title: "Admin: accessory" };
export default async function AdminAccessory({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/accessories/${id}`);
  const [accessory_id] = parseIds(id);
  const accessory = accessory_id ? (await listAccessories({ id: accessory_id }))[0] : undefined;
  if (id !== "new" && !accessory) notFound();
  const phones = (await listPhones({ q: "", brand: [], maxPrice: null, ram: [] })).map(({ id, brand, model }) => ({ id, name: `${brand} ${model}` })).sort((a, b) => a.name.localeCompare(b.name));
  return <><h1>{accessory ? `Edit ${accessory.name}` : "Add an accessory"}</h1><AccessoryForm accessory={accessory} phones={phones} /></>;
}
