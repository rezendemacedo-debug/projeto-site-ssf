import { and, asc, eq } from "drizzle-orm";
import type { Database } from "../db/client";
import { files, type StoredFile } from "../db/schema";

export class FileRepository {
  constructor(private readonly db: Database) {}

  async create(file: StoredFile) {
    await this.db.insert(files).values(file);
  }

  listByOwner(ownerType: StoredFile["ownerType"], ownerId: string) {
    return this.db.select().from(files).where(and(eq(files.ownerType, ownerType), eq(files.ownerId, ownerId))).orderBy(asc(files.createdAt));
  }

  async find(id: string) {
    const [row] = await this.db.select().from(files).where(eq(files.id, id)).limit(1);
    return row ?? null;
  }

  async delete(id: string) {
    await this.db.delete(files).where(eq(files.id, id));
  }
}
