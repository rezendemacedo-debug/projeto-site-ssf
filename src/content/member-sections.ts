/** Seções da área de membros, na ordem da área de membros do Rodrigo (Gueulat Israel). */
export interface MemberSection {
  slug: string;
  label: string;
  ready?: boolean;
  summary?: string;
  plan?: string[];
}

export const MEMBER_SECTIONS: MemberSection[] = [
  { slug: "", label: "Hoje", ready: true },
  {
    slug: "estudo", label: "Estudo do dia", summary: "Publicado pelo Rav, com áudios.",
    plan: ["Toda manhã, o estudo do dia escrito pelo Rav, com os áudios.", "Aparece aqui assim que o Rav publicar; nada é gerado automaticamente."],
  },
  { slug: "luach", label: "Luach", ready: true },
  { slug: "cursos", label: "Cursos", ready: true },
  {
    slug: "siddur", label: "Siddur", summary: "Tefilot com hebraico, transliteração e áudio.",
    plan: ["Só textos aprovados pelo Rav, com revisão rabínica marcada.", "Depende da decisão sobre a fonte do texto do sidur."],
  },
  { slug: "transmissoes", label: "Transmissões", ready: true },
  {
    slug: "biblioteca", label: "Biblioteca", summary: "PDFs para acompanhar as aulas.",
    plan: ["Materiais enviados pelo Rav, só para membros."],
  },
  { slug: "conta", label: "Minha conta", ready: true },
  { slug: "perfil", label: "Meu perfil", ready: true },
  { slug: "aulas", label: "Aulas salvas", ready: true },
];
