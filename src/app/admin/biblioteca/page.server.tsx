import type { Metadata } from "next";
import { LibraryUploadForm } from "@/components/admin/library-upload-form";
import { studyLibrary } from "@/server/container";
import { addLibraryItem, removeLibraryItem } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Biblioteca · Administração", robots: { index: false } };

export default async function AdminLibrary({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  await requireAdmin();
  const { aviso } = await searchParams;
  const items = await studyLibrary.list();
  return (
    <>
      <header className="panel-head"><h1>Biblioteca de estudo</h1><p className="muted">PDFs que aparecem só na área de membros</p></header>
      {aviso === "removido" && <p className="notice" role="status">Material removido.</p>}
      <section className="panel-card"><h2>Novo material</h2><LibraryUploadForm action={addLibraryItem} /></section>
      <section className="panel-card">
        <h2>Materiais enviados · {items.length}</h2>
        {items.length === 0 ? <p className="muted">Nenhum material ainda.</p> : (
          <ul className="panel-feed">{items.map((i) => (
            <li key={i.id}><span><a className="link" href={`/arquivos/${i.fileId}`} target="_blank" rel="noopener">{i.title}</a>{i.description && <><br /><span className="muted">{i.description}</span></>}</span>
              <time>{i.createdAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</time>
              <form action={removeLibraryItem}><input type="hidden" name="id" value={i.id} /><button className="btn ghost small">Remover</button></form>
            </li>))}
          </ul>
        )}
      </section>
    </>
  );
}
