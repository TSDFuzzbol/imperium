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

## A corte lembra o que você fez (08/12/2026, PROPOSTA)
- `src/data/eventos-corte.ts`: cada uma das 12 pessoas do elenco tem um acontecimento quando gosta muito do soberano (estima 6 ou mais) e outro quando guarda mágoa (−6 ou menos). O motivo é a lembrança que mais pesa nela, e o cartão diz qual foi ("Porque você esqueceu o aniversário dela"). Quem foi embora da corte não puxa história; quem ocupa um cargo no castelo sai da terra dele (Ulric no Conselho não pede baixa em Rhovan; os homens dele escrevem para o castelo).
- Forasteiros também puxam histórias (5): o grato briga na taverna pelo nome do rei, o magoado devolve a chave do quarto, a Dama Vaelmont humilha quem tem a confiança do rei, e quem foi mandado embora ou partiu magoado pode voltar meses depois (a coroa pode acolher de novo: `acolher` põe o forasteiro de volta na corte). Nesses, quem fala é o próprio forasteiro: `Motivo.quem` leva nome, ofício e rosto, e `forasteiro: [label, peso]` grava na memória dele.
- **Teto da memória no sorteio** (`MOTIVO_TETO = 0,45`, PROPOSTA): com muita gente lembrando ao mesmo tempo, os acontecimentos da memória dividem no máximo 45% do peso do tom sorteado. Sem isso, num jogo em que o soberano ignora todo mundo, a corte magoada engolia o baralho (só 42 de 68 acontecimentos comuns apareciam em seis partidas de dois anos; com o teto, 52).

## O passado volta mais vezes (08/12/2026, PROPOSTA)
- `src/data/eventos-passado.ts`: cada um dos 9 passados virou uma história em três capítulos. O primeiro é o de sempre; cada resposta dele leva a um segundo capítulo diferente, 4 a 8 meses depois (o risco também: deu certo leva a um caminho, deu errado a outro); o segundo leva a um fecho, 7 a 13 meses depois.
- As continuações do passado carregam a faixa "Do seu passado" com `porque`, que diz o que mudou ("Você acertou as contas do pão com Mestre Gil").
- `nomeFixo`: Rui e Mestre Gil aparecem com o próprio nome no cartão (antes Rui aparecia com um nome sorteado). `outraPessoa`: o capítulo é trazido por outra pessoa (o coveiro, o aprendiz, o bispo novo).

## Também na sala: a corte assiste (11/12/2026, PROPOSTA)
Pedido do Tales: "pode ja fazer os eventos usarem a memoria da corte". Os acontecimentos comuns do baralho chegam com gente de fora (nome sorteado); agora alguém da corte pode estar na sala vendo. Código em `src/engine/systems/apartes.ts`, frases em `src/data/apartes.ts`.
- **Quem aparece:** a pessoa do elenco que tem a ver com o assunto e sente algo forte pelo soberano. "Ter a ver" (`toque`): a província é a dela (+2), alguma resposta mexe com o grupo dela (+3), ou o assunto é do ofício dela (+2: soldados e moral para Ulric, grão para Isaura e Bento, dinheiro grosso para Otaviano, casas nobres para a Dama Vaelmont, o povo para a rede dos de baixo…). Precisa de toque 2 ou mais e estima 4 ou mais, para cima ou para baixo. Vence a maior nota toque × |estima|, sem sorteio. Quem é o próprio assunto do acontecimento, foi embora ou está preso numa trama não assiste. Não entra nos acontecimentos que já nasceram da memória (já têm o porquê).
- **Como fala:** um gesto e uma frase da voz dela, de gratidão ou de mágoa (12 de cada por pessoa: 4 em `src/data/apartes.ts` e 8 em `src/data/apartes-mais.ts`, 11/12/2026). A frase mostra o que ela sente pelo que você já fez, nunca o que cada resposta vai causar (ADR-0017). O cartão mostra a estima em palavras e "Lembra:" com a lembrança que mais pesa nesse sentimento.
- **O que lembra depois:** a resposta mexe na estima dela conforme ajude ou atrapalhe o que ela quer (grupo dela, povo da terra dela, soldados, grão, cofre), de −3 a +3, com Fio ("Viu a sua resposta a …"). A reação na hora diz "Ulric Daskar, que assistia, gostou do que viu". Resposta que não toca o que ela quer não mexe em nada.
- **Sem repetir:** cada frase aparece uma vez na partida (`narrador.apartesDitos`); quem esgotou as frases de um humor fica calado. A mesma pessoa descansa 45 dias entre um acontecimento e outro (`narrador.apartes`).
- Medido (`npx tsx tools/medir-memoria.ts 1080 3 7 11`): alguém da corte assiste a 31–34 de 67–75 acontecimentos em três anos, com as 12 pessoas aparecendo.
- Capturas: `npx tsx tools/aparte-save.ts 4 ma > /tmp/aparte.json && node tools/shot-aparte.cjs /tmp/aparte.json`.

## Ainda falta
- O narrador não tem "personalidade" escolhível (no RimWorld há três). Ideia para depois.
