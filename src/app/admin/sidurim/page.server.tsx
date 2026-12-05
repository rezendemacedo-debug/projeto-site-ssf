import type { Metadata } from "next";
import Link from "next/link";
import { sectionLabel } from "@/domain/siddur";
import { prayerRepository } from "@/server/container";
import { setPrayerStatus } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Sidurim · Administração", robots: { index: false } };

const STATUS = { draft: "Rascunho", pending: "Aguardando o Rav", published: "No ar" } as const;
const NOTICES: Record<string, string> = { draft: "Rascunho salvo.", pending: "Enviada para a aprovação do Rav.", published: "Aprovada e publicada no sidur dos membros.", removida: "Reza apagada." };

export default async function AdminPrayers({ searchParams }: { searchParams: Promise<{ situacao?: string; aviso?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = sp.situacao === "draft" || sp.situacao === "pending" || sp.situacao === "published" ? sp.situacao : undefined;
  const [list, all] = await Promise.all([prayerRepository.list(status), prayerRepository.list()]);
  const count = (s: keyof typeof STATUS) => all.filter((p) => p.status === s).length;
  return (
    <>
      <header className="panel-head inline" style={{ justifyContent: "space-between" }}>
        <div><h1>Sidurim online</h1><p className="muted">Acervo, inserção e aprovação do Rav</p></div>
        <Link className="btn" href="/admin/sidurim/nova">Inserir reza</Link>
      </header>
      {sp.aviso && NOTICES[sp.aviso] && <p className="notice" role="status">{NOTICES[sp.aviso]}</p>}
      <nav className="inline">
        <Link className={`btn small${status ? " ghost" : ""}`} href="/admin/sidurim">Todas · {all.length}</Link>
        <Link className={`btn small${status === "published" ? "" : " ghost"}`} href="/admin/sidurim?situacao=published">No ar · {count("published")}</Link>
        <Link className={`btn small${status === "pending" ? "" : " ghost"}`} href="/admin/sidurim?situacao=pending">Aguardando o Rav · {count("pending")}</Link>
        <Link className={`btn small${status === "draft" ? "" : " ghost"}`} href="/admin/sidurim?situacao=draft">Rascunhos · {count("draft")}</Link>
      </nav>
      <section className="panel-card">
        {list.length === 0 ? <p className="muted">Nenhuma reza encontrada.</p> : (
          <div className="table-scroll"><table>
            <thead><tr><th>Reza</th><th>Seção</th><th>Situação</th><th>Ação</th></tr></thead>
            <tbody>{list.map((p) => (
              <tr key={p.id}>
                <td><Link className="link" href={`/admin/sidurim/${p.id}`}>{p.name}</Link>{p.hebrewTitle && <><br /><span lang="he" dir="rtl" className="muted">{p.hebrewTitle}</span></>}</td>
                <td>{sectionLabel(p.section)}</td>
                <td><span className="chip">{STATUS[p.status]}</span></td>
                <td><form action={setPrayerStatus}><input type="hidden" name="id" value={p.id} />
                  {p.status === "published" ? <button className="btn ghost small" name="status" value="draft">Tirar do ar</button> : p.hebrewText ? <button className="btn small" name="status" value="published">Aprovar (Rav)</button> : <span className="muted">sem texto</span>}
                </form></td>
              </tr>))}
            </tbody>
          </table></div>
        )}
        <p className="muted">Fila do Rav: só o que ele aprovar entra no sidur dos membros.</p>
      </section>
    </>
  );
}
