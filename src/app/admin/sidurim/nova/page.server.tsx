import type { Metadata } from "next";
import Link from "next/link";
import { PrayerForm } from "@/components/siddur/prayer-form";
import { savePrayer } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Inserir reza · Administração", robots: { index: false } };

export default async function NewPrayer() {
  await requireAdmin();
  return (
    <>
      <p><Link className="link" href="/admin/sidurim">‹ Sidurim</Link></p>
      <header className="panel-head"><h1>Inserir reza</h1></header>
      <PrayerForm action={savePrayer} initial={{ name: "", hebrewTitle: "", section: "cabalat-shabat", position: 0, hebrewText: "", transliteration: "", translation: "", source: "" }} />
    </>
  );
}
