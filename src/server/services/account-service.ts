import type { MessageRepository } from "../repositories/message-repository";
import type { SavedLessonRepository } from "../repositories/saved-lesson-repository";
import type { SessionRepository } from "../repositories/session-repository";
import type { UserRepository } from "../repositories/user-repository";
import type { PasswordHasher } from "./password-hasher";

/** "Minha conta": troca de senha e direitos da LGPD (exportar os dados e pedir exclusão). */
export class AccountService {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly saved: SavedLessonRepository,
    private readonly messages: MessageRepository,
    private readonly hasher: PasswordHasher,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** Confere a senha atual, grava a nova e encerra todas as sessões (a tela abre uma nova). */
  async changePassword(email: string, current: string, next: string) {
    const user = await this.users.findByEmail(email);
    if (!user || !(await this.hasher.verify(current, user.passwordHash))) return false;
    await this.users.setPasswordHash(user.id, await this.hasher.hash(next));
    await this.sessions.deleteForUser(user.id);
    return true;
  }

  /** Tudo o que o site guarda sobre o membro, sem o hash da senha (LGPD, art. 18). */
  async exportData(userId: string) {
    const profile = await this.users.findById(userId);
    if (!profile) return null;
    const savedLessons = await this.saved.listByUser(userId);
    return { exportadoEm: this.now().toISOString(), perfil: profile, aulasSalvas: savedLessons };
  }

  /** O pedido vai para as mensagens da administração, que confirma e apaga a conta. */
  async requestDeletion(user: { name: string; email: string }) {
    await this.messages.create({
      name: user.name,
      email: user.email,
      subject: "Pedido de exclusão de conta (LGPD)",
      body: `O membro pediu a exclusão da conta e dos dados pessoais em ${this.now().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}. Responda ao e-mail do membro depois de concluir.`,
    });
  }
}
