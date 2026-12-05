import type { LibraryItemRepository } from "../repositories/library-item-repository";
import type { FileService } from "./file-service";

/** Biblioteca de estudo: PDFs enviados pela administração, lidos só por membros. */
export class StudyLibraryService {
  constructor(private readonly items: LibraryItemRepository, private readonly files: FileService) {}

  async add(title: string, description: string, file: File) {
    const id = crypto.randomUUID();
    const up = await this.files.upload(file, { ownerType: "library", ownerId: id }, ["pdf"]);
    if (!up.ok) return up;
    await this.items.create({ id, title, description, fileId: up.file.id, createdAt: new Date() });
    return { ok: true as const };
  }

  list() {
    return this.items.list();
  }

  async remove(id: string) {
    await this.files.removeOwner("library", id);
    await this.items.delete(id);
  }
}
