import { MAX_UPLOAD_BYTES, safeFileName, sniff, type UploadKind } from "@/domain/upload";
import type { StoredFile } from "../db/schema";
import type { FileRepository } from "../repositories/file-repository";
import type { FileStore } from "../storage/file-store";

export type UploadResult = { ok: true; file: StoredFile } | { ok: false; error: string };

/** Envio e leitura de arquivos da administração. O tipo é conferido pelo conteúdo. */
export class FileService {
  constructor(private readonly files: FileRepository, private readonly store: FileStore) {}

  async upload(file: File, owner: Pick<StoredFile, "ownerType" | "ownerId">, accept: UploadKind[]): Promise<UploadResult> {
    const name = safeFileName(file.name);
    if (file.size === 0) return { ok: false, error: `${name}: arquivo vazio.` };
    if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: `${name}: passa de 25 MiB.` };
    const data = await file.arrayBuffer();
    const type = sniff(new Uint8Array(data, 0, Math.min(16, data.byteLength)));
    if (!type || !accept.includes(type.kind)) return { ok: false, error: `${name}: formato não aceito (${accept.includes("audio") ? "mp3, m4a ou ogg" : ""}${accept.length > 1 ? " ou " : ""}${accept.includes("pdf") ? "PDF" : ""}).` };
    const stored: StoredFile = { id: crypto.randomUUID(), name, mime: type.mime, size: file.size, ...owner, createdAt: new Date() };
    await this.store.put(stored.id, data);
    await this.files.create(stored);
    return { ok: true, file: stored };
  }

  list(ownerType: StoredFile["ownerType"], ownerId: string) {
    return this.files.listByOwner(ownerType, ownerId);
  }

  async read(id: string) {
    const meta = await this.files.find(id);
    if (!meta) return null;
    const data = await this.store.get(meta.id);
    return data ? { meta, data } : null;
  }

  async remove(id: string) {
    await this.files.delete(id);
    await this.store.delete(id);
  }

  async removeOwner(ownerType: StoredFile["ownerType"], ownerId: string) {
    for (const f of await this.files.listByOwner(ownerType, ownerId)) await this.remove(f.id);
  }
}
