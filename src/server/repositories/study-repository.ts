import { and, asc, count, desc, eq, gt, gte, like, lt, or, type SQL, sql, sum } from "drizzle-orm";
import type { Database } from "../db/client";
import { type Study, studies, studyViews, users } from "../db/schema";

export type StudyInput = Omit<Study, "id" | "createdAt" | "updatedAt" | "publishedAt" | "status">;

export class StudyRepository {
  constructor(private readonly db: Database) {}

  async create(study: Study) {
    await this.db.insert(studies).values(study);
  }

  async update(id: string, data: Partial<Study>) {
    await this.db.update(studies).set(data).where(eq(studies.id, id));
  }

  async delete(id: string) {
    await this.db.delete(studies).where(eq(studies.id, id));
  }

  async find(id: string) {
    const [row] = await this.db.select().from(studies).where(eq(studies.id, id)).limit(1);
    return row ?? null;
  }

  async slugTaken(slug: string, exceptId?: string) {
    const [row] = await this.db.select({ id: studies.id }).from(studies).where(eq(studies.slug, slug)).limit(1);
    return !!row && row.id !== exceptId;
  }

  /** Estudo publicado de um dia (o mais recente, se houver mais de um). */
  async publishedOn(day: string) {
    const [row] = await this.db.select().from(studies).where(and(eq(studies.day, day), eq(studies.status, "published"))).orderBy(desc(studies.publishedAt)).limit(1);
    return row ?? null;
  }

  /** Dias publicados vizinhos, para navegar entre estudos. */
  async neighbors(day: string) {
    const published = eq(studies.status, "published");
    const [prev] = await this.db.select({ day: studies.day }).from(studies).where(and(published, lt(studies.day, day))).orderBy(desc(studies.day)).limit(1);
    const [next] = await this.db.select({ day: studies.day }).from(studies).where(and(published, gt(studies.day, day))).orderBy(asc(studies.day)).limit(1);
    return { prev: prev?.day ?? null, next: next?.day ?? null };
  }

  list({ status, query, limit = 50 }: { status?: Study["status"]; query?: string; limit?: number }) {
    const filters: SQL[] = [];
    if (status) filters.push(eq(studies.status, status));
    const q = query?.replace(/[%_]/g, "").trim();
    if (q) filters.push(or(like(studies.title, `%${q}%`), like(studies.reference, `%${q}%`), like(studies.summary, `%${q}%`))!);
    return this.db.select().from(studies).where(filters.length ? and(...filters) : undefined).orderBy(desc(studies.day), desc(studies.updatedAt)).limit(limit);
  }

  async counts() {
    const rows = await this.db.select({ status: studies.status, n: count() }).from(studies).groupBy(studies.status);
    const by = Object.fromEntries(rows.map((r) => [r.status, r.n]));
    return { published: by.published ?? 0, draft: by.draft ?? 0 };
  }

  async recordView(studyId: string, userId: string, at = new Date()) {
    await this.db
      .insert(studyViews)
      .values({ studyId, userId, count: 1, lastAt: at })
      .onConflictDoUpdate({ target: [studyViews.studyId, studyViews.userId], set: { count: sql`${studyViews.count} + 1`, lastAt: at } });
  }

  /** Quem abriu estudos desde uma data. */
  async viewsSince(since: Date) {
    const rows = await this.db
      .select({ name: users.name, email: users.email, title: studies.title, day: studies.day, count: studyViews.count, lastAt: studyViews.lastAt })
      .from(studyViews)
      .innerJoin(users, eq(users.id, studyViews.userId))
      .innerJoin(studies, eq(studies.id, studyViews.studyId))
      .where(gte(studyViews.lastAt, since))
      .orderBy(desc(studyViews.lastAt))
      .limit(200);
    const [totals] = await this.db
      .select({ readers: sql<number>`count(distinct ${studyViews.userId})`, views: sum(studyViews.count) })
      .from(studyViews)
      .where(gte(studyViews.lastAt, since));
    return { rows, readers: Number(totals?.readers ?? 0), views: Number(totals?.views ?? 0) };
  }
}
