import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrayerForm } from "@/components/siddur/prayer-form";
import { prayerRepository } from "@/server/container";
import { deletePrayer, savePrayer } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Editar reza · Administração", robots: { index: false } };

export default async function EditPrayer({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const prayer = await prayerRepository.find((await params).id);
  if (!prayer) notFound();
  return (
    <>
      <p><Link className="link" href="/admin/sidurim">‹ Sidurim</Link></p>
      <header className="panel-head"><h1>{prayer.name}</h1>{prayer.approvedAt && <p className="muted">Aprovada pelo Rav em {prayer.approvedAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</p>}</header>
      <PrayerForm action={savePrayer} initial={prayer} />
      <form action={deletePrayer} className="panel-card"><input type="hidden" name="id" value={prayer.id} /><button className="btn ghost small">Apagar reza</button></form>
    </>
  );
}
