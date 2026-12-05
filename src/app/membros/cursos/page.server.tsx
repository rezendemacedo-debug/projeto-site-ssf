import type { Metadata } from "next";
import Link from "next/link";
import { CourseGrid } from "@/components/courses/course-card";
import { COURSES } from "@/content/courses";
import { courseRepository } from "@/server/container";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Cursos", robots: { index: false } };

export default async function MembersCourses() {
  const user = await requireUser();
  const [access, counts] = await Promise.all([courseRepository.accessibleSlugs(user.id), courseRepository.lessonCounts()]);
  const mine = COURSES.filter((c) => access.has(c.slug));
  const others = COURSES.filter((c) => !access.has(c.slug));
  return (
    <>
      <header className="panel-head"><h1>Cursos</h1><p className="muted">Cursos do Rav Ventura.</p></header>
      <section>
        <h2 style={{ marginBottom: 16 }}>Meus cursos</h2>
        {mine.length === 0 ? <div className="panel-card"><p>Você ainda não tem cursos liberados. Depois da compra na Hotmart, a administração libera o acesso aqui.</p></div> : (
          <div className="bento">{mine.map((c) => (
            <Link key={c.slug} href={`/membros/cursos/${c.slug}`} className="tile">
              <h3>{c.name}</h3><p>{c.summary}</p><p className="muted">{counts.get(c.slug) ?? 0} aulas no site · assistir →</p>
            </Link>))}
          </div>
        )}
      </section>
      {others.length > 0 && <section><h2 style={{ margin: "32px 0 16px" }}>Adquirir novos cursos</h2><CourseGrid courses={others} /></section>}
    </>
  );
}
