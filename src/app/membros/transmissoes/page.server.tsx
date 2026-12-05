import type { Metadata } from "next";
import Link from "next/link";
import { SOCIAL } from "@/content/site";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Transmissões", robots: { index: false } };

export default async function MembersLive() {
  await requireUser();
  const youtube = SOCIAL.find((s) => s.name === "YouTube")!.url;
  return (
    <>
      <header className="panel-head"><h1>Transmissões</h1><p className="muted">Aulas ao vivo do Rav e o Kotel em Jerusalém.</p></header>
      <div className="panel-split">
        <section className="panel-card">
          <h2>Ao vivo no YouTube</h2>
          <p>As transmissões abrem no canal da Sinagoga Sem Fronteiras.</p>
          <p className="inline"><a className="btn small" href={`${youtube}/live`} target="_blank" rel="noopener">Ver transmissão</a> <a className="btn ghost small" href={`${youtube}/streams`} target="_blank" rel="noopener">Transmissões anteriores</a></p>
        </section>
        <section className="panel-card">
          <h2>Kotel ao vivo</h2>
          <p>O Muro Ocidental em Jerusalém, ao vivo.</p>
          <p><Link className="btn small" href="/kotel">Abrir o Kotel</Link></p>
        </section>
        <section className="panel-card">
          <h2>Aulas gravadas</h2>
          <p>Mais de mil aulas do Rav, por tema.</p>
          <p><Link className="btn ghost small" href="/aulas">Explorar aulas</Link></p>
        </section>
      </div>
    </>
  );
}
