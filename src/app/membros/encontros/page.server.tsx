import type { Metadata } from "next";
import { eventWhen } from "@/components/agenda/format";
import { PresenceForm } from "@/components/agenda/presence-form";
import { SacredGate } from "@/components/forms/sacred-gate";
import { eventRepository } from "@/server/container";
import { cancelPresence, confirmPresence } from "@/server/http/actions";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Encontros", robots: { index: false } };

function now() {
  return new Date();
}

export default async function MemberEvents() {
  const user = await requireUser();
  const [upcoming, mine] = await Promise.all([eventRepository.upcoming(now()), eventRepository.myRsvps(user.id)]);
  const my = new Map(mine.map((r) => [r.eventId, r]));
  return (
    <>
      <header className="panel-head"><h1>Encontros</h1><p className="muted">Confirme presença. O endereço aparece aqui depois da confirmação.</p></header>
      {upcoming.length === 0 && <div className="panel-card"><p>Nenhum encontro agendado agora. Assim que houver, aparece aqui.</p></div>}
      {upcoming.map(({ event: e, approved }) => {
        const r = my.get(e.id);
        const full = e.capacity > 0 && approved >= e.capacity && r?.status !== "approved";
        return (
          <section key={e.id} className="panel-card stack">
            <h2>{e.title}</h2>
            <p className="muted">{eventWhen(e.startsAt)} · {e.neighborhood || "local a confirmar"}</p>
            {e.notes && <p>{e.notes}</p>}
            {r?.status === "approved" && <p className="notice"><strong>Presença confirmada</strong> ({r.people} {r.people === 1 ? "pessoa" : "pessoas"}).{e.address && <> Endereço: {e.address}</>}</p>}
            {r?.status === "pending" && <p className="notice">Pedido de presença enviado ({r.people} {r.people === 1 ? "pessoa" : "pessoas"}). Aguardando confirmação.</p>}
            {r?.status === "declined" && <p className="notice">Desta vez não foi possível confirmar sua presença.</p>}
            {full ? <p className="muted">Vagas esgotadas.</p> : r?.status !== "approved" && <SacredGate><PresenceForm action={confirmPresence} eventId={e.id} people={r?.people} /></SacredGate>}
            {r && <form action={cancelPresence}><input type="hidden" name="eventId" value={e.id} /><button className="btn ghost small">Cancelar minha presença</button></form>}
          </section>
        );
      })}
    </>
  );
}
