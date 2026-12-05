import Image from "next/image";
import type { Course } from "@/content/courses";
import { CourseActions } from "./course-actions";
import { CourseLink } from "./course-link";

export function CourseGrid({ courses }: { courses: Course[] }) {
  return (
    <div className="bento">
      {courses.map((c) => (
        <article key={c.slug} className="tile">
          <CourseLink course={c} decorative>
            {c.image
              ? <Image className="course-art" src={c.image} alt="" sizes="(max-width: 700px) 100vw, 360px" />
              : <span className="course-art course-art-text"><span lang="he" dir="rtl">{c.hebrew}</span><span>{c.name}</span></span>}
          </CourseLink>
          <h3><CourseLink course={c}>{c.name}</CourseLink></h3>
          <p>{c.summary}</p>
          <p><strong>{c.format}</strong></p>
          <CourseActions course={c} />
        </article>
      ))}
    </div>
  );
}
