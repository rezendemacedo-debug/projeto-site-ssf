import { isAdmin } from "@/domain/admin";
import type { Metadata } from "next";
import { ActionForm } from "@/components/forms/action-form";
import { SacredGate } from "@/components/forms/sacred-gate";
import { MemberTabs } from "@/components/membership/member-tabs";
import { PageHead } from "@/components/ui/page-head";
import { BASE_PATH } from "@/content/site";
import { changeMyPassword, logout, requestAccountDeletion } from "@/server/http/actions";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Minha conta", robots: { index: false } };

export default async function MyAccount() {
  const user = await requireUser();
  return (
    <>
      <PageHead title="Minha conta">{user.email}</PageHead>
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <MemberTabs current="/membros/conta" admin={isAdmin(user)} />
        <div className="narrow stack" style={{ paddingInline: 0 }}>
          <h2>Trocar a senha</h2>
          <ActionForm action={changeMyPassword} submit="Trocar a senha" fields={[
            { name: "current", label: "Senha atual", type: "password", autoComplete: "current-password" },
            { name: "password", label: "Nova senha (mínimo de 10 caracteres)", type: "password", autoComplete: "new-password" },
            { name: "confirm", label: "Repita a nova senha", type: "password", autoComplete: "new-password" },
          ]} />

          <h2 style={{ marginTop: 56 }}>Meus dados</h2>
          <p>Baixe tudo o que o site guarda sobre você: perfil e aulas salvas.</p>
          <p><a className="btn ghost" href={`${BASE_PATH}/membros/conta/dados`} download>Baixar meus dados</a></p>
          <p>Para apagar sua conta e seus dados, envie o pedido. A administração confirma pelo seu e-mail.</p>
          <SacredGate><ActionForm action={requestAccountDeletion} submit="Pedir exclusão da conta" fields={[]} /></SacredGate>

          <form action={logout} style={{ marginTop: 56 }}><button className="btn ghost">Sair</button></form>
        </div>
      </div>
    </>
  );
}
