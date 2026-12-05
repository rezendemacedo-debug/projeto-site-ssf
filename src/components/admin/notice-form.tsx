"use client";

import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export function NoticeForm({ action }: { action: (s: FormState, f: FormData) => Promise<FormState> }) {
  const [state, run, pending] = useActionState(action, {});
  const v = state.ok ? {} : (state.values ?? {});
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  return (
    <form action={run} className="form" key={state.ok ? `ok-${state.message}` : JSON.stringify(v)}>
      {state.ok && <p className="notice" role="status">{state.message}</p>}
      <label>Aviso (até 240 caracteres)<textarea name="text" rows={2} maxLength={240} required defaultValue={v.text} />{err("text")}</label>
      <label>Link “Saiba mais” (opcional)<input name="link" defaultValue={v.link} placeholder="/cursos ou https://…" />{err("link")}</label>
      <div><button className="btn" disabled={pending}>{pending ? "Publicando" : "Publicar aviso"}</button></div>
    </form>
  );
}
