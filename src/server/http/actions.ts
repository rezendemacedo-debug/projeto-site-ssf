"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { accountService, authService, fileService, lessonService, loginLinkService, messageRepository, passwordResetService, rateLimiter, savedLessonRepository, studyService, userRepository } from "../container";
import { echo, type FormState, TOO_MANY, validate } from "./form";
import { adminCreateMemberSchema, studySchema, changePasswordSchema, contactSchema, forgotSchema, loginSchema, profileSchema, resetSchema } from "./schemas";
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

