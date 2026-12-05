"use client";

import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export function PresenceForm({ action, eventId, people }: { action: (s: FormState, f: FormData) => Promise<FormState>; eventId: string; people?: number }) {
  const [state, run, pending] = useActionState(action, {});
  if (state.ok) return <p className="notice" role="status">{state.message}</p>;
  return (
    <form action={run} className="inline">
      <input type="hidden" name="eventId" value={eventId} />
      <label className="inline">Pessoas
        <select name="people" defaultValue={String(people ?? 1)}>{[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}</select>
      </label>
      <button className="btn small" disabled={pending}>{people ? "Atualizar presença" : "Confirmar presença"}</button>
      {state.message && <p className="notice" role="alert">{state.message}</p>}
    </form>
  );
}
