import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  city: text().notNull().default(""),
  motivation: text().notNull().default(""),
  title: text().notNull().default(""),
  givenName: text().notNull().default(""),
  familyName: text().notNull().default(""),
  phone: text().notNull().default(""),
  address: text().notNull().default(""),
  addressLine2: text().notNull().default(""),
  state: text().notNull().default(""),
  postalCode: text().notNull().default(""),
  country: text().notNull().default(""),
  jewishStatus: text().notNull().default(""),
  sex: text().notNull().default(""),
  birthDate: text().notNull().default(""),
  shabbatCity: text().notNull().default(""),
  tier: text().notNull().default(""),
  emailVerifiedAt: integer({ mode: "timestamp" }),
  role: text({ enum: ["member", "admin"] }).notNull().default("member"),
  status: text({ enum: ["pending", "active", "blocked"] }).notNull().default("pending"),
  createdAt: integer({ mode: "timestamp" }).notNull(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    /** SHA-256 do token; o token em si só existe no cookie. */
    tokenHash: text().primaryKey(),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("sessions_user").on(t.userId)],
);

/** Código de 6 dígitos enviado por e-mail no cadastro. O navegador guarda só o token da etapa. */
export const emailCodes = sqliteTable(
  "email_codes",
  {
    /** SHA-256 do token do cookie que acompanha as etapas do cadastro. */
    tokenHash: text().primaryKey(),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    /** HMAC do código; o código em si só existe no e-mail. */
    codeHash: text().notNull(),
    expiresAt: integer({ mode: "timestamp" }).notNull(),
    attempts: integer().notNull().default(0),
    sentAt: integer({ mode: "timestamp" }).notNull(),
    verifiedAt: integer({ mode: "timestamp" }),
  },
  (t) => [index("email_codes_user").on(t.userId)],
);

/** Pedido de nova senha. O token só existe no link enviado por e-mail; o banco guarda o hash. */
export const passwordResets = sqliteTable(
  "password_resets",
  {
    tokenHash: text().primaryKey(),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer({ mode: "timestamp" }).notNull(),
    usedAt: integer({ mode: "timestamp" }),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("password_resets_user").on(t.userId)],
);

/** Link de acesso por e-mail (entrar sem senha). O token só existe no link; o banco guarda o hash. */
export const loginLinks = sqliteTable(
  "login_links",
  {
    tokenHash: text().primaryKey(),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer({ mode: "timestamp" }).notNull(),
    usedAt: integer({ mode: "timestamp" }),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("login_links_user").on(t.userId)],
);

export const savedLessons = sqliteTable(
  "saved_lessons",
  {
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    lessonId: text().notNull(),
    kind: text({ enum: ["favorite", "watched"] }).notNull(),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId, t.kind] })],
);

export const messages = sqliteTable("messages", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  subject: text().notNull(),
  body: text().notNull(),
  readAt: integer({ mode: "timestamp" }),
  createdAt: integer({ mode: "timestamp" }).notNull(),
});

export const rateLimits = sqliteTable("rate_limits", {
  key: text().primaryKey(),
  count: integer().notNull(),
  resetAt: integer({ mode: "timestamp" }).notNull(),
});

/** Estudo do dia escrito pelo Rav. Nada é gerado automaticamente: o texto é sempre o que ele publicou. */
export const studies = sqliteTable(
  "studies",
  {
    id: text().primaryKey(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    /** Dia do estudo, AAAA-MM-DD. */
    day: text().notNull(),
    reference: text().notNull().default(""),
    author: text().notNull().default(""),
    readings: text().notNull().default(""),
    summary: text().notNull().default(""),
    peshat: text().notNull().default(""),
    remez: text().notNull().default(""),
    derash: text().notNull().default(""),
    sod: text().notNull().default(""),
    meditation: text().notNull().default(""),
    status: text({ enum: ["draft", "published"] }).notNull().default("draft"),
    createdAt: integer({ mode: "timestamp" }).notNull(),
    updatedAt: integer({ mode: "timestamp" }).notNull(),
    publishedAt: integer({ mode: "timestamp" }),
  },
  (t) => [index("studies_day").on(t.day)],
);

/** Quem abriu cada estudo (área de membros). Uma linha por membro e estudo. */
export const studyViews = sqliteTable(
  "study_views",
  {
    studyId: text().notNull().references(() => studies.id, { onDelete: "cascade" }),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    count: integer().notNull().default(1),
    lastAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.studyId, t.userId] }), index("study_views_last").on(t.lastAt)],
);

/** Arquivos enviados pela administração (áudios, PDFs). O conteúdo fica no armazenamento de arquivos. */
export const files = sqliteTable(
  "files",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    mime: text().notNull(),
    size: integer().notNull(),
    ownerType: text({ enum: ["study", "library", "lesson"] }).notNull(),
    ownerId: text().notNull(),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("files_owner").on(t.ownerType, t.ownerId)],
);

/** Biblioteca de estudo: PDFs para membros. O arquivo fica em files (ownerType "library"). */
export const libraryItems = sqliteTable("library_items", {
  id: text().primaryKey(),
  title: text().notNull(),
  description: text().notNull().default(""),
  fileId: text().notNull(),
  createdAt: integer({ mode: "timestamp" }).notNull(),
});

/** Encontros presenciais. O endereço só aparece para quem teve a presença confirmada. */
export const events = sqliteTable(
  "events",
  {
    id: text().primaryKey(),
    title: text().notNull(),
    startsAt: integer({ mode: "timestamp" }).notNull(),
    neighborhood: text().notNull().default(""),
    address: text().notNull().default(""),
    notes: text().notNull().default(""),
    capacity: integer().notNull().default(0),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("events_starts").on(t.startsAt)],
);

export const rsvps = sqliteTable(
  "rsvps",
  {
    eventId: text().notNull().references(() => events.id, { onDelete: "cascade" }),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    people: integer().notNull().default(1),
    status: text({ enum: ["pending", "approved", "declined"] }).notNull().default("pending"),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.eventId, t.userId] })],
);

/**
 * Pedido de conversa com o Rav. O tema pode revelar convicção religiosa (dado sensível, LGPD art. 11):
 * só é guardado com o consentimento marcado e só a administração vê.
 */
export const consultations = sqliteTable(
  "consultations",
  {
    id: text().primaryKey(),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    mode: text({ enum: ["presencial", "video"] }).notNull(),
    preferred: text().notNull().default(""),
    topic: text().notNull().default(""),
    consentAt: integer({ mode: "timestamp" }).notNull(),
    status: text({ enum: ["pending", "confirmed", "declined"] }).notNull().default("pending"),
    scheduledFor: text().notNull().default(""),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("consultations_user").on(t.userId)],
);

/** Avisos da página inicial, editados pela administração. */
export const siteNotices = sqliteTable("site_notices", {
  id: text().primaryKey(),
  text: text().notNull(),
  link: text().notNull().default(""),
  active: integer({ mode: "boolean" }).notNull().default(true),
  createdAt: integer({ mode: "timestamp" }).notNull(),
});

/** Aulas dos cursos dentro do site (o catálogo fica em src/content/courses.ts). */
export const courseLessons = sqliteTable(
  "course_lessons",
  {
    id: text().primaryKey(),
    courseSlug: text().notNull(),
    title: text().notNull(),
    position: integer().notNull().default(0),
    /** Id do vídeo no YouTube (exibido pelo youtube-nocookie). */
    youtubeId: text().notNull().default(""),
    description: text().notNull().default(""),
    /** PDF da aula, em files (ownerType "lesson"). */
    fileId: text(),
    createdAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("course_lessons_course").on(t.courseSlug, t.position)],
);

/** Acesso de um membro a um curso, liberado pela administração. */
export const enrollments = sqliteTable(
  "enrollments",
  {
    courseSlug: text().notNull(),
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    grantedAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.courseSlug, t.userId] })],
);

/** Curso liberado para todos os membros ativos (cortesia). */
export const courseSettings = sqliteTable("course_settings", {
  courseSlug: text().primaryKey(),
  openToAll: integer({ mode: "boolean" }).notNull().default(false),
});

/** Aulas concluídas pelo membro. */
export const lessonProgress = sqliteTable(
  "lesson_progress",
  {
    userId: text().notNull().references(() => users.id, { onDelete: "cascade" }),
    lessonId: text().notNull().references(() => courseLessons.id, { onDelete: "cascade" }),
    doneAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

/**
 * Tefilot do sidur online. Texto, transliteração e tradução são digitados pela administração;
 * nada aparece para os membros sem a aprovação do Rav (status "published" com approvedAt).
 */
export const prayers = sqliteTable(
  "prayers",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    hebrewTitle: text().notNull().default(""),
    section: text().notNull(),
    position: integer().notNull().default(0),
    hebrewText: text().notNull().default(""),
    transliteration: text().notNull().default(""),
    translation: text().notNull().default(""),
    source: text().notNull().default(""),
    status: text({ enum: ["draft", "pending", "published"] }).notNull().default("draft"),
    approvedAt: integer({ mode: "timestamp" }),
    createdAt: integer({ mode: "timestamp" }).notNull(),
    updatedAt: integer({ mode: "timestamp" }).notNull(),
  },
  (t) => [index("prayers_section").on(t.section, t.position)],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type EmailCode = typeof emailCodes.$inferSelect;
export type PasswordReset = typeof passwordResets.$inferSelect;
export type LoginLink = typeof loginLinks.$inferSelect;
export type SavedKind = (typeof savedLessons.$inferSelect)["kind"];
export type Study = typeof studies.$inferSelect;
export type StoredFile = typeof files.$inferSelect;
export type LibraryItem = typeof libraryItems.$inferSelect;
export type EventRow = typeof events.$inferSelect;
export type Rsvp = typeof rsvps.$inferSelect;
export type Consultation = typeof consultations.$inferSelect;
export type SiteNotice = typeof siteNotices.$inferSelect;
export type CourseLesson = typeof courseLessons.$inferSelect;
export type Prayer = typeof prayers.$inferSelect;
