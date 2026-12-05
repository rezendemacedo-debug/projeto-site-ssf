import { eq } from "drizzle-orm";
import type { Database } from "../db/client";
import { type LoginLink, loginLinks } from "../db/schema";

export class LoginLinkRepository {
  constructor(private readonly db: Database) {}

  /** Um link por vez: o novo invalida os anteriores. */
  async replaceForUser(row: LoginLink) {
    await this.db.delete(loginLinks).where(eq(loginLinks.userId, row.userId));
    await this.db.insert(loginLinks).values(row);
  }

  find(tokenHash: string) {
    return this.db.select().from(loginLinks).where(eq(loginLinks.tokenHash, tokenHash)).get();
  }

  async markUsed(tokenHash: string, at: Date) {
    await this.db.update(loginLinks).set({ usedAt: at }).where(eq(loginLinks.tokenHash, tokenHash));
  }
}
