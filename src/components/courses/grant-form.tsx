"use client";

import { useActionState } from "react";
import type { FormState } from "@/server/http/form";

export function GrantForm({ action, courseSlug }: { action: (s: FormState, f: FormData) => Promise<FormState>; courseSlug: string }) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} className="inline" key={state.ok ? `ok-${state.message}` : "form"}>
      <input type="hidden" name="courseSlug" value={courseSlug} />
      <label className="inline">E-mail do membro<input name="email" type="email" required defaultValue={state.ok ? "" : state.values?.email} /></label>
      <button className="btn small" disabled={pending}>Liberar acesso</button>
      {state.errors?.email && <span className="error" role="alert">{state.errors.email}</span>}
      {state.ok && <span className="muted" role="status">{state.message}</span>}
    </form>
  );
}
