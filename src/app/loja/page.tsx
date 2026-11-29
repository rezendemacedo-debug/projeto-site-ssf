import type { Metadata } from "next";
import Link from "next/link";
import { BookCard } from "@/components/shop/book-card";
import { PageHead } from "@/components/ui/page-head";
import { DAVAR, RAV_BOOKS } from "@/content/shop";

export const metadata: Metadata = { title: "Loja", description: "Livros do Rabino Ventura, como o Sidur Sefaradi Birkat Yitschak." };

export default function Shop() {
  return (
    <>
      <PageHead title="Loja" hebrew="ספרים">As obras do Rabino Ventura, na loja Davar Artigos Judaicos.</PageHead>
      <section className="section">
        <div className="wrap">
          <div className="shop-partner">
            <a href={DAVAR.url} target="_blank" rel="noopener" aria-label={`${DAVAR.name}: abrir a loja`}>
              {/* Logo servida pela própria Davar. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={DAVAR.logo} alt={DAVAR.name} />
            </a>
            <p>A Davar Artigos Judaicos vende todas as obras do Rabino Ventura. Toque no livro para abrir a página dele na loja.</p>
          </div>
          <div className="section-head" style={{ marginBottom: 20 }}><h2>Livros do Rav</h2></div>
          <div className="books-shop">
            {RAV_BOOKS.map((b) => <BookCard key={b.slug} book={b} />)}
          </div>
          <p className="muted" style={{ marginTop: 32 }}>
            Os preços e a entrega são os da Davar. Para cursos do Rabino Ventura, veja <Link className="link" href="/cursos">Cursos</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
