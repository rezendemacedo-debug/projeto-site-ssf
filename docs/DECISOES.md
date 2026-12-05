# Decisões do projeto

Registro do que foi decidido até 25/11/2026 e por quê. Ao mudar uma decisão, atualize este arquivo no mesmo pull request.

| Tema | Decisão | Motivo |
| --- | --- | --- |
| Objetivo | Trazer membros e alunos de Torá | Foco da sinagoga |
| Base de conteúdo | minhasinagoga.com | Site oficial da SSF |
| Autoridade | Tudo deve poder ser aprovado por um Beit Din ortodoxo de Israel | Pedido da direção |
| Aparência | Sinagoga ortodoxa de Jerusalém: pedra, madeira, azul do parochet, dourado | A primeira versão, escura, parecia site de tecnologia |
| Símbolos | Sem cúpulas nem estrela de quatro pontas; Tábuas quadradas (Bava Batra 14a) | Evitar associação com outras religiões |
| Navegação | Menos cliques: menu sempre visível, calendário aberto, ações nos cartões | Não deixar o visitante perdido |
| Língua | Português do Brasil, hebraico como complemento | Público brasileiro |
| Abertura | "Quero ser membro", "Estudar Torá ao vivo" (WhatsApp) e Porção Semanal em destaque | Foco da sinagoga |
| Topo | Botão Doação/Tzedaká com aviso em itálico sobre Shabat e Yom Tov | Pedido da direção |
| Biblioteca | Só a seção Tanach do Sefaria, em hebraico, com edições de licença livre | Pedido da direção e direitos autorais |
| Comentários modernos | Só link externo | Aguardam orientação rabínica |
| Tradução | Duas colunas sem linha; poucos capítulos provisórios, marcados como pendentes | Não há tradução ortodoxa licenciada |
| Cursos | Link oficial de venda, sem copiar preços. Artes do site oficial só nas que não têm preço impresso (Hebraico, Festas, Parashá, Valores) | Preços variam por promoção; decisão do usuário em 05/12/2026 |
| Vídeos de música | Ocultos | Questão de kol ishá, a decidir |
| Canal Lady Law | Entram só as aulas do Rav Ventura (título com "Ventura", 10 minutos ou mais); músicas, política e vídeos curtos ficam fora | Pedido do usuário em 05/12/2026; kol ishá e foco em Torá |
| Cabalá | Só noções introdutórias | Cuidado com o tema |
| Título da abertura | "Sinagoga Central", subtítulo em itálico "Tradição Ortodoxa" | Pedido do usuário em 25/11/2026 |
| Porção no Sefaria | Janela nova do navegador no trecho exato; tradução do Google só se a pessoa pedir, com aviso de que não tem revisão rabínica | Pedido do usuário; tradução automática não é revisada |
| Padrões de engenharia | ESLint (regras do Next), EditorConfig, Node 24 em `.nvmrc`, `npm run check`, modelos de PR e issue, CODEOWNERS, Dependabot mensal | Entrada de dois desenvolvedores sênior |
| Nomes | Código, arquivos e pastas internas em inglês; endereços das páginas em português | Padrão técnico sem quebrar links divulgados |
| Cadastro de membro | Em etapas como no Chabad.org, sem newsletter; código por e-mail de 15 minutos; ao final, WhatsApp com os dados e a pergunta sobre NEFESH/NESHAMÁ; perguntas pessoais opcionais | Pedido do usuário em 26/11/2026; menos desistência e menos dados obrigatórios (LGPD) |
| Nome divino em português | "Deus" em todo o site (textos, traduções, títulos de vídeos e guias), não "D'us" | Pedido do Rabino Ventura em 27/11/2026 |
| Leitura em voz alta | Botão "Ouvir em hebraico" no Tanach, com versículo destacado e pronúncia em letras latinas opcional. Na Torá, áudio na voz do Rabino Ventura, com autorização dele (29/11/2026), recriada por voz neural (Qwen3-TTS com adaptador hebraico, licenças Apache; clonagem pelo timbre a partir de ~30 s dele lendo o Shemá, sem o Nome; método da amostra F3 aprovado pelo usuário), gerada por trechos em `public/audio/torah/`; nos demais livros, a voz hebraica do aparelho. Na voz e na pronúncia escrita, o Tetragrama vira Hashem (ou Elohim), Elohim é lido como está escrito (pronúncia de Jerusalém, com o resh uvular ʁ), Shaddai vira Shakai e Yah vira Kah | Pedido do usuário em 29/11/2026, para ajudar judeus de língua portuguesa; o Tetragrama não pode ser pronunciado. Elokim → Elohim também a pedido do usuário em 29/11/2026, pendente de revisão rabínica |
| Transliteração e tabela do Tanach | Tabela # · hebraico · transliteração · português. Transliteração na convenção dos sidurim e materiais judaicos brasileiros (Chabad em português, CIP, Revista Morashá): ch para ח e כ raspado (não o j espanhol), ts para צ, ss entre vogais, acento na sílaba tônica pelos te'amim (ê e ô fechados; á, í, ú), sem apóstrofo no álef e no áyin | Pedido do usuário e do Rabino em 29/11/2026: "a transliteração que nós, falantes de português, falamos"; o estilo de shalomhaverim.org (com j) foi recusado |
| Menu | "Biblioteca" passou a se chamar "Tanach" (endereço `/biblioteca` mantido) | Pedido do usuário em 29/11/2026 |
| Loja | Página `/loja` com "Livros do Rav". Só a Davar Artigos Judaicos (loja do filho do Rav, que vende todas as obras dele), com a logo dela; outras lojas e editoras não aparecem. Sem copiar preços; links suspensos em Shabat e Yom Tov | Pedido do usuário em 29/11/2026 |
| Funções de membros | Refazer neste código, por fases, as funções do sistema do Rodrigo (login, área de membros, cursos, agenda, administração); pagamentos só com a direção | Decisão do usuário em 05/12/2026: um só código, com testes e as regras do projeto |
| E-mail | Remetente só de domínio próprio da SSF, com SPF, DKIM e DMARC; e-mail gratuito é recusado em produção | No sistema do Rodrigo a recuperação de senha caía no spam (domínio sem SPF e com DMARC em quarentena) |
| Hospedagem | GitHub Pages para o site público; site completo (login, membros, administração) no Cloudflare Workers + D1, plano Workers Paid, começando em workers.dev | Decisão do usuário em 05/12/2026; o cálculo de senha não cabe nos 10 ms do plano grátis |
| Administrador | Somente o e-mail do Rav (ADMIN_EMAIL); com ele entra como membro e administrador | Decisão do usuário em 05/12/2026 |
| Aplicativo | Site instalável (PWA) | Um só código para Android, iOS e tablets |

## Etapas

1. Análise do site oficial, de referências e do canal do YouTube; plataforma inicial (`6734e14`).
2. Versão estática e GitHub Pages (`1e8d45a`).
3. Aparência de Jerusalém, cursos, Tanach e leitura em duas colunas (`f2c3564`).
4. Cidade na parashá (`0d708d1`) e publicação em duas etapas (`ff7757c`).
5. Porção Semanal em destaque e termos em português (`caa857e`).
6. Calendário aberto e menos cliques (`67eb40a`).
7. README para colaboradores (`11bc44d`) e botão de estudo ao vivo (`d6b416c`).
8. Doação no topo (`c9e7a1c`, `d168532`).
9. Instalação em celulares e tablets, com modo offline (`3613a3e`).
10. Porção da semana no Sefaria por dois toques no calendário e novo título da abertura.
11. Padrões de engenharia para os colaboradores; guias publicados no repositório.
12. Cadastro de membro em etapas, com código por e-mail (versão com servidor) e envio pelo WhatsApp.
