import { fileService } from "@/server/container";
import { currentUser } from "@/server/http/session";

export const dynamic = "force-dynamic";

/**
 * Áudios e PDFs da área de membros: só para quem entrou com conta ativa.
 * Aceita Range, para o áudio poder avançar e voltar no celular.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user || user.status !== "active") return new Response("Entre na área de membros.", { status: 401 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Não encontrado.", { status: 404 });
  const file = await fileService.read(id);
  if (!file) return new Response("Não encontrado.", { status: 404 });

  const { meta, data } = file;
  const headers = new Headers({
    "Content-Type": meta.mime,
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(meta.name)}`,
    "Cache-Control": "private, max-age=3600",
    "Accept-Ranges": "bytes",
    "X-Content-Type-Options": "nosniff",
  });
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const size = data.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(data.slice(start, end + 1), { status: 206, headers });
  }
  headers.set("Content-Length", String(data.byteLength));
  return new Response(data, { headers });
}
