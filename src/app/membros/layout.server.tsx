import type { ReactNode } from "react";
import { MemberNav } from "@/components/membership/member-nav";
import { isAdmin } from "@/domain/admin";
import { logout } from "@/server/http/actions";
import { requireUser } from "@/server/http/session";

export default async function MembersLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <div className="panel">
      <MemberNav admin={isAdmin(user)} logout={logout} />
      <div className="panel-main">{children}</div>
    </div>
  );
}
