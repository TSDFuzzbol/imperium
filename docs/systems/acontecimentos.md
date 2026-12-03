# Acontecimentos e o narrador

**Estado:** direção CONFIRMADA pelo Tales em 02/12/2026 ("o jogo tem q ser randomico... uma base de coisas que pode acontecer (quanto mais melhor)... dinamico, como o rimworld"; aprovou o plano em 3 PRs). Regras, números e textos: **PROPOSTA**.
**Código:** `src/data/eventos.ts` (o baralho), `src/engine/systems/eventos.ts` (o narrador). **Testes:** `tests/eventos.test.ts`.

## O que é
Um baralho de acontecimentos (86 depois do PR 3: 68 escolhidos pelo narrador e 18 continuações, algumas em cadeias de três passos, como furto do tesouro → pista → ladrão) e um narrador que decide, toda semana, se acontece alguma coisa e de que tom. Cada acontecimento chega à sala do trono como uma audiência normal, trazido por alguém com nome sorteado, e cada resposta mexe no estado do mundo (cofre, celeiro, estoques da província, humor do povo, grupos, guarnição, rival, elenco) e deixa um Fio.

## O narrador (PROPOSTA)
- Começa depois das 3 primeiras semanas. Entre dois acontecimentos, no mínimo 7 dias.
- Chance por semana: 30% logo depois de um acontecimento, subindo 10 pontos por semana de calmaria, até 85%. Dá uns 22 acontecimentos por ano (era ~15 até 03/12/2026).
- **Tom:** bom, misto ou ruim. A tensão do reino (fome, crises abertas, degrau do rival, cofre abaixo de 5.000, motins, golpes recentes) pesa:
  - com tensão alta, ou menos de 35 dias desde o último golpe, **não vem golpe**;
  - quanto maior a tensão, mais chance de coisa boa.
- A calmaria depois de um golpe conta do dia em que ele cai, não do aviso.
- **Cada partida é diferente:** o peso de cada acontecimento é multiplicado por um valor entre 0,4 e 1,8 tirado da semente; quem traz a notícia tem nome e gênero sorteados (40 prenomes, 20 apelidos); a província é sorteada entre as que fazem sentido.
- Sorteios num fluxo próprio (`w.rngEv`): o narrador não muda clima, colheita nem rival. Mesma semente e mesmas respostas = mesma história.

## Regras do baralho
- `onde` e `quando`: só acontece onde faz sentido (mina em Dornhelm, porto em Altamar, fome onde há fome, fartura onde sobra grão, desertores na fronteira do rival da partida).
- `meses`: gafanhoto no verão, inverno duro no inverno, colheita farta na colheita.
- `unico`: no máximo uma vez por partida (cometa, veio de prata, ruína antiga). `pausa`: dias até poder voltar (padrão 240).
- **Desastre anunciado** (`sinal` + `golpe`): primeiro chega o aviso, com 10 a 30 dias de prazo e respostas para preparar. Preparado, o golpe chega com 30% da força. Sem preparo, inteiro. Sempre há uma resposta de graça.
- **Risco**: algumas respostas dependem da sorte. A chance aparece no botão, em %, e sobe 7 pontos por ponto de habilidade do soberano acima de 3 (Aço para caçar a fera, Teia para achar o incendiário, Língua de Prata com a embaixadora...). O resultado aparece no mesmo cartão dos testes de habilidade e vai para a Crônica.
- **Continuações** (`segue`): algumas respostas abrem outro acontecimento meses depois, na mesma província (a mina dá lingotes, a menina prodígio cresce e acha erro nas contas, o bandido ignorado vira lenda, os mercenários recusados vão para o rival).
- Punição dosada (regra do Tales): nenhum acontecimento acaba a partida; mortes de povo são pequenas e raras (febre, inverno), e sempre há saída.

## Onde mexer
- Novo acontecimento: só dados em `src/data/eventos.ts`. O teste do baralho confere ids, saídas de graça, continuações e textos sem marcas sobrando em todas as províncias e com todos os rivais.
- Papel com gênero: `'Lavrador de {prov}|Lavradora de {prov}'`; quando o texto já diz, `genero: 'f'` ou `'m'`.
- Calibração: constantes no topo de `src/engine/systems/eventos.ts`.
- Ver o que o narrador fez: `npx tsx tools/narrador.ts 3 7 11 2` (sementes e anos).

## Cadeias
- Uma resposta pode marcar `segue: {id, dias}`: a continuação chega naquela janela de dias, na mesma província. Continuações têm `cadeia: true` e o narrador nunca as sorteia sozinho.
- Algumas continuações são trazidas por outra pessoa (lista `NOVA_PESSOA` no narrador): a pista do furto vem da capitã da guarda, não do escrivão.
- `corte-estrangeiros` só aparece com dois ou mais forasteiros na corte (liga os acontecimentos ao PR 2).

## Acontecimentos da memória (03/12/2026)
- Ver `docs/systems/inicio.md`: 32 acontecimentos novos (`src/data/eventos-memoria.ts`) que só entram no baralho quando o mundo lembra de alguma coisa (escolhas, gente do elenco, passado do soberano, começo da partida), pesam 4× mais e mostram o porquê no cartão.

## Ainda falta
- Os acontecimentos ainda não leem a memória dos forasteiros (um forasteiro magoado poderia causar um acontecimento).
- O narrador não tem "personalidade" escolhível (no RimWorld há três). Ideia para depois.
