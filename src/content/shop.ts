export interface Book {
  slug: string;
  name: string;
  author: string;
  summary: string;
  details: string[];
  image: string;
  /** Página do livro na Davar. Preços não são copiados: valem os da loja. */
  buyUrl: string;
}

/** Davar Artigos Judaicos: loja do filho do Rav e única loja divulgada no site. */
export const DAVAR = {
  name: "Davar Artigos Judaicos",
  url: "https://www.davarartigosjudaicos.com.br/",
  logo: "https://cdn.awsli.com.br/400x300/1765/1765729/logo/d33d619937.png",
};

/** Obras do Rabino Ventura, todas vendidas pela Davar Artigos Judaicos (loja do filho do Rav). */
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
    summary: "A contagem de letras e palavras dos versículos da Torá e o sentido simbólico dessas contagens.",
    details: ["256 páginas, 23 × 16 cm, capa comum."],
    image: "https://cdn.awsli.com.br/600x700/1765/1765729/produto/242051490/descobrindo-a-face-oculta-da-tor----rabino-ventura-ijw11acyio.png",
    buyUrl: "https://www.davarartigosjudaicos.com.br/descobrindo-a-face-oculta-da-tora",
  },
  {
    slug: "etica-dos-pais-volume-1",
    name: "Ética dos Pais, volume 1",
    author: "Rabino Gilberto Ventura",
    summary: "Comentários do Rabino Ventura sobre as máximas de Pirkei Avot, o tratado da Ética dos Pais.",
    details: ["83 páginas, 25 × 17 cm. Editora Serifa."],
    image: "https://cdn.awsli.com.br/600x700/1765/1765729/produto/103389956/f92788e444.jpg",
    buyUrl: "https://www.davarartigosjudaicos.com.br/etica-dos-pais-volume-1",
  },
];
