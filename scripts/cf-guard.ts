/**
 * O adaptador do Cloudflare embute no Worker os valores dos arquivos .env da pasta.
 * Segredos e endereços locais não podem ir para produção: o build só roda sem esses arquivos.
 * Configuração de produção: "vars" no wrangler.jsonc e segredos com "wrangler secret put".
 */
import { existsSync } from "node:fs";

const found = [".env", ".env.local", ".env.production", ".env.production.local"].filter((f) => existsSync(f));
if (found.length) {
  console.error(`Build do Cloudflare recusado: ${found.join(", ")} seria embutido no site publicado.`);
  console.error("Rode o build numa cópia limpa (CI) ou mova o arquivo temporariamente.");
  process.exit(1);
}
