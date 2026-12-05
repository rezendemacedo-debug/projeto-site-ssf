"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export function ConsultationForm({ action }: { action: (s: FormState, f: FormData) => Promise<FormState> }) {
  const [state, run, pending] = useActionState(action, {});
  if (state.ok) return <p className="notice" role="status">{state.message}</p>;
  const v = state.values ?? {};
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  return (
    <form action={run} className="form" key={JSON.stringify(v)}>
      <fieldset className="choice">
        <legend>Como prefere conversar?</legend>
        <label className="check"><input type="radio" name="mode" value="presencial" defaultChecked={v.mode === "presencial"} /> <span>Presencial</span></label>
        <label className="check"><input type="radio" name="mode" value="video" defaultChecked={v.mode === "video"} /> <span>Por vídeo</span></label>
        {err("mode")}
      </fieldset>
      <label>Dias e horários que prefere<input name="preferred" required defaultValue={v.preferred} placeholder="ex.: terças à noite ou domingo de manhã" />{err("preferred")}</label>
      <label>Tema (opcional)<textarea name="topic" rows={4} defaultValue={v.topic} /></label>
      <label className="check"><input type="checkbox" name="consent" /> <span>O tema pode envolver convicção religiosa, um dado pessoal sensível (LGPD, art. 11). Autorizo o uso desse dado só para este agendamento, conforme a <Link className="link" href="/privacidade">Política de Privacidade</Link>. {err("consent")}</span></label>
      {state.message && <p className="notice" role="alert">{state.message}</p>}
      <div><button className="btn" disabled={pending}>{pending ? "Enviando" : "Pedir este horário"}</button></div>
    </form>
  );
}
