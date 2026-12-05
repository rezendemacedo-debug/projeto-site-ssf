import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/forms/action-form";
import { PageHead } from "@/components/ui/page-head";
import { login, requestLoginLink } from "@/server/http/actions";

export const metadata: Metadata = { title: "Entrar" };

export default function SignIn() {
  return (
    <>
      <PageHead title="Entrar" />
      <div className="wrap narrow stack" style={{ paddingBottom: 96 }}>
        <ActionForm action={login} submit="Entrar" fields={[
          { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
          { name: "password", label: "Senha", type: "password", autoComplete: "current-password" },
        ]} />
        <p className="muted"><Link className="link" href="/entrar/esqueci">Esqueci a senha</Link>. Ainda não é membro? <Link className="link" href="/seja-membro">Pedir acesso</Link>.</p>
        <h2>Entrar sem senha</h2>
        <p>Receba no e-mail um link de acesso, válido por 15 minutos.</p>
        <ActionForm action={requestLoginLink} submit="Receber link de acesso" fields={[
          { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
        ]} />
      </div>
    </>
  );
}
