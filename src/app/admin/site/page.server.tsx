import type { Metadata } from "next";
import { NoticeForm } from "@/components/admin/notice-form";
import { noticeRepository } from "@/server/container";
import { createNotice, deleteNotice, toggleNotice } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Site · Administração", robots: { index: false } };

export default async function AdminSite() {
  await requireAdmin();
  const notices = await noticeRepository.list();
  return (
    <>
      <header className="panel-head"><h1>Site</h1><p className="muted">Avisos que aparecem no alto da página inicial (até 3 ativos)</p></header>
      <section className="panel-card"><h2>Novo aviso</h2><NoticeForm action={createNotice} /></section>
      <section className="panel-card">
        <h2>Avisos</h2>
        {notices.length === 0 ? <p className="muted">Nenhum aviso.</p> : (
          <ul className="panel-feed">{notices.map((n) => (
            <li key={n.id}><span>{n.text}{n.link && <><br /><span className="muted">{n.link}</span></>}</span>
              <form action={toggleNotice}><input type="hidden" name="id" value={n.id} /><input type="hidden" name="active" value={n.active ? "0" : "1"} /><button className="btn ghost small">{n.active ? "Tirar do ar" : "Pôr no ar"}</button></form>
              <form action={deleteNotice}><input type="hidden" name="id" value={n.id} /><button className="btn ghost small">Apagar</button></form>
            </li>))}
          </ul>
        )}
      </section>
    </>
  );
}
