import { expect, it } from "vitest";
import { divineName, neuralHebrew, speakableHebrew, transliterate } from "@/domain/hebrew-reading";

const GEN_1_1 = "בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃";
const GEN_2_4 = "אֵ֣לֶּה תוֹלְד֧וֹת הַשָּׁמַ֛יִם וְהָאָ֖רֶץ בְּהִבָּֽרְאָ֑ם בְּי֗וֹם עֲשׂ֛וֹת יְהֹוָ֥ה אֱלֹהִ֖ים אֶ֥רֶץ וְשָׁמָֽיִם׃";

it("translitera para leitores de português", () => {
  expect(transliterate(GEN_1_1)).toBe("Bereshit bara Elokim et hashamayim ve'et ha'aretz.");
  expect(transliterate(GEN_2_4)).toBe("Ele toldot hashamayim veha'aretz behibaram beyom asot Hashem Elokim eretz veshamayim.");
  expect(transliterate("וַיִּפַּ֥ח בְּאַפָּ֖יו")).toBe("Vayipach be'apav");
});

it("nunca pronuncia nem escreve o Nome", () => {
  const spoken = speakableHebrew(GEN_2_4);
  expect(spoken.replace(/[֑-ׇ]/g, "")).not.toMatch(/יהוה|אלהים/);
  expect(spoken).toContain("הַשֵּׁם");
  expect(transliterate(GEN_2_4)).not.toMatch(/yeho|elohim/i);
});

it("reconhece os Nomes com prefixo e vocalização", () => {
  expect(divineName("וַֽיהֹוָ֗ה")?.latin).toBe("ve-Hashem");
  expect(divineName("יֱהֹוִ֔ה")?.latin).toBe("Elokim");
  expect(divineName("הָאֱלֹהִים")?.latin).toBe("ha-Elokim");
  expect(divineName("אֱלֹהֶ֔יךָ")?.hebrew).toBe("אֱלֹקֶיךָ".normalize("NFD"));
  expect(divineName("שַׁדַּ֑י")?.latin).toBe("Shakai");
  expect(divineName("אֵ֣לֶּה")).toBeNull();
  expect(divineName("אֲדֹנִ֣י")).toBeNull();
});

it("lê o qere e tira os te'amim da voz", () => {
  expect(speakableHebrew("(ויישם) [וַיּוּשַׂ֤ם] לְפָנָיו֙")).toBe("וַיּוּשַׂם לְפָנָיו".normalize("NFD"));
  expect(speakableHebrew("עַל־הָאָ֔רֶץ")).toBe("עַל הָאָרֶץ".normalize("NFD"));
});

it("marca a sílaba tônica pelos te'amim e o shva que soa, para a voz neural", () => {
  const out = neuralHebrew(GEN_1_1);
  const word = (i: number) => out.split(" ")[i];
  expect(word(4)).toBe("הַשָּׁמַ\u05ABיִם".normalize("NFD"));
  expect(word(0)?.startsWith("בְּ".normalize("NFD") + "\u05BD")).toBe(true);
  expect(word(2)).toBe("אֱלֹקִים".normalize("NFD"));
  expect(out).not.toMatch(/[\u0591-\u05AA\u05AC-\u05AF]/);
});
