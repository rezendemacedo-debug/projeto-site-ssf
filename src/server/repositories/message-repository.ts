import { and, count, desc, eq, isNull, like } from "drizzle-orm";
import type { Database } from "../db/client";
import { type Message, messages } from "../db/schema";

export class MessageRepository {
  constructor(private readonly db: Database) {}

  async create(data: Pick<Message, "name" | "email" | "subject" | "body">) {
    await this.db.insert(messages).values({ ...data, id: crypto.randomUUID(), createdAt: new Date() });
  }

  list({ unreadOnly = false }: { unreadOnly?: boolean } = {}) {
    return this.db.select().from(messages).where(unreadOnly ? isNull(messages.readAt) : undefined).orderBy(desc(messages.createdAt)).limit(200);
  }

  /** Pedidos de exclusão de conta (LGPD), feitos pela área de membros. */
  listLgpd({ openOnly = false }: { openOnly?: boolean } = {}) {
    const lgpd = like(messages.subject, "Pedido de exclusão%");
    return this.db.select().from(messages).where(openOnly ? and(lgpd, isNull(messages.readAt)) : lgpd).orderBy(desc(messages.createdAt)).limit(200);
  }

  async countUnread() {
    const [row] = await this.db.select({ n: count() }).from(messages).where(isNull(messages.readAt));
    return row?.n ?? 0;
  }

  async markRead(id: string) {
    await this.db.update(messages).set({ readAt: new Date() }).where(eq(messages.id, id));
  }
}
