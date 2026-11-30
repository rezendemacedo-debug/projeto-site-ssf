/**
 * Exporta da API do Sefaria o texto da Torá preparado para a voz neural (scripts/audio/generate.py):
 * um JSON por capítulo com os versículos na fonética sefaradi do Rabino Ventura (IPA), já com os Nomes
 * substituídos e a tonicidade dos te'amim.
 *
 * Uso: npx tsx scripts/audio/export-text.ts <pasta-de-saída> [livro]
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chapterAudio } from "@/content/audio";
import { LIBRARY } from "@/content/library";
import { sephardicIpa } from "@/domain/hebrew-reading";
import { SefariaClient } from "@/server/repositories/sefaria-client";

const [out, only] = process.argv.slice(2);
if (!out) throw new Error("Informe a pasta de saída.");
const sefaria = new SefariaClient();
const pause = () => new Promise((r) => setTimeout(r, 1500)); // O Sefaria responde 429 a muitas consultas seguidas.

for (const book of LIBRARY.filter((b) => chapterAudio(b.slug, 1) && (!only || b.slug === only))) {
  mkdirSync(join(out, book.slug), { recursive: true });
  for (let chapter = 1; chapter <= book.chapters; chapter++) {
    const file = join(out, book.slug, `${chapter}.json`);
    if (existsSync(file)) continue;
    const text = await sefaria.hebrewText(`${book.ref} ${chapter}`);
    if (!text) throw new Error(`Sem texto para ${book.ref} ${chapter}`);
    writeFileSync(file, JSON.stringify(text.verses.map(sephardicIpa)));
    console.log(book.slug, chapter, text.verses.length, "versículos");
    await pause();
  }
}
