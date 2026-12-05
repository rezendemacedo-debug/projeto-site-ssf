import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { createDatabase } from "@/server/db/client";
import { MessageRepository } from "@/server/repositories/message-repository";
import { SessionRepository } from "@/server/repositories/session-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import { AuthService } from "@/server/services/auth-service";
import { PasswordHasher } from "@/server/services/password-hasher";

describe("administração", () => {
  let users: UserRepository;
  let messages: MessageRepository;

  beforeEach(async () => {
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    users = new UserRepository(db);
    messages = new MessageRepository(db);
    const auth = new AuthService(users, new SessionRepository(db), new PasswordHasher());
    const add = (name: string, email: string, status: "pending" | "active" | "blocked") =>
      auth.register({ name, email, password: "senha-de-teste", city: "", motivation: "" }, { status });
    await add("Davi Levi", "davi@example.com", "active");
    await add("Ana Cohen", "ana@example.com", "pending");
    await add("Rute Mizrahi", "rute@example.com", "pending");
    await add("Boaz Katz", "boaz_100%@example.com", "blocked");
  });

  it("filtra por situação e busca por nome ou e-mail", async () => {
    expect((await users.search({ status: "pending" })).total).toBe(2);
    expect((await users.search({ query: "COHEN" })).rows.map((u) => u.email)).toEqual(["ana@example.com"]);
    expect((await users.search({ query: "rute@" })).total).toBe(1);
    expect((await users.search({ status: "active", query: "ana" })).total).toBe(0);
  });

  it("curingas do LIKE na busca não viram filtro", async () => {
    expect((await users.search({ query: "%" })).total).toBe(4);
    expect((await users.search({ query: "_" })).total).toBe(4);
  });

  it("pagina a lista e não devolve o hash da senha", async () => {
    const first = await users.search({ limit: 3, offset: 0 });
    const second = await users.search({ limit: 3, offset: 3 });
    expect(first.total).toBe(4);
    expect(first.rows).toHaveLength(3);
    expect(second.rows).toHaveLength(1);
    expect(first.rows[0]).not.toHaveProperty("passwordHash");
  });

  it("conta membros por situação e cadastros recentes", async () => {
    expect(await users.stats(new Date(0))).toEqual({ pending: 2, active: 1, blocked: 1, total: 4, recent: 4 });
    expect((await users.stats(new Date(Date.now() + 60_000))).recent).toBe(0);
  });

  it("conta e filtra mensagens não lidas", async () => {
    await messages.create({ name: "Ana", email: "ana@example.com", subject: "Dúvida", body: "Mensagem de teste." });
    await messages.create({ name: "Davi", email: "davi@example.com", subject: "Outra", body: "Mensagem de teste." });
    const [first] = await messages.list();
    await messages.markRead(first!.id);
    expect(await messages.countUnread()).toBe(1);
    expect(await messages.list({ unreadOnly: true })).toHaveLength(1);
  });

  it("resume as fichas pendentes", async () => {
    const summary = await users.pendingSummary(new Date(0));
    expect(summary.today).toBe(2);
    expect(summary.oldest).toBeInstanceOf(Date);
    expect((await users.pendingSummary(new Date(Date.now() + 60_000))).today).toBe(0);
  });

  it("separa os pedidos de LGPD das outras mensagens", async () => {
    await messages.create({ name: "Ana", email: "ana@example.com", subject: "Pedido de exclusão de conta (LGPD)", body: "Teste." });
    await messages.create({ name: "Davi", email: "davi@example.com", subject: "Dúvida", body: "Teste." });
    const lgpd = await messages.listLgpd();
    expect(lgpd.map((m) => m.subject)).toEqual(["Pedido de exclusão de conta (LGPD)"]);
    await messages.markRead(lgpd[0]!.id);
    expect(await messages.listLgpd({ openOnly: true })).toHaveLength(0);
  });
});
