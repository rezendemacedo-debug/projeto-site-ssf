"use client";

import { useSacredTime } from "@/components/ui/use-sacred-time";
import type { Book } from "@/content/shop";

/**
 * Livro do Rav: capa, título e botão levam direto à página do livro na Davar, sempre em destaque;
 * outras editoras aparecem abaixo, como link discreto.
 * Em Shabat e Yom Tov os links de compra somem, como as demais compras do site.
 */
export function BookCard({ book }: { book: Book }) {
  const open = useSacredTime() === false;
  const link = (children: React.ReactNode, label?: string) =>
    open ? <a href={book.buyUrl} target="_blank" rel="noopener" aria-label={label}>{children}</a> : children;
  return (
    <article className="book-card">
      {link(
        // Imagem da própria loja: fica sempre igual à do produto à venda.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={book.image} alt={`Capa do livro ${book.name}`} loading="lazy" />,
        `${book.name} na loja Davar`,
      )}
      <div className="stack-tight">
        <h3>{link(book.name)}</h3>
        <p className="muted">{book.author}</p>
        <p>{book.summary}</p>
        {book.details.length > 0 && <ul className="book-details">{book.details.map((d) => <li key={d}>{d}</li>)}</ul>}
        {open
          ? (
            <>
              <div className="actions tight"><a className="btn gold" href={book.buyUrl} target="_blank" rel="noopener">Ver na loja Davar</a></div>
              {book.others?.length ? (
                <p className="book-others">
                  Também em:{" "}
                  {book.others.map((o, i) => (
                    <span key={o.url}>{i > 0 && ", "}<a className="link" href={o.url} target="_blank" rel="noopener">{o.store}</a></span>
                  ))}
                </p>
              ) : null}
            </>
          )
          : <p className="muted">Compras suspensas durante Shabat e Yom Tov; voltam após a havdalá.</p>}
      </div>
    </article>
  );
}
