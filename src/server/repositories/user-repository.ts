import { and, count, desc, eq, gte, like, or, type SQL } from "drizzle-orm";
import type { Database } from "../db/client";
import { type NewUser, type User, users } from "../db/schema";

/** Tudo, exceto o hash da senha. */
const PUBLIC_COLUMNS = {
  id: users.id, name: users.name, email: users.email, city: users.city, motivation: users.motivation,
  title: users.title, givenName: users.givenName, familyName: users.familyName, phone: users.phone,
  address: users.address, addressLine2: users.addressLine2, state: users.state, postalCode: users.postalCode,
  country: users.country, jewishStatus: users.jewishStatus, sex: users.sex, birthDate: users.birthDate,
  shabbatCity: users.shabbatCity, tier: users.tier, emailVerifiedAt: users.emailVerifiedAt,
  role: users.role, status: users.status, createdAt: users.createdAt,
};

/** Campos que o próprio membro preenche no perfil. */
export type ProfileFields = Partial<Pick<User,
  "title" | "phone" | "address" | "addressLine2" | "city" | "state" | "postalCode" | "country" |
  "jewishStatus" | "sex" | "birthDate" | "shabbatCity" | "tier">>;

export class UserRepository {
  constructor(private readonly db: Database) {}

  findById(id: string) {
    return this.db.select(PUBLIC_COLUMNS).from(users).where(eq(users.id, id)).get();
  }

  findByEmail(email: string) {
    return this.db.select().from(users).where(eq(users.email, email)).get();
  }

  async create(user: NewUser) {
    const rows = await this.db.insert(users).values(user).onConflictDoNothing().returning({ id: users.id });
    return rows.length > 0;
  }

  /** Lista da administração: filtro por situação e busca por nome ou e-mail, em páginas. */
  async search({ status, query, limit = 50, offset = 0 }: { status?: User["status"]; query?: string; limit?: number; offset?: number }) {
    const filters: SQL[] = [];
    if (status) filters.push(eq(users.status, status));
    // % e _ são curingas do LIKE: saem da busca para não virarem filtro.
    const q = query?.replace(/[%_]/g, "").trim().toLowerCase();
    if (q) filters.push(or(like(users.name, `%${q}%`), like(users.email, `%${q}%`))!);
    const where = filters.length ? and(...filters) : undefined;
    const [rows, [total]] = await Promise.all([
      this.db.select(PUBLIC_COLUMNS).from(users).where(where).orderBy(desc(users.createdAt)).limit(limit).offset(offset),
      this.db.select({ n: count() }).from(users).where(where),
    ]);
    return { rows, total: total?.n ?? 0 };
  }

  /** Números da visão geral da administração. */
  async stats(since: Date) {
    const rows = await this.db.select({ status: users.status, n: count() }).from(users).groupBy(users.status);
    const [recent] = await this.db.select({ n: count() }).from(users).where(gte(users.createdAt, since));
    const by = Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<Record<User["status"], number>>;
    return { pending: by.pending ?? 0, active: by.active ?? 0, blocked: by.blocked ?? 0, total: rows.reduce((a, r) => a + r.n, 0), recent: recent?.n ?? 0 };
  }

  /** Cadastros pendentes desde uma data e o pendente mais antigo (fichas para aprovar). */
  async pendingSummary(since: Date) {
    const [today] = await this.db.select({ n: count() }).from(users).where(and(eq(users.status, "pending"), gte(users.createdAt, since)));
    const [oldest] = await this.db.select({ createdAt: users.createdAt }).from(users).where(eq(users.status, "pending")).orderBy(users.createdAt).limit(1);
    return { today: today?.n ?? 0, oldest: oldest?.createdAt ?? null };
  }

  list() {
    return this.db.select(PUBLIC_COLUMNS).from(users).orderBy(desc(users.createdAt)).limit(500);
  }

  async updateProfile(id: string, profile: ProfileFields) {
    await this.db.update(users).set(profile).where(eq(users.id, id));
  }

  async markEmailVerified(id: string, at: Date) {
    await this.db.update(users).set({ emailVerifiedAt: at }).where(eq(users.id, id));
  }

  async setPasswordHash(id: string, passwordHash: string) {
    await this.db.update(users).set({ passwordHash }).where(eq(users.id, id));
  }

  async delete(id: string) {
    await this.db.delete(users).where(eq(users.id, id));
  }

  async setStatus(id: string, status: User["status"]) {
    await this.db.update(users).set({ status }).where(eq(users.id, id));
  }
}
