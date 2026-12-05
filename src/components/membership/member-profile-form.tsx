"use client";

import { useActionState } from "react";
import { updateMyProfile } from "@/server/http/actions";
import type { FormState } from "@/server/http/form";
import { ProfileFields } from "./profile-fields";

/** Perfil do membro já cadastrado, com os dados atuais preenchidos. */
export function MemberProfileForm({ initial }: { initial: Record<string, string> }) {
  const [state, run, pending] = useActionState<FormState, FormData>(updateMyProfile, { values: initial });
  const shown = { ...state, values: state.values ?? initial };
  return (
    <form action={run} className="form" key={JSON.stringify(shown.values)}>
      <ProfileFields state={shown} />
      {state.message && <p className="notice" role={state.ok ? "status" : "alert"}>{state.message}</p>}
      <div><button className="btn" disabled={pending}>{pending ? "Salvando" : "Salvar perfil"}</button></div>
    </form>
  );
}
