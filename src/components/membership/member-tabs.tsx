import Link from "next/link";

const TABS = [
  { href: "/membros", label: "Visão geral" },
  { href: "/membros/perfil", label: "Meu perfil" },
  { href: "/membros/conta", label: "Minha conta" },
] as const;

/** Abas da área de membros, sempre visíveis (menos cliques). */
export function MemberTabs({ current, admin }: { current: (typeof TABS)[number]["href"]; admin?: boolean }) {
  return (
    <nav className="tabs" aria-label="Área de membros">
      {TABS.map((t) => <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined}>{t.label}</Link>)}
      {admin && <Link href="/admin">Administração</Link>}
    </nav>
  );
}
