import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { createDatabase } from "@/server/db/client";
import { LoginLinkRepository } from "@/server/repositories/login-link-repository";
import { SessionRepository } from "@/server/repositories/session-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import { AuthService } from "@/server/services/auth-service";
import { LoginLinkService } from "@/server/services/login-link-service";
import type { Email, Mailer } from "@/server/services/mailer";
import { PasswordHasher } from "@/server/services/password-hasher";

class FakeMailer implements Mailer {
  sent: Email[] = [];
  async send(email: Email) {
    this.sent.push(email);
  }
  lastToken() {
    return this.sent.at(-1)?.text.match(/token=([\w-]+)/)?.[1] ?? "";
  }
}

describe("link de acesso", () => {
  let mailer: FakeMailer;
  let users: UserRepository;
  let auth: AuthService;
  let service: LoginLinkService;
  let now: Date;

  beforeEach(async () => {
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    mailer = new FakeMailer();
    users = new UserRepository(db);
    auth = new AuthService(users, new SessionRepository(db), new PasswordHasher());
    now = new Date("2026-12-05T12:00:00Z");
    service = new LoginLinkService(users, new LoginLinkRepository(db), mailer, "https://site", () => now);
    await auth.register({ name: "Davi Levi", email: "davi@example.com", password: "senha-de-teste", city: "", motivation: "" }, { status: "active" });
    await auth.register({ name: "Ana Cohen", email: "ana@example.com", password: "senha-de-teste", city: "", motivation: "" });
  });

  it("entra uma vez só com o link", async () => {
    await service.request("davi@example.com");
    expect(mailer.sent[0]!.subject).toContain("link de acesso");
    const token = mailer.lastToken();
    const first = await service.consume(token);
    expect(first.status).toBe("ok");
    const session = await auth.startSession(first.userId!);
    expect(session.ok && (await auth.authenticate(session.token))?.email).toBe("davi@example.com");
    expect((await service.consume(token)).status).toBe("invalid");
  });

  it("só membro aprovado recebe link", async () => {
    await service.request("ana@example.com");
    await service.request("ninguem@example.com");
    expect(mailer.sent).toHaveLength(0);
  });

  it("vence em 15 minutos", async () => {
    await service.request("davi@example.com");
    now = new Date(now.getTime() + 15 * 60_000);
    expect((await service.consume(mailer.lastToken())).status).toBe("expired");
  });

  it("abrir a página não gasta o link", async () => {
    await service.request("davi@example.com");
    const token = mailer.lastToken();
    expect(await service.check(token)).toBe("ok");
    expect(await service.check(token)).toBe("ok");
    expect((await service.consume(token)).status).toBe("ok");
  });

  it("conta suspensa depois do pedido não entra", async () => {
    await service.request("davi@example.com");
    const user = await users.findByEmail("davi@example.com");
    await users.setStatus(user!.id, "blocked");
    expect((await service.consume(mailer.lastToken())).status).toBe("invalid");
  });
});
