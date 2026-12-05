import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MEMBER_SECTIONS } from "@/content/member-sections";
import { requireUser } from "@/server/http/session";

type Props = { params: Promise<{ secao: string }> };
const find = async (params: Props["params"]) => {
  const { secao } = await params;
  return MEMBER_SECTIONS.find((s) => s.slug === secao && !s.ready);
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: (await find(params))?.label ?? "Área de membros", robots: { index: false } });

/** Seções que dependem de fases seguintes. */
export default async function MembersUpcoming({ params }: Props) {
  await requireUser();
  const section = await find(params);
  if (!section) notFound();
  return (
    <>
      <header className="panel-head"><h1>{section.label}</h1><p className="muted">{section.summary}</p></header>
      <div className="panel-card">
        <span className="chip">Em breve</span>
        <ul className="panel-plan">{section.plan?.map((p) => <li key={p}>{p}</li>)}</ul>
      </div>
    </>
  );
}
