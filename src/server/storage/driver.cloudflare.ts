import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { FileStore } from "./file-store";

interface Kv {
  put(key: string, value: ArrayBuffer): Promise<void>;
  get(key: string, type: "arrayBuffer"): Promise<ArrayBuffer | null>;
  delete(key: string): Promise<void>;
}

const kv = () => (getCloudflareContext().env as { FILES: Kv }).FILES;

/** Cloudflare: arquivos no KV (binding FILES), até 25 MiB cada. */
export const fileStore: FileStore = {
  put: (key, data) => kv().put(key, data),
  get: (key) => kv().get(key, "arrayBuffer"),
  delete: (key) => kv().delete(key),
};
