import { AdminTabs } from "@/components/admin-tabs";
import { requireAdmin } from "@/lib/auth";

// Each admin page checks the role too, because a layout alone does not protect its pages.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin("/admin");
  return (
    <div className="wrap pt-4">
      <AdminTabs />
      {children}
    </div>
  );
}
