import { slugify } from "@/domain/slug";
import type { Study } from "../db/schema";
import type { StudyInput, StudyRepository } from "../repositories/study-repository";
import type { FileService } from "./file-service";

export type SaveResult = { ok: true; id: string; errors: string[] } | { ok: false; error: string };

/** Estudo do dia: rascunho, publicação e áudios. O texto é sempre o que o Rav escreveu. */
export class StudyService {
  constructor(private readonly studies: StudyRepository, private readonly files: FileService) {}

  private async uniqueSlug(wanted: string, title: string, day: string, exceptId?: string) {
    const base = slugify(wanted) || slugify(`${title} ${day}`) || day;
    let slug = base;
    for (let n = 2; await this.studies.slugTaken(slug, exceptId); n++) slug = `${base}-${n}`;
    return slug;
  }

  async save(input: StudyInput, { id, publish, audios = [] }: { id?: string; publish: boolean; audios?: File[] }): Promise<SaveResult> {
    const now = new Date();
    const existing = id ? await this.studies.find(id) : null;
    if (id && !existing) return { ok: false, error: "Estudo não encontrado." };
    const slug = await this.uniqueSlug(input.slug, input.title, input.day, existing?.id);
    const status: Study["status"] = publish ? "published" : "draft";
    const publishedAt = publish ? (existing?.publishedAt ?? now) : null;
    let studyId: string;
    if (existing) {
      await this.studies.update(existing.id, { ...input, slug, status, publishedAt, updatedAt: now });
      studyId = existing.id;
    } else {
      studyId = crypto.randomUUID();
      await this.studies.create({ ...input, slug, id: studyId, status, publishedAt, createdAt: now, updatedAt: now });
    }
    const errors: string[] = [];
    for (const audio of audios.filter((a) => a.size > 0)) {
      const r = await this.files.upload(audio, { ownerType: "study", ownerId: studyId }, ["audio"]);
      if (!r.ok) errors.push(r.error);
    }
    return { ok: true, id: studyId, errors };
  }

  async delete(id: string) {
    await this.files.removeOwner("study", id);
    await this.studies.delete(id);
  }

  /** Estudo publicado do dia, com os áudios e os dias vizinhos; registra a leitura do membro. */
  async forMember(day: string, userId: string) {
    const [study, around] = await Promise.all([this.studies.publishedOn(day), this.studies.neighbors(day)]);
    if (!study) return { study: null, audios: [], ...around };
    await this.studies.recordView(study.id, userId);
    return { study, audios: await this.files.list("study", study.id), ...around };
  }
}
