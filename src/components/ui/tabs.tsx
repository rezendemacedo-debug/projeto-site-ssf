import Link from "next/link";

export interface Tab {
  href: string;
  label: string;
}

/** Abas de navegação de uma área (membros, administração), sempre visíveis. */
export function Tabs({ items, current, label }: { items: Tab[]; current: string; label: string }) {
  return (
    <nav className="tabs" aria-label={label}>
      {items.map((t) => <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined}>{t.label}</Link>)}
    </nav>
  );
}
