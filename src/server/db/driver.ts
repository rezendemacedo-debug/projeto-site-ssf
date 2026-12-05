import { createDatabase } from "./client";

/** Banco no Mac e em servidor Node: arquivo SQLite ou libSQL (DATABASE_URL). */
export const db = createDatabase(process.env.DATABASE_URL ?? "file:./ssf.db", process.env.DATABASE_AUTH_TOKEN);
