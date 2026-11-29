import { BASE_PATH } from "./site";

/** Livros com leitura gravada em `public/audio/torah/<livro>/<capítulo>.m4a` (+ `.json` com os tempos). */
const RECORDED = new Set(["bereshit", "shemot", "vayikra", "bamidbar", "devarim"]);

/** Endereço do áudio de um capítulo, sem extensão; undefined se o livro não tiver gravação. */
export function chapterAudio(slug: string, chapter: number) {
  return RECORDED.has(slug) ? `${BASE_PATH}/audio/torah/${slug}/${chapter}` : undefined;
}

/** Tempos da gravação: segundo em que começa cada versículo. */
export interface AudioTiming {
  starts: number[];
  credit: string;
}
