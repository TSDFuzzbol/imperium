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

## Depois: PR 2, forasteiros (mesma branch, depois do merge do #44)
- `src/data/forasteiros.ts` e `src/engine/systems/forasteiros.ts`: seis forasteiros por partida, montados de peças (ofício com serviço mensal, mania, bordão, origem, ambição em três pedidos, segredo que o Pardal descobre). Lembram de tudo; com estima -10 vão embora; quem não é recebido duas vezes desiste.
- Bloco "Forasteiros na corte" no Salão, com retrato, mania, o que fazem e como estão com o soberano.
- Testado: 185 testes (7 novos em `tests/forasteiros.test.ts`), auditoria sem alertas, teste do macaco nas sementes 3, 7 e 11, e jogando na tela até quatro forasteiros chegarem.
- Mudou um teste: `tests/crises.test.ts` (ver PENDENCIAS.md, seção do fim). Não está bom ainda: forasteiro não tem conversa a sós, e o retrato é o genérico do ofício.

## Depois: PR 3, mais acontecimentos (mesma branch, depois do merge do #45)
- 39 acontecimentos novos: agora são 86 (68 sorteáveis e 18 continuações). Cadeias de até três passos (furto do tesouro → pista → ladrão; carta anônima → verdade; greve → volta; refugiados → ficam; poeta → sátira; mel → fama). Um deles só aparece com dois ou mais forasteiros na corte.
- **Bug do motor achado e corrigido:** todos os mundos usavam o mesmo objeto de soberano (`DEFAULT_SOVEREIGN`). Mexer nas habilidades de um mundo mudava o próximo mundo criado (quebra da regra 3, nada de estado escondido). Agora `createWorld` faz uma cópia. Teste novo cobre isso.
- `tests/filhos.test.ts` passou a calar o narrador: um granizo no ano 1 mudava quando o bebê vinha, e o cofre de um reino parado (sem ninguém jogando) já estava vazio no ano 3.
- Testado: 188 testes (187 passando, 1 TODO antigo), build, auditoria sem alertas, teste do macaco nas sementes 3, 7 e 11 sem erros.
- Não está bom ainda: os acontecimentos não leem a memória de quem está na corte. Um reino parado esvazia o cofre em uns 3 anos (isso já era assim antes; vale olhar a economia).
