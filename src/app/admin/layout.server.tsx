import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { logout } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="panel">
      <AdminNav logout={logout} />
      <div className="panel-main">{children}</div>
    </div>
  );
}
