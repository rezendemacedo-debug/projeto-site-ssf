import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { Database } from "../db/client";
import { type CourseLesson, courseLessons, courseSettings, enrollments, lessonProgress, users } from "../db/schema";

export class CourseRepository {
  constructor(private readonly db: Database) {}

  lessons(courseSlug: string) {
    return this.db.select().from(courseLessons).where(eq(courseLessons.courseSlug, courseSlug)).orderBy(asc(courseLessons.position), asc(courseLessons.createdAt));
  }

  async lesson(id: string) {
    const [row] = await this.db.select().from(courseLessons).where(eq(courseLessons.id, id)).limit(1);
    return row ?? null;
  }

  async addLesson(lesson: CourseLesson) {
    await this.db.insert(courseLessons).values(lesson);
  }

  async deleteLesson(id: string) {
    await this.db.delete(courseLessons).where(eq(courseLessons.id, id));
  }

  async lessonCounts() {
    const rows = await this.db.select({ slug: courseLessons.courseSlug, n: sql<number>`count(*)` }).from(courseLessons).groupBy(courseLessons.courseSlug);
    return new Map(rows.map((r) => [r.slug, Number(r.n)]));
  }

  async openToAll() {
    const rows = await this.db.select().from(courseSettings).where(eq(courseSettings.openToAll, true));
    return new Set(rows.map((r) => r.courseSlug));
  }

  async setOpenToAll(courseSlug: string, open: boolean) {
    await this.db.insert(courseSettings).values({ courseSlug, openToAll: open }).onConflictDoUpdate({ target: courseSettings.courseSlug, set: { openToAll: open } });
  }

  async grant(courseSlug: string, userId: string) {
    await this.db.insert(enrollments).values({ courseSlug, userId, grantedAt: new Date() }).onConflictDoNothing();
  }

  async revoke(courseSlug: string, userId: string) {
    await this.db.delete(enrollments).where(and(eq(enrollments.courseSlug, courseSlug), eq(enrollments.userId, userId)));
  }

  students(courseSlug: string) {
    return this.db
      .select({ userId: users.id, name: users.name, email: users.email, grantedAt: enrollments.grantedAt })
      .from(enrollments)
      .innerJoin(users, eq(users.id, enrollments.userId))
      .where(eq(enrollments.courseSlug, courseSlug))
      .orderBy(asc(users.name));
  }

  /** Cursos a que o membro tem acesso: matrícula ou curso aberto a todos. */
  async accessibleSlugs(userId: string) {
    const [mine, open] = await Promise.all([this.db.select({ slug: enrollments.courseSlug }).from(enrollments).where(eq(enrollments.userId, userId)), this.openToAll()]);
    return new Set([...mine.map((m) => m.slug), ...open]);
  }

  async doneLessons(userId: string, lessonIds: string[]) {
    if (lessonIds.length === 0) return new Set<string>();
    const rows = await this.db.select({ id: lessonProgress.lessonId }).from(lessonProgress).where(and(eq(lessonProgress.userId, userId), inArray(lessonProgress.lessonId, lessonIds)));
    return new Set(rows.map((r) => r.id));
  }

  async markDone(userId: string, lessonId: string) {
    await this.db.insert(lessonProgress).values({ userId, lessonId, doneAt: new Date() }).onConflictDoNothing();
  }
}
