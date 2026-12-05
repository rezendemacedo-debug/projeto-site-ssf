import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import type { Database } from "../db/client";
import { type Prayer, prayers } from "../db/schema";

export class PrayerRepository {
  constructor(private readonly db: Database) {}

  async create(p: Prayer) {
    await this.db.insert(prayers).values(p);
  }

  async update(id: string, data: Partial<Prayer>) {
    await this.db.update(prayers).set(data).where(eq(prayers.id, id));
  }

  async delete(id: string) {
    await this.db.delete(prayers).where(eq(prayers.id, id));
  }

  async find(id: string) {
    const [row] = await this.db.select().from(prayers).where(eq(prayers.id, id)).limit(1);
    return row ?? null;
  }

  list(status?: Prayer["status"]) {
    const where: SQL | undefined = status ? eq(prayers.status, status) : undefined;
    return this.db.select().from(prayers).where(where).orderBy(asc(prayers.section), asc(prayers.position), desc(prayers.updatedAt)).limit(500);
  }

  /** Só o que o Rav aprovou. */
  published() {
    return this.db.select().from(prayers).where(eq(prayers.status, "published")).orderBy(asc(prayers.section), asc(prayers.position));
  }

  async publishedOne(id: string) {
    const [row] = await this.db.select().from(prayers).where(and(eq(prayers.id, id), eq(prayers.status, "published"))).limit(1);
    return row ?? null;
  }
}
