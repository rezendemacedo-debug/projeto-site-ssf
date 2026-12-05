import type { Metadata } from "next";
import Link from "next/link";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { PageHead } from "@/components/ui/page-head";
import { messageRepository } from "@/server/container";
import { markMessageRead } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Mensagens · Administração", robots: { index: false } };

export default async function AdminMessages({ searchParams }: { searchParams: Promise<{ "nao-lidas"?: string }> }) {
  await requireAdmin();
  const unreadOnly = (await searchParams)["nao-lidas"] === "1";
  const messages = await messageRepository.list({ unreadOnly });
  return (
    <>
      <PageHead title="Mensagens" />
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <AdminTabs current="/admin/mensagens" />
        <p className="inline" style={{ marginBottom: 24 }}>
          <Link className={`btn small${unreadOnly ? " ghost" : ""}`} href="/admin/mensagens">Todas</Link>
          <Link className={`btn small${unreadOnly ? "" : " ghost"}`} href="/admin/mensagens?nao-lidas=1">Não lidas</Link>
        </p>
        {messages.length === 0 && <p className="muted">Nenhuma mensagem.</p>}
        <div className="stack">
          {messages.map((m) => (
            <article key={m.id} className="notice">
              <h3>{m.subject}</h3>
              <p className="muted">{m.name}, <a className="link" href={`mailto:${m.email}`}>{m.email}</a> · {m.createdAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</p>
              <p style={{ whiteSpace: "pre-wrap", marginBlock: 10 }}>{m.body}</p>
              {m.readAt ? <p className="muted">Lida</p> : <form action={markMessageRead}><input type="hidden" name="id" value={m.id} /><button className="btn ghost small">Marcar como lida</button></form>}
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
