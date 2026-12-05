import type { Metadata } from "next";
import { consultationRepository } from "@/server/container";
import { replyConsultation } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Consultas · Administração", robots: { index: false } };

const STATUS = { pending: "aguardando", confirmed: "confirmada", declined: "recusada" } as const;

export default async function AdminConsultations() {
  await requireAdmin();
  const rows = await consultationRepository.all();
  return (
    <>
      <header className="panel-head"><h1>Consultas com o Rav</h1><p className="muted">Pedidos dos membros. O tema é dado sensível (LGPD, art. 11): use só para o agendamento.</p></header>
      {rows.length === 0 && <div className="panel-card"><p className="muted">Nenhum pedido ainda.</p></div>}
      {rows.map(({ c, name, email, phone }) => (
        <section key={c.id} className="panel-card stack">
          <h2>{name} <span className="chip">{STATUS[c.status]}</span></h2>
          <p className="muted">{email}{phone && ` · ${phone}`} · {c.mode === "video" ? "por vídeo" : "presencial"} · pedido em {c.createdAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</p>
          <p><strong>Prefere:</strong> {c.preferred}</p>
          {c.topic && <p style={{ whiteSpace: "pre-wrap" }}><strong>Tema:</strong> {c.topic}</p>}
          <form action={replyConsultation} className="inline">
            <input type="hidden" name="id" value={c.id} />
            <label className="inline">Dia e hora combinados<input name="scheduledFor" defaultValue={c.scheduledFor} placeholder="ex.: terça, 9/12, 20h" /></label>
            <button className="btn small" name="status" value="confirmed">Confirmar</button>
            <button className="btn ghost small" name="status" value="declined">Recusar</button>
          </form>
        </section>
      ))}
    </>
  );
}
