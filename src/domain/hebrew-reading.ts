/**
 * Preparo do texto hebraico para leitura em voz alta e transliteração em letras do português.
 *
 * O Nome de Deus nunca é pronunciado nem escrito por extenso: na voz e na transliteração,
 * o Tetragrama vira "Hashem" (ou "Elohim", quando vocalizado assim), Elohim é lido como está
 * escrito (pronúncia de Jerusalém), Shaddai vira "Shakai" e Yah vira "Kah". Pendente de revisão rabínica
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
    // Vocalizado com as vogais de Elohim (ex.: אֲדֹנָי יֱהֹוִה): lê-se Elohim.
    const name = w.includes(HIRIQ) ? { hebrew: "אֱלֹהִים", latin: "Elohim" } : { hebrew: "הַשֵּׁם", latin: "Hashem" };
    return prefix ? { hebrew: prefix + SHVA + name.hebrew, latin: `${PREFIX_SOUND[prefix]}-${name.latin}` } : name;
  }
  const elohim = /^([ובלכמהש]{0,2})אל(ו?)ה(ים|י|יך|יכם|יכן|ינו|יו|יה|יהם|יהן|ך|נו)?$/.exec(bare);
  // "אלה" sozinho é "estes" (אֵלֶּה); Eloah se escreve com vav ou com mapiq no he.
  if (elohim && (elohim[3] || elohim[2] || /הּ/.test(w))) {
    // Lido como está escrito; só a grafia latina ganha maiúscula (o prefixo הָ de "haElohim" fica à parte).
    const start = w.indexOf("א");
    const hebrew = w;
    // Com os te'amim da palavra original, para a sílaba tônica (Elohêcha).
    const prefix = transliterateWord(hebrew.slice(0, start));
    const stem = transliterateWord(word.normalize("NFD")).slice(prefix.length);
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
  return pashtas.length > 1 ? pashtas[0] ?? -1 : -1;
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
  "ע": ["", ""], "פ": ["p", "f"], "ף": ["p", "f"], "צ": ["ts", "ts"], "ץ": ["ts", "ts"], "ק": ["k", "k"],
  "ר": ["r", "r"], "ש": ["sh", "sh"], "ת": ["t", "t"],
};

// Fonética sefaradi de Jerusalém para a voz neural (pronúncia do Rabino Ventura): ח faríngeo (ħ),
// ע faríngeo (ʕ), ר vibrado na ponta da língua (r), כ raspado (χ).
const IPA_CONSONANTS: Record<string, [hard: string, soft: string]> = {
  ...CONSONANTS, "א": ["ʔ", "ʔ"], "ח": ["ħ", "ħ"], "י": ["j", "j"], "כ": ["k", "χ"], "ך": ["k", "χ"],
  "ע": ["ʕ", "ʕ"], "ש": ["ʃ", "ʃ"],
};

const isVowel = (c: string | undefined) => !!c && "aeiou".includes(c);
const METEG = "\u05BD";
// Convenção dos sidurim e materiais judaicos brasileiros (Chabad, CIP, Morashá): ê e ô fechados, á, í, ú.
const ACCENT: Record<string, string> = { a: "á", e: "ê", i: "í", o: "ô", u: "ú" };

/**
 * Acento na sílaba tônica, como nos sidurim brasileiros: sempre na penúltima ou antes
 * (Mêlech, Elohêcha, hashamáyim) e na última quando a palavra termina em vogal (Atá, levavechá).
 */
function markStress(out: string, at: number): string {
  const vowels = [...out].flatMap((c, i) => (isVowel(c) ? [i] : []));
  if (vowels.length < 2 || at < 0) return out;
  const pos = vowels.find((v) => v >= at);
  if (pos === undefined) return out;
  const fromEnd = vowels.length - 1 - vowels.indexOf(pos);
  const c = out[pos]!;
  const hiatus = "iu".includes(c) && (isVowel(out[pos - 1]) || isVowel(out[pos + 1]));
  const accent = hiatus || fromEnd >= 1 || isVowel(out.at(-1));
  return accent ? out.slice(0, pos) + ACCENT[c] + out.slice(pos + 1) : out;
}

/**
 * Translitera uma palavra vocalizada, na pronúncia sefaradi, para leitores de português;
 * com `ipa`, devolve a fonética sefaradi (IPA, com ˈ antes da vogal tônica) para a voz neural.
 */
export function transliterateWord(word: string, verseEnd = false, ipa = false): string {
  // Com os te'amim: indicam a sílaba tônica e o meteg (que torna sonoro o shva seguinte).
  const raw = letters(word.normalize("NFD"));
  const ls = raw.map((l) => ({ base: l.base, marks: l.marks.replace(TAAMIM, "") }));
  // Sem te'am que marque a sílaba tônica (palavra antes de maqaf), vale a última sílaba.
  let stress = stressedLetter(raw, verseEnd);
  // Segolados sem te'am que os marque (עֵ֚שֶׂב, דֶּ֠שֶׁא): tônica na penúltima.
  if (stress < 0) {
    // Vogais plenas (sem shva nem hataf).
    const voiced = ls.flatMap((l, i) => (vowelOf(l) && vowelOf(l) !== SHVA && !/[ֱ-ֳ]/.test(l.marks) ? [i] : []));
    const lastV = voiced.at(-1);
    const furtive = lastV === ls.length - 1 && /[חע]/.test(ls[lastV]!.base) && ls[lastV]!.marks.includes(PATAH);
    if (voiced.length >= 2 && lastV !== undefined && (furtive || (ls[lastV]!.marks.includes("ֶ") && lastV < ls.length - 1))) {
      stress = voiced.at(-2) ?? -1;
    }
  }
  let stressAt = stress < 0 ? Infinity : -1;
  let out = "";
  ls.forEach((l, i) => {
    if (i === stress) stressAt = out.length;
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
      if (next?.base === "ו" && (next.marks.includes(HOLAM) || next.marks.includes(DAGESH))) return void (out += ipa ? "j" : "y");
      // ָיו no fim (פָּנָיו = panav): o yod não soa.
      if (next?.base === "ו" && !next.marks && i + 2 === ls.length) return;
      return void (out += prevVowel && "ie".includes(prevVowel) ? "" : isVowel(out.at(-1)) ? (ipa ? "j" : "i") : "");
    }
    if (l.base === "ה" && last && !vowel) return;

    if (vowel === SHVA) {
      const afterShuruk = i === 1 && ls[0]!.base === "ו" && ls[0]!.marks.includes(DAGESH) && !vowelOf(ls[0]!);
      // Yod com shva depois de "a" longo, de meteg ou do vav conversivo: hayetá, vayehí, vayevárej.
      const yod = l.base === "י" && !last &&
        ((prev?.marks.includes(QAMATS) && next?.base === "ת") || raw[i - 1]?.marks.includes(METEG) || (i === 1 && prev?.base === "ו"));
      // Na fala de Jerusalém, o shva depois de dagesh forte só soa antes de gutural (hagdolim, mas hame'orot).
      const forte = dagesh && !!prevVowel && prevVowel !== SHVA && /[אהחע]/.test(next?.base ?? "");
      vowel = i === 0 || prevVowel === SHVA || afterShuruk || yod || forte ? "e" : "";
    }

    let sound = (ipa ? IPA_CONSONANTS : CONSONANTS)[l.base]?.[dagesh ? 0 : 1] ?? "";
    if (l.base === "ש" && l.marks.includes(SIN_DOT)) sound = "s";
    // Álef sem vogal não soa; o áyin, na pronúncia sefaradi, soa sempre.
    if (l.base === "א" && !vowel && !(next?.base === "ו" && /[ֹּ]/.test(next.marks))) sound = "";
    // Em português, s entre vogais soaria z: dobra (éssev).
    if (!ipa && sound === "s" && isVowel(out.at(-1)) && vowel) sound = "ss";
    // Patach furtivo (רוּחַ): a vogal soa antes da consoante final.
    if (last && vowel === "a" && l.marks.includes(PATAH) && (l.base === "ח" || l.base === "ע" || (l.base === "ה" && dagesh))) {
      out += "a" + (ipa ? sound || "h" : l.base === "ח" ? "ch" : "");
      return;
    }
    out += sound + vowel;
  });
  const at = stressAt === Infinity ? Math.max(...[...out].flatMap((c, i) => (isVowel(c) ? [i] : [-1]))) : stressAt;
  if (!ipa) return markStress(out, at);
  const pos = [...out].findIndex((c, i) => i >= at && isVowel(c));
  return pos < 0 ? out : out.slice(0, pos) + "ˈ" + out.slice(pos);
}

/**
 * Fonética sefaradi de um versículo para a voz neural (scripts/audio): Nomes substituídos,
 * tônica pelos te'amim, ħ/ʕ/r da pronúncia do Rabino Ventura.
 */
export function sephardicIpa(verse: string): string {
  return readQere(verse.normalize("NFD"))
    .replace(/[׀׆]/g, "")
    .replaceAll(MAQAF, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((part) => {
      const end = part.includes(SOF_PASUQ) ? "." : "";
      const word = part.replaceAll(SOF_PASUQ, "");
      const name = divineName(word);
      return transliterateWord(name ? name.hebrew : word, !!end, true) + end;
    })
    .join(" ");
}

/** Transliteração de um versículo, com os Nomes substituídos. */
export function transliterate(verse: string): string {
  const text = readQere(verse.normalize("NFD"))
    .replace(/[׀׆]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .split(/(\s+|־)/)
    .map((part) => {
      if (part === MAQAF) return "-";
      if (/^\s+$/.test(part)) return " ";
      const end = part.includes(SOF_PASUQ) ? "." : "";
      const word = part.replaceAll(SOF_PASUQ, "");
      return (divineName(word)?.latin ?? transliterateWord(word, !!end)) + end;
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
