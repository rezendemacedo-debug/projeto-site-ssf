import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseActions } from "@/components/courses/course-actions";
import { COURSES } from "@/content/courses";
import { courseRepository } from "@/server/container";
import { completeLesson } from "@/server/http/actions";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Curso", robots: { index: false } };

export default async function MemberCourse({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ aula?: string; concluido?: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const { aula, concluido } = await searchParams;
  const course = COURSES.find((c) => c.slug === slug);
  if (!course) notFound();
  const access = await courseRepository.accessibleSlugs(user.id);
  if (!access.has(slug)) {
    return (
      <>
        <p><Link className="link" href="/membros/cursos">‹ Cursos</Link></p>
        <header className="panel-head"><h1>{course.name}</h1><p className="muted">{course.format}</p></header>
        <div className="panel-card stack"><p>{course.summary}</p><p className="muted">Este curso ainda não está liberado na sua conta. Depois da compra, a administração libera o acesso.</p><CourseActions course={course} /></div>
      </>
    );
  }
  const lessons = await courseRepository.lessons(slug);
  const done = await courseRepository.doneLessons(user.id, lessons.map((l) => l.id));
  const current = lessons.find((l) => l.id === aula) ?? lessons.find((l) => !done.has(l.id)) ?? lessons[0];
  const pct = lessons.length ? Math.round((done.size / lessons.length) * 100) : 0;
  return (
    <>
      <p><Link className="link" href="/membros/cursos">‹ Meus cursos</Link></p>
      <header className="panel-head"><h1>{course.name}</h1><p className="muted">{done.size} de {lessons.length} aulas concluídas · {pct}%</p></header>
      <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>
      {concluido && <p className="notice" role="status">Parabéns, você concluiu todas as aulas deste curso. ברוך הבא</p>}
      {lessons.length === 0 ? <div className="panel-card"><p>O Rav ainda não publicou aulas deste curso no site.</p></div> : (
        <div className="course-room">
          <section className="panel-card stack">
            {current && (
              <>
                <h2>{current.title}</h2>
                {current.youtubeId && (
                  <div className="video"><iframe src={`https://www.youtube-nocookie.com/embed/${current.youtubeId}?rel=0`} title={current.title} allow="encrypted-media; picture-in-picture; fullscreen" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></div>
                )}
                {current.description && <p style={{ whiteSpace: "pre-line" }}>{current.description}</p>}
                {current.fileId && <p><a className="btn ghost small" href={`/arquivos/${current.fileId}`} target="_blank" rel="noopener">Material PDF da aula</a></p>}
                {!done.has(current.id) && <form action={completeLesson}><input type="hidden" name="id" value={current.id} /><button className="btn">Concluir aula e ir à próxima →</button></form>}
                {done.has(current.id) && <p className="muted">Aula concluída ✓</p>}
              </>
            )}
          </section>
          <nav className="panel-card" aria-label="Aulas do curso">
            <h2>Aulas</h2>
            <ol className="lesson-list">{lessons.map((l) => (
              <li key={l.id}><Link href={`/membros/cursos/${slug}?aula=${l.id}`} aria-current={l.id === current?.id ? "page" : undefined}>{done.has(l.id) ? "✓ " : ""}{l.title}</Link></li>
            ))}</ol>
          </nav>
        </div>
      )}
    </>
  );
}
