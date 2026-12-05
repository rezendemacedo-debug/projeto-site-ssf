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
  {
    slug: "estudo", label: "Estudo", summary: "Estudo do dia publicado na área de membros.",
    plan: ["Publicar o estudo do dia: leitura, aliyot e as seções Peshat, Remez, Derash e Sod, com áudios.", "Ver quem leu e ouviu nos últimos 7 dias.", "O texto é sempre o que o Rav escreveu; nada é gerado automaticamente (fase 5)."],
  },
  {
    slug: "cursos", label: "Cursos", summary: "Catálogo, aulas e aulas ao vivo.",
    plan: ["Cadastrar cursos e publicar aulas (vídeo, áudio e PDF) para os membros.", "Agendar aula ao vivo com lembretes; quiz e dúvidas dos alunos.", "Compra continua na Hotmart (fase 3)."],
  },
  {
    slug: "biblioteca", label: "Biblioteca", summary: "PDFs de estudo para membros.",
    plan: ["Enviar materiais em PDF que aparecem só na área de membros (fase 3)."],
  },
  {
    slug: "sidurim", label: "Sidurim online", summary: "Acervo de tefilot com aprovação do Rav.",
    plan: ["Inserir tefilot (texto em hebraico ou páginas escaneadas) como rascunho.", "Nada aparece no sidur público sem a aprovação do Rav.", "Precisa de decisão sobre a fonte do texto e revisão rabínica."],
  },
  {
    slug: "consultas", label: "Consultas", summary: "Pedidos de conversa com o Rav.",
    plan: ["Membros pedem horário; a administração confirma ou recusa.", "O motivo do pedido fica protegido (fase 4)."],
  },
  {
    slug: "encontros", label: "Encontros", summary: "Agenda presencial e RSVP.",
    plan: ["Encontros com data, bairro e endereço protegido (não aparece no site público).", "Membros confirmam presença; a administração aprova (fase 4)."],
  },
  {
    slug: "config", label: "Config", summary: "Integrações e endereços.",
    plan: ["E-mail de envio, domínio e WhatsApp.", "Depende do domínio da SSF (decisão da direção)."],
  },
  {
    slug: "site", label: "Site", summary: "Textos e avisos do site público.",
    plan: ["Editar avisos e destaques da página inicial sem mexer no código."],
  },
];
