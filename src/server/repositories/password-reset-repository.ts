import { eq } from "drizzle-orm";
import type { Database } from "../db/client";
import { type PasswordReset, passwordResets } from "../db/schema";

export class PasswordResetRepository {
  constructor(private readonly db: Database) {}

  /** Um pedido por vez: o novo link invalida os anteriores. */
  async replaceForUser(row: PasswordReset) {
    await this.db.delete(passwordResets).where(eq(passwordResets.userId, row.userId));
    await this.db.insert(passwordResets).values(row);
  }

  find(tokenHash: string) {
    return this.db.select().from(passwordResets).where(eq(passwordResets.tokenHash, tokenHash)).get();
  }

  async markUsed(tokenHash: string, at: Date) {
    await this.db.update(passwordResets).set({ usedAt: at }).where(eq(passwordResets.tokenHash, tokenHash));
  }
}
