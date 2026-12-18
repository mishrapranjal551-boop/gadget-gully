import { notFound } from "next/navigation";
import { PhoneForm } from "@/components/phone-form";
import { requireAdmin } from "@/lib/auth";
import { parseIds, phonesByIds } from "@/lib/catalog";

export const metadata = { title: "Admin: phone" };
export default async function AdminPhone({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdmin(`/admin/phones/${id}`);
  if (id === "new") return <><h1>Add a phone</h1><PhoneForm /></>;
  const [phone] = await phonesByIds(parseIds(id).slice(0, 1));
  if (!phone) notFound();
  return <><h1>Edit {phone.brand} {phone.model}</h1><PhoneForm phone={phone} /></>;
}
