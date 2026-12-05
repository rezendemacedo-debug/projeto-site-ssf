import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GrantForm } from "@/components/courses/grant-form";
import { LessonForm } from "@/components/courses/lesson-form";
import { COURSES } from "@/content/courses";
import { courseRepository } from "@/server/container";
import { addLesson, deleteLesson, grantCourse, revokeCourse, setCourseOpen } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Curso · Administração", robots: { index: false } };

export default async function AdminCourse({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const course = COURSES.find((c) => c.slug === slug);
  if (!course) notFound();
  const [lessons, students, open] = await Promise.all([courseRepository.lessons(slug), courseRepository.students(slug), courseRepository.openToAll()]);
  const isOpen = open.has(slug);
  return (
    <>
      <p><Link className="link" href="/admin/cursos">‹ Cursos</Link></p>
      <header className="panel-head"><h1>{course.name}</h1><p className="muted">{course.format}</p></header>
      <section className="panel-card">
        <h2>Aulas · {lessons.length}</h2>
        {lessons.length === 0 ? <p className="muted">Nenhuma aula publicada no site.</p> : (
          <ol className="panel-feed">{lessons.map((l) => (
            <li key={l.id}><span>{l.position}. {l.title}<br /><span className="muted">{l.youtubeId ? "vídeo" : "sem vídeo"}{l.fileId ? " · PDF" : ""}</span></span>
              <span />
              <form action={deleteLesson}><input type="hidden" name="id" value={l.id} /><button className="btn ghost small">Remover</button></form>
            </li>))}
          </ol>
        )}
      </section>
      <details className="panel-card" open={lessons.length === 0}>
        <summary><h2>Publicar nova aula</h2></summary>
        <LessonForm action={addLesson} courseSlug={slug} nextPosition={(lessons.at(-1)?.position ?? 0) + 1} />
      </details>
      <section className="panel-card stack">
        <h2>Acesso</h2>
        <form action={setCourseOpen} className="inline"><input type="hidden" name="courseSlug" value={slug} /><input type="hidden" name="open" value={isOpen ? "0" : "1"} />
          <span>{isOpen ? "Aberto a todos os membros ativos (cortesia)." : "Só para membros liberados abaixo (ex.: quem comprou na Hotmart)."}</span>
          <button className="btn ghost small">{isOpen ? "Restringir" : "Abrir a todos"}</button>
        </form>
        <GrantForm action={grantCourse} courseSlug={slug} />
        {students.length > 0 && (
          <ul className="panel-feed">{students.map((s) => (
            <li key={s.userId}><span>{s.name}<br /><span className="muted">{s.email}</span></span><time>{s.grantedAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</time>
              <form action={revokeCourse}><input type="hidden" name="courseSlug" value={slug} /><input type="hidden" name="userId" value={s.userId} /><button className="btn ghost small">Tirar acesso</button></form>
            </li>))}
          </ul>
        )}
      </section>
    </>
  );
}
