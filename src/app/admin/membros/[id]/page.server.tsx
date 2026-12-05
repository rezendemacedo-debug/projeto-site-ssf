import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { PageHead } from "@/components/ui/page-head";
import { CITIES } from "@/domain/cities";
import { JEWISH_STATUS, MEMBERSHIP_TIERS, SEXES } from "@/domain/membership";
import { savedLessonRepository, userRepository } from "@/server/container";
import { deleteMember, sendMemberResetLink, setMemberStatus } from "@/server/http/actions";
import { requireAdmin } from "@/server/http/session";

export const metadata: Metadata = { title: "Perfil do membro · Administração", robots: { index: false } };

const STATUS_LABEL = { pending: "Pendente", active: "Ativo", blocked: "Suspenso" } as const;
const label = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? (v || "—");
const NOTICES: Record<string, string> = {
  link: "Se a conta não estiver suspensa, o membro recebeu por e-mail o link para criar uma nova senha.",
  confirmar: "Marque a confirmação para apagar a conta.",
};

export default async function AdminMember({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const { aviso } = await searchParams;
  const u = await userRepository.findById(decodeURIComponent(id));
  if (!u) notFound();
  const saved = await savedLessonRepository.listByUser(u.id);
  const date = (d: Date | null) => (d ? d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—");
  const fields: [string, string][] = [
    ["E-mail", `${u.email} · ${u.emailVerifiedAt ? `confirmado em ${date(u.emailVerifiedAt)}` : "não confirmado"}`],
    ["Telefone / WhatsApp", u.phone || "—"],
    ["Endereço", [u.address, u.addressLine2].filter(Boolean).join(", ") || "—"],
    ["Cidade", [u.city, u.state, u.postalCode, u.country].filter(Boolean).join(", ") || "—"],
    ["Eu sou", label(JEWISH_STATUS, u.jewishStatus)],
    ["Sexo", label(SEXES, u.sex)],
    ["Nascimento", u.birthDate || "—"],
    ["Cidade dos horários de Shabat", CITIES.find((c) => c.slug === u.shabbatCity)?.name ?? "—"],
    ["Categoria", label(MEMBERSHIP_TIERS, u.tier)],
    ["Motivação", u.motivation || "—"],
    ["Cadastro", date(u.createdAt)],
    ["Aulas salvas", String(saved.length)],
  ];
  const editable = u.id !== admin.id && u.role !== "admin";
  return (
    <>
      <PageHead title={[u.title, u.name].filter(Boolean).join(" ")}>{STATUS_LABEL[u.status]}{u.role === "admin" ? " · administrador" : ""}</PageHead>
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <AdminTabs current="/admin/membros" />
        <p style={{ marginBottom: 24 }}><Link className="link" href="/admin/membros">‹ Membros</Link></p>
        {aviso && NOTICES[aviso] && <p className="notice" role="status" style={{ marginBottom: 24 }}>{NOTICES[aviso]}</p>}
        <dl className="rows">
          {fields.map(([k, v]) => <div key={k} className="row"><dt className="muted">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {editable && (
          <div className="stack" style={{ marginTop: 40 }}>
            <form action={setMemberStatus} className="inline"><input type="hidden" name="id" value={u.id} />
              {u.status !== "active" && <button className="btn small" name="status" value="active">Aprovar</button>}
              {u.status !== "blocked" && <button className="btn ghost small" name="status" value="blocked">Suspender</button>}
            </form>
            <form action={sendMemberResetLink}><input type="hidden" name="id" value={u.id} /><button className="btn ghost small">Enviar link de nova senha</button></form>
            <form action={deleteMember} className="notice stack" style={{ marginTop: 32 }}>
              <h3>Apagar conta e dados</h3>
              <p className="muted">Use para atender a um pedido de exclusão (LGPD). Não pode ser desfeito.</p>
              <input type="hidden" name="id" value={u.id} />
              <label className="check"><input type="checkbox" name="confirm" /> <span>Confirmo que quero apagar a conta de {u.name} e todos os dados dela.</span></label>
              <div><button className="btn ghost small">Apagar conta</button></div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
