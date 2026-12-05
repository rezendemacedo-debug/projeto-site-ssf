import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/forms/action-form";
import { PageHead } from "@/components/ui/page-head";
import { passwordResetService } from "@/server/container";
import { resetPassword } from "@/server/http/actions";

export const metadata: Metadata = { title: "Nova senha", referrer: "no-referrer", robots: { index: false } };

export default async function ResetPassword({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw.slice(0, 100) : "";
  const status = await passwordResetService.check(token);
  return (
    <>
      <PageHead title="Nova senha" />
      <div className="wrap narrow stack" style={{ paddingBottom: 96 }}>
        {status === "ok" ? (
          <ActionForm action={resetPassword.bind(null, token)} submit="Salvar nova senha" fields={[
            { name: "password", label: "Nova senha (mínimo de 10 caracteres)", type: "password", autoComplete: "new-password" },
            { name: "confirm", label: "Repita a nova senha", type: "password", autoComplete: "new-password" },
          ]} />
        ) : (
          <p className="notice" role="alert">{status === "expired" ? "Este link venceu." : "Este link não vale mais."} <Link className="link" href="/entrar/esqueci">Pedir um novo link</Link>.</p>
        )}
        <p className="muted"><Link className="link" href="/entrar">Voltar para Entrar</Link></p>
      </div>
    </>
  );
}
