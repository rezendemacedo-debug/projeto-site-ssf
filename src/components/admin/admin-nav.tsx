"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_SECTIONS } from "@/content/admin-sections";

/** Menu lateral da administração; no celular vira uma faixa que desliza. */
export function AdminNav({ logout }: { logout: () => Promise<void> }) {
  const path = usePathname();
  const active = (slug: string) => (slug ? path.startsWith(`/admin/${slug}`) : path === "/admin");
  return (
    <nav className="admin-side" aria-label="Administração">
      {ADMIN_SECTIONS.map((s) => (
        <Link key={s.slug} href={`/admin${s.slug ? `/${s.slug}` : ""}`} aria-current={active(s.slug) ? "page" : undefined} className={s.ready ? undefined : "soon"}>
          {s.label}
        </Link>
      ))}
      <Link href="/membros">Área de membros</Link>
      <form action={logout}><button>Sair</button></form>
    </nav>
  );
}
