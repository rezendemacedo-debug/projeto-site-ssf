"use client";

import { useActionState } from "react";
import { SIDDUR_SECTIONS } from "@/domain/siddur";
import type { FormState } from "@/server/http/form";

export interface PrayerValues {
  id?: string;
  name: string;
  hebrewTitle: string;
  section: string;
  position: number | string;
  hebrewText: string;
  transliteration: string;
  translation: string;
  source: string;
}

export function PrayerForm({ action, initial }: { action: (s: FormState, f: FormData) => Promise<FormState>; initial: PrayerValues }) {
  const [state, run, pending] = useActionState(action, {});
  const v = { ...initial, ...(state.values ?? {}) } as PrayerValues;
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  return (
    <form action={run} className="form" key={JSON.stringify(state.values ?? {})}>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <fieldset className="panel-card step">
        <legend><span>1</span> Identificação da reza</legend>
        <div className="form-row">
          <label>Nome (português)<input name="name" required defaultValue={v.name} />{err("name")}</label>
          <label>Título em hebraico<input name="hebrewTitle" lang="he" dir="rtl" defaultValue={v.hebrewTitle} /></label>
        </div>
        <div className="form-row">
          <label>Seção do sidur<select name="section" defaultValue={v.section}>{SIDDUR_SECTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>{err("section")}</label>
          <label>Ordem dentro da seção<input name="position" type="number" min={0} defaultValue={String(v.position)} /></label>
        </div>
        <label>Fonte do texto (edição do sidur, página)<input name="source" defaultValue={v.source} placeholder="ex.: Sidur Tefilat Ha-Chodesh, p. 12" /></label>
      </fieldset>
      <fieldset className="panel-card step">
        <legend><span>2</span> Conteúdo</legend>
        <label>Texto em hebraico<textarea name="hebrewText" lang="he" dir="rtl" rows={10} className="hebrew-input" defaultValue={v.hebrewText} />{err("hebrewText")}</label>
        <label>Transliteração (opcional)<textarea name="transliteration" rows={6} defaultValue={v.transliteration} /></label>
        <label>Tradução em português (opcional, revisada pelo Rav)<textarea name="translation" rows={6} defaultValue={v.translation} /></label>
      </fieldset>
      <fieldset className="panel-card step">
        <legend><span>3</span> Revisar e enviar</legend>
        <p className="muted">Nada aparece no sidur dos membros sem a aprovação do Rav. Qualquer mudança numa reza publicada volta para a aprovação.</p>
        {state.message && <p className="notice" role="alert">{state.message}</p>}
        <div className="inline">
          <button className="btn ghost" name="intent" value="draft" disabled={pending}>Salvar rascunho</button>
          <button className="btn ghost" name="intent" value="pending" disabled={pending}>Enviar para aprovação do Rav</button>
          <button className="btn" name="intent" value="publish" disabled={pending}>Aprovar e publicar (Rav)</button>
        </div>
      </fieldset>
    </form>
  );
}
