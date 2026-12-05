"use client";

import { SideNav } from "@/components/ui/side-nav";
import { ADMIN_SECTIONS } from "@/content/admin-sections";

const ITEMS = [
  ...ADMIN_SECTIONS.map((s) => ({ href: `/admin${s.slug ? `/${s.slug}` : ""}`, label: s.label, soon: !s.ready })),
  { href: "/membros", label: "Área de membros", away: true },
];

export function AdminNav({ logout }: { logout: () => Promise<void> }) {
  return <SideNav items={ITEMS} root="/admin" label="Administração" logout={logout} />;
}
