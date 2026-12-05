import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStore } from "./file-store";

const DIR = path.join(process.cwd(), ".data", "files");
const file = (key: string) => path.join(DIR, key.replace(/[^a-zA-Z0-9-]/g, ""));

/** Mac e servidor Node: arquivos numa pasta fora do Git. */
export const fileStore: FileStore = {
  async put(key, data) {
    await mkdir(DIR, { recursive: true });
    await writeFile(file(key), Buffer.from(data));
  },
  async get(key) {
    const buf = await readFile(file(key)).catch(() => null);
    return buf ? buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) : null;
  },
  async delete(key) {
    await rm(file(key), { force: true });
  },
};
