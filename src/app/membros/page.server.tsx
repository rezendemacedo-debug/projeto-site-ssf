import type { Metadata } from "next";
import Link from "next/link";
import { InstallApp } from "@/components/pwa/install-app";
import { findCity } from "@/domain/cities";
import { tehilimForDay } from "@/domain/tehilim-cycle";
import { SITE } from "@/content/site";
import { calendarService } from "@/server/services/hebrew-calendar-service";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Área de membros", robots: { index: false } };

const ZMANIM = [["alot", "Alot"], ["netz", "Nets"], ["shma", "Shemá até"], ["chatzot", "Chatsot"], ["minchaGedola", "Minchá"], ["shkia", "Shekiá"], ["tzeit", "Tsêt"]] as const;

/** Hora do pedido; isolada para a página ficar pura. */
function requestTime() {
  return new Date();
}

export default async function MembersToday() {
  const user = await requireUser();
  const now = requestTime();
  const city = findCity(user.shabbatCity);
  const hm = (d?: Date | null) => (d ? d.toLocaleTimeString("pt-BR", { timeZone: city.tz, hour: "2-digit", minute: "2-digit" }) : "—:—");
  const hd = calendarService.hebrewDate(city, now);
  const { latin, hebrew } = calendarService.hebrewDateText(city, now);
  const shabbat = calendarService.shabbat(city, now);
  const zmanim = calendarService.zmanim(city, now);
  const tehilim = tehilimForDay(hd.getDate(), hd.daysInMonth() as 29 | 30);
  const parasha = shabbat.parashiot.map((p) => p.name).join("-");
  const first = user.givenName || user.name.split(" ")[0];
  const whatsapp = `${SITE.whatsapp.url}?text=${encodeURIComponent(`Shalom! Sou ${user.name}, membro da SSF. Tenho uma pergunta para o Rav:`)}`;

  return (
    <>
      <header className="panel-head">
        <h1>Shalom, {first} <span lang="he" dir="rtl" className="muted">שלום</span></h1>
        <p className="muted">{latin} · <span lang="he" dir="rtl">{hebrew}</span> · {city.name}</p>
      </header>
      <div className="panel-split">
        <section className="panel-card">
          <h2>Esta semana</h2>
          <p><strong>Parashá {parasha || "—"}</strong> {shabbat.parashaHebrew && <span lang="he" dir="rtl" className="muted">{shabbat.parashaHebrew}</span>}</p>
          <dl className="panel-times">
            <div><dt>Velas</dt><dd>{hm(shabbat.candles)}</dd></div>
            <div><dt>Havdalá</dt><dd>{hm(shabbat.havdalah)}</dd></div>
          </dl>
          <p><Link className="link" href="/parasha">Ler a porção da semana →</Link></p>
        </section>
        <section className="panel-card">
          <h2>Zmanim de hoje</h2>
          <dl className="panel-times">{ZMANIM.map(([k, label]) => <div key={k}><dt>{label}</dt><dd>{hm(zmanim[k])}</dd></div>)}</dl>
          <p className="muted">{city.name}. Mude a cidade em <Link className="link" href="/membros/perfil">Meu perfil</Link>. O critério final é sempre do Rav.</p>
        </section>
        <section className="panel-card">
          <h2>Tehilim do dia</h2>
          <p>Dia {hd.getDate()} do mês: {tehilim.from === tehilim.to ? `salmo ${tehilim.from}${tehilim.verses ? `, versículos ${tehilim.verses}` : ""}` : `salmos ${tehilim.from} a ${tehilim.to}`}.</p>
          <p className="muted">Os 150 salmos em um mês, seguindo o dia do mês hebraico.</p>
          <p><Link className="link" href={`/biblioteca/tehilim/${tehilim.from}`}>Ler os salmos de hoje →</Link></p>
        </section>
        <section className="panel-card">
          <h2>Pergunte ao Rav</h2>
          <p>Dúvida de halachá, da parashá ou do seu caminho: escreva e o Rav responde.</p>
          <p><a className="btn small" href={whatsapp} target="_blank" rel="noopener">Enviar pelo WhatsApp</a></p>
        </section>
      </div>
      <section className="panel-card">
        <h2>Instale o app</h2>
        <p className="muted">Horários, parashá, aulas e calendário na tela inicial do celular, sem loja.</p>
        <InstallApp />
      </section>
    </>
  );
}
