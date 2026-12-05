import type { Metadata } from "next";
import { ConsultationForm } from "@/components/agenda/consultation-form";
import { SacredGate } from "@/components/forms/sacred-gate";
import { consultationRepository } from "@/server/container";
import { requestConsultation } from "@/server/http/actions";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Falar com o Rav", robots: { index: false } };

const STATUS = { pending: "Aguardando resposta", confirmed: "Confirmada", declined: "Não foi possível agendar" } as const;

export default async function MemberConsultation() {
  const user = await requireUser();
  const mine = await consultationRepository.mine(user.id);
  return (
    <>
      <header className="panel-head"><h1>Falar com o Rav</h1><p className="muted">Peça um horário para conversar, presencial ou por vídeo.</p></header>
      {mine.length > 0 && (
        <section className="panel-card">
          <h2>Meus pedidos</h2>
          <ul className="panel-feed">{mine.map((c) => (
            <li key={c.id}><span>{c.mode === "video" ? "Por vídeo" : "Presencial"} · {c.preferred}{c.scheduledFor && <><br /><strong>Combinado: {c.scheduledFor}</strong></>}</span><span className="chip">{STATUS[c.status]}</span><time>{c.createdAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</time></li>
          ))}</ul>
        </section>
      )}
      <section className="panel-card"><h2>Novo pedido</h2><SacredGate><ConsultationForm action={requestConsultation} /></SacredGate></section>
    </>
  );
}
