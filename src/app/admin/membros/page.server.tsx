import type { Metadata } from "next";
import Link from "next/link";
import { CreateMemberForm } from "@/components/admin/create-member-form";
import { MEMBERSHIP_TIERS } from "@/domain/membership";
import { userRepository } from "@/server/container";
import { createMember, setMemberStatus } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Membros · Administração", robots: { index: false } };

const PAGE = 50;
const STATUS_LABEL = { pending: "Pendente", active: "Ativo", blocked: "Suspenso" } as const;
const TIER = Object.fromEntries(MEMBERSHIP_TIERS.map((t) => [t.value, t.label]));
type Search = { situacao?: string; busca?: string; pagina?: string; aviso?: string; cadastrar?: string };

export default async function AdminMembers({ searchParams }: { searchParams: Promise<Search> }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const status = sp.situacao === "pending" || sp.situacao === "active" || sp.situacao === "blocked" ? sp.situacao : undefined;
  const query = typeof sp.busca === "string" ? sp.busca.slice(0, 100) : "";
  const page = Math.max(1, Number.parseInt(sp.pagina ?? "1", 10) || 1);
  const { rows, total } = await userRepository.search({ status, query, limit: PAGE, offset: (page - 1) * PAGE });
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const link = (p: number) => `/admin/membros?${new URLSearchParams({ ...(status && { situacao: status }), ...(query && { busca: query }), pagina: String(p) })}`;
  return (
    <>
      <header className="panel-head"><h1>Membros</h1><p className="muted">{total} {total === 1 ? "cadastro" : "cadastros"}</p></header>
      <details className="panel-card" id="cadastrar" open={sp.cadastrar === "1"}>
        <summary><h2>Cadastrar membro</h2></summary>
        <CreateMemberForm action={createMember} />
      </details>
      <div className="panel-card">
        {sp.aviso === "removido" && <p className="notice" role="status" style={{ marginBottom: 20 }}>Conta e dados apagados.</p>}
        <form className="inline filters" method="get" style={{ marginBottom: 24 }}>
          <label className="inline">Situação
            <select name="situacao" defaultValue={status ?? ""}>
              <option value="">Todas</option>
              {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="inline">Buscar <input name="busca" type="search" defaultValue={query} placeholder="Nome ou e-mail" /></label>
          <button className="btn small">Filtrar</button>
        </form>
        <div className="table-scroll" style={{ marginBlock: "16px 24px" }}>
          <table>
            <thead><tr><th>Nome</th><th>Local</th><th>Categoria</th><th>Situação</th><th>Ação</th></tr></thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td><Link className="link" href={`/admin/membros/${u.id}`}>{[u.title, u.name].filter(Boolean).join(" ")}</Link><br /><span className="muted">{u.email}{u.emailVerifiedAt ? "" : " · e-mail não confirmado"}</span></td>
                  <td>{[u.city, u.state, u.country].filter(Boolean).join(", ") || "—"}</td>
                  <td>{TIER[u.tier] ?? "—"}</td>
                  <td>{STATUS_LABEL[u.status]}{u.role === "admin" && " · admin"}</td>
                  <td>{u.id !== admin.id && (
                    <form action={setMemberStatus} className="inline"><input type="hidden" name="id" value={u.id} />
                      {u.status !== "active" && <button className="btn small" name="status" value="active">Aprovar</button>}
                      {u.status !== "blocked" && <button className="btn ghost small" name="status" value="blocked">Suspender</button>}
                    </form>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <nav className="inline" aria-label="Páginas">
            {page > 1 && <Link className="btn ghost small" href={link(page - 1)}>‹ Anterior</Link>}
            <span className="muted">Página {page} de {pages}</span>
            {page < pages && <Link className="btn ghost small" href={link(page + 1)}>Próxima ›</Link>}
          </nav>
        )}
      </div>
    </>
  );
}
