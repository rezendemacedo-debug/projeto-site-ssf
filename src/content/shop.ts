export interface Book {
  slug: string;
  name: string;
  author: string;
  summary: string;
  details: string[];
  image: string;
  /** Página oficial de venda (Davar Artigos Judaicos). Preços não são copiados: valem os da loja. */
  buyUrl: string;
}

/** Livros do Rabino Ventura vendidos pela Davar Artigos Judaicos. */
export const RAV_BOOKS: Book[] = [
  {
    slug: "sidur-birkat-yitschak",
    name: "Sidur Sefaradi Birkat Yitschak",
    author: "Rabino Gilberto Ventura",
    summary: "Nova tradução do Sidur Sefaradi para levar quem fala português à experiência da Tefilá, em linguagem lírica e acessível.",
    details: [
      "Primeira parte: tradução e transliteração lado a lado.",
      "Segunda parte, aberta pelo lado direito: hebraico com transliteração.",
      "222 páginas, 23 × 15 cm.",
    ],
    image: "https://cdn.awsli.com.br/600x700/1765/1765729/produto/403124816/0bdd3fc2f8d348c48d48d280188ec0df-8ltcp53y0g.png",
    buyUrl: "https://www.davarartigosjudaicos.com.br/sidur-sefaradi-birkat-yitschak-rabino-ventura",
  },
  {
    slug: "descobrindo-a-face-oculta-da-tora",
    name: "Descobrindo a Face Oculta da Torá",
    author: "Rabino Gilberto Ventura",
    summary: "Livro do Rabino Ventura sobre o estudo da Torá.",
    details: [],
    image: "https://cdn.awsli.com.br/300x300/1765/1765729/produto/242051490/descobrindo-a-face-oculta-da-tor----rabino-ventura-ijw11acyio.png",
    buyUrl: "https://www.davarartigosjudaicos.com.br/descobrindo-a-face-oculta-da-tora",
  },
];
