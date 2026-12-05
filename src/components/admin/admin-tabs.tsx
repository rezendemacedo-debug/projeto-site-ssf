import { Tabs } from "@/components/ui/tabs";

const TABS = [
  { href: "/admin", label: "Visão geral" },
  { href: "/admin/membros", label: "Membros" },
  { href: "/admin/mensagens", label: "Mensagens" },
  { href: "/membros", label: "Área de membros" },
];

export function AdminTabs({ current }: { current: string }) {
  return <Tabs label="Administração" current={current} items={TABS} />;
}
