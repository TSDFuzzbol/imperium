# Tramas da corte com rosto

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026; a versão com rostos e pistas foi pedida em 08/12/2026 ("pode fazer todas"). Regras, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/tramas.test.ts`).
- **Código:** regras em `src/engine/systems/tramas.ts`; textos em `src/data/tramas.ts`; cartão "Algo se trama no castelo" no Salão (`tramaBlock` em `src/ui/app.ts`); investigação, conversa a sós e "Mandar prender um suspeito" em `src/engine/systems/agenda.ts`; pistas das cenas disfarçadas em `src/engine/systems/cenas.ts`.
- **Regras do Tales que valem aqui:** imersão, as opções não dizem antes o que vai acontecer (ADR-0017); punição bem dosada, todo risco anunciado, com saída e com troco; nada estraga a partida de surpresa; nenhum caso se repete igual na partida.

## Como nasce
| O quê | Como |
|---|---|
| Quem lidera | Dama Vaelmont, Duque Vhalmar (com a casa na corte), Lisandro, Otaviano ou Madre Clemência. Todos podem ser chamados a sós: a saída existe sempre. |
| Por mágoa | Estima −12 ou menos: 30% por mês (começa pelo mais magoado). |
| Por ambição | Estima +4 ou menos e um motivo no mundo: a Dama vê gente de baixo (ou ninguém) no cargo de primeiro-ministro; Otaviano perdeu o tesouro; a Liga ou a Ordem andam maltratadas (aceitação abaixo de −10; a Madre também, sem unção depois de um ano); o duque viu a coroa pagar ou fazer trégua com o rival. 12% por mês. |
| Por inveja | Depois do primeiro ano, mesmo com o soberano querido: 4% por mês, qualquer um dos cinco (Tales aceitou em 09/12/2026, "pode ser"). Prefere tomar um cargo. Dizendo sim a tudo, dá 0 ou 1 trama em 3 anos. |
| Quando não nasce | Nos primeiros 150 dias do reinado, com outra trama aberta e até 120 dias depois da última. |
| Objetivo | Cofre, cargo, rival, panfletos ou ceia, pela preferência de cada líder. O mesmo líder nunca repete o mesmo objetivo na partida, e um objetivo que ainda não aconteceu vem antes. |
| Cúmplices | Um ou dois: gente do castelo que anda magoada (estima 0 ou menos), forasteiros ou gente nova com cargo que não gosta do soberano. Se ninguém topar (ou às vezes, junto), entra um criado com nome e ofício sorteados. |
| O inocente | Cada trama escolhe alguém próximo do soberano para incriminar. |

## Como o soberano descobre
Quatro etapas de umas 4 semanas (Sussurro, Recrutar, Preparar, Agir). O cartão mostra só o ar do castelo, que fica mais pesado a cada etapa; não há prazo nem barra. Uma vez por semana pode chegar uma pista:

| Pista | De onde | Verdade? |
|---|---|---|
| Rede de confiança | Alguém do elenco com estima +8 ou mais (ou forasteiro com +6), que não está na trama, pede audiência com o que viu, na voz dele. Quem vive longe manda carta. | Sempre. A precisão sobe com a etapa: primeiro só o grupo, depois um cúmplice, depois o líder. |
| Carta sem assinatura | Deixada no travesseiro ou debaixo da porta. | Metade das vezes, a trama escreve uma (só uma) acusando o inocente. |
| Boato | A cidade, pela Crônica. Fala de um grupo, sem rosto. | Erra o grupo 40% das vezes. |
| Mestre dos Segredos | Relatório, se o cargo estiver ocupado por alguém de fora da trama. | Leva jeito: aponta o líder cedo. Dá conta: o grupo, depois um cúmplice. Fora do lugar: aponta o inocente. |
| Confissão | Um cúmplice que gosta do soberano (estima +3) fraqueja e pede para falar a sós, uma vez por trama. Um criado fraqueja às vezes na etapa 3. | Sempre. |
| Pardal, disfarce | A investigação da agenda (teste de Teia) e as cenas disfarçadas também viram pistas. | Sempre. |

Chance de pista por semana: 12% + 7% por pessoa da rede + 10% com Mestre dos Segredos (até 60%); +30% na semana seguinte a "Pedir que fique de olho" (a pessoa volta com uma pista mais precisa). No máximo 7 pistas por trama. Nenhum texto de pista se repete na mesma trama.

Respostas a quem traz a pista: agradecer e pedir segredo; pedir que fique de olho; dizer que é intriga (a pessoa lembra, e a pista fica riscada). Na carta: guardar, mostrar a letra ao Mestre dos Segredos (que acerta ou erra pelo jeito dele) ou queimar.

Sem nenhuma pista, a corte inteira descobre o líder no começo da última etapa (umas 4 semanas antes do estouro). Com Mestre dos Segredos que leva jeito, na 2ª etapa; que dá conta, na 3ª.

## Saídas
Prender sem certeza é CONFIRMADO pelo Tales (09/12/2026); o resto da tabela é PROPOSTA.

| Saída | O que acontece (só se vê depois) |
|---|---|
| Investigar (Pardal) | Revela o líder. |
| Conversar a sós com o líder revelado | Desmonta a trama; ele fica devendo (+6). Conversar com um cúmplice do elenco que não odeia o soberano faz ele abrir o jogo. |
| Contar à corte (qualquer suspeito, na hora que o soberano escolher; pedido do Tales, 09/12/2026) | Líder: a trama morre ali, sem cela; ele (−6) e o grupo (−4) guardam, as outras casas +2. Cúmplice: sai da trama, que atrasa 7 dias e perde força; ele (−6) guarda. Inocente: ele (−8) e o grupo (−4) guardam, e cada casa presente −1 ("acusa sem prova"); a trama continua. |
| Prender o líder | Acaba na hora; ele (−10) e o grupo dele (−6) guardam. |
| Prender um cúmplice | Conta quem lidera, a trama atrasa 14 dias e o estouro vale metade; ele (−8) e o grupo (−3) guardam. |
| Prender um inocente | A trama continua; o inocente (−10) e o grupo dele (−4) guardam. Sai da lista de suspeitos. |
| Perdoar quem confessa | Revela o líder; o estouro vale metade; ele fica grato (+6). |
| Troco | Frustrar uma trama: cada casa presente (menos a do líder) +2. |

## Estouro (sempre um revés que se conserta; metade se a trama perdeu um braço)
| Objetivo | O que acontece |
|---|---|
| Cofre | Até 3.000 coroas desviadas (o capitão da guarda segura parte); a nobreza da província do líder −6. |
| Cargo | Quem ocupa o cargo que o líder quer cai envergonhado e o cargo fica vago (o soberano escolhe quem entra); o grupo do líder +3. |
| Rival | Mapas atravessam a fronteira: pressão do rival +8. |
| Panfletos | O povo da capital −5, e a capital ressente por um tempo. |
| Ceia | Erva-de-sono no vinho: o soberano fica de cama até 14 dias, sem tardes (o médico encurta). Ninguém morre. |

Em todos: o grupo do líder −6. Tudo com Fio e Crônica.

## Tela
Cartão "Algo se trama no castelo" no Salão, logo depois das crises: vela em pixel art, o ar do castelo, os suspeitos com retrato (neutro: a cara não entrega ninguém), um "?" enquanto não se sabe quem chama, as pistas como bilhetes de pergaminho (quem contou, quando, riscadas se o soberano disse que era intriga). Tocar num suspeito mostra o que se diz dele e os botões "Chamar para conversar a sós", "Contar à corte, diante de todos" e "Mandar a guarda buscar". Carta sem assinatura chega na sala do trono com um envelope no lugar do rosto.

Save: campos novos opcionais em `World.trama`, `World.tramasFeitas` e `World.rngTrama`. Tramas de saves antigos seguem como cofre, sem pistas. Sem migração.

## Lacunas
- Quem trama não age nas audiências de um jeito diferente.
- O líder só vem dos cinco nobres e poderosos; forasteiros e gente nova só entram como cúmplices.
