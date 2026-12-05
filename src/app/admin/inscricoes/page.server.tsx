import type { Metadata } from "next";
import Link from "next/link";
import { messageRepository, userRepository } from "@/server/container";
import { markMessageRead, setMemberStatus } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Inscrições · Administração", robots: { index: false } };

const date = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

export default async function AdminSignups() {
  await requireAdmin();
  const [pending, lgpd] = await Promise.all([userRepository.search({ status: "pending", limit: 100 }), messageRepository.listLgpd()]);
  return (
    <>
      <header className="panel-head"><h1>Inscrições</h1><p className="muted">Fichas de cadastro e pedidos do titular (LGPD)</p></header>
      <section className="panel-card">
        <h2>Fichas aguardando aprovação · {pending.total}</h2>
        {pending.rows.length === 0 ? <p className="muted">Nenhuma ficha pendente.</p> : (
          <div className="table-scroll"><table>
            <thead><tr><th>Nome</th><th>Local</th><th>Recebida</th><th>Ação</th></tr></thead>
            <tbody>{pending.rows.map((u) => (
              <tr key={u.id}>
                <td><Link className="link" href={`/admin/membros/${u.id}`}>{u.name}</Link><br /><span className="muted">{u.email}{u.emailVerifiedAt ? "" : " · e-mail não confirmado"}</span></td>
                <td>{[u.city, u.state, u.country].filter(Boolean).join(", ") || "—"}</td>
                <td>{date(u.createdAt)}</td>
                <td><form action={setMemberStatus} className="inline"><input type="hidden" name="id" value={u.id} />
                  <button className="btn small" name="status" value="active">Aprovar</button>
                  <button className="btn ghost small" name="status" value="blocked">Recusar</button>
                </form></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
      </section>
      <section className="panel-card">
        <h2>Pedidos LGPD · {lgpd.filter((m) => !m.readAt).length} em aberto</h2>
        {lgpd.length === 0 ? <p className="muted">Nenhum pedido.</p> : (
          <ul className="panel-feed">{lgpd.map((m) => (
            <li key={m.id}><span>{m.name} · <a className="link" href={`mailto:${m.email}`}>{m.email}</a></span>
              {m.readAt ? <span className="chip">atendido</span> : <form action={markMessageRead}><input type="hidden" name="id" value={m.id} /><button className="btn ghost small">Marcar como atendido</button></form>}
              <time>{date(m.createdAt)}</time></li>))}
          </ul>
        )}
        <p className="muted">Para excluir, abra o membro em Membros e use “Apagar conta e dados”.</p>
      </section>
    </>
  );
}
