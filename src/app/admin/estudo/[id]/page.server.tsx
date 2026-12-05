import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StudyForm } from "@/components/study/study-form";
import { StudyView } from "@/components/study/study-view";
import { fileService, studyRepository } from "@/server/container";
import { deleteStudy, deleteStudyAudio, saveStudy } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Editar estudo · Administração", robots: { index: false } };

const NOTICES: Record<string, string> = {
  salvo: "Rascunho salvo. Ainda não aparece para os membros.",
  publicado: "Publicado na área de membros.",
  "audio-removido": "Áudio removido.",
  confirmar: "Marque a confirmação para apagar o estudo.",
};

export default async function EditStudy({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { aviso } = await searchParams;
  const study = await studyRepository.find(id);
  if (!study) notFound();
  const audios = await fileService.list("study", study.id);
  const notice = aviso?.startsWith("recusados-") ? `Estudo salvo, mas ${aviso.split("-")[1]} áudio(s) foram recusados: formato não aceito ou acima de 25 MiB.` : aviso && NOTICES[aviso];
  return (
    <>
      <p><Link className="link" href="/admin/estudo">‹ Estudo</Link></p>
      <header className="panel-head"><h1>{study.title}</h1><p className="muted"><span className="chip">{study.status === "published" ? "Publicado" : "Rascunho"}</span> · dia {study.day.split("-").reverse().join("/")}</p></header>
      {notice && <p className="notice" role="status">{notice}</p>}
      {audios.length > 0 && (
        <section className="panel-card">
          <h2>Áudios enviados</h2>
          <ul className="panel-feed">{audios.map((a) => (
            <li key={a.id}><span>{a.name} <span className="muted">· {(a.size / 1_048_576).toFixed(1)} MiB</span></span>
              <audio controls preload="none" src={`/arquivos/${a.id}`} />
              <form action={deleteStudyAudio}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="studyId" value={study.id} /><button className="btn ghost small">Remover</button></form>
            </li>))}
          </ul>
        </section>
      )}
      <StudyForm action={saveStudy} initial={study} />
      <details className="panel-card">
        <summary><h2>Pré-visualizar como membro</h2></summary>
        <StudyView study={study} audios={audios} />
      </details>
      <form action={deleteStudy} className="panel-card stack">
        <h2>Apagar estudo</h2>
        <input type="hidden" name="id" value={study.id} />
        <label className="check"><input type="checkbox" name="confirm" /> <span>Confirmo que quero apagar este estudo e os áudios dele.</span></label>
        <div><button className="btn ghost small">Apagar estudo</button></div>
      </form>
    </>
  );
}
