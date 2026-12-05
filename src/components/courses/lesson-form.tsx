"use client";

import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export function LessonForm({ action, courseSlug, nextPosition }: { action: (s: FormState, f: FormData) => Promise<FormState>; courseSlug: string; nextPosition: number }) {
  const [state, run, pending] = useActionState(action, {});
  const v = state.ok ? {} : (state.values ?? {});
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  return (
    <form action={run} className="form" key={state.ok ? `ok-${state.message}` : JSON.stringify(v)}>
      {state.ok && <p className="notice" role="status">{state.message}</p>}
      <input type="hidden" name="courseSlug" value={courseSlug} />
      <div className="form-row">
        <label>Título da aula<input name="title" required defaultValue={v.title} />{err("title")}</label>
        <label>Ordem<input name="position" type="number" min={0} defaultValue={v.position ?? String(nextPosition)} /></label>
      </div>
      <label>Vídeo (link do YouTube, pode ser não listado)<input name="video" defaultValue={v.video} placeholder="https://www.youtube.com/watch?v=…" />{err("video")}</label>
      <label>Descrição (opcional)<textarea name="description" rows={3} defaultValue={v.description} /></label>
      <label>Material PDF (opcional, até 25 MiB)<input name="pdf" type="file" accept="application/pdf,.pdf" />{err("pdf")}</label>
      {state.message && !state.ok && <p className="notice" role="alert">{state.message}</p>}
      <div><button className="btn" disabled={pending}>{pending ? "Publicando" : "Publicar aula"}</button></div>
    </form>
  );
}
