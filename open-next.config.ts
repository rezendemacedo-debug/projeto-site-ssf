import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

// Páginas prontas guardadas no KV e atualizadas a cada 5 minutos (revalidate do layout).
export default defineCloudflareConfig({ incrementalCache: kvIncrementalCache, queue: memoryQueue });
