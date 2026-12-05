/** Arquivos aceitos pela administração: o tipo é conferido pelo conteúdo, não pelo nome. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export type UploadKind = "audio" | "pdf";

const startsWith = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);

/** Tipo real do arquivo pelos primeiros bytes; null quando não é um áudio ou PDF conhecido. */
export function sniff(bytes: Uint8Array): { kind: UploadKind; mime: string } | null {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return { kind: "pdf", mime: "application/pdf" }; // %PDF-
  if (startsWith(bytes, [0x49, 0x44, 0x33])) return { kind: "audio", mime: "audio/mpeg" }; // ID3
  if (bytes[0] === 0xff && (bytes[1]! & 0xe0) === 0xe0) return { kind: "audio", mime: "audio/mpeg" }; // quadro MPEG
  if (startsWith(bytes, [0x66, 0x74, 0x79, 0x70], 4)) return { kind: "audio", mime: "audio/mp4" }; // ftyp (m4a)
  if (startsWith(bytes, [0x4f, 0x67, 0x67, 0x53])) return { kind: "audio", mime: "audio/ogg" }; // OggS
  return null;
}

/** Nome seguro para mostrar e baixar: sem pastas, sem caracteres de controle, até 120 caracteres. */
export function safeFileName(name: string) {
  const base = name.split(/[\\/]/).pop() ?? "";
  const clean = base.normalize("NFC").replace(/[\u0000-\u001f\u007f"<>|:*?]/g, "").trim();
  return (clean || "arquivo").slice(0, 120);
}
