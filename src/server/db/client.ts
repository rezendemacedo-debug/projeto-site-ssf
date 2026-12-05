import { createClient } from "@libsql/client";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export function createDatabase(url: string, authToken?: string) {
  return drizzle(createClient({ url, authToken: authToken || undefined }), { schema });
}

/** SQLite assíncrono: libSQL no Mac e nos testes, D1 no Cloudflare (driver.cloudflare.ts). */
export type Database = BaseSQLiteDatabase<"async", unknown, typeof schema>;
