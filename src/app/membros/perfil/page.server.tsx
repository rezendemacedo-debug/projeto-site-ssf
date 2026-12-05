import { isAdmin } from "@/domain/admin";
import type { Metadata } from "next";
import { SacredGate } from "@/components/forms/sacred-gate";
import { MemberProfileForm } from "@/components/membership/member-profile-form";
import { MemberTabs } from "@/components/membership/member-tabs";
import { PageHead } from "@/components/ui/page-head";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Meu perfil", robots: { index: false } };

const FIELDS = ["phone", "address", "addressLine2", "city", "state", "postalCode", "country", "jewishStatus", "sex", "birthDate", "shabbatCity", "tier"] as const;

export default async function MyProfile() {
  const user = await requireUser();
  const initial = Object.fromEntries(FIELDS.map((f) => [f, String(user[f] ?? "")]));
  return (
    <>
      <PageHead title="Meu perfil">{[user.title, user.name].filter(Boolean).join(" ")} · {user.email}</PageHead>
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <MemberTabs current="/membros/perfil" admin={isAdmin(user)} />
        <div className="narrow" style={{ paddingInline: 0 }}>
          <p className="muted" style={{ marginBottom: 24 }}>Todos os campos são opcionais.</p>
          <SacredGate><MemberProfileForm initial={initial} /></SacredGate>
        </div>
      </div>
    </>
  );
}
