/**
 * Preparo do texto hebraico para leitura em voz alta e transliteração em letras do português.
 *
 * O Nome de Deus nunca é pronunciado nem escrito por extenso: na voz e na transliteração,
 * o Tetragrama vira "Hashem" (ou "Elokim", quando vocalizado assim), Elohim vira "Elokim",
 * Shaddai vira "Shakai" e Yah vira "Kah". Pendente de revisão rabínica
 * (docs/CONFORMIDADE-HALACHICA.md).
 */

const TAAMIM = /[֑-ֽֿ֯׀ׅׄ׆]/g;
const MARKS = /[֑-ׇ]/g;
const SOF_PASUQ = "׃";
const MAQAF = "־";

const SHVA = "ְ";
const HIRIQ = "ִ";
const PATAH = "ַ";
const QAMATS = "ָ";
const HOLAM = "ֹ";
const HOLAM_VAV = "ֺ";
const DAGESH = "ּ";
const SHIN_DOT = "ׁ";
const SIN_DOT = "ׂ";

const VOWELS: Record<string, string> = {
  "ֱ": "e", "ֲ": "a", "ֳ": "o", [HIRIQ]: "i", "ֵ": "e", "ֶ": "e",
  [PATAH]: "a", [QAMATS]: "a", [HOLAM]: "o", [HOLAM_VAV]: "o", "ֻ": "u", "ׇ": "o",
};

const PREFIX_SOUND: Record<string, string> = { "ו": "ve", "ב": "be", "ל": "le", "מ": "me", "כ": "ke", "ש": "she", "ה": "ha" };

interface Letter { base: string; marks: string }

/** Palavra que substitui um Nome: forma falada (hebraico) e forma escrita (letras latinas). */
interface Substitute { hebrew: string; latin: string }

/** Remove o ketiv entre parênteses e mantém o qere (o que se lê), sem os colchetes. */
function readQere(verse: string) {
  return verse.replace(/\([^()[\]]*\)\s*\[([^[\]]*)\]/g, "$1").replace(/[[\]]/g, "");
}

function clean(verse: string) {
  return readQere(verse.normalize("NFD")).replace(TAAMIM, "").replace(/\s+/g, " ").trim();
}

function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const ch of word) {
    if (/[\u0591-\u05C7]/.test(ch)) {
      const last = out.at(-1);
      if (last) last.marks += ch;
    } else if (/[א-ת]/.test(ch)) out.push({ base: ch, marks: "" });
  }
  return out;
}

function vowelOf(l: Letter) {
  for (const m of l.marks) if (VOWELS[m]) return VOWELS[m];
  return l.marks.includes(SHVA) ? SHVA : "";
}

/** Reconhece os Nomes de Deus numa palavra (com prefixos como ו, ב, ל). */
export function divineName(word: string): Substitute | null {
  const w = word.normalize("NFD").replace(TAAMIM, "");
  const bare = w.replace(MARKS, "");
  const tetra = /^([ובלכמהש]?)יהוה$/.exec(bare);
  if (tetra) {
    const prefix = tetra[1];
    // Vocalizado com as vogais de Elohim (ex.: אֲדֹנָי יֱהֹוִה): lê-se Elokim.
    const name = w.includes(HIRIQ) ? { hebrew: "אֱלֹקִים", latin: "Elokim" } : { hebrew: "הַשֵּׁם", latin: "Hashem" };
    return prefix ? { hebrew: prefix + SHVA + name.hebrew, latin: `${PREFIX_SOUND[prefix]}-${name.latin}` } : name;
  }
  const elohim = /^([ובלכמהש]{0,2})אל(ו?)ה(ים|י|יך|יכם|יכן|ינו|יו|יה|יהם|יהן|ך|נו)?$/.exec(bare);
  // "אלה" sozinho é "estes" (אֵלֶּה); Eloah se escreve com vav ou com mapiq no he.
  if (elohim && (elohim[3] || elohim[2] || /הּ/.test(w))) {
    // Troca só o he da raiz (o prefixo הָ de "haElohim" fica).
    const start = w.indexOf("א");
    const hebrew = w.slice(0, start) + w.slice(start).replace("ה", "ק");
    const prefix = transliterateWord(hebrew.slice(0, start));
    const stem = transliterateWord(hebrew.slice(start));
    return { hebrew, latin: (prefix ? `${prefix}-` : "") + stem.charAt(0).toUpperCase() + stem.slice(1) };
  }
  if (bare === "שדי" && w.includes(SHIN_DOT) && w.includes(PATAH) && w.includes(DAGESH)) return { hebrew: "שַׁקַּי", latin: "Shakai" };
  if (bare === "יה" && w.includes(DAGESH)) return { hebrew: "קָהּ", latin: "Kah" };
  if (bare === "אדני" && /נ[ְ-ׇ]*ָ[ְ-ׇ]*י$/.test(w)) return { hebrew: "הַשֵּׁם", latin: "Hashem" };
  return null;
}

/** Texto para a voz do aparelho: sem te'amim nem ketiv, com os Nomes substituídos. */
export function speakableHebrew(verse: string): string {
  return clean(verse)
    .replaceAll(MAQAF, " ")
    .replaceAll(SOF_PASUQ, ".")
    .split(" ")
    .map((word) => {
      const core = word.replace(/[.,]/g, "");
      const name = core && divineName(core);
      return name ? word.replace(core, name.hebrew) : word;
    })
    .join(" ");
}

/** Shva que soa (na) na leitura tradicional: início de palavra, segundo de dois shvas ou após dagesh forte. */
function isVocalShva(ls: Letter[], i: number) {
  const l = ls[i];
  const prev = ls[i - 1];
  if (!l || i === ls.length - 1 || vowelOf(l) !== SHVA) return false;
  const prevVowel = prev ? vowelOf(prev) : "";
  return i === 0 || prevVowel === SHVA || (l.marks.includes(DAGESH) && !!prevVowel && prevVowel !== SHVA);
}

// Marcas que a ferramenta de fonética (Phonikud) entende: sílaba tônica e shva que soa.
const STRESS_MARK = "֫";
const VOCAL_SHVA_MARK = "ֽ";
// Te'amim que ficam presos ao início ou ao fim da palavra e não marcam a sílaba tônica.
const POSITIONAL_TAAMIM = /[֚֮֒֙֠֩]/;
const STRESS_TAAMIM = /[֑-֯]/;

/** Sílaba tônica de uma palavra pelos te'amim; -1 se eles não indicarem. */
function stressedLetter(ls: Letter[], verseEnd: boolean) {
  let found = -1;
  ls.forEach((l, i) => {
    for (const m of l.marks) if (STRESS_TAAMIM.test(m) && !POSITIONAL_TAAMIM.test(m)) found = i;
  });
  if (found >= 0) return found;
  // Última palavra do versículo: o silluq (mesmo sinal do meteg) marca a sílaba tônica.
  if (verseEnd) ls.forEach((l, i) => { if (l.marks.includes("\u05BD")) found = i; });
  if (found >= 0) return found;
  // Pashta dupla: a primeira marca a sílaba tônica.
  const pashtas = ls.flatMap((l, i) => (l.marks.includes("֙") ? [i] : []));
  return pashtas.length > 1 ? pashtas[0] : -1;
}

/**
 * Texto para a voz neural (gerada fora do site): como speakableHebrew, mas guardando a sílaba
 * tônica indicada pelos te'amim e marcando o shva que soa, para a pronúncia da leitura da Torá.
 */
export function neuralHebrew(verse: string): string {
  return readQere(verse.normalize("NFD"))
    .replace(/[׀׆]/g, "")
    .replaceAll(MAQAF, " ")
    .replaceAll(SOF_PASUQ, ".")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((word) => {
      const core = word.replace(/[.,]/g, "");
      if (!core) return word;
      const name = divineName(core);
      if (name) return word.replace(core, name.hebrew);
      const ls = letters(core);
      const stress = stressedLetter(ls, word.endsWith("."));
      const out = ls
        .map((l, i) => {
          const nikud = l.marks.replace(/[֑-ֽֿׅ֯ׄ]/g, "");
          return l.base + nikud + (i === stress ? STRESS_MARK : "") + (isVocalShva(ls, i) ? VOCAL_SHVA_MARK : "");
        })
        .join("");
      return word.replace(core, out);
    })
    .join(" ");
}

const CONSONANTS: Record<string, [hard: string, soft: string]> = {
  "א": ["", ""], "ב": ["b", "v"], "ג": ["g", "g"], "ד": ["d", "d"], "ה": ["h", "h"], "ו": ["v", "v"],
  "ז": ["z", "z"], "ח": ["ch", "ch"], "ט": ["t", "t"], "י": ["y", "y"], "כ": ["k", "ch"], "ך": ["k", "ch"],
  "ל": ["l", "l"], "מ": ["m", "m"], "ם": ["m", "m"], "נ": ["n", "n"], "ן": ["n", "n"], "ס": ["s", "s"],
  "ע": ["", ""], "פ": ["p", "f"], "ף": ["p", "f"], "צ": ["tz", "tz"], "ץ": ["tz", "tz"], "ק": ["k", "k"],
  "ר": ["r", "r"], "ש": ["sh", "sh"], "ת": ["t", "t"],
};

const isVowel = (c: string | undefined) => !!c && "aeiou".includes(c);

/** Translitera uma palavra vocalizada, na pronúncia sefaradi/israelense, para leitores de português. */
export function transliterateWord(word: string): string {
  const ls = letters(word.normalize("NFD").replace(TAAMIM, ""));
  let out = "";
  ls.forEach((l, i) => {
    const last = i === ls.length - 1;
    const prev = ls[i - 1];
    const prevVowel = prev ? vowelOf(prev) : "";
    const dagesh = l.marks.includes(DAGESH);
    let vowel = vowelOf(l);

    // Vav como vogal: shuruk (וּ) e holam male (וֹ).
    if (l.base === "ו" && !vowel && dagesh && (i === 0 || !prevVowel || prevVowel === SHVA)) return void (out += "u");
    if (l.base === "ו" && l.marks.includes(HOLAM) && !l.marks.match(/[ְ-ָׇֻ]/)) return void (out += "o");
    // Letras de apoio que não soam.
    const next = ls[i + 1];
    if (l.base === "י" && !vowel && !dagesh) {
      // יוֹ / יוּ: o yod é consoante (בְּיוֹם = beyom).
      if (next?.base === "ו" && (next.marks.includes(HOLAM) || next.marks.includes(DAGESH))) return void (out += "y");
      // ָיו no fim (פָּנָיו = panav): o yod não soa.
      if (next?.base === "ו" && !next.marks && i + 2 === ls.length) return;
      return void (out += prevVowel && "ie".includes(prevVowel) ? "" : isVowel(out.at(-1)) ? "i" : "");
    }
    if (l.base === "ה" && last && !vowel && !dagesh) return;

    if (vowel === SHVA) vowel = isVocalShva(ls, i) ? "e" : "";

    let sound = CONSONANTS[l.base]?.[dagesh ? 0 : 1] ?? "";
    if (l.base === "ש" && l.marks.includes(SIN_DOT)) sound = "s";
    if ((l.base === "א" || l.base === "ע") && vowel && isVowel(out.at(-1))) sound = "'";
    if (sound === "g" && (vowel === "e" || vowel === "i")) sound = "gu";
    if (sound === "s" && isVowel(out.at(-1)) && vowel) sound = "ss";
    // Patach furtivo (רוּחַ): a vogal soa antes da consoante final.
    if (last && vowel === "a" && l.marks.includes(PATAH) && (l.base === "ח" || l.base === "ע" || (l.base === "ה" && dagesh))) {
      out += "a" + sound;
      return;
    }
    out += sound + vowel;
  });
  return out;
}

/** Transliteração de um versículo, com os Nomes substituídos. */
export function transliterate(verse: string): string {
  const text = clean(verse)
    .split(/(\s+|־)/)
    .map((part) => {
      if (part === MAQAF) return "-";
      if (/^\s+$/.test(part)) return " ";
      const end = part.includes(SOF_PASUQ) ? "." : "";
      const word = part.replaceAll(SOF_PASUQ, "");
      return (divineName(word)?.latin ?? transliterateWord(word)) + end;
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
