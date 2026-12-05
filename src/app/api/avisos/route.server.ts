import { noticeRepository } from "@/server/container";

export const dynamic = "force-dynamic";

/** Avisos ativos da página inicial (públicos). */
export async function GET() {
  const notices = await noticeRepository.active().catch(() => []);
  return Response.json(notices, { headers: { "Cache-Control": "public, max-age=60" } });
}
