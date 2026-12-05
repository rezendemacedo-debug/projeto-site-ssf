import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/forms/action-form";
import { PageHead } from "@/components/ui/page-head";
import { requestPasswordReset } from "@/server/http/actions";

export const metadata: Metadata = { title: "Esqueci a senha" };

export default function ForgotPassword() {
  return (
    <>
      <PageHead title="Esqueci a senha" />
      <div className="wrap narrow stack" style={{ paddingBottom: 96 }}>
        <p>Informe o e-mail do cadastro. Enviaremos um link para criar uma nova senha.</p>
        <ActionForm action={requestPasswordReset} submit="Enviar link" fields={[
          { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
        ]} />
        <p className="muted"><Link className="link" href="/entrar">Voltar para Entrar</Link></p>
      </div>
    </>
  );
}
