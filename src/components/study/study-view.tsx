import type { Study, StoredFile } from "@/server/db/schema";

const SECTIONS = [
  ["summary", "Resumo das aliyot"],
  ["peshat", "♦ Peshat · sentido literal"],
  ["remez", "♥ Remez · sentido simbólico"],
  ["derash", "♠ Derash · sentido rabínico-filosófico"],
  ["sod", "♣ Sod · sentido místico"],
  ["meditation", "Meditação filosófica"],
] as const;

/** Estudo do dia como o membro vê (também usado na pré-visualização da administração). */
export function StudyView({ study, audios }: { study: Study; audios: StoredFile[] }) {
  return (
    <article className="panel-card study">
      <header>
        <h2>{study.title}</h2>
        <p className="muted">{[study.reference, study.author].filter(Boolean).join(" · ")}</p>
      </header>
      {study.readings && <p className="study-readings">{study.readings}</p>}
      {audios.length > 0 && (
        <section>
          <h3>Áudios do estudo</h3>
          {audios.map((a) => <figure key={a.id}><figcaption>{a.name}</figcaption><audio controls preload="none" src={`/arquivos/${a.id}`} /></figure>)}
        </section>
      )}
      {SECTIONS.filter(([k]) => study[k]).map(([k, label]) => (
        <section key={k}><h3>{label}</h3>{study[k].split(/\r?\n\s*\r?\n/).map((p, i) => <p key={i}>{p}</p>)}</section>
      ))}
    </article>
  );
}
