import { accountService } from "@/server/container";
import { currentUser } from "@/server/http/session";

export const dynamic = "force-dynamic";

/** Exportação dos dados do membro (LGPD, art. 18), em JSON. */
export async function GET() {
  const user = await currentUser();
  if (!user) return new Response("Entre na área de membros para baixar seus dados.", { status: 401 });
  const data = await accountService.exportData(user.id);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="meus-dados-ssf.json"',
      "Cache-Control": "no-store",
    },
  });
}
