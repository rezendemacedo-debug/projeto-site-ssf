import type { Metadata } from "next";
import Link from "next/link";
import { LessonGrid } from "@/components/lessons/lesson-card";
import type { Lesson } from "@/domain/lesson";
import { lessonService, savedLessonRepository } from "@/server/container";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Aulas salvas", robots: { index: false } };

export default async function SavedLessons() {
  const user = await requireUser();
  const saved = await savedLessonRepository.listByUser(user.id);
  const pick = (kind: string) => lessonService.byIds(saved.filter((s) => s.kind === kind).map((s) => s.lessonId));
  const [favorites, watched] = await Promise.all([pick("favorite"), pick("watched")]);
  return (
    <>
      <header className="panel-head"><h1>Aulas salvas</h1><p><Link className="link" href="/aulas">Explorar aulas →</Link></p></header>
      <Shelf title="Favoritas" lessons={favorites} empty="Abra uma aula e adicione aos favoritos para encontrá-la aqui." />
      <Shelf title="Assistidas" lessons={watched} empty="As aulas marcadas como assistidas aparecem aqui." />
    </>
  );
}

function Shelf({ title, lessons, empty }: { title: string; lessons: Lesson[]; empty: string }) {
  return <section><h2 style={{ marginBottom: 20 }}>{title}</h2>{lessons.length > 0 ? <LessonGrid lessons={lessons} /> : <p className="muted">{empty}</p>}</section>;
}
