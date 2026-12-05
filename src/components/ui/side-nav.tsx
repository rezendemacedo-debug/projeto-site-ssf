"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface SideNavItem {
  href: string;
  label: string;
  /** Seção que ainda depende de fases seguintes. */
  soon?: boolean;
  /** Atalho para outra área (fica separado no fim do menu). */
  away?: boolean;
}

/** Menu lateral das áreas de membros e de administração; no celular vira uma faixa que desliza. */
export function SideNav({ items, root, label, logout }: { items: SideNavItem[]; root: string; label: string; logout: () => Promise<void> }) {
  const path = usePathname();
  const active = (href: string) => (href === root ? path === root : path.startsWith(href));
  return (
    <nav className="panel-side" aria-label={label}>
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={!i.away && active(i.href) ? "page" : undefined} className={[i.soon && "soon", i.away && "away"].filter(Boolean).join(" ") || undefined}>
          {i.label}
        </Link>
      ))}
      <form action={logout}><button>Sair</button></form>
    </nav>
  );
}
