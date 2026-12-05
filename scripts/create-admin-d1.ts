/**
 * Cria o administrador no banco D1 do Cloudflare.
 * Uso: ADMIN_NAME=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run cf:admin -- --local|--remote
 * A senha vira hash aqui no Mac; ao D1 vai só o INSERT com o hash, num arquivo apagado logo depois.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDatabase } from "../src/server/db/client";
import { SessionRepository } from "../src/server/repositories/session-repository";
import { UserRepository } from "../src/server/repositories/user-repository";
import { AuthService } from "../src/server/services/auth-service";
import { PasswordHasher } from "../src/server/services/password-hasher";

const target = process.argv.find((a) => a === "--local" || a === "--remote");
const { ADMIN_NAME: name, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
if (!target || !name || !email || !password || password.length < 10) {
  console.error("Defina ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD (10+ caracteres) e passe --local ou --remote.");
  process.exit(1);
}

const db = createDatabase("file::memory:");
await migrate(db, { migrationsFolder: "./drizzle" });
const auth = new AuthService(new UserRepository(db), new SessionRepository(db), new PasswordHasher());
await auth.register({ name, email: email.trim().toLowerCase(), password, city: "", motivation: "" }, { role: "admin", status: "active", emailVerifiedAt: new Date() });

// A linha como o banco a guardou (datas já em número), para copiar ao D1 sem conversão.
const [row] = (await db.$client.execute("select * from users")).rows;
const cols = Object.keys(row!).filter((c) => !/^\d+$/.test(c));
const quote = (v: unknown) => (v === null ? "NULL" : typeof v === "number" || typeof v === "bigint" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);
const sql = `INSERT INTO users (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${cols.map((c) => quote((row as Record<string, unknown>)[c])).join(", ")});\n`;

const dir = mkdtempSync(path.join(tmpdir(), "ssf-admin-"));
const file = path.join(dir, "admin.sql");
try {
  writeFileSync(file, sql, { mode: 0o600 });
  execFileSync("npx", ["wrangler", "d1", "execute", "ssf", target, "--file", file, "--yes"], { stdio: "inherit" });
  console.log("Administrador criado.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
