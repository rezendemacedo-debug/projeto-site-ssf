"use client";

import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export function LibraryUploadForm({ action }: { action: (s: FormState, f: FormData) => Promise<FormState> }) {
  const [state, run, pending] = useActionState(action, {});
  const v = state.ok ? {} : (state.values ?? {});
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  return (
    <form action={run} className="form" key={state.ok ? `ok-${state.message}` : JSON.stringify(v)}>
      {state.ok && <p className="notice" role="status">{state.message}</p>}
      <label>Título<input name="title" required defaultValue={v.title} aria-invalid={!!state.errors?.title} />{err("title")}</label>
      <label>Descrição (opcional)<input name="description" defaultValue={v.description} /></label>
      <label>Arquivo PDF (até 25 MiB)<input name="file" type="file" accept="application/pdf,.pdf" required aria-invalid={!!state.errors?.file} />{err("file")}</label>
      <div><button className="btn" disabled={pending}>{pending ? "Enviando" : "Enviar para a biblioteca"}</button></div>
    </form>
  );
}
