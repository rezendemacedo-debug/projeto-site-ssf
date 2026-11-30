import { expect, it } from "vitest";
import { divineName, neuralHebrew, sephardicIpa, speakableHebrew, transliterate } from "@/domain/hebrew-reading";

const GEN_1_1 = "בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃";
const GEN_2_4 = "אֵ֣לֶּה תוֹלְד֧וֹת הַשָּׁמַ֛יִם וְהָאָ֖רֶץ בְּהִבָּֽרְאָ֑ם בְּי֗וֹם עֲשׂ֛וֹת יְהֹוָ֥ה אֱלֹהִ֖ים אֶ֥רֶץ וְשָׁמָֽיִם׃";

it("translitera para leitores de português", () => {
  // Convenção dos sidurim brasileiros (Chabad, CIP, Morashá): ch, ts, ss, ê/ô fechados, á/í/ú, sem apóstrofo.
  expect(transliterate(GEN_1_1)).toBe("Bereshit bará Elohim et hashamáyim veet haárets.");
  expect(transliterate(GEN_2_4)).toBe("Êle toldot hashamáyim vehaárets behibaram beyom asot Hashem Elohim êrets veshamáyim.");
  expect(transliterate("וַיִּפַּ֥ח בְּאַפָּ֖יו")).toBe("Vayipach beapav");
  expect(transliterate("וְר֣וּחַ אֱלֹהִ֔ים מְרַחֶ֖פֶת עַל־פְּנֵ֥י הַמָּֽיִם׃")).toBe("Verúach Elohim merachêfet al-penê hamáyim.");
  expect(transliterate("וַֽיְהִי־עֶ֥רֶב וַֽיְהִי־בֹ֖קֶר י֥וֹם אֶחָֽד׃")).toBe("Vayehí-êrev vayehí-vôker yom echad.");
  expect(transliterate("יְהִ֣י רָקִ֖יעַ")).toBe("Yehí rakía");
  expect(transliterate("אֱלֹהֶ֑יךָ")).toBe("Elohêcha");
});

it("nunca pronuncia nem escreve o Tetragrama", () => {
  const spoken = speakableHebrew(GEN_2_4);
  expect(spoken.replace(/[֑-ׇ]/g, "")).not.toMatch(/יהוה/);
  expect(spoken).toContain("אֱלֹהִים".normalize("NFD"));
  expect(spoken).toContain("הַשֵּׁם");
  expect(transliterate(GEN_2_4)).not.toMatch(/yeho|elokim/i);
});

it("reconhece os Nomes com prefixo e vocalização", () => {
  expect(divineName("וַֽיהֹוָ֗ה")?.latin).toBe("ve-Hashem");
  expect(divineName("יֱהֹוִ֔ה")?.latin).toBe("Elohim");
  expect(divineName("הָאֱלֹהִים")?.latin).toBe("ha-Elohim");
  expect(divineName("אֱלֹהֶ֔יךָ")?.hebrew).toBe("אֱלֹהֶיךָ".normalize("NFD"));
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
  expect(word(2)).toBe("אֱלֹהִים".normalize("NFD"));
  expect(out).not.toMatch(/[\u0591-\u05AA\u05AC-\u05AF]/);
});

it("gera a fonética sefaradi do Rabino para a voz neural", () => {
  expect(sephardicIpa(GEN_1_1)).toBe("bereʃˈit barˈa ʔelohˈim ʔˈet haʃamˈajim veʔˈet haʔˈarets.");
  // ח faríngeo, ע faríngeo, ר vibrado, כ raspado; o Tetragrama vira Hashem.
  expect(sephardicIpa("וְר֣וּחַ אֱלֹהִ֔ים מְרַחֶ֖פֶת עַל־פְּנֵ֥י הַמָּֽיִם׃")).toBe("verˈuaħ ʔelohˈim meraħˈefet ʕˈal penˈe hamˈajim.");
  expect(sephardicIpa("וַיֹּ֥אמֶר אֱלֹהִ֖ים יְהִ֣י א֑וֹר")).toBe("vajˈomer ʔelohˈim jehˈi ʔˈor");
  expect(sephardicIpa(GEN_2_4)).not.toMatch(/jehov/);
  expect(sephardicIpa(GEN_2_4)).toContain("haʃˈem");
});
