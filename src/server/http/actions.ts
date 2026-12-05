"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authService, lessonService, loginLinkService, messageRepository, passwordResetService, rateLimiter, savedLessonRepository, userRepository } from "../container";
import { type FormState, TOO_MANY, validate } from "./form";
import { contactSchema, forgotSchema, loginSchema, resetSchema } from "./schemas";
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
  revalidatePath("/admin");
}

export async function markMessageRead(form: FormData) {
  await requireAdmin();
  await messageRepository.markRead(String(form.get("id")));
  revalidatePath("/admin");
}
