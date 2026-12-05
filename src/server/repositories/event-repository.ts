import { and, asc, eq, gte, sql } from "drizzle-orm";
import type { Database } from "../db/client";
import { type EventRow, events, type Rsvp, rsvps, users } from "../db/schema";

export class EventRepository {
  constructor(private readonly db: Database) {}

  async create(event: EventRow) {
    await this.db.insert(events).values(event);
  }

  async delete(id: string) {
    await this.db.delete(events).where(eq(events.id, id));
  }

  async find(id: string) {
    const [row] = await this.db.select().from(events).where(eq(events.id, id)).limit(1);
    return row ?? null;
  }

  /** Próximos encontros com o total de pessoas confirmadas e pendentes. */
  upcoming(from: Date) {
    return this.db
      .select({
        event: events,
        approved: sql<number>`coalesce(sum(case when ${rsvps.status} = 'approved' then ${rsvps.people} end), 0)`,
        pending: sql<number>`coalesce(sum(case when ${rsvps.status} = 'pending' then 1 end), 0)`,
      })
      .from(events)
      .leftJoin(rsvps, eq(rsvps.eventId, events.id))
      .where(gte(events.startsAt, from))
      .groupBy(events.id)
      .orderBy(asc(events.startsAt));
  }

  async rsvp(eventId: string, userId: string, people: number) {
    await this.db
      .insert(rsvps)
      .values({ eventId, userId, people, status: "pending", createdAt: new Date() })
      .onConflictDoUpdate({ target: [rsvps.eventId, rsvps.userId], set: { people, status: "pending" } });
  }

  async cancelRsvp(eventId: string, userId: string) {
    await this.db.delete(rsvps).where(and(eq(rsvps.eventId, eventId), eq(rsvps.userId, userId)));
  }

  async setRsvpStatus(eventId: string, userId: string, status: Rsvp["status"]) {
    await this.db.update(rsvps).set({ status }).where(and(eq(rsvps.eventId, eventId), eq(rsvps.userId, userId)));
  }

  myRsvps(userId: string) {
    return this.db.select().from(rsvps).where(eq(rsvps.userId, userId));
  }

  rsvpsFor(eventId: string) {
    return this.db
      .select({ userId: rsvps.userId, name: users.name, email: users.email, phone: users.phone, people: rsvps.people, status: rsvps.status, createdAt: rsvps.createdAt })
      .from(rsvps)
      .innerJoin(users, eq(users.id, rsvps.userId))
      .where(eq(rsvps.eventId, eventId))
      .orderBy(asc(rsvps.createdAt));
  }

  async pendingCount() {
    const [row] = await this.db.select({ n: sql<number>`count(*)` }).from(rsvps).where(eq(rsvps.status, "pending"));
    return Number(row?.n ?? 0);
  }
}
