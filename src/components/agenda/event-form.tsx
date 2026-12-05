"use client";

import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export function EventForm({ action }: { action: (s: FormState, f: FormData) => Promise<FormState> }) {
  const [state, run, pending] = useActionState(action, {});
  const v = state.ok ? {} : (state.values ?? {});
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  return (
    <form action={run} className="form" key={state.ok ? `ok-${state.message}` : JSON.stringify(v)}>
      {state.ok && <p className="notice" role="status">{state.message}</p>}
      <label>Título<input name="title" required defaultValue={v.title} placeholder="ex.: Cabalat Shabat" />{err("title")}</label>
      <div className="form-row">
        <label>Data<input name="date" type="date" required defaultValue={v.date} />{err("date")}</label>
        <label>Horário (São Paulo)<input name="time" type="time" required defaultValue={v.time} />{err("time")}</label>
      </div>
      <div className="form-row">
        <label>Bairro (aparece para todos os membros)<input name="neighborhood" defaultValue={v.neighborhood} /></label>
        <label>Vagas (0 = sem limite)<input name="capacity" type="number" min={0} defaultValue={v.capacity ?? "0"} /></label>
      </div>
      <label>Endereço protegido (só para presença confirmada)<input name="address" defaultValue={v.address} /></label>
      <label>Observações<textarea name="notes" rows={3} defaultValue={v.notes} /></label>
      <div><button className="btn" disabled={pending}>{pending ? "Salvando" : "Salvar encontro"}</button></div>
    </form>
  );
}
