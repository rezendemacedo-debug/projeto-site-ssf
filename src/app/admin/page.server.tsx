import type { Metadata } from "next";
import Link from "next/link";
import { consultationRepository, eventRepository, messageRepository, userRepository } from "@/server/container";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Administração", robots: { index: false } };

/** Início do dia em São Paulo e início da janela de 30 dias. */
function windows() {
  const now = new Date();
  const day = new Date(now.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  const offset = now.getTime() - day.getTime();
  day.setHours(0, 0, 0, 0);
  return { today: new Date(day.getTime() + offset), month: new Date(now.getTime() - 30 * 86_400_000) };
}

const date = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
const time = (d: Date) => d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export default async function AdminOverview() {
  await requireAdmin();
  const { today, month } = windows();
  const [stats, pending, unread, lgpd, signups, messages, rsvpPending, consultPending] = await Promise.all([
    userRepository.stats(month),
    userRepository.pendingSummary(today),
    messageRepository.countUnread(),
    messageRepository.listLgpd({ openOnly: true }),
    userRepository.search({ limit: 6 }),
    messageRepository.list(),
    eventRepository.pendingCount(),
    consultationRepository.pendingCount(),
  ]);

  const groups = [
    { title: "Fichas · aprovação", href: "/admin/inscricoes", items: [["Aguardando", stats.pending], ["Novas hoje", pending.today], ["Mais antiga", pending.oldest ? date(pending.oldest) : "—"]] },
    { title: "Membros", href: "/admin/membros", items: [["Ativos", stats.active], ["Novos no mês", stats.recent], ["Suspensos", stats.blocked]] },
    { title: "Mensagens", href: "/admin/mensagens", items: [["Não lidas", unread], ["Pedidos LGPD", lgpd.length], ["Total", messages.length]] },
    { title: "Agenda", href: "/admin/encontros", items: [["Presenças a confirmar", rsvpPending], ["Consultas pedidas", consultPending]] },
  ] as const;

  const actions = [
    { href: "/admin/inscricoes", title: "Aprovar fichas", detail: "cadastros novos para revisar" },
    { href: "/admin/membros?cadastrar=1#cadastrar", title: "Cadastrar membro", detail: "conta já ativa, sem enviar mensagem" },
    { href: "/admin/mensagens?nao-lidas=1", title: "Ler mensagens", detail: "contato e pedidos de exclusão" },
    { href: "/admin/estudo/novo", title: "Publicar o estudo do dia", detail: "aparece na área de membros na hora" },
    { href: "/admin/cursos", title: "Publicar nova aula", detail: "em construção", soon: true },
    { href: "/admin/encontros", title: "Agendar encontro", detail: "presença confirmada pela administração" },
    { href: "/admin/consultas", title: "Responder consultas", detail: "pedidos de conversa com o Rav" },
  ];

  const activity = [
    ...signups.rows.map((u) => ({ at: u.createdAt, text: `Cadastro: ${u.name}`, href: `/admin/membros/${u.id}`, tag: u.status === "pending" ? "pendente" : u.status === "active" ? "ativo" : "suspenso" })),
    ...messages.slice(0, 6).map((m) => ({ at: m.createdAt, text: `Mensagem: ${m.subject}`, href: "/admin/mensagens", tag: m.readAt ? "lida" : "nova" })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 8);

  return (
    <>
      <header className="panel-head"><h1>Visão geral</h1><p className="muted">Atualizado em {time(new Date())}</p></header>
      <div className="panel-kpis">
        {groups.map((g) => (
          <Link key={g.title} href={g.href} className="panel-card kpi-group">
            <h2>{g.title} <span aria-hidden="true">›</span></h2>
            <dl>{g.items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </Link>
        ))}
      </div>
      <div className="panel-split">
        <section className="panel-card">
          <h2>Ações rápidas</h2>
          <ul className="panel-actions">
            {actions.map((a) => <li key={a.title}><Link href={a.href} className={a.soon ? "soon" : undefined}><strong>{a.title}</strong><span>{a.detail}</span></Link></li>)}
          </ul>
        </section>
        <section className="panel-card">
          <h2>Atividade recente</h2>
          {activity.length === 0 ? <p className="muted">Sem eventos ainda: cadastros e mensagens aparecem aqui.</p> : (
            <ul className="panel-feed">
              {activity.map((e) => <li key={`${e.href}${e.at.getTime()}${e.text}`}><Link href={e.href}>{e.text}</Link><span className="chip">{e.tag}</span><time>{time(e.at)}</time></li>)}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
