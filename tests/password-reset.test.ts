import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { createDatabase } from "@/server/db/client";
import { resetSchema } from "@/server/http/schemas";
import { PasswordResetRepository } from "@/server/repositories/password-reset-repository";
import { SessionRepository } from "@/server/repositories/session-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import { AuthService } from "@/server/services/auth-service";
import type { Email, Mailer } from "@/server/services/mailer";
import { PasswordHasher } from "@/server/services/password-hasher";
import { PasswordResetService } from "@/server/services/password-reset-service";

class FakeMailer implements Mailer {
  sent: Email[] = [];
  async send(email: Email) {
    this.sent.push(email);
  }
  lastToken() {
    return this.sent.at(-1)?.text.match(/token=([\w-]+)/)?.[1] ?? "";
  }
}

describe("esqueci a senha", () => {
  let mailer: FakeMailer;
  let users: UserRepository;
  let auth: AuthService;
  let service: PasswordResetService;
  let now: Date;

  beforeEach(async () => {
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    mailer = new FakeMailer();
    users = new UserRepository(db);
    const sessions = new SessionRepository(db);
    const hasher = new PasswordHasher();
    auth = new AuthService(users, sessions, hasher);
    now = new Date("2026-12-05T12:00:00Z");
    service = new PasswordResetService(users, new PasswordResetRepository(db), sessions, hasher, mailer, "https://site", () => now);
    await auth.register({ name: "Davi Levi", email: "davi@example.com", password: "senha-antiga-1", city: "", motivation: "" }, { status: "active" });
  });

  const minutes = (n: number) => (now = new Date(now.getTime() + n * 60_000));

  it("envia link de uso único e troca a senha", async () => {
    await service.request("davi@example.com");
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]!.text).toContain("https://site/entrar/redefinir?token=");
    const token = mailer.lastToken();
    expect(await service.check(token)).toBe("ok");

    expect(await service.reset(token, "senha-nova-123")).toBe("ok");
    expect((await auth.login("davi@example.com", "senha-antiga-1")).ok).toBe(false);
    expect((await auth.login("davi@example.com", "senha-nova-123")).ok).toBe(true);
    expect(await service.reset(token, "outra-senha-99")).toBe("invalid");
  });

  it("não envia nada para e-mail sem cadastro nem para conta suspensa", async () => {
    await service.request("ninguem@example.com");
    const user = await users.findByEmail("davi@example.com");
    await users.setStatus(user!.id, "blocked");
    await service.request("davi@example.com");
    expect(mailer.sent).toHaveLength(0);
  });

  it("link vence em 60 minutos", async () => {
    await service.request("davi@example.com");
    const token = mailer.lastToken();
    minutes(60);
    expect(await service.reset(token, "senha-nova-123")).toBe("expired");
  });

  it("novo pedido invalida o link anterior", async () => {
    await service.request("davi@example.com");
    const first = mailer.lastToken();
    await service.request("davi@example.com");
    expect(await service.check(first)).toBe("invalid");
    expect(await service.check(mailer.lastToken())).toBe("ok");
  });

  it("trocar a senha encerra as sessões abertas", async () => {
    const login = await auth.login("davi@example.com", "senha-antiga-1");
    if (!login.ok) throw new Error("login falhou");
    expect(await auth.authenticate(login.token)).not.toBeNull();
    await service.request("davi@example.com");
    await service.reset(mailer.lastToken(), "senha-nova-123");
    expect(await auth.authenticate(login.token)).toBeNull();
  });

  it("recusa token vazio ou inventado", async () => {
    expect(await service.check("")).toBe("invalid");
    expect(await service.check("inventado")).toBe("invalid");
  });

  it("exige as duas senhas iguais e com 10 caracteres", () => {
    expect(resetSchema.safeParse({ password: "senha-nova-123", confirm: "senha-nova-124" }).success).toBe(false);
    expect(resetSchema.safeParse({ password: "curta", confirm: "curta" }).success).toBe(false);
    expect(resetSchema.safeParse({ password: "senha-nova-123", confirm: "senha-nova-123" }).success).toBe(true);
  });
});

describe("remetente dos e-mails", async () => {
  const { senderDomain, senderProblem } = await import("@/domain/mail-sender");

  it("recusa e-mail gratuito, que cairia no spam", () => {
    expect(senderProblem("sinagogacentral@gmail.com")).toContain("gmail.com");
    expect(senderProblem("SSF <contato@hotmail.com>")).toContain("hotmail.com");
    expect(senderProblem("sem-arroba")).not.toBeNull();
  });

  it("aceita domínio próprio, com ou sem nome", () => {
    expect(senderProblem("Sinagoga Sem Fronteiras <nao-responda@sinagogasemfronteiras.com.br>")).toBeNull();
    expect(senderDomain("Nome <a@Exemplo.COM.br>")).toBe("exemplo.com.br");
  });
});
