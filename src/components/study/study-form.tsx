"use client";

import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export interface StudyValues {
  id?: string;
  title: string;
  slug: string;
  day: string;
  reference: string;
  author: string;
  readings: string;
  summary: string;
  peshat: string;
  remez: string;
  derash: string;
  sod: string;
  meditation: string;
  status?: "draft" | "published";
}

const SECTIONS = [
  ["summary", "Resumo das aliyot"],
  ["peshat", "♦ Peshat: sentido literal"],
  ["remez", "♥ Remez: sentido simbólico"],
  ["derash", "♠ Derash: sentido rabínico-filosófico"],
  ["sod", "♣ Sod: sentido místico"],
  ["meditation", "Meditação filosófica"],
] as const;

/** Formulário do estudo do dia, nas etapas do painel do Rodrigo. */
export function StudyForm({ action, initial }: { action: (s: FormState, f: FormData) => Promise<FormState>; initial: StudyValues }) {
  const [state, run, pending] = useActionState(action, {});
  const v = { ...initial, ...(state.values ?? {}) } as StudyValues;
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  return (
    <form action={run} className="form" key={JSON.stringify(state.values ?? {})}>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <fieldset className="panel-card step">
        <legend><span>1</span> Identificação do estudo</legend>
        <label>Título<input name="title" required defaultValue={v.title} aria-invalid={!!state.errors?.title} />{err("title")}</label>
        <div className="form-row">
          <label>Dia do estudo<input name="day" type="date" required defaultValue={v.day} aria-invalid={!!state.errors?.day} />{err("day")}</label>
          <label>Identificador (endereço)<input name="slug" defaultValue={v.slug} placeholder="gerado do título" /><span className="muted">Deixe em branco para gerar do título.</span></label>
        </div>
        <div className="form-row">
          <label>Referência (leitura)<input name="reference" defaultValue={v.reference} placeholder="ex.: Bereshit 37:1–11" /></label>
          <label>Autor do estudo<input name="author" defaultValue={v.author} /></label>
        </div>
        <label>Aliyot e leituras (pessukim, maftir, haftará)<textarea name="readings" rows={3} defaultValue={v.readings} /></label>
      </fieldset>
      <fieldset className="panel-card step">
        <legend><span>2</span> Seções do estudo · PaRDeS</legend>
        {SECTIONS.map(([name, label]) => <label key={name}>{label}<textarea name={name} rows={6} defaultValue={v[name]} />{err(name)}</label>)}
      </fieldset>
      <fieldset className="panel-card step">
        <legend><span>3</span> Áudios do dia</legend>
        <label>Gravações (mp3, m4a ou ogg, até 25 MiB cada)<input name="audios" type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,.mp3,.m4a,.ogg" multiple /></label>
      </fieldset>
      <fieldset className="panel-card step">
        <legend><span>4</span> Revisar e publicar</legend>
        <p className="muted">O conteúdo é sempre o que o Rav escreveu: nada é gerado automaticamente. Publicado, aparece na área de membros no dia marcado.</p>
        {state.message && <p className="notice" role="alert">{state.message}</p>}
        <div className="inline">
          <button className="btn ghost" name="intent" value="draft" disabled={pending}>{pending ? "Salvando" : "Salvar rascunho"}</button>
          <button className="btn" name="intent" value="publish" disabled={pending}>{pending ? "Publicando" : initial.status === "published" ? "Salvar e manter publicado" : "Publicar na área de membros"}</button>
        </div>
      </fieldset>
    </form>
  );
}
