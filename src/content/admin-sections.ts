/** Seções da administração, na ordem do painel do Rodrigo (Gueulat Israel). */
export interface AdminSection {
  slug: string;
  label: string;
  /** Página pronta; sem isto a seção mostra o que falta para funcionar. */
  ready?: boolean;
  summary?: string;
  /** O que a seção vai fazer e do que depende. */
  plan?: string[];
}

export const ADMIN_SECTIONS: AdminSection[] = [
  { slug: "", label: "Visão", ready: true },
  { slug: "inscricoes", label: "Inscrições", ready: true },
  { slug: "membros", label: "Membros", ready: true },
  { slug: "mensagens", label: "Mensagens", ready: true },
  {
    slug: "financas", label: "Finanças", summary: "Doações, matrículas e doadores recorrentes.",
    plan: ["Total recebido, doações pontuais e recorrentes, matrículas e doadores.", "Lembretes cuidadosos de contribuição, com opção de pausar.", "Depende da decisão da direção sobre o meio de pagamento (fase 7). Os dados de doação não mudam sem a direção."],
  },
  { slug: "estudo", label: "Estudo", ready: true },
  { slug: "cursos", label: "Cursos", ready: true },
  { slug: "biblioteca", label: "Biblioteca", ready: true },
  { slug: "sidurim", label: "Sidurim online", ready: true },
  { slug: "consultas", label: "Consultas", ready: true },
  { slug: "encontros", label: "Encontros", ready: true },
  { slug: "config", label: "Config", ready: true },
  { slug: "site", label: "Site", ready: true },
];
