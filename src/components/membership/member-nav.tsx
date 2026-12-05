"use client";

import { SideNav } from "@/components/ui/side-nav";
import { MEMBER_SECTIONS } from "@/content/member-sections";

const ITEMS = MEMBER_SECTIONS.map((s) => ({ href: `/membros${s.slug ? `/${s.slug}` : ""}`, label: s.label, soon: !s.ready }));

export function MemberNav({ admin, logout }: { admin: boolean; logout: () => Promise<void> }) {
  return <SideNav items={admin ? [...ITEMS, { href: "/admin", label: "Administração", away: true }] : ITEMS} root="/membros" label="Área de membros" logout={logout} />;
}
