import { desc, eq, sql } from "drizzle-orm";
import type { Database } from "../db/client";
import { type Consultation, consultations, users } from "../db/schema";

export class ConsultationRepository {
  constructor(private readonly db: Database) {}

  async create(c: Consultation) {
    await this.db.insert(consultations).values(c);
  }

  async update(id: string, data: Pick<Consultation, "status" | "scheduledFor">) {
    await this.db.update(consultations).set(data).where(eq(consultations.id, id));
  }

  mine(userId: string) {
    return this.db.select().from(consultations).where(eq(consultations.userId, userId)).orderBy(desc(consultations.createdAt)).limit(20);
  }

  all() {
    return this.db
      .select({ c: consultations, name: users.name, email: users.email, phone: users.phone })
      .from(consultations)
      .innerJoin(users, eq(users.id, consultations.userId))
      .orderBy(sql`case ${consultations.status} when 'pending' then 0 else 1 end`, desc(consultations.createdAt))
      .limit(200);
  }

  async pendingCount() {
    const [row] = await this.db.select({ n: sql<number>`count(*)` }).from(consultations).where(eq(consultations.status, "pending"));
    return Number(row?.n ?? 0);
  }
}
