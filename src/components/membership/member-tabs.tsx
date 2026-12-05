import { Tabs } from "@/components/ui/tabs";

const TABS = [
  { href: "/membros", label: "Visão geral" },
  { href: "/membros/perfil", label: "Meu perfil" },
  { href: "/membros/conta", label: "Minha conta" },
];

/** Abas da área de membros, sempre visíveis (menos cliques). */
export function MemberTabs({ current, admin }: { current: string; admin?: boolean }) {
  return <Tabs label="Área de membros" current={current} items={admin ? [...TABS, { href: "/admin", label: "Administração" }] : TABS} />;
}
