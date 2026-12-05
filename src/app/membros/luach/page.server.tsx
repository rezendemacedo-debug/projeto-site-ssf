import type { Metadata } from "next";
import { CalendarView } from "@/components/calendar/calendar-view";
import { requireUser } from "@/server/http/session";

export const metadata: Metadata = { title: "Luach", robots: { index: false } };

function requestTime() {
  return Date.now();
}

export default async function MembersLuach() {
  await requireUser();
  return (
    <>
      <header className="panel-head"><h1>Luach</h1><p className="muted">Calendário judaico, zmanim e festas da sua cidade.</p></header>
      <CalendarView builtAt={requestTime()} />
    </>
  );
}
