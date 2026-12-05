import type { Metadata } from "next";
import Link from "next/link";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { PageHead } from "@/components/ui/page-head";
import { messageRepository, userRepository } from "@/server/container";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Administração", robots: { index: false } };

/** Início da janela de "cadastros recentes". */
function daysAgo(days: number) {
  return new Date(Date.now() - days * 86_400_000);
}

export default async function AdminOverview() {
  await requireAdmin();
  const since = daysAgo(30);
  const [stats, unread, pending] = await Promise.all([
    userRepository.stats(since),
    messageRepository.countUnread(),
    userRepository.search({ status: "pending", limit: 5 }),
  ]);
  const tiles = [
    { n: stats.pending, label: "Aguardando aprovação", href: "/admin/membros?situacao=pending" },
    { n: stats.active, label: "Membros ativos", href: "/admin/membros?situacao=active" },
    { n: stats.recent, label: "Cadastros nos últimos 30 dias", href: "/admin/membros" },
    { n: unread, label: "Mensagens não lidas", href: "/admin/mensagens?nao-lidas=1" },
  ];
  return (
    <>
      <PageHead title="Administração" />
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <AdminTabs current="/admin" />
        <div className="bento">
          {tiles.map((t) => (
            <Link key={t.label} href={t.href} className="tile kpi">
              <strong>{t.n}</strong><span>{t.label}</span>
            </Link>
          ))}
        </div>
        <h2 style={{ marginTop: 56 }}>Aguardando aprovação</h2>
        {pending.rows.length === 0 ? <p className="muted" style={{ marginTop: 12 }}>Nenhum cadastro pendente.</p> : (
          <ul className="rows" style={{ marginTop: 16 }}>
            {pending.rows.map((u) => <li key={u.id}><Link className="link" href={`/admin/membros/${u.id}`}>{u.name}</Link><span className="muted">{u.email}</span></li>)}
          </ul>
        )}
        <p className="muted" style={{ marginTop: 32 }}>Total de cadastros: {stats.total} · suspensos: {stats.blocked}</p>
      </div>
    </>
  );
}
