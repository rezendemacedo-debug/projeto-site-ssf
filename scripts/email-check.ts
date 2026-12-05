/**
 * Confere se o domínio do remetente está pronto para os e-mails não caírem no spam:
 * `npm run email:check -- contato@dominio-da-ssf.com.br` (ou MAIL_FROM no ambiente).
 * Verifica SPF, DKIM do Resend e DMARC no DNS. Termina com código 1 se faltar algo.
 */
import { resolveTxt } from "node:dns/promises";
import { senderDomain, senderProblem } from "../src/domain/mail-sender";

const from = process.argv[2] ?? process.env.MAIL_FROM ?? "";
const domain = senderDomain(from);
const results: { ok: boolean; check: string; detail: string }[] = [];

async function txt(name: string) {
  try {
    return (await resolveTxt(name)).map((parts) => parts.join(""));
  } catch {
    return [];
  }
}

const problem = senderProblem(from);
results.push({ ok: !problem, check: "Remetente com domínio próprio", detail: problem ?? from });

if (domain && !problem) {
  // O Resend envia pelo subdomínio "send" (SPF e retorno) e assina com a chave em resend._domainkey.
  const spf = [...(await txt(`send.${domain}`)), ...(await txt(domain))].filter((r) => r.startsWith("v=spf1"));
  results.push({ ok: spf.some((r) => r.includes("amazonses.com")), check: "SPF autoriza o provedor (Resend)", detail: spf.join(" | ") || "nenhum registro SPF" });
  const dkim = await txt(`resend._domainkey.${domain}`);
  results.push({ ok: dkim.some((r) => r.includes("p=")), check: "DKIM do Resend publicado", detail: dkim.length ? "resend._domainkey encontrado" : "falta resend._domainkey" });
  const dmarc = (await txt(`_dmarc.${domain}`)).find((r) => r.startsWith("v=DMARC1"));
  results.push({ ok: !!dmarc, check: "DMARC publicado", detail: dmarc ?? "falta _dmarc (comece com v=DMARC1; p=none; e suba para quarantine depois de conferir)" });
}

for (const r of results) console.log(`${r.ok ? "ok  " : "FALTA"} ${r.check}: ${r.detail}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} item(ns) a corrigir no DNS antes de ligar o envio.` : "\nDomínio pronto para enviar e-mails.");
process.exit(failed ? 1 : 0);
