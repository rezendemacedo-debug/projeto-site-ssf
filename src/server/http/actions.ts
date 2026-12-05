"use server";

import { revalidatePath } from "next/cache";
import { COURSES } from "@/content/courses";
import { youtubeId } from "@/domain/youtube";
import { redirect } from "next/navigation";
import { accountService, authService, consultationRepository, courseRepository, prayerRepository, eventRepository, noticeRepository, fileService, lessonService, loginLinkService, messageRepository, passwordResetService, rateLimiter, savedLessonRepository, studyLibrary, studyService, userRepository } from "../container";
import { echo, type FormState, TOO_MANY, validate } from "./form";
import { adminCreateMemberSchema, prayerSchema, grantSchema, lessonSchema, noticeSchema, consultationReplySchema, consultationSchema, eventSchema, libraryItemSchema, rsvpSchema, studySchema, changePasswordSchema, contactSchema, forgotSchema, loginSchema, profileSchema, resetSchema } from "./schemas";
import { SACRED_PAUSED, sacredPause } from "./sacred";
import { clientIp, endSession, requireAdmin, requireUser, setSessionCookie } from "./session";

export type { FormState } from "./form";

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const { data, errors } = validate(contactSchema, form);
  if (!data) return { errors };
  if (!(await rateLimiter.allow(`contact:${await clientIp()}`, 5, 3600))) return TOO_MANY;
  await messageRepository.create(data);
  return { ok: true, message: "Mensagem recebida. Responderemos por e-mail." };
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const { data, errors } = validate(loginSchema, form);
  if (!data) return { errors };
  const ipOk = await rateLimiter.allow(`login-ip:${await clientIp()}`, 30, 900);
  const emailOk = await rateLimiter.allow(`login:${data.email}`, 8, 900);
  if (!ipOk || !emailOk) return TOO_MANY;

  const result = await authService.login(data.email, data.password);
  if (!result.ok) {
    const text = { invalid: "E-mail ou senha incorretos.", pending: "Seu cadastro ainda aguarda aprovação.", blocked: "Este acesso está suspenso. Fale com a SSF." };
    return { message: text[result.reason] };
  }
  await setSessionCookie(result.token, result.expiresAt);
  redirect("/membros");
}

const FORGOT_SENT = "Se este e-mail tiver cadastro, enviamos um link para criar uma nova senha. Ele vale por 60 minutos.";

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const { data, errors } = validate(forgotSchema, form);
  if (!data) return { errors };
  const ipOk = await rateLimiter.allow(`forgot-ip:${await clientIp()}`, 10, 3600);
  const emailOk = await rateLimiter.allow(`forgot:${data.email}`, 3, 3600);
  if (!ipOk || !emailOk) return TOO_MANY;
  await passwordResetService.request(data.email);
  return { ok: true, message: FORGOT_SENT };
}

/** O token vem ligado à ação pela página (`bind`), não de um campo do formulário. */
export async function resetPassword(token: string, _: FormState, form: FormData): Promise<FormState> {
  const { data, errors } = validate(resetSchema, form);
  if (!data) return { errors };
  if (!(await rateLimiter.allow(`reset-ip:${await clientIp()}`, 20, 3600))) return TOO_MANY;
  const result = await passwordResetService.reset(token, data.password);
  if (result === "expired") return { message: "Este link venceu. Peça um novo em \"Esqueci a senha\"." };
  if (result === "invalid") return { message: "Este link não vale mais. Peça um novo em \"Esqueci a senha\"." };
  return { ok: true, message: "Senha trocada. Entre com a nova senha." };
}

export async function requestLoginLink(_: FormState, form: FormData): Promise<FormState> {
  const { data, errors } = validate(forgotSchema, form);
  if (!data) return { errors };
  const ipOk = await rateLimiter.allow(`link-ip:${await clientIp()}`, 10, 3600);
  const emailOk = await rateLimiter.allow(`link:${data.email}`, 5, 3600);
  if (!ipOk || !emailOk) return TOO_MANY;
  await loginLinkService.request(data.email);
  return { ok: true, message: "Se este e-mail for de um membro aprovado, enviamos o link de acesso. Ele vale por 15 minutos." };
}

/** O token vem ligado à ação pela página (`bind`). */
export async function enterWithLink(token: string, _: FormState): Promise<FormState> {
  if (!(await rateLimiter.allow(`link-use:${await clientIp()}`, 20, 3600))) return TOO_MANY;
  const { status, userId } = await loginLinkService.consume(token);
  if (status !== "ok" || !userId) return { message: status === "expired" ? "Este link venceu. Peça um novo na página Entrar." : "Este link não vale mais. Peça um novo na página Entrar." };
  const session = await authService.startSession(userId);
  if (!session.ok) return { message: "Não foi possível entrar." };
  await setSessionCookie(session.token, session.expiresAt);
  redirect("/membros");
}

export async function updateMyProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  if (sacredPause()) return SACRED_PAUSED;
  const { data, errors } = validate(profileSchema, form);
  if (!data) return { errors, values: echo(form) };
  await userRepository.updateProfile(user.id, data);
  revalidatePath("/membros/perfil");
  return { ok: true, message: "Perfil salvo." };
}

export async function changeMyPassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const { data, errors } = validate(changePasswordSchema, form);
  if (!data) return { errors };
  if (!(await rateLimiter.allow(`change-password:${user.id}`, 5, 900))) return TOO_MANY;
  if (!(await accountService.changePassword(user.email, data.current, data.password))) return { errors: { current: "Senha atual incorreta." } };
  // A troca encerrou todas as sessões; este aparelho continua conectado com uma nova.
  const session = await authService.startSession(user.id);
  if (session.ok) await setSessionCookie(session.token, session.expiresAt);
  return { ok: true, message: "Senha trocada. Os outros aparelhos precisarão entrar de novo." };
}

export async function requestAccountDeletion(_: FormState): Promise<FormState> {
  const user = await requireUser();
  if (sacredPause()) return SACRED_PAUSED;
  if (!(await rateLimiter.allow(`delete-request:${user.id}`, 2, 86_400))) return TOO_MANY;
  await accountService.requestDeletion(user);
  return { ok: true, message: "Pedido enviado. A administração vai confirmar a exclusão pelo seu e-mail." };
}

export async function logout() {
  await endSession();
  redirect("/");
}

export async function toggleSaved(form: FormData) {
  const user = await requireUser();
  const lessonId = String(form.get("lessonId"));
  const kind = form.get("kind") === "watched" ? "watched" : "favorite";
  if (!(await lessonService.find(lessonId))) return;
  await savedLessonRepository.toggle(user.id, lessonId, kind);
  revalidatePath("/membros");
  revalidatePath(`/aulas/${lessonId}`);
}

export async function setMemberStatus(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  if (id === admin.id) return;
  await userRepository.setStatus(id, form.get("status") === "active" ? "active" : "blocked");
  revalidatePath("/admin", "layout");
}

/** A administração cadastra um membro já ativo. Nenhuma mensagem é enviada. */
export async function createMember(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = validate(adminCreateMemberSchema, form);
  if (!data) return { errors, values: echo(form) };
  const created = await authService.register({ name: data.name, email: data.email, password: data.password, city: "", motivation: "" }, { status: "active", tier: data.tier });
  if (!created) return { errors: { email: "Já existe uma conta com esse e-mail." }, values: echo(form) };
  revalidatePath("/admin", "layout");
  return { ok: true, message: `${data.name} cadastrado e ativo. Passe a senha a ele por um canal seguro; ele pode trocá-la em Minha conta.` };
}

/** A administração envia ao membro o link de nova senha (o mesmo de "Esqueci a senha"). */
export async function sendMemberResetLink(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const member = await userRepository.findById(id);
  if (member) await passwordResetService.request(member.email);
  redirect(`/admin/membros/${encodeURIComponent(id)}?aviso=link`);
}

/**
 * Exclusão da conta e dos dados (pedido de LGPD). Exige a confirmação marcada; não apaga a
 * própria conta nem a de outro administrador.
 */
export async function deleteMember(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  const member = await userRepository.findById(id);
  if (!member || member.id === admin.id || member.role === "admin") redirect("/admin/membros");
  if (form.get("confirm") !== "on") redirect(`/admin/membros/${encodeURIComponent(id)}?aviso=confirmar`);
  await userRepository.delete(id);
  revalidatePath("/admin", "layout");
  redirect("/admin/membros?aviso=removido");
}

export async function markMessageRead(form: FormData) {
  await requireAdmin();
  await messageRepository.markRead(String(form.get("id")));
  revalidatePath("/admin", "layout");
}

/* ---------- Estudo do dia (administração) ---------- */

/** Salva o estudo como rascunho ou publica na área de membros, com os áudios enviados. */
export async function saveStudy(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = validate(studySchema, form);
  if (!data) return { errors, values: echo(form), message: "Confira os campos marcados." };
  const id = String(form.get("id") ?? "") || undefined;
  const publish = form.get("intent") === "publish";
  const audios = form.getAll("audios").filter((f): f is File => f instanceof File);
  const result = await studyService.save(data, { id, publish, audios });
  if (!result.ok) return { message: result.error };
  revalidatePath("/admin/estudo", "layout");
  revalidatePath("/membros/estudo");
  const aviso = result.errors.length ? `recusados-${result.errors.length}` : publish ? "publicado" : "salvo";
  redirect(`/admin/estudo/${result.id}?aviso=${aviso}`);
}

export async function deleteStudyAudio(form: FormData) {
  await requireAdmin();
  const studyId = String(form.get("studyId"));
  const file = await fileService.read(String(form.get("id")));
  if (file && file.meta.ownerType === "study" && file.meta.ownerId === studyId) await fileService.remove(file.meta.id);
  redirect(`/admin/estudo/${encodeURIComponent(studyId)}?aviso=audio-removido`);
}

export async function deleteStudy(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  if (form.get("confirm") !== "on") redirect(`/admin/estudo/${encodeURIComponent(id)}?aviso=confirmar`);
  await studyService.delete(id);
  revalidatePath("/membros/estudo");
  redirect("/admin/estudo?aviso=removido");
}

/* ---------- Biblioteca de estudo (administração) ---------- */

export async function addLibraryItem(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = validate(libraryItemSchema, form);
  if (!data) return { errors, values: echo(form) };
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { errors: { file: "Escolha o arquivo PDF." }, values: echo(form) };
  const r = await studyLibrary.add(data.title, data.description, file);
  if (!r.ok) return { errors: { file: r.error }, values: echo(form) };
  revalidatePath("/admin/biblioteca");
  revalidatePath("/membros/biblioteca");
  return { ok: true, message: `“${data.title}” enviado para a biblioteca.` };
}

export async function removeLibraryItem(form: FormData) {
  await requireAdmin();
  await studyLibrary.remove(String(form.get("id")));
  revalidatePath("/membros/biblioteca");
  redirect("/admin/biblioteca?aviso=removido");
}

/* ---------- Encontros e consultas ---------- */

/** São Paulo não tem horário de verão desde 2019: data e hora do formulário em UTC−3. */
const saoPaulo = (date: string, time: string) => new Date(`${date}T${time}:00-03:00`);

export async function createEvent(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = validate(eventSchema, form);
  if (!data) return { errors, values: echo(form) };
  const startsAt = saoPaulo(data.date, data.time);
  if (Number.isNaN(startsAt.getTime())) return { errors: { date: "Data inválida." }, values: echo(form) };
  await eventRepository.create({ id: crypto.randomUUID(), title: data.title, startsAt, neighborhood: data.neighborhood, address: data.address, notes: data.notes, capacity: data.capacity, createdAt: new Date() });
  revalidatePath("/admin/encontros");
  revalidatePath("/membros/encontros");
  return { ok: true, message: `Encontro “${data.title}” salvo.` };
}

export async function deleteEvent(form: FormData) {
  await requireAdmin();
  await eventRepository.delete(String(form.get("id")));
  revalidatePath("/membros/encontros");
  redirect("/admin/encontros?aviso=removido");
}

export async function setRsvpStatus(form: FormData) {
  await requireAdmin();
  const status = form.get("status") === "approved" ? "approved" : "declined";
  await eventRepository.setRsvpStatus(String(form.get("eventId")), String(form.get("userId")), status);
  revalidatePath("/admin", "layout");
  revalidatePath("/membros/encontros");
}

export async function confirmPresence(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  if (sacredPause()) return SACRED_PAUSED;
  const { data } = validate(rsvpSchema, form);
  if (!data) return { message: "Escolha quantas pessoas vão." };
  if (!(await rateLimiter.allow(`rsvp:${user.id}`, 20, 86_400))) return TOO_MANY;
  const event = await eventRepository.find(data.eventId);
  if (!event || event.startsAt < new Date()) return { message: "Este encontro não está mais aberto." };
  await eventRepository.rsvp(event.id, user.id, data.people);
  revalidatePath("/membros/encontros");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Pedido de presença enviado. A administração confirma e o endereço aparece aqui." };
}

export async function cancelPresence(form: FormData) {
  const user = await requireUser();
  await eventRepository.cancelRsvp(String(form.get("eventId")), user.id);
  revalidatePath("/membros/encontros");
  revalidatePath("/admin", "layout");
}

export async function requestConsultation(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  if (sacredPause()) return SACRED_PAUSED;
  const { data, errors } = validate(consultationSchema, form);
  if (!data) return { errors, values: echo(form) };
  if (!(await rateLimiter.allow(`consulta:${user.id}`, 3, 86_400))) return TOO_MANY;
  const now = new Date();
  await consultationRepository.create({ id: crypto.randomUUID(), userId: user.id, mode: data.mode, preferred: data.preferred, topic: data.topic, consentAt: now, status: "pending", scheduledFor: "", createdAt: now });
  revalidatePath("/membros/consulta");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Pedido enviado. A resposta aparece aqui quando a administração confirmar." };
}

export async function replyConsultation(form: FormData) {
  await requireAdmin();
  const { data } = validate(consultationReplySchema, form);
  if (data) await consultationRepository.update(data.id, { status: data.status, scheduledFor: data.scheduledFor });
  revalidatePath("/admin", "layout");
  revalidatePath("/membros/consulta");
}

/* ---------- Avisos do site ---------- */

export async function createNotice(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = validate(noticeSchema, form);
  if (!data) return { errors, values: echo(form) };
  await noticeRepository.create({ id: crypto.randomUUID(), text: data.text, link: data.link, active: true, createdAt: new Date() });
  revalidatePath("/admin/site");
  return { ok: true, message: `Aviso publicado na página inicial: “${data.text.slice(0, 60)}”.` };
}

export async function toggleNotice(form: FormData) {
  await requireAdmin();
  await noticeRepository.setActive(String(form.get("id")), form.get("active") === "1");
  revalidatePath("/admin/site");
}

export async function deleteNotice(form: FormData) {
  await requireAdmin();
  await noticeRepository.delete(String(form.get("id")));
  revalidatePath("/admin/site");
}

/* ---------- Cursos ---------- */

const knownCourse = (slug: string) => COURSES.some((c) => c.slug === slug);

export async function addLesson(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = validate(lessonSchema, form);
  if (!data || !knownCourse(data.courseSlug)) return { errors: errors ?? {}, values: echo(form), message: data ? "Curso não encontrado." : undefined };
  const video = data.video ? youtubeId(data.video) : "";
  if (video === null) return { errors: { video: "Cole um link do YouTube (ou deixe em branco)." }, values: echo(form) };
  const id = crypto.randomUUID();
  let fileId: string | null = null;
  const pdf = form.get("pdf");
  if (pdf instanceof File && pdf.size > 0) {
    const up = await fileService.upload(pdf, { ownerType: "lesson", ownerId: id }, ["pdf"]);
    if (!up.ok) return { errors: { pdf: up.error }, values: echo(form) };
    fileId = up.file.id;
  }
  await courseRepository.addLesson({ id, courseSlug: data.courseSlug, title: data.title, position: data.position, youtubeId: video, description: data.description, fileId, createdAt: new Date() });
  revalidatePath(`/admin/cursos/${data.courseSlug}`);
  revalidatePath(`/membros/cursos/${data.courseSlug}`);
  return { ok: true, message: `Aula “${data.title}” publicada.` };
}

export async function deleteLesson(form: FormData) {
  await requireAdmin();
  const lesson = await courseRepository.lesson(String(form.get("id")));
  if (!lesson) return;
  await fileService.removeOwner("lesson", lesson.id);
  await courseRepository.deleteLesson(lesson.id);
  revalidatePath(`/admin/cursos/${lesson.courseSlug}`);
  revalidatePath(`/membros/cursos/${lesson.courseSlug}`);
}

export async function grantCourse(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data } = validate(grantSchema, form);
  if (!data || !knownCourse(data.courseSlug)) return { errors: { email: "Informe um e-mail válido." }, values: echo(form) };
  const member = await userRepository.findByEmail(data.email);
  if (!member) return { errors: { email: "Nenhum membro com esse e-mail." }, values: echo(form) };
  await courseRepository.grant(data.courseSlug, member.id);
  revalidatePath(`/admin/cursos/${data.courseSlug}`);
  return { ok: true, message: `Acesso liberado para ${member.name}.` };
}

export async function revokeCourse(form: FormData) {
  await requireAdmin();
  const slug = String(form.get("courseSlug"));
  await courseRepository.revoke(slug, String(form.get("userId")));
  revalidatePath(`/admin/cursos/${slug}`);
}

export async function setCourseOpen(form: FormData) {
  await requireAdmin();
  const slug = String(form.get("courseSlug"));
  if (knownCourse(slug)) await courseRepository.setOpenToAll(slug, form.get("open") === "1");
  revalidatePath("/admin/cursos", "layout");
  revalidatePath("/membros/cursos", "layout");
}

export async function completeLesson(form: FormData) {
  const user = await requireUser();
  const lesson = await courseRepository.lesson(String(form.get("id")));
  if (!lesson || !(await courseRepository.accessibleSlugs(user.id)).has(lesson.courseSlug)) return;
  await courseRepository.markDone(user.id, lesson.id);
  const lessons = await courseRepository.lessons(lesson.courseSlug);
  const next = lessons[lessons.findIndex((l) => l.id === lesson.id) + 1];
  redirect(`/membros/cursos/${lesson.courseSlug}${next ? `?aula=${next.id}` : "?concluido=1"}`);
}

/* ---------- Sidur online ---------- */

/**
 * Salva a tefilá. "draft" guarda o rascunho; "pending" envia para a aprovação do Rav;
 * "publish" é a aprovação do Rav (a administração é só o e-mail dele) e põe no sidur dos membros.
 * Qualquer edição de uma tefilá publicada volta para a fila de aprovação.
 */
export async function savePrayer(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { data, errors } = validate(prayerSchema, form);
  if (!data) return { errors, values: echo(form), message: "Confira os campos marcados." };
  const intent = String(form.get("intent"));
  const status = intent === "publish" ? "published" : intent === "pending" ? "pending" : "draft";
  if (status !== "draft" && !data.hebrewText) return { errors: { hebrewText: "O texto em hebraico é obrigatório para enviar ou aprovar." }, values: echo(form) };
  const now = new Date();
  const id = String(form.get("id") ?? "");
  const approvedAt = status === "published" ? now : null;
  if (id && (await prayerRepository.find(id))) await prayerRepository.update(id, { ...data, status, approvedAt, updatedAt: now });
  else await prayerRepository.create({ ...data, id: crypto.randomUUID(), status, approvedAt, createdAt: now, updatedAt: now });
  revalidatePath("/admin/sidurim", "layout");
  revalidatePath("/membros/siddur");
  redirect(`/admin/sidurim?aviso=${status}`);
}

export async function setPrayerStatus(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const publish = form.get("status") === "published";
  await prayerRepository.update(id, { status: publish ? "published" : "draft", approvedAt: publish ? new Date() : null, updatedAt: new Date() });
  revalidatePath("/admin/sidurim", "layout");
  revalidatePath("/membros/siddur");
}

export async function deletePrayer(form: FormData) {
  await requireAdmin();
  await prayerRepository.delete(String(form.get("id")));
  revalidatePath("/membros/siddur");
  redirect("/admin/sidurim?aviso=removida");
}

