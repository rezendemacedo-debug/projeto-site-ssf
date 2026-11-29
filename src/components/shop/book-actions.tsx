"use client";

import { useSacredTime } from "@/components/ui/use-sacred-time";
import type { Book } from "@/content/shop";

/** Botão de compra, suspenso em Shabat e Yom Tov como as demais compras do site. */
export function BookActions({ book }: { book: Book }) {
  const sacred = useSacredTime();
  if (sacred === null) return null;
  if (sacred) return <p className="muted">Compras suspensas durante Shabat e Yom Tov; voltam após a havdalá.</p>;
  return (
    <div className="actions tight">
      <a className="btn gold" href={book.buyUrl} target="_blank" rel="noopener">Comprar na Davar</a>
    </div>
  );
}
