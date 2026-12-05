import type { Metadata } from "next";
import { studyLibrary } from "@/server/container";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Biblioteca", robots: { index: false } };

export default async function MemberLibrary() {
  await requireUser();
  const items = await studyLibrary.list();
  return (
    <>
      <header className="panel-head"><h1>Biblioteca de estudo</h1><p className="muted">PDFs para acompanhar as aulas do Rav.</p></header>
      {items.length === 0 ? <div className="panel-card"><p>Ainda não há materiais. Assim que o Rav enviar, aparecem aqui.</p></div> : (
        <div className="bento">{items.map((i) => (
          <a key={i.id} className="tile" href={`/arquivos/${i.fileId}`} target="_blank" rel="noopener">
            <h3>{i.title}</h3>{i.description && <p>{i.description}</p>}<p className="muted">PDF · abrir</p>
          </a>))}
        </div>
      )}
    </>
  );
}
