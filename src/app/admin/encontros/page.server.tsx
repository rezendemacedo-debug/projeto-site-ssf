import type { Metadata } from "next";
import { eventWhen } from "@/components/agenda/format";
import { EventForm } from "@/components/agenda/event-form";
import { eventRepository } from "@/server/container";
import { createEvent, deleteEvent, setRsvpStatus } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Encontros · Administração", robots: { index: false } };

const STATUS = { pending: "aguardando", approved: "confirmado", declined: "recusado" } as const;

function startOfToday() {
  return new Date(Date.now() - 12 * 3_600_000);
}

export default async function AdminEvents({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  await requireAdmin();
  const { aviso } = await searchParams;
  const upcoming = await eventRepository.upcoming(startOfToday());
  const lists = await Promise.all(upcoming.map((u) => eventRepository.rsvpsFor(u.event.id)));
  return (
    <>
      <header className="panel-head"><h1>Encontros</h1><p className="muted">Agenda presencial e confirmação de presença</p></header>
      {aviso === "removido" && <p className="notice" role="status">Encontro apagado.</p>}
      <details className="panel-card" open={upcoming.length === 0}>
        <summary><h2>Novo encontro</h2></summary>
        <EventForm action={createEvent} />
      </details>
      {upcoming.length === 0 && <p className="muted">Nenhum encontro agendado.</p>}
      {upcoming.map(({ event: e, approved, pending }, i) => (
        <section key={e.id} className="panel-card stack">
          <h2>{e.title}</h2>
          <p className="muted">{eventWhen(e.startsAt)} · {e.neighborhood || "bairro a definir"} · {approved} confirmados{e.capacity ? ` de ${e.capacity}` : ""} · {pending} aguardando</p>
          {e.address && <p>Endereço protegido: {e.address}</p>}
          {e.notes && <p>{e.notes}</p>}
          {lists[i]!.length === 0 ? <p className="muted">Nenhum pedido de presença ainda.</p> : (
            <div className="table-scroll"><table>
              <thead><tr><th>Membro</th><th>Pessoas</th><th>Situação</th><th>Ação</th></tr></thead>
              <tbody>{lists[i]!.map((r) => (
                <tr key={r.userId}><td>{r.name}<br /><span className="muted">{r.email}{r.phone && ` · ${r.phone}`}</span></td><td>{r.people}</td><td><span className="chip">{STATUS[r.status]}</span></td>
                  <td><form action={setRsvpStatus} className="inline"><input type="hidden" name="eventId" value={e.id} /><input type="hidden" name="userId" value={r.userId} />
                    {r.status !== "approved" && <button className="btn small" name="status" value="approved">Confirmar</button>}
                    {r.status !== "declined" && <button className="btn ghost small" name="status" value="declined">Recusar</button>}
                  </form></td></tr>))}
              </tbody>
            </table></div>
          )}
          <form action={deleteEvent}><input type="hidden" name="id" value={e.id} /><button className="btn ghost small">Apagar encontro</button></form>
        </section>
      ))}
    </>
  );
}
