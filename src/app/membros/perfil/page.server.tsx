import type { Metadata } from "next";
import { SacredGate } from "@/components/forms/sacred-gate";
import { MemberProfileForm } from "@/components/membership/member-profile-form";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Meu perfil", robots: { index: false } };

const FIELDS = ["phone", "address", "addressLine2", "city", "state", "postalCode", "country", "jewishStatus", "sex", "birthDate", "shabbatCity", "tier"] as const;

export default async function MyProfile() {
  const user = await requireUser();
  const initial = Object.fromEntries(FIELDS.map((f) => [f, String(user[f] ?? "")]));
  return (
    <>
      <header className="panel-head"><h1>Meu perfil</h1><p className="muted">{[user.title, user.name].filter(Boolean).join(" ")} · {user.email}</p></header>
      <div className="panel-card">
        <p className="muted" style={{ marginBottom: 24 }}>Todos os campos são opcionais.</p>
        <SacredGate><MemberProfileForm initial={initial} /></SacredGate>
      </div>
    </>
  );
}
