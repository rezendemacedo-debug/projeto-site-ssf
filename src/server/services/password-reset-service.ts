import { createHash, randomBytes } from "node:crypto";
import type { PasswordResetRepository } from "../repositories/password-reset-repository";
import type { SessionRepository } from "../repositories/session-repository";
import type { UserRepository } from "../repositories/user-repository";
import type { Mailer } from "./mailer";
import type { PasswordHasher } from "./password-hasher";

export const RESET_TTL_MINUTES = 60;

export type ResetCheck = "ok" | "invalid" | "expired";

/**
 * "Esqueci a senha": link de uso único, válido por 60 minutos, enviado só ao dono do e-mail.
 * A tela responde sempre igual, exista ou não a conta. Trocar a senha encerra todas as sessões.
 */
export class PasswordResetService {
  constructor(
    private readonly users: UserRepository,
    private readonly resets: PasswordResetRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher,
    private readonly mailer: Mailer,
    private readonly siteUrl: string,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async request(email: string) {
    const user = await this.users.findByEmail(email);
    // Conta suspensa não recebe link; conta inexistente não recebe nada.
    if (!user || user.status === "blocked") return;
    const token = randomBytes(32).toString("base64url");
    await this.resets.replaceForUser({
      tokenHash: digest(token), userId: user.id, usedAt: null, createdAt: this.now(),
      expiresAt: new Date(this.now().getTime() + RESET_TTL_MINUTES * 60_000),
    });
    // O texto não repete nada digitado no formulário.
    await this.mailer.send({
      to: user.email,
      subject: "Nova senha na Sinagoga Sem Fronteiras",
      text: `Shalom!\n\nPara criar uma nova senha, abra o link abaixo. Ele vale por ${RESET_TTL_MINUTES} minutos e funciona uma vez só:\n\n${this.siteUrl}/entrar/redefinir?token=${token}\n\nSe não foi você, ignore esta mensagem: sua senha continua a mesma.\n\nSinagoga Sem Fronteiras`,
    });
  }

  async check(token: string): Promise<ResetCheck> {
    const row = token ? await this.resets.find(digest(token)) : undefined;
    if (!row || row.usedAt) return "invalid";
    return row.expiresAt <= this.now() ? "expired" : "ok";
  }

  async reset(token: string, password: string): Promise<ResetCheck> {
    const status = await this.check(token);
    if (status !== "ok") return status;
    const row = (await this.resets.find(digest(token)))!;
    await this.users.setPasswordHash(row.userId, await this.hasher.hash(password));
    await this.resets.markUsed(row.tokenHash, this.now());
    await this.sessions.deleteForUser(row.userId);
    return "ok";
  }
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
