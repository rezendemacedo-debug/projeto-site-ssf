import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import { adminEmail } from "@/domain/admin";
import { mailerStatus } from "@/server/container";
import { db } from "@/server/db/driver";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Config · Administração", robots: { index: false } };

export default async function AdminConfig() {
  await requireAdmin();
  const dbOk = await db.run(sql`select 1`).then(() => true, () => false);
  const site = process.env.SITE_URL ?? "";
  const rows: [string, string, boolean][] = [
    ["Endereço do site", site || "não definido", site.startsWith("https://")],
    ["Administração", adminEmail() ?? "ADMIN_EMAIL não definido", !!adminEmail()],
    ["Banco de dados", dbOk ? "funcionando" : "sem resposta", dbOk],
    ["Envio de e-mail", mailerStatus.ready ? `ativo · ${mailerStatus.sender}` : mailerStatus.problem ?? "não configurado (falta o domínio da SSF e a chave do Resend)", mailerStatus.ready],
    ["Conexão", "HTTPS obrigatório (http é redirecionado)", true],
    ["Senhas", "guardadas só como hash (scrypt)", true],
  ];
  return (
    <>
      <header className="panel-head"><h1>Configurações</h1><p className="muted">Situação do site. Para mudar algum item, fale com quem cuida do site.</p></header>
      <section className="panel-card">
        <ul className="panel-feed">{rows.map(([k, v, ok]) => <li key={k}><span><strong>{k}</strong><br /><span className="muted">{v}</span></span><span className="chip">{ok ? "ok" : "pendente"}</span></li>)}</ul>
      </section>
      <section className="panel-card">
        <h2>Para o e-mail funcionar</h2>
        <p>Código de cadastro, nova senha e link de acesso precisam de um domínio da SSF (ex.: sinagogasemfronteiras.com.br) com SPF, DKIM e DMARC, para não cair no spam. Depende da decisão da direção sobre o domínio.</p>
      </section>
    </>
  );
}
