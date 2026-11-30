/**
 * Exporta da API do Sefaria o texto da Torá preparado para a voz neural (scripts/audio/generate.py):
 * um JSON por capítulo com os versículos já com os Nomes substituídos e a tonicidade dos te'amim: hebraico preparado
 * para o Phonikud (padrão, voz do site) ou, com FONETICA=sefaradi, a fonética sefaradi do Rabino Ventura (IPA).
 * Cobre todo o Tanach do catálogo (src/content/library.ts).
 *
 * Uso: npx tsx scripts/audio/export-text.ts <pasta-de-saída> [livro]
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LIBRARY } from "@/content/library";
import { neuralHebrew, sephardicIpa } from "@/domain/hebrew-reading";
import { SefariaClient } from "@/server/repositories/sefaria-client";

const [out, only] = process.argv.slice(2);
if (!out) throw new Error("Informe a pasta de saída.");
const sefaria = new SefariaClient();
const pause = () => new Promise((r) => setTimeout(r, 1500)); // O Sefaria responde 429 a muitas consultas seguidas.

// FONETICA=sefaradi: IPA sefaradi do Rav (treino); padrão: hebraico preparado para o Phonikud (voz do site, método F3).
const prepare = process.env.FONETICA === "sefaradi" ? sephardicIpa : neuralHebrew;
for (const book of LIBRARY.filter((b) => !only || b.slug === only)) {
  mkdirSync(join(out, book.slug), { recursive: true });
  for (let chapter = 1; chapter <= book.chapters; chapter++) {
    const file = join(out, book.slug, `${chapter}.json`);
    if (existsSync(file)) continue;
    const text = await sefaria.hebrewText(`${book.ref} ${chapter}`);
    if (!text) throw new Error(`Sem texto para ${book.ref} ${chapter}`);
    writeFileSync(file, JSON.stringify(text.verses.map(prepare)));
    console.log(book.slug, chapter, text.verses.length, "versículos");
    await pause();
  }
}
