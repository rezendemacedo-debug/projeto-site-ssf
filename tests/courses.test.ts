import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { youtubeId } from "@/domain/youtube";
import { createDatabase } from "@/server/db/client";
import { CourseRepository } from "@/server/repositories/course-repository";
import { SessionRepository } from "@/server/repositories/session-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import { AuthService } from "@/server/services/auth-service";
import { PasswordHasher } from "@/server/services/password-hasher";

describe("links do YouTube", () => {
  it("extrai o id dos formatos comuns", () => {
    for (const url of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ", "https://youtube.com/shorts/dQw4w9WgXcQ", "https://www.youtube.com/live/dQw4w9WgXcQ?si=x", "dQw4w9WgXcQ"]) expect(youtubeId(url)).toBe("dQw4w9WgXcQ");
  });
  it("recusa outros sites e links inseguros", () => {
    for (const url of ["https://evil.example/watch?v=dQw4w9WgXcQ", "http://youtube.com/watch?v=dQw4w9WgXcQ", "javascript:alert(1)", "https://youtube.com/watch?v=<script>"]) expect(youtubeId(url)).toBeNull();
  });
});

describe("cursos dentro do site", () => {
  let courses: CourseRepository;
  let member: string;

  beforeEach(async () => {
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    courses = new CourseRepository(db);
    const users = new UserRepository(db);
    await new AuthService(users, new SessionRepository(db), new PasswordHasher()).register({ name: "Aluno", email: "aluno@example.com", password: "senha-de-teste", city: "", motivation: "" }, { status: "active" });
    member = (await users.findByEmail("aluno@example.com"))!.id;
  });

  it("acesso só por matrícula ou curso aberto a todos", async () => {
    expect((await courses.accessibleSlugs(member)).size).toBe(0);
    await courses.grant("festas-judaicas", member);
    await courses.grant("festas-judaicas", member);
    await courses.setOpenToAll("parasha-da-semana", true);
    expect([...(await courses.accessibleSlugs(member))].sort()).toEqual(["festas-judaicas", "parasha-da-semana"]);
    await courses.revoke("festas-judaicas", member);
    await courses.setOpenToAll("parasha-da-semana", false);
    expect((await courses.accessibleSlugs(member)).size).toBe(0);
  });

  it("aulas em ordem e progresso do aluno", async () => {
    for (const [i, t] of ["Segunda", "Primeira"].entries()) await courses.addLesson({ id: `l${i}`, courseSlug: "festas-judaicas", title: t, position: t === "Primeira" ? 1 : 2, youtubeId: "", description: "", fileId: null, createdAt: new Date() });
    expect((await courses.lessons("festas-judaicas")).map((l) => l.title)).toEqual(["Primeira", "Segunda"]);
    await courses.markDone(member, "l1");
    await courses.markDone(member, "l1");
    expect([...(await courses.doneLessons(member, ["l0", "l1"]))]).toEqual(["l1"]);
    expect((await courses.lessonCounts()).get("festas-judaicas")).toBe(2);
  });
});

describe("sidur: só o aprovado pelo Rav aparece", () => {
  it("rascunho e pendente ficam fora; publicado aparece", async () => {
    const { PrayerRepository } = await import("@/server/repositories/prayer-repository");
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    const prayers = new PrayerRepository(db);
    const base = { hebrewTitle: "", section: "cabalat-shabat", position: 0, hebrewText: "טקסט", transliteration: "", translation: "", source: "", approvedAt: null, createdAt: new Date(), updatedAt: new Date() };
    await prayers.create({ ...base, id: "a", name: "Rascunho", status: "draft" });
    await prayers.create({ ...base, id: "b", name: "Pendente", status: "pending" });
    await prayers.create({ ...base, id: "c", name: "Aprovada", status: "published", approvedAt: new Date() });
    expect((await prayers.published()).map((p) => p.name)).toEqual(["Aprovada"]);
    expect(await prayers.publishedOne("b")).toBeNull();
    expect(await prayers.list("pending")).toHaveLength(1);
  });
});
