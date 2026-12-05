/**
 * Administração: somente o e-mail do Rav, definido em ADMIN_EMAIL (wrangler.jsonc ou .env).
 * O papel "admin" no banco sozinho não basta: sem ADMIN_EMAIL, ninguém é administrador.
 */
export function adminEmail(env: Record<string, string | undefined> = process.env) {
  return env.ADMIN_EMAIL?.trim().toLowerCase() || null;
}

export function isAdmin(user: { role: string; email: string }, env?: Record<string, string | undefined>) {
  const allowed = adminEmail(env);
  return allowed !== null && user.role === "admin" && user.email.trim().toLowerCase() === allowed;
}
