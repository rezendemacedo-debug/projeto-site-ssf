# Arquitetura

TypeScript, Next.js (App Router), React, Drizzle ORM com libSQL/SQLite, Zod, Hebcal e CSS próprio.

## Camadas

| Pasta | Papel | Pode depender de |
| --- | --- | --- |
| `src/domain` | Regras puras: aulas, classificação, parashá, cidades, PIX, sumários | quase nada (lê `content/library`) |
| `src/content` | Textos, cursos, menu, política editorial, catálogo | `domain` |
| `src/server/db` | Esquema e conexão | – |
| `src/server/repositories` | Banco, YouTube (RSS), Sefaria, traduções | `db`, `domain`, `content` |
| `src/server/services` | Casos de uso em classes | `repositories`, `domain` |
| `src/server/http` | Sessão, validação e server actions | `services` |
| `src/server/container.ts` | Monta as dependências (só servidor) | tudo em `server` |
| `src/components` | Interface por área | `domain`, `content`, serviços puros |
| `src/app` | Páginas e API | tudo |

`HebrewCalendarService`, `LessonService` e `SefariaClient` não dependem do banco: rodam também no navegador.

## Duas versões do mesmo código

`next.config.ts` escolhe as extensões de página:

| Arquivo | Servidor | GitHub Pages |
| --- | --- | --- |
| `page.tsx` | sim | sim |
| `page.server.tsx`, `route.server.ts` | sim | não |
| `page.static.tsx`, `route.static.ts` | não | sim |

A versão estática (`NEXT_PUBLIC_STATIC=1`) não tem login, formulários nem API. Nela, a busca de aulas baixa `acervo.json` e os textos vêm do Sefaria direto do navegador. `BASE_PATH` deve prefixar todo endereço escrito à mão; `Link` e imagens importadas já fazem isso.

## Como cada parte funciona

- **Aulas:** `data/catalog.json` (gerado por `npm run catalog:sync`) mais o RSS do canal. O tema vem de `lesson-classifier.ts`: a primeira regra que casar vence.
- **Calendário:** `HebrewCalendarService` com Hebcal. O dia judaico vira no pôr do sol da cidade. `useNow` atualiza a cada minuto; `useCity` compartilha a cidade escolhida.
- **Porção da semana:** `weeklyReading` (Hebcal + `@hebcal/leyning`) dá a leitura do Shabat da semana na regra da cidade (Israel ou diáspora) e o endereço exato do Sefaria (`domain/sefaria-link.ts`). Dois toques num dia do calendário abrem `PortionWindow`, que pergunta se a pessoa quer a tradução do Google e abre o Sefaria numa janela nova do próprio navegador (o site não escolhe o navegador do aparelho). Conferido contra a API de calendário do Sefaria (105 de 106 Shabatot iguais; a diferença é Shemini Atseret em Israel, em que o Sefaria mostra a leitura da diáspora).
- **Shabat e Yom Tov:** `isSacredTime` verifica se o último evento foi acendimento (e não havdalá). Doação e compra usam São Paulo; o Kotel usa Jerusalém.
- **Biblioteca:** `data/tanakh.json` (gerado por `npm run library:sync`). `SefariaClient` só aceita edições hebraicas com licença livre.
- **Leitura em voz alta:** `HebrewReader` toca a gravação do capítulo quando existe (`content/audio.ts`: `public/audio/torah/<livro>/<capítulo>.m4a` e `.json` com o início de cada versículo); senão, usa a Web Speech API (voz `he-IL` do aparelho), um versículo por vez. As gravações saem de `scripts/audio/export-text.ts` (texto do Sefaria com `neuralHebrew`: tonicidade pelos te'amim e shva que soa) e `scripts/audio/generate.py` (Qwen3-TTS + adaptador hebraico notmax123/QwenTTS-he-1.7B + Phonikud; macOS). `domain/hebrew-reading.ts` prepara o texto falado (sem te'amim, lendo o qere, com os Nomes substituídos) e a transliteração para leitores de português. Sem voz hebraica instalada, a tela explica como instalar.
- **Tradução:** `data/translations/<livro>.json`. Só aparece se o número de versículos for igual ao do hebraico.
- **PIX:** `PixPayload` gera o BR Code com CRC; a chave está em `src/content/site.ts`.
- **Membros (servidor):** senha com scrypt, token de sessão guardado só como hash, cadastro aprovado pela administração, limite de tentativas no banco.
- **Esqueci a senha:** `/entrar/esqueci` envia um link de uso único (`PasswordResetService`, 60 minutos; o banco guarda só o hash do token). A tela responde sempre igual, exista ou não a conta; conta suspensa não recebe link. `/entrar/redefinir` troca a senha e encerra todas as sessões do membro.
- **Link de acesso (entrar sem senha):** na página Entrar, o membro aprovado pede um link por e-mail (`LoginLinkService`, 15 minutos, uso único, só o hash no banco). O link abre `/entrar/link`, que pede um toque em "Entrar" antes de abrir a sessão: leitores automáticos de e-mail não gastam o acesso.
- **Área de membros:** abas `/membros` (visão geral e aulas salvas), `/membros/perfil` e `/membros/conta` (`AccountService`: troca de senha com a senha atual, que encerra as outras sessões; `/membros/conta/dados` baixa o JSON do membro sem o hash da senha; o pedido de exclusão vai para as mensagens da administração). Perfil e pedido de exclusão respeitam a pausa de Shabat e Yom Tov também no servidor (`server/http/sacred.ts`). Com login, o topo mostra "Área de membros" no lugar de "Entrar" (cookie `ssf_logado`, só um aviso visível ao navegador; a sessão segue no cookie httpOnly).
- **Administração:** abas `/admin` (números), `/admin/membros` (busca, filtro, 50 por página; `/admin/membros/[id]` com perfil, aprovar/suspender, link de nova senha e exclusão da conta com confirmação, nunca de um administrador) e `/admin/mensagens`. Toda página e ação chama `requireAdmin()`.
- **E-mail sem spam:** o remetente (`MAIL_FROM`) tem de ser de domínio próprio da SSF com SPF, DKIM e DMARC; em produção o site recusa e-mail gratuito (`domain/mail-sender.ts`). Antes de ligar o envio, rode `npm run email:check -- endereco@dominio`.
- **Cadastro de membro:** quatro etapas em `/seja-membro` (modelo do Chabad.org, sem newsletter): 1) título, nome, sobrenome, e-mail e senha; 2) código de 6 dígitos por e-mail, válido por 15 minutos, com no máximo 5 tentativas e reenvio após 1 minuto; 3) perfil opcional; 4) botão do WhatsApp com a mensagem e os dados (`domain/membership.ts`). `MemberSignupService` guarda o hash do token da etapa (cookie `ssf_cadastro`, 2 horas) e um HMAC do código com o próprio token como chave. E-mail já confirmado recebe só um aviso, e a tela não revela se a conta existe. O envio usa a interface `Mailer`: `ResendMailer` com `RESEND_API_KEY` e `MAIL_FROM`; sem eles, o e-mail aparece no terminal em desenvolvimento e o cadastro avisa a falha em produção. Na versão estática, `/seja-membro` tem o mesmo formulário, sem senha nem código, enviado direto pelo WhatsApp.
- **Instalação e offline:** `manifest.ts` e `public/sw.js`, que usa a rede primeiro. Ao mudar a estratégia, troque o nome do cache.
- **Aparência:** cores e fontes em `src/styles/tokens.css`. `Noto Serif Hebrew` é usada nos textos por suportar os te'amim.

## Qualidade

`npm run check` roda ESLint (`eslint.config.mjs`, regras do Next e do React Compiler), `tsc`, Vitest e as duas compilações; a CI (`ci.yml`) faz o mesmo em cada push e pull request. Valores dependentes da hora vêm de `BUILT_AT` (`src/content/build-info.ts`) e são atualizados no navegador por `useNow`.

## Publicação

`.github/workflows/ci.yml` testa e compila. `pages.yml` publica a cada push na `main` e a cada 6 horas. Para a versão com servidor, há `Dockerfile` (volume em `/data`) ou Vercel com Turso; veja o README.

## Cuidados conhecidos

- O Sefaria responde 429 a muitas consultas seguidas.
- `Map.groupBy` falha em aparelhos antigos; no navegador use `domain/group-by.ts`.
- Datas do Hebcal são civis: formate sem `timeZone`; horários, sempre com o `tz` da cidade.
- Os arquivos CSS são globais; confira as outras páginas ao mudar uma classe comum.

## Cloudflare Workers

- `npm run cf:build` gera o Worker (`@opennextjs/cloudflare`); `npm run cf:deploy` aplica as migrações no D1 e publica. O build recusa rodar com `.env` na pasta, porque o adaptador embutiria os valores no Worker (`scripts/cf-guard.ts`).
- Banco: `src/server/db/driver.ts` (libSQL, Mac e testes) e `driver.cloudflare.ts` (D1, binding `DB`), trocados por `turbopack.resolveAlias` quando `CLOUDFLARE=1`.
- Configuração em `wrangler.jsonc` (`vars`: `SITE_URL`, `ADMIN_EMAIL`); segredos (`RESEND_API_KEY`, `MAIL_FROM`) com `wrangler secret put`. Páginas prontas no KV (`open-next.config.ts`).
- No ar em https://sinagoga-sem-fronteiras.sinagoga-sem-fronteiras.workers.dev (D1 `ssf` na região ENAM, a mais próxima do Brasil). `src/proxy.server.ts` leva http:// para https://. Publicar: `CLOUDFLARE_ACCOUNT_ID=… npm run cf:deploy` com o `.env` fora da pasta.
- Administrador no D1: `ADMIN_NAME=… ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run cf:admin -- --remote` (o hash é feito no Mac).
