import type { Metadata } from "next";
import Link from "next/link";
import { studyRepository } from "@/server/container";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Estudo · Administração", robots: { index: false } };

const when = (d: Date) => d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const dayBr = (iso: string) => iso.split("-").reverse().join("/");

function weekAgo() {
  return new Date(Date.now() - 7 * 86_400_000);
}

type Search = { situacao?: string; busca?: string; aviso?: string };

export default async function AdminStudy({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = sp.situacao === "published" || sp.situacao === "draft" ? sp.situacao : undefined;
  const query = typeof sp.busca === "string" ? sp.busca.slice(0, 100) : "";
  const [counts, views, list] = await Promise.all([studyRepository.counts(), studyRepository.viewsSince(weekAgo()), studyRepository.list({ status, query })]);
  return (
    <>
      <header className="panel-head inline" style={{ justifyContent: "space-between" }}>
        <div><h1>Estudo</h1><p className="muted">Estudo do dia publicado na área de membros</p></div>
        <Link className="btn" href="/admin/estudo/novo">Publicar novo</Link>
      </header>
      {sp.aviso === "removido" && <p className="notice" role="status">Estudo apagado.</p>}
      <div className="panel-kpis">
        <div className="panel-card kpi-group"><h2>Estudos</h2><dl><div><dt>Publicados</dt><dd>{counts.published}</dd></div><div><dt>Rascunhos</dt><dd>{counts.draft}</dd></div></dl></div>
        <div className="panel-card kpi-group"><h2>Acessos · 7 dias</h2><dl><div><dt>Leitores únicos</dt><dd>{views.readers}</dd></div><div><dt>Aberturas</dt><dd>{views.views}</dd></div></dl></div>
      </div>
      <section className="panel-card">
        <h2>Estudos</h2>
        <form className="inline filters" method="get" style={{ marginBottom: 16 }}>
          <label className="inline">Situação
            <select name="situacao" defaultValue={status ?? ""}><option value="">Todos</option><option value="published">Publicados</option><option value="draft">Rascunhos</option></select>
          </label>
          <label className="inline">Buscar <input name="busca" type="search" defaultValue={query} placeholder="Título, referência ou tema" /></label>
          <button className="btn small">Filtrar</button>
        </form>
        {list.length === 0 ? <p className="muted">Nenhum estudo encontrado. Use “Publicar novo”.</p> : (
          <div className="table-scroll"><table>
            <thead><tr><th>Dia</th><th>Título</th><th>Situação</th></tr></thead>
            <tbody>{list.map((s) => (
              <tr key={s.id}><td>{dayBr(s.day)}</td><td><Link className="link" href={`/admin/estudo/${s.id}`}>{s.title}</Link><br /><span className="muted">{s.reference}</span></td><td><span className="chip">{s.status === "published" ? "Publicado" : "Rascunho"}</span></td></tr>
            ))}</tbody>
          </table></div>
        )}
      </section>
      <section className="panel-card">
        <h2>Quem acessou · últimos 7 dias</h2>
        {views.rows.length === 0 ? <p className="muted">Nenhum acesso registrado no período.</p> : (
          <div className="table-scroll"><table>
            <thead><tr><th>Membro</th><th>Estudo</th><th>Vezes</th><th>Último acesso</th></tr></thead>
            <tbody>{views.rows.map((r) => <tr key={`${r.email}${r.day}${r.title}`}><td>{r.name}<br /><span className="muted">{r.email}</span></td><td>{r.title}<br /><span className="muted">{dayBr(r.day)}</span></td><td>{r.count}</td><td>{when(r.lastAt)}</td></tr>)}</tbody>
          </table></div>
        )}
      </section>
    </>
  );
}
