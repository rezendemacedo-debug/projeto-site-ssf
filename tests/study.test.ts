import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeEach, describe, expect, it } from "vitest";
import { slugify } from "@/domain/slug";
import { safeFileName, sniff } from "@/domain/upload";
import { createDatabase } from "@/server/db/client";
import { FileRepository } from "@/server/repositories/file-repository";
import { SessionRepository } from "@/server/repositories/session-repository";
import { StudyRepository } from "@/server/repositories/study-repository";
import { UserRepository } from "@/server/repositories/user-repository";
import { AuthService } from "@/server/services/auth-service";
import { FileService } from "@/server/services/file-service";
import { PasswordHasher } from "@/server/services/password-hasher";
import { StudyService } from "@/server/services/study-service";
import type { FileStore } from "@/server/storage/file-store";

const MP3 = new Uint8Array([0x49, 0x44, 0x33, 3, 0, 0, 0, 0, 0, 0, 1, 2, 3]);
const PDF = new TextEncoder().encode("%PDF-1.7\n...");
const HTML = new TextEncoder().encode("<html><script>alert(1)</script>");

function memoryStore(): FileStore & { size: () => number } {
  const m = new Map<string, ArrayBuffer>();
  return { put: async (k, d) => void m.set(k, d), get: async (k) => m.get(k) ?? null, delete: async (k) => void m.delete(k), size: () => m.size };
}

const base = { slug: "", reference: "Bereshit 37", author: "Rabino Ventura", readings: "", summary: "Resumo.", peshat: "Texto do Rav.", remez: "", derash: "", sod: "", meditation: "" };

describe("arquivos enviados", () => {
  it("reconhece o tipo pelo conteúdo, não pelo nome", () => {
    expect(sniff(MP3)?.kind).toBe("audio");
    expect(sniff(PDF)?.mime).toBe("application/pdf");
    expect(sniff(HTML)).toBeNull();
  });

  it("limpa nomes perigosos", () => {
    expect(safeFileName("../../etc/passwd")).toBe("passwd");
    expect(safeFileName('a"b<c>.mp3')).toBe("abc.mp3");
    expect(safeFileName("")).toBe("arquivo");
  });

  it("gera identificadores sem acento", () => {
    expect(slugify("Parashá Vayeshev: os sonhos de Yossef!")).toBe("parasha-vayeshev-os-sonhos-de-yossef");
  });
});

describe("estudo do dia", () => {
  let service: StudyService;
  let studies: StudyRepository;
  let store: ReturnType<typeof memoryStore>;
  let userId: string;

  beforeEach(async () => {
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    store = memoryStore();
    studies = new StudyRepository(db);
    service = new StudyService(studies, new FileService(new FileRepository(db), store));
    const users = new UserRepository(db);
    await new AuthService(users, new SessionRepository(db), new PasswordHasher()).register({ name: "Membro", email: "m@example.com", password: "senha-de-teste", city: "", motivation: "" }, { status: "active" });
    userId = (await users.findByEmail("m@example.com"))!.id;
  });

  it("rascunho não aparece para o membro; publicado aparece e registra a leitura", async () => {
    const r = await service.save({ ...base, title: "Os sonhos", day: "2026-12-06" }, { publish: false });
    expect(r.ok).toBe(true);
    expect((await service.forMember("2026-12-06", userId)).study).toBeNull();
    await service.save({ ...base, title: "Os sonhos", day: "2026-12-06" }, { id: r.ok ? r.id : "", publish: true });
    const seen = await service.forMember("2026-12-06", userId);
    expect(seen.study?.peshat).toBe("Texto do Rav.");
    await service.forMember("2026-12-06", userId);
    const views = await studies.viewsSince(new Date(0));
    expect(views).toMatchObject({ readers: 1, views: 2 });
  });

  it("aceita áudio de verdade e recusa arquivo disfarçado", async () => {
    const audios = [new File([MP3], "aula.mp3"), new File([HTML], "falso.mp3")];
    const r = await service.save({ ...base, title: "Com áudio", day: "2026-12-07" }, { publish: true, audios });
    expect(r.ok && r.errors).toEqual(["falso.mp3: formato não aceito (mp3, m4a ou ogg)."]);
    expect((await service.forMember("2026-12-07", userId)).audios.map((a) => a.name)).toEqual(["aula.mp3"]);
    expect(store.size()).toBe(1);
  });

  it("evita identificador repetido e apaga os áudios junto com o estudo", async () => {
    const a = await service.save({ ...base, title: "Tema", day: "2026-12-08" }, { publish: true, audios: [new File([MP3], "a.mp3")] });
    const b = await service.save({ ...base, title: "Tema", day: "2026-12-08" }, { publish: true });
    expect((await studies.find(a.ok ? a.id : ""))?.slug).toBe("tema-2026-12-08");
    expect((await studies.find(b.ok ? b.id : ""))?.slug).toBe("tema-2026-12-08-2");
    await service.delete(a.ok ? a.id : "");
    expect(store.size()).toBe(0);
  });

  it("navega entre os dias publicados", async () => {
    for (const day of ["2026-12-01", "2026-12-03", "2026-12-05"]) await service.save({ ...base, title: day, day }, { publish: true });
    const mid = await service.forMember("2026-12-03", userId);
    expect([mid.prev, mid.next]).toEqual(["2026-12-01", "2026-12-05"]);
  });
});

describe("biblioteca de estudo", () => {
  it("aceita PDF e recusa áudio ou arquivo disfarçado", async () => {
    const { LibraryItemRepository } = await import("@/server/repositories/library-item-repository");
    const { StudyLibraryService } = await import("@/server/services/study-library-service");
    const db = createDatabase("file::memory:");
    await migrate(db, { migrationsFolder: "./drizzle" });
    const store = memoryStore();
    const lib = new StudyLibraryService(new LibraryItemRepository(db), new FileService(new FileRepository(db), store));
    expect((await lib.add("Apostila", "", new File([PDF], "apostila.pdf"))).ok).toBe(true);
    expect((await lib.add("Áudio", "", new File([MP3], "aula.pdf"))).ok).toBe(false);
    expect((await lib.add("Falso", "", new File([HTML], "x.pdf"))).ok).toBe(false);
    const [item] = await lib.list();
    expect(item?.title).toBe("Apostila");
    await lib.remove(item!.id);
    expect(await lib.list()).toHaveLength(0);
    expect(store.size()).toBe(0);
  });
});
