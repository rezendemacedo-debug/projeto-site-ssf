import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/forms/action-form";
import { PageHead } from "@/components/ui/page-head";
import { loginLinkService } from "@/server/container";
import { enterWithLink } from "@/server/http/actions";

export const metadata: Metadata = { title: "Link de acesso", referrer: "no-referrer", robots: { index: false } };

export default async function LoginLink({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw.slice(0, 100) : "";
  const status = await loginLinkService.check(token);
  return (
    <>
      <PageHead title="Link de acesso" />
      <div className="wrap narrow stack" style={{ paddingBottom: 96 }}>
        {status === "ok" ? (
          <ActionForm action={enterWithLink.bind(null, token)} submit="Entrar" fields={[]} />
        ) : (
          <p className="notice" role="alert">{status === "expired" ? "Este link venceu." : "Este link não vale mais."} <Link className="link" href="/entrar">Pedir um novo link</Link>.</p>
        )}
      </div>
    </>
  );
}
