import type { Metadata } from "next";
import Link from "next/link";
import { COURSES } from "@/content/courses";
import { courseRepository } from "@/server/container";
import { setCourseOpen } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Cursos · Administração", robots: { index: false } };

export default async function AdminCourses() {
  await requireAdmin();
  const [counts, open] = await Promise.all([courseRepository.lessonCounts(), courseRepository.openToAll()]);
  return (
    <>
      <header className="panel-head"><h1>Cursos</h1><p className="muted">Aulas dentro do site e acesso dos membros. A compra continua na Hotmart.</p></header>
      <section className="panel-card">
        <div className="table-scroll"><table>
          <thead><tr><th>Curso</th><th>Aulas no site</th><th>Acesso</th><th></th></tr></thead>
          <tbody>{COURSES.map((c) => (
            <tr key={c.slug}>
              <td><Link className="link" href={`/admin/cursos/${c.slug}`}>{c.name}</Link><br /><span className="muted">{c.format}</span></td>
              <td>{counts.get(c.slug) ?? 0}</td>
              <td>{open.has(c.slug) ? "Todos os membros" : "Só liberados"}</td>
              <td><form action={setCourseOpen}><input type="hidden" name="courseSlug" value={c.slug} /><input type="hidden" name="open" value={open.has(c.slug) ? "0" : "1"} /><button className="btn ghost small">{open.has(c.slug) ? "Restringir" : "Abrir a todos"}</button></form></td>
            </tr>))}
          </tbody>
        </table></div>
      </section>
    </>
  );
}
