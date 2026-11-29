import type { Metadata } from "next";
import Link from "next/link";
import { BookActions } from "@/components/shop/book-actions";
import { PageHead } from "@/components/ui/page-head";
import { RAV_BOOKS } from "@/content/shop";

export const metadata: Metadata = { title: "Loja", description: "Livros do Rabino Ventura, como o Sidur Sefaradi Birkat Yitschak." };

export default function Shop() {
  return (
    <>
      <PageHead title="Loja" hebrew="ספרים">Livros do Rabino Ventura. A compra é feita na loja parceira Davar Artigos Judaicos.</PageHead>
      <section className="section">
        <div className="wrap">
          <div className="section-head" style={{ marginBottom: 20 }}><h2>Livros do Rav</h2></div>
          <div className="books-shop">
            {RAV_BOOKS.map((b) => (
              <article key={b.slug} className="book-card">
                {/* Imagem da própria loja: fica sempre igual à do produto à venda. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.image} alt={`Capa do livro ${b.name}`} loading="lazy" />
                <div className="stack-tight">
                  <h3>{b.name}</h3>
                  <p className="muted">{b.author}</p>
                  <p>{b.summary}</p>
                  {b.details.length > 0 && <ul className="book-details">{b.details.map((d) => <li key={d}>{d}</li>)}</ul>}
                  <BookActions book={b} />
                </div>
              </article>
            ))}
          </div>
          <p className="muted" style={{ marginTop: 32 }}>
            Os preços e a entrega são os da Davar. Para cursos do Rabino Ventura, veja <Link className="link" href="/cursos">Cursos</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
