"use client";

import { useActionState } from "react";
import { MEMBERSHIP_TIERS } from "@/domain/membership";
import type { FormState } from "@/server/http/form";

export function CreateMemberForm({ action }: { action: (state: FormState, form: FormData) => Promise<FormState> }) {
  const [state, run, pending] = useActionState(action, {});
  const err = (k: string) => state.errors?.[k] && <span className="error" role="alert">{state.errors[k]}</span>;
  const v = state.ok ? {} : (state.values ?? {});
  return (
    <form action={run} className="form" key={state.ok ? `ok-${state.message}` : JSON.stringify(state.values ?? {})}>
      {state.ok && <p className="notice" role="status">{state.message}</p>}
      <div className="form-row">
        <label>Nome de exibição<input name="name" required defaultValue={v.name} aria-invalid={!!state.errors?.name} />{err("name")}</label>
        <label>E-mail<input name="email" type="email" required autoComplete="off" defaultValue={v.email} aria-invalid={!!state.errors?.email} />{err("email")}</label>
      </div>
      <div className="form-row">
        <label>Categoria
          <select name="tier" defaultValue={v.tier ?? ""}>
            <option value="">Membro</option>
            {MEMBERSHIP_TIERS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
        <label>Senha inicial<input name="password" type="password" required minLength={10} autoComplete="new-password" aria-invalid={!!state.errors?.password} />{err("password")}</label>
      </div>
      {state.message && !state.ok && <p className="notice" role="alert">{state.message}</p>}
      <p className="muted">O membro entra ativo. Nenhuma mensagem é enviada automaticamente. A administração fica só com o e-mail do Rav.</p>
      <div><button className="btn" disabled={pending}>{pending ? "Cadastrando" : "Cadastrar membro"}</button></div>
    </form>
  );
}
