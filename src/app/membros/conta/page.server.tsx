import type { Metadata } from "next";
import { ActionForm } from "@/components/forms/action-form";
import { SacredGate } from "@/components/forms/sacred-gate";
import { BASE_PATH } from "@/content/site";
import { changeMyPassword, requestAccountDeletion } from "@/server/http/actions";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Minha conta", robots: { index: false } };

export default async function MyAccount() {
  const user = await requireUser();
  return (
    <>
      <header className="panel-head"><h1>Minha conta</h1><p className="muted">{user.email}</p></header>
      <section className="panel-card stack">
          <h2>Trocar a senha</h2>
          <ActionForm action={changeMyPassword} submit="Trocar a senha" fields={[
            { name: "current", label: "Senha atual", type: "password", autoComplete: "current-password" },
            { name: "password", label: "Nova senha (mínimo de 10 caracteres)", type: "password", autoComplete: "new-password" },
            { name: "confirm", label: "Repita a nova senha", type: "password", autoComplete: "new-password" },
          ]} />

      </section>
      <section className="panel-card stack">
          <h2>Meus dados</h2>
          <p>Baixe tudo o que o site guarda sobre você: perfil e aulas salvas.</p>
          <p><a className="btn ghost" href={`${BASE_PATH}/membros/conta/dados`} download>Baixar meus dados</a></p>
          <p>Para apagar sua conta e seus dados, envie o pedido. A administração confirma pelo seu e-mail.</p>
          <SacredGate><ActionForm action={requestAccountDeletion} submit="Pedir exclusão da conta" fields={[]} /></SacredGate>
      </section>
    </>
  );
}
