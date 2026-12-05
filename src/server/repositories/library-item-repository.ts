import { desc, eq } from "drizzle-orm";
import type { Database } from "../db/client";
import { type LibraryItem, libraryItems } from "../db/schema";

export class LibraryItemRepository {
  constructor(private readonly db: Database) {}

  async create(item: LibraryItem) {
    await this.db.insert(libraryItems).values(item);
  }

  list() {
    return this.db.select().from(libraryItems).orderBy(desc(libraryItems.createdAt)).limit(500);
  }

  async find(id: string) {
    const [row] = await this.db.select().from(libraryItems).where(eq(libraryItems.id, id)).limit(1);
    return row ?? null;
  }

  async delete(id: string) {
    await this.db.delete(libraryItems).where(eq(libraryItems.id, id));
  }
}
