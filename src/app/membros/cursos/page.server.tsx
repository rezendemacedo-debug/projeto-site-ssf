import type { Metadata } from "next";
import { CourseGrid } from "@/components/courses/course-card";
import { COURSES } from "@/content/courses";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Cursos", robots: { index: false } };

export default async function MembersCourses() {
  await requireUser();
  return (
    <>
      <header className="panel-head"><h1>Cursos</h1><p className="muted">Cursos do Rav Ventura. A compra é feita na Hotmart.</p></header>
      <CourseGrid courses={COURSES} />
    </>
  );
}
