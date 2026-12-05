import type { Metadata } from "next";
import Link from "next/link";
import { StudyView } from "@/components/study/study-view";
import { findCity } from "@/domain/cities";
import { studyService } from "@/server/container";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Estudo do dia", robots: { index: false } };

const dayBr = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const shift = (iso: string, days: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

function todayIn(tz: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
}

export default async function MemberStudy({ searchParams }: { searchParams: Promise<{ dia?: string }> }) {
  const user = await requireUser();
  const today = todayIn(findCity(user.shabbatCity).tz);
  const asked = (await searchParams).dia;
  const day = asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) ? asked : today;
  const { study, audios, prev, next } = await studyService.forMember(day, user.id);
  return (
    <>
      <header className="panel-head"><h1>Estudo do dia</h1><p className="muted">Publicado pelo Rav · {dayBr(day)}</p></header>
      <nav className="inline" aria-label="Dias">
        <Link className="btn ghost small" href={`/membros/estudo?dia=${prev ?? shift(day, -1)}`}>‹ {prev ? "Estudo anterior" : "Dia anterior"}</Link>
        {day !== today && <Link className="btn ghost small" href="/membros/estudo">Hoje</Link>}
        {(next ?? (day < today ? shift(day, 1) : null)) && <Link className="btn ghost small" href={`/membros/estudo?dia=${next ?? shift(day, 1)}`}>{next ? "Próximo estudo" : "Dia seguinte"} ›</Link>}
      </nav>
      {study ? <StudyView study={study} audios={audios} /> : (
        <div className="panel-card"><p>O Rav ainda não publicou o estudo deste dia.</p><p className="muted">Assim que for publicado, aparece aqui.</p></div>
      )}
    </>
  );
}
