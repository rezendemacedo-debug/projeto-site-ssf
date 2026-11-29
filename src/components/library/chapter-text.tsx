import type { Translation } from "@/server/repositories/translation-repository";
import type { SefariaText } from "@/server/repositories/sefaria-client";
import { HebrewReader } from "./hebrew-reader";

/** Mostra a tradução só se ela cobrir exatamente os mesmos versículos do hebraico. */
export function ChapterText({ text, translation: candidate, audio }: { text: SefariaText | null; translation: Translation | null; audio?: string }) {
  if (!text) return <p className="notice">Não foi possível carregar este texto agora. Tente novamente em alguns minutos.</p>;
  const translation = candidate?.verses.length === text.verses.length ? candidate : null;
  return (
          <>
            {!translation && <p className="muted">A tradução em português deste capítulo ainda está em preparação.</p>}
            <HebrewReader verses={text.verses} translation={translation?.verses ?? null} audio={audio} />
            {translation && <p className="sources">Tradução: {translation.translator}. {translation.license}. Aprovação: {translation.approvedBy}.</p>}
            <p className="sources">Edição: {text.edition} ({text.license}). Texto fornecido pelo <a className="link" href={`${text.url}`} target="_blank" rel="noopener">Sefaria</a>, com comentários e traduções na página original.</p>
          </>
  );
}
