import { z } from "zod";
import { CITIES } from "@/domain/cities";
import { CATEGORIES } from "@/domain/lesson";
import { SIDDUR_SECTIONS } from "@/domain/siddur";
import { JEWISH_STATUS, MEMBERSHIP_TIERS, SEXES, TITLES } from "@/domain/membership";

const text = (max: number) => z.string().trim().max(max);
const name = text(120).min(2, "Informe seu nome.");
const email = z.string().trim().toLowerCase().max(200).pipe(z.email("Informe um e-mail válido."));

const password = z.string().min(10, "A senha precisa de pelo menos 10 caracteres.").max(200);

export const contactSchema = z.object({
  name, email,
  subject: text(120).min(2, "Informe o assunto."),
  body: text(4000).min(10, "Escreva uma mensagem um pouco mais longa."),
});

const optional = (max: number) => text(max).optional().default("");
/** Campo de escolha: aceita só valores da lista ou vazio. */
const choice = (values: readonly string[]) => z.union([z.enum(values as [string, ...string[]]), z.literal("")]).optional().default("");

/** Etapa 1 do cadastro de membro. */
export const signupSchema = z.object({
  title: choice(TITLES),
  givenName: text(80).min(2, "Informe seu nome."),
  familyName: text(80).min(2, "Informe seu sobrenome."),
  email,
  password,
  consent: z.literal("on", { error: "É preciso aceitar a política de privacidade." }),
});

/** Etapa 2: código de 6 dígitos. */
export const codeSchema = z.object({ code: z.string().trim().regex(/^\d{6}$/, "Digite os 6 números do código.") });

/** Etapa 3: perfil, todo opcional. */
export const profileSchema = z.object({
  phone: optional(40),
  address: optional(160),
  addressLine2: optional(160),
  city: optional(120),
  state: optional(80),
  postalCode: optional(20),
  country: optional(80),
  jewishStatus: choice(JEWISH_STATUS.map((o) => o.value)),
  sex: choice(SEXES.map((o) => o.value)),
  birthDate: z.union([z.iso.date("Data inválida."), z.literal("")]).optional().default(""),
  shabbatCity: choice(CITIES.map((c) => c.slug)),
  tier: choice(MEMBERSHIP_TIERS.map((o) => o.value)),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z.object({ password, confirm: z.string().max(200) })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "As duas senhas precisam ser iguais." });

export const changePasswordSchema = z.object({ current: z.string().min(1, "Informe a senha atual.").max(200), password, confirm: z.string().max(200) })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "As duas senhas precisam ser iguais." });

export const loginSchema = z.object({ email, password: z.string().min(1, "Informe a senha.").max(200) });

const slugs = CATEGORIES.map((c) => c.slug);

/** Filtros da URL: valores inválidos são ignorados em vez de gerar erro. */
export const lessonQuerySchema = z.object({
  search: text(100).optional().catch(undefined),
  category: z.enum(slugs).optional().catch(undefined),
  kind: z.enum(["aula", "live"]).optional().catch(undefined),
  series: text(60).optional().catch(undefined),
  sort: z.enum(["recentes", "antigas", "populares"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).optional().catch(undefined),
});

/** Traduz os parâmetros em português da URL pública para a consulta interna. */
export function parseLessonParams(p: Record<string, string | string[] | undefined>) {
  return lessonQuerySchema.parse({ search: p.q, category: p.tema, kind: p.tipo, series: p.serie, sort: p.ordem, page: p.pagina });
}

/** Cadastro feito pela administração: entra ativo, sempre como membro (admin só o e-mail do Rav). */
export const adminCreateMemberSchema = z.object({
  name,
  email,
  password,
  tier: z.enum(["", ...MEMBERSHIP_TIERS.map((t) => t.value)] as [string, ...string[]]).default(""),
});

const longText = (max = 20_000) => z.string().trim().max(max, "Texto longo demais.").default("");

/** Estudo do dia, escrito pelo Rav. */
export const studySchema = z.object({
  title: text(160).min(2, "Informe o título."),
  slug: text(80).default(""),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe o dia do estudo."),
  reference: text(200).default(""),
  author: text(120).default(""),
  readings: longText(2000),
  summary: longText(),
  peshat: longText(),
  remez: longText(),
  derash: longText(),
  sod: longText(),
  meditation: longText(),
});

export const libraryItemSchema = z.object({ title: text(160).min(2, "Informe o título."), description: text(500).default("") });

/** Encontro presencial (administração). Data e hora no fuso de São Paulo. */
export const eventSchema = z.object({
  title: text(160).min(2, "Informe o título."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe a data."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário."),
  neighborhood: text(120).default(""),
  address: text(300).default(""),
  notes: text(1000).default(""),
  capacity: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const rsvpSchema = z.object({ eventId: z.string().uuid(), people: z.coerce.number().int().min(1).max(20) });

/** Pedido de conversa com o Rav. O consentimento é obrigatório porque o tema é dado sensível. */
export const consultationSchema = z.object({
  mode: z.enum(["presencial", "video"], { message: "Escolha presencial ou por vídeo." }),
  preferred: text(200).min(2, "Diga os dias e horários que prefere."),
  topic: text(2000).default(""),
  consent: z.literal("on", { message: "É preciso autorizar o uso do tema só para este agendamento." }),
});

export const consultationReplySchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["confirmed", "declined"]),
  scheduledFor: text(200).default(""),
});

/** Aviso da página inicial. O link é opcional e só aceita endereços do próprio site ou https. */
export const noticeSchema = z.object({
  text: text(240).min(3, "Escreva o aviso."),
  link: text(300).default("").refine((v) => v === "" || v.startsWith("/") && !v.startsWith("//") || /^https:\/\//.test(v), "Use um endereço do site (começando com /) ou https://."),
});

/** Aula de curso: vídeo do YouTube (link ou id) e PDF opcional. */
export const lessonSchema = z.object({
  courseSlug: text(80).min(1),
  title: text(160).min(2, "Informe o título da aula."),
  position: z.coerce.number().int().min(0).max(1000).default(0),
  video: text(300).default(""),
  description: text(2000).default(""),
});

export const grantSchema = z.object({ courseSlug: text(80).min(1), email });

/** Tefilá digitada pela administração (nada é traduzido ou gerado automaticamente). */
export const prayerSchema = z.object({
  name: text(160).min(2, "Informe o nome da reza."),
  hebrewTitle: text(160).default(""),
  section: z.enum(SIDDUR_SECTIONS.map((s) => s.value) as [string, ...string[]], { message: "Escolha a seção." }),
  position: z.coerce.number().int().min(0).max(1000).default(0),
  hebrewText: z.string().trim().max(50_000).default(""),
  transliteration: z.string().trim().max(50_000).default(""),
  translation: z.string().trim().max(50_000).default(""),
  source: text(300).default(""),
});
