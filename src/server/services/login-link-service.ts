import { createHash, randomBytes } from "node:crypto";
import type { LoginLinkRepository } from "../repositories/login-link-repository";
import type { UserRepository } from "../repositories/user-repository";
import type { Mailer } from "./mailer";

export const LINK_TTL_MINUTES = 15;

export type LinkCheck = "ok" | "invalid" | "expired";

/**
 * Link de acesso: entrar sem senha por um link enviado ao e-mail, válido por 15 minutos e uma vez só.
 * Só membros aprovados recebem. Usar o link exige tocar em "Entrar" na página: leitores automáticos
 * de e-mail, que abrem os links para conferir, não gastam o acesso.
 */
export class LoginLinkService {
  constructor(
    private readonly users: UserRepository,
    private readonly links: LoginLinkRepository,
    private readonly mailer: Mailer,
    private readonly siteUrl: string,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async request(email: string) {
    const user = await this.users.findByEmail(email);
    if (!user || user.status !== "active") return;
    const token = randomBytes(32).toString("base64url");
    await this.links.replaceForUser({
      tokenHash: digest(token), userId: user.id, usedAt: null, createdAt: this.now(),
      expiresAt: new Date(this.now().getTime() + LINK_TTL_MINUTES * 60_000),
    });
    await this.mailer.send({
      to: user.email,
      subject: "Seu link de acesso à Sinagoga Sem Fronteiras",
      text: `Shalom!\n\nPara entrar na área de membros, abra o link abaixo e toque em "Entrar". Ele vale por ${LINK_TTL_MINUTES} minutos e funciona uma vez só:\n\n${this.siteUrl}/entrar/link?token=${token}\n\nSe não foi você, ignore esta mensagem.\n\nSinagoga Sem Fronteiras`,
    });
  }

  async check(token: string): Promise<LinkCheck> {
    const row = token ? await this.links.find(digest(token)) : undefined;
    if (!row || row.usedAt) return "invalid";
    return row.expiresAt <= this.now() ? "expired" : "ok";
  }

  /** Gasta o link e devolve o membro, se ainda estiver aprovado. */
  async consume(token: string): Promise<{ status: LinkCheck; userId?: string }> {
    const status = await this.check(token);
    if (status !== "ok") return { status };
    const row = (await this.links.find(digest(token)))!;
    await this.links.markUsed(row.tokenHash, this.now());
    const user = await this.users.findById(row.userId);
    if (!user || user.status !== "active") return { status: "invalid" };
    return { status: "ok", userId: user.id };
  }
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
