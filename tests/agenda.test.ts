import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { consultationSchema } from "@/server/http/schemas";
import { createDatabase } from "@/server/db/client";
import { ConsultationRepository } from "@/server/repositories/consultation-repository";
import { EventRepository } from "@/server/repositories/event-repository";
import { SessionRepository } from "@/server/repositories/session-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import { AuthService } from "@/server/services/auth-service";
import { PasswordHasher } from "@/server/services/password-hasher";

describe("encontros e consultas", () => {
  let events: EventRepository;
  let consultations: ConsultationRepository;
  let ana: string;
  let davi: string;

  beforeEach(async () => {
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    events = new EventRepository(db);
    consultations = new ConsultationRepository(db);
    const users = new UserRepository(db);
    const auth = new AuthService(users, new SessionRepository(db), new PasswordHasher());
    for (const [n, e] of [["Ana", "ana@example.com"], ["Davi", "davi@example.com"]]) await auth.register({ name: n!, email: e!, password: "senha-de-teste", city: "", motivation: "" }, { status: "active" });
    ana = (await users.findByEmail("ana@example.com"))!.id;
    davi = (await users.findByEmail("davi@example.com"))!.id;
  });

  it("presença: pedido, confirmação, contagem e cancelamento", async () => {
    const id = crypto.randomUUID();
    await events.create({ id, title: "Cabalat Shabat", startsAt: new Date(Date.now() + 86_400_000), neighborhood: "Centro", address: "Rua Fictícia, 1", notes: "", capacity: 10, createdAt: new Date() });
    await events.create({ id: crypto.randomUUID(), title: "Passado", startsAt: new Date(Date.now() - 86_400_000), neighborhood: "", address: "", notes: "", capacity: 0, createdAt: new Date() });
    await events.rsvp(id, ana, 3);
    await events.rsvp(id, davi, 2);
    await events.rsvp(id, ana, 4); // atualiza, não duplica
    await events.setRsvpStatus(id, ana, "approved");
    const [row] = await events.upcoming(new Date());
    expect(row).toMatchObject({ approved: 4, pending: 1 });
    expect(await events.pendingCount()).toBe(1);
    expect((await events.upcoming(new Date())).map((u) => u.event.title)).toEqual(["Cabalat Shabat"]);
    await events.cancelRsvp(id, davi);
    expect(await events.pendingCount()).toBe(0);
  });

  it("consulta exige consentimento e chega à administração", async () => {
    expect(consultationSchema.safeParse({ mode: "video", preferred: "terça à noite" }).success).toBe(false);
    const ok = consultationSchema.safeParse({ mode: "video", preferred: "terça à noite", topic: "", consent: "on" });
    expect(ok.success).toBe(true);
    const now = new Date();
    await consultations.create({ id: crypto.randomUUID(), userId: ana, mode: "video", preferred: "terça", topic: "Tema fictício", consentAt: now, status: "pending", scheduledFor: "", createdAt: now });
    expect(await consultations.pendingCount()).toBe(1);
    const [c] = await consultations.all();
    await consultations.update(c!.c.id, { status: "confirmed", scheduledFor: "terça, 20h" });
    expect((await consultations.mine(ana))[0]).toMatchObject({ status: "confirmed", scheduledFor: "terça, 20h" });
    expect(await consultations.mine(davi)).toHaveLength(0);
  });
});

describe("avisos do site", () => {
  it("só aceita link do próprio site ou https", async () => {
    const { noticeSchema } = await import("@/server/http/schemas");
    expect(noticeSchema.safeParse({ text: "Aula especial", link: "/cursos" }).success).toBe(true);
    expect(noticeSchema.safeParse({ text: "Aula especial", link: "https://youtube.com/x" }).success).toBe(true);
    for (const link of ["javascript:alert(1)", "//evil.example", "http://inseguro.example", "data:text/html,x"]) expect(noticeSchema.safeParse({ text: "Aviso", link }).success).toBe(false);
  });
});
