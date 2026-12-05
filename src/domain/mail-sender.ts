/**
 * Remetente dos e-mails do site. Para não cair no spam, o endereço precisa ser de um domínio
 * próprio da SSF, com SPF, DKIM e DMARC configurados no provedor (veja `npm run email:check`).
 * Gmail, Hotmail e outros gratuitos não autorizam o provedor a enviar em nome deles: o DMARC
 * falha e a mensagem vai para o spam ou é recusada.
 */
const FREE_PROVIDERS = new Set([
  "gmail.com", "googlemail.com", "hotmail.com", "hotmail.com.br", "outlook.com", "outlook.com.br", "live.com",
  "msn.com", "yahoo.com", "yahoo.com.br", "icloud.com", "me.com", "uol.com.br", "bol.com.br", "terra.com.br",
  "ig.com.br", "globo.com", "globomail.com", "proton.me", "protonmail.com", "aol.com", "zoho.com",
]);

/** Domínio do endereço, aceitando também o formato `Nome <endereco@dominio>`. */
export function senderDomain(from: string) {
  const address = from.match(/<([^>]+)>/)?.[1] ?? from;
  return address.trim().toLowerCase().split("@")[1] ?? "";
}

/** Motivo para recusar o remetente, ou null se ele pode ser usado. */
export function senderProblem(from: string): string | null {
  const domain = senderDomain(from);
  if (!domain || !domain.includes(".")) return "MAIL_FROM precisa ser um endereço de e-mail válido.";
  if (FREE_PROVIDERS.has(domain)) return `MAIL_FROM usa ${domain}, um e-mail gratuito: as mensagens cairiam no spam. Use um domínio da SSF verificado no provedor.`;
  return null;
}
