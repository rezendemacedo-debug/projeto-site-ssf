import { desc, eq } from "drizzle-orm";
import type { Database } from "../db/client";
import { type SiteNotice, siteNotices } from "../db/schema";

export class NoticeRepository {
  constructor(private readonly db: Database) {}

  async create(n: SiteNotice) {
    await this.db.insert(siteNotices).values(n);
  }

  list() {
    return this.db.select().from(siteNotices).orderBy(desc(siteNotices.createdAt)).limit(100);
  }

  active() {
    return this.db.select({ id: siteNotices.id, text: siteNotices.text, link: siteNotices.link }).from(siteNotices).where(eq(siteNotices.active, true)).orderBy(desc(siteNotices.createdAt)).limit(3);
  }

  async setActive(id: string, active: boolean) {
    await this.db.update(siteNotices).set({ active }).where(eq(siteNotices.id, id));
  }

  async delete(id: string) {
    await this.db.delete(siteNotices).where(eq(siteNotices.id, id));
  }
}
