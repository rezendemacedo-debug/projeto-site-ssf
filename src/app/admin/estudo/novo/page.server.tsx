import type { Metadata } from "next";
import Link from "next/link";
import { StudyForm } from "@/components/study/study-form";
import { saveStudy } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Novo estudo · Administração", robots: { index: false } };

function todayInBrazil() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export default async function NewStudy() {
  const admin = await requireAdmin();
  return (
    <>
      <p><Link className="link" href="/admin/estudo">‹ Estudo</Link></p>
      <header className="panel-head"><h1>Publicar novo estudo</h1></header>
      <StudyForm action={saveStudy} initial={{ title: "", slug: "", day: todayInBrazil(), reference: "", author: admin.name.replace(/\s*\(teste\)$/, ""), readings: "", summary: "", peshat: "", remez: "", derash: "", sod: "", meditation: "" }} />
    </>
  );
}
