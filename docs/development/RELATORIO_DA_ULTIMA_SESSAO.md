# Relatório da última sessão

**02/12/2026 · Thread "Deixar cada partida diferente e imprevisível"** · branch `claude/project-thread-em8x9q`

## Pedido do Tales
"o jogo tem q ser randomico pra ser legal, tipo ter uma base de coisas que pode acontecer (quanto mais melhor) e os personagens e eventos nao serem os mesmos. tem q ser dinamico, como o rimworld". Aprovou o plano em 3 PRs: (1) baralho de acontecimentos + narrador; (2) gente sorteada que volta e lembra; (3) mais acontecimentos encadeados.

## O que foi feito (PR 1, PROPOSTA nos números e textos)
- `src/data/eventos.ts`: 47 acontecimentos (bons, ruins e mistos), 10 deles continuações de outros. Cada um só aparece onde e quando faz sentido.
- `src/engine/systems/eventos.ts`: o narrador. Uns 15 acontecimentos por ano; com o reino em crise ou logo depois de um golpe, só vem coisa boa ou mista; desastres mandam sinal antes, e preparar deixa só 30% do golpe; riscos com chance em % que sobe com a habilidade do soberano; pesos embaralhados pela semente; quem traz a notícia tem nome e gênero sorteados.
- O resultado dos riscos aparece no cartão dos testes (`showCheck`) e vai para a Crônica. Retrato de mulher quando quem fala é mulher (`Dispatch.female`).
- Spec: `docs/systems/acontecimentos.md`. Decisão técnica: ADR-0015. Ferramenta: `tools/narrador.ts`.

## O que foi testado
- `npm run typecheck`, `npm test` (178 testes passando, 9 novos em `tests/eventos.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Jogando na tela até achar 6 acontecimentos: cartões, risco com dado (Peso da Coroa 48%, conseguiu) e Crônica.
- `tests/engine.test.ts` (seca → preço) passou a calar o narrador, porque um acontecimento mexia nos estoques de um lado só.

## O que ainda não está bom
- Depois de responder um acontecimento, o aviso diz só "Assinado: Responder pessoalmente." (é o mesmo de todos os gestos; o thread "Mostrar a reação na hora das escolhas" está mudando esse momento).
- Quem traz a notícia tem nome, mas não volta nem lembra. É o PR 2.
