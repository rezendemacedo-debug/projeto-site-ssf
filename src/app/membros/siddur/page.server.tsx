import type { Metadata } from "next";
import Link from "next/link";
import { SIDDUR_SECTIONS } from "@/domain/siddur";
import { prayerRepository } from "@/server/container";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Siddur", robots: { index: false } };

export default async function MemberSiddur({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  await requireUser();
  const { t } = await searchParams;
  const all = await prayerRepository.published();
  const current = (t && all.find((p) => p.id === t)) || all[0];
  return (
    <>
      <header className="panel-head"><h1>Siddur</h1><p className="muted">Textos publicados após a aprovação do Rav.</p></header>
      {all.length === 0 ? <div className="panel-card"><p>Ainda não há tefilot aprovadas. Assim que o Rav aprovar, aparecem aqui.</p></div> : (
        <div className="course-room">
          <article className="panel-card siddur-text">
            {current && (
              <>
                <header><h2>{current.name}</h2>{current.hebrewTitle && <p lang="he" dir="rtl" className="siddur-title">{current.hebrewTitle}</p>}</header>
                <div lang="he" dir="rtl" className="siddur-hebrew">{current.hebrewText}</div>
                {current.transliteration && <section><h3>Transliteração</h3><p className="pre">{current.transliteration}</p></section>}
                {current.translation && <section><h3>Tradução</h3><p className="pre">{current.translation}</p></section>}
                <p className="muted">{current.source && `${current.source} · `}Aprovado pelo Rav{current.approvedAt && ` em ${current.approvedAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}`}.</p>
              </>
            )}
          </article>
          <nav className="panel-card" aria-label="Tefilot">
            {SIDDUR_SECTIONS.filter((s) => all.some((p) => p.section === s.value)).map((s) => (
              <section key={s.value}><h3>{s.label}</h3><ul className="lesson-list">{all.filter((p) => p.section === s.value).map((p) => <li key={p.id}><Link href={`/membros/siddur?t=${p.id}`} aria-current={p.id === current?.id ? "page" : undefined}>{p.name}</Link></li>)}</ul></section>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
