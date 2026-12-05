# Próximos passos

Escolha um item, abra uma issue dizendo que vai trabalhar nele e siga o [guia](../CONTRIBUTING.md).

## Dependem da direção ou de rabinos

- [ ] Revisão rabínica dos textos, dicionário, Cabalá e cursos
- [ ] Tradução do Tanach: licenciar edição ortodoxa ou revisar a provisória
- [ ] Autorização para as câmeras do Kotel
- [ ] Confirmação dos horários das aulas ao vivo e dos links de venda
- [ ] Orientação sobre vídeos de música, comentários modernos e uso de IA
- [ ] Licença do código (hoje não há arquivo LICENSE)

## Conteúdo

- [ ] Revisar títulos, temas e capas dos vídeos; 331 estão em "Outros temas"
- [ ] Explicação curta dos termos hebraicos na interface
- [ ] Mais cidades no calendário

## Funções de membros (modelo: sistema do Rodrigo, refeito neste código)

Decisão de 05/12/2026: trazer para este site as funções que o Rodrigo fez (ssf.limkor.com.br), uma fase por vez, com testes. Só funcionam na versão com servidor.

- [x] Fase 1 — Entrada: esqueci a senha por link de uso único; remetente de e-mail com domínio próprio (`npm run email:check`)
- [x] Fase 1b — Link de acesso por e-mail, para entrar sem senha (05/12/2026)
- [x] Fase 2 — Área do membro com abas: visão geral, perfil editável, minha conta (trocar senha, baixar meus dados, pedir exclusão pela LGPD) (05/12/2026)
- [ ] Fase 2b — Sequência de estudo e aulas recomendadas
- [ ] Fase 3 — Cursos de membros: aulas liberadas por curso, progresso, quiz e dúvidas ao professor
- [ ] Fase 4 — Agenda de encontros com confirmação de presença e lembrete por e-mail; pedido de conversa com o Rav
- [ ] Fase 5 — Estudo do dia publicado pela administração, com aviso opcional por e-mail
- [x] Fase 6a — Administração: abas Visão geral (números), Membros (busca, filtro, páginas, perfil, aprovar/suspender, link de nova senha, apagar conta com confirmação) e Mensagens (não lidas)
- [x] Fase 6b — Administração no modelo do painel do Rodrigo: menu lateral com as 14 seções; Visão (fichas, membros, mensagens, ações rápidas, atividade), Inscrições (fichas e LGPD) e Cadastrar membro
- [x] Área de membros no modelo do Rodrigo: menu lateral; Hoje (parashá, velas e havdalá, zmanim da cidade do membro, Tehilim do dia, pergunta ao Rav, instalar app), Luach, Cursos, Transmissões, Minha conta, Meu perfil, Aulas salvas; Estudo do dia, Siddur e Biblioteca mostram o que falta
- [x] Estudo do dia (publicação, áudios, leituras de 7 dias), Biblioteca (PDFs), Encontros (RSVP e endereço protegido), Consultas (consentimento LGPD art. 11), Site (avisos da página inicial), Config (situação do site)
- [x] Cursos com aulas no site (vídeo, PDF, acesso liberado pela administração, progresso) e Sidur online com aprovação do Rav
- [ ] Finanças: depende da decisão da direção sobre o meio de pagamento (fase 7)
- [ ] Fase 7 — Contribuições, extrato e recibos (PIX/Asaas): **só com confirmação da direção**
- [ ] Sidur on-line: precisa de decisão sobre texto com licença e revisão rabínica
- [ ] Domínio próprio da SSF para e-mail (SPF, DKIM e DMARC) e hospedagem com servidor

## Engenharia

- [ ] Testar em aparelhos físicos e no Safari
- [ ] Testes de interface automatizados (Playwright) e de acessibilidade
- [ ] Publicar a versão com servidor: hospedagem (Vercel ou Docker), banco oficial (Turso/libSQL, `DATABASE_URL`) e provedor de e-mail (`RESEND_API_KEY`, `MAIL_FROM` com domínio da SSF verificado). Com isso o cadastro com código por e-mail entra no ar.
- [x] Recuperação de senha por e-mail (05/12/2026)
- [ ] Paginação na administração
- [ ] Sincronização automática do acervo do YouTube
- [ ] Melhorar o classificador de aulas, com testes
- [ ] Avaliar o Dicta para vocalização (termos de uso e decisão rabínica)
- [ ] Avaliar publicação na App Store e no Google Play
