import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { createDatabase } from "@/server/db/client";
import { changePasswordSchema } from "@/server/http/schemas";
import { MessageRepository } from "@/server/repositories/message-repository";
import { SavedLessonRepository } from "@/server/repositories/saved-lesson-repository";
import { SessionRepository } from "@/server/repositories/session-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import { AccountService } from "@/server/services/account-service";
import { AuthService } from "@/server/services/auth-service";
import { PasswordHasher } from "@/server/services/password-hasher";

describe("minha conta", () => {
  let users: UserRepository;
  let auth: AuthService;
  let messages: MessageRepository;
  let saved: SavedLessonRepository;
  let service: AccountService;

  beforeEach(async () => {
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    users = new UserRepository(db);
    const sessions = new SessionRepository(db);
    const hasher = new PasswordHasher();
    messages = new MessageRepository(db);
    saved = new SavedLessonRepository(db);
    auth = new AuthService(users, sessions, hasher);
    service = new AccountService(users, sessions, saved, messages, hasher, () => new Date("2026-12-05T12:00:00Z"));
    await auth.register({ name: "Davi Levi", email: "davi@example.com", password: "senha-antiga-1", city: "Recife", motivation: "" }, { status: "active" });
  });

  it("troca a senha só com a senha atual certa e encerra as sessões", async () => {
    const login = await auth.login("davi@example.com", "senha-antiga-1");
    if (!login.ok) throw new Error("login falhou");
    expect(await service.changePassword("davi@example.com", "errada", "senha-nova-123")).toBe(false);
    expect(await auth.authenticate(login.token)).not.toBeNull();

    expect(await service.changePassword("davi@example.com", "senha-antiga-1", "senha-nova-123")).toBe(true);
    expect(await auth.authenticate(login.token)).toBeNull();
    expect((await auth.login("davi@example.com", "senha-nova-123")).ok).toBe(true);
  });

  it("exporta perfil e aulas salvas, sem o hash da senha", async () => {
    const user = await users.findByEmail("davi@example.com");
    await saved.toggle(user!.id, "aula-1", "favorite");
    const data = await service.exportData(user!.id);
    expect(data?.perfil).toMatchObject({ email: "davi@example.com", city: "Recife" });
    expect(data?.perfil).not.toHaveProperty("passwordHash");
    expect(data?.aulasSalvas).toEqual([{ lessonId: "aula-1", kind: "favorite" }]);
  });

  it("pedido de exclusão chega às mensagens da administração", async () => {
    await service.requestDeletion({ name: "Davi Levi", email: "davi@example.com" });
    const [message] = await messages.list();
    expect(message).toMatchObject({ email: "davi@example.com", subject: "Pedido de exclusão de conta (LGPD)" });
  });

  it("nova senha precisa ser repetida igual", () => {
    expect(changePasswordSchema.safeParse({ current: "x", password: "senha-nova-123", confirm: "outra-coisa-12" }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ current: "x", password: "senha-nova-123", confirm: "senha-nova-123" }).success).toBe(true);
  });
});
