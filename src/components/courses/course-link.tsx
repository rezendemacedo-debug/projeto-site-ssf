"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSacredTime } from "@/components/ui/use-sacred-time";
import type { Course } from "@/content/courses";

/**
 * Curso com página de venda: a arte e o nome levam direto à Hotmart, onde a compra é feita.
 * Em Shabat e Yom Tov (ou sem página de venda) levam à página do curso no site.
 */
export function CourseLink({ course, children, decorative }: { course: Pick<Course, "slug" | "buyUrl">; children: ReactNode; decorative?: boolean }) {
  const sacred = useSacredTime();
  const extra = decorative ? { tabIndex: -1, "aria-hidden": true as const } : {};
  if (sacred === false && course.buyUrl) return <a href={course.buyUrl} target="_blank" rel="noopener" {...extra}>{children}</a>;
  return <Link href={`/cursos/${course.slug}`} {...extra}>{children}</Link>;
}
