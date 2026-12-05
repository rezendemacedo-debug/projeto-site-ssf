import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ADMIN_SECTIONS } from "@/content/admin-sections";
import { requireAdmin } from "@/server/http/session";

type Props = { params: Promise<{ secao: string }> };
const find = async (params: Props["params"]) => {
  const { secao } = await params;
  return ADMIN_SECTIONS.find((s) => s.slug === secao && !s.ready);
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: `${(await find(params))?.label ?? "Administração"} · Administração`, robots: { index: false } });

/** Seções do painel do Rodrigo que ainda dependem de fases seguintes. */
export default async function AdminUpcoming({ params }: Props) {
  await requireAdmin();
  const section = await find(params);
  if (!section) notFound();
  return (
    <>
      <header className="admin-head"><h1>{section.label}</h1><p className="muted">{section.summary}</p></header>
      <div className="admin-card">
        <span className="chip">Em construção</span>
        <ul className="admin-plan">{section.plan?.map((p) => <li key={p}>{p}</li>)}</ul>
      </div>
    </>
  );
}
