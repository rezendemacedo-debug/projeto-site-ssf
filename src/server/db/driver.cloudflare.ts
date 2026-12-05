import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import type { Database } from "./client";
import * as schema from "./schema";

type Binding = Parameters<typeof drizzle>[0];
const cache = new WeakMap<Binding, Database>();

/** Banco D1 do Cloudflare (binding DB), aberto a cada pedido. */
function current(): Database {
  const binding = (getCloudflareContext().env as { DB: Binding }).DB;
  let database = cache.get(binding);
  if (!database) {
    database = drizzle(binding, { schema }) as unknown as Database;
    cache.set(binding, database);
  }
  return database;
}

export const db = new Proxy({} as Database, {
  get(_, prop) {
    const database = current();
    const value = Reflect.get(database, prop, database);
    return typeof value === "function" ? value.bind(database) : value;
  },
});
