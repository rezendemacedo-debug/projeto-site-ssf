import "server-only";
import { z } from "zod";

const schema = z.object({
  translator: z.string().min(1),
  /** Licença ou autorização escrita do titular dos direitos. */
  license: z.string().min(1),
  /** Autoridade rabínica que aprovou a edição. */
  approvedBy: z.string().min(1),
  chapters: z.record(z.string(), z.array(z.string().min(1))),
});

export interface Translation { verses: string[]; translator: string; license: string; approvedBy: string }

/**
 * Traduções em português, em data/translations/<livro>.json. Vão dentro do pacote do site
 * (import), sem ler o disco: o Cloudflare Workers não tem sistema de arquivos.
 */
export class TranslationRepository {
  async find(slug: string, chapter: number): Promise<Translation | null> {
    if (!/^[a-z0-9-]+$/.test(slug)) return null;
    const raw: unknown = await import(`../../../data/translations/${slug}.json`).then((m) => m.default, () => null);
    if (!raw) return null;
    const { chapters, ...credits } = schema.parse(raw);
    const verses = chapters[chapter];
    return verses ? { ...credits, verses } : null;
  }
}
