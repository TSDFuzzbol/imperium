# Sistema: o aperto do cofre

- **Estado das regras:** PROPOSTA (pedido do Tales em 08/12/2026: "pode fazer todas", sobre a ideia "o cofre não pode secar sozinho"). Limiares, saídas, valores e textos são PROPOSTA.
- **Estado do código:** IMPLEMENTADO e TESTADO (`tests/aperto.test.ts`)
- **Código:** `src/engine/systems/aperto.ts` (medida no fim do mês, cartões, saídas), ganchos em `systems/treasury.ts` (corte, terras, penhor, cessão), `sim.ts` (`apertoMensal` logo depois do tesouro), `reports.ts` (`apertoDispatches` no lugar do antigo "O cofre está baixo"), `decrees.ts` (crédito e imposto contam como saída), `systems/mundo.ts` (o cartão dos banquetes some enquanto há aperto)
- **Fonte de design:** regra do Tales de punição dosada (29/11/2026: risco anunciado, com saída e algo em troca; nada estraga a partida de surpresa) e ADR-0017 (nada de prever o resultado no botão)

## 1. Objetivo
O cofre não seca em silêncio. Antes, num reino parado, o dinheiro acabava em dois ou três anos e o número ficava em zero para sempre, sem ninguém dizer nada. Agora a falta de dinheiro chega pela boca das pessoas: o tesoureiro avisa antes, há saídas que custam alguma coisa a alguém, e se o soberano não faz nada, alguém resolve por ele, com preço, mas sem acabar a partida.

## 2. Escopo
Dentro: medir o fôlego do cofre, três etapas, o cartão do tesoureiro, seis saídas, a dívida de honra que volta a cobrar, três medidas que alguém toma pelo soberano. Fora: o motivo de o reino entrar em revolta (fome e humor são das crises e da economia).

## 3. Dependências
Tesouro (receitas e despesas do mês), cargos (quem é o tesoureiro), elenco (lembranças), grupos (casas, Liga, Ordem, povo da capital), crises (a revolta é a maior causa de rombo).

## 4. Estados e dados
`World.aperto` (opcional, sem migração): `etapa` (−1 a 2), `desde`, `etapaDia`, `boa`, `vazio`, `saidas` (id e dia), `terras` (fração vendida), `corte`, `penhorAte` (mês), `honra` (casa, valor, dia da cobrança), `cessao` (casa, província, até que mês), `automaticas`, `ultimaMedida`, `fact`.

## 5. Regras
- **Conta do mês:** juros + administração + soldo de todas as guarnições + casa real. **Fôlego:** cofre ÷ (conta − média do que entrou nos últimos três meses). Mês no azul = fôlego infinito.
- **Etapas** (medidas no fim do mês, pelo estado do mundo, nunca por prazo):

| Etapa | Abre quando | Quem fala |
|---|---|---|
| 0 · As contas não fecham | fôlego de 6 meses ou menos | o tesoureiro (ou o escrivão do tesouro, se o cargo está vago) |
| 1 · Os credores batem à porta | menos de um mês de contas no cofre, ou fôlego de 2 meses | o tesoureiro; a Liga volta a oferecer crédito (120 mil a 1,2% ao mês, mais caro a cada vez) |
| 2 · O cofre está vazio | menos de 15% de uma conta no cofre | o tesoureiro avisa o que vem em seguida |

- Ao abrir ou piorar: linha na Crônica com o que se diz pelos corredores (cozinha, cambistas, quartel) e o que mais pesa nas contas, Fio `aperto`, pausa, e o cartão do tesoureiro, urgente, na sala do trono. O cartão diz quanto entra, quanto sai e o que mais pesa (revolta, soldo, juros ou casa real), em palavras.
- Baixa uma etapa depois de dois meses melhores; acaba quando o fôlego passa de 9 meses. Se o soberano tomou alguma saída, o tesoureiro lembra (+4).
- **Saídas no cartão** (o botão diz só o que o rei faz; nada de valor nem previsão):
  - *Pedir às casas um empréstimo de honra:* a casa mais rica na corte empresta até 45% da riqueza dela (no máximo 2,5 contas do mês). A casa gosta (+4, "O trono nos deve"), as outras torcem o nariz (−1). Depois de 240 dias, a casa vem lembrar: pagar (preço no botão), ceder um ano dos impostos da província dela (o povo de lá reclama dos coletores da casa) ou pedir prazo.
  - *Cortar a casa real pela metade:* a corte passa a custar 60% para sempre. Casas −3, Tia Brásia −3, povo da capital +3.
  - *Vender terras da Coroa às casas:* um quarto das terras por 26 meses de renda. A renda das terras cai para sempre (no máximo três vendas). Casas +3; os camponeses da capital −3.
  - *Vender as joias de Teodoro:* uma vez só, 1,6 conta do mês. Casas −2, Ordem −3 (o cálice da unção), Liga +2.
  - *Subir o imposto do reino* para 10% (decreto de sempre), enquanto a média estiver abaixo disso.
  - *Aceitar o crédito da Liga*, quando ela oferece (cartão próprio).
- **Se ninguém faz nada:** o mês em que o cofre esvazia não conta. No segundo fim de mês vazio sem nenhuma saída, a boca do mundo avisa ("Lisandro foi visto saindo da tesouraria com um mapa do porto"). No terceiro, alguém age pelo soberano, nesta ordem:
  1. *A Liga toma o porto em penhor:* paga as contas do mês e leva pedágios e tarifas por 12 meses. Liga +6, Merrow e Avarenne −5, comerciantes de Altamar −3, tesoureiro −4.
  2. *O tesoureiro vende terras da Coroa às pressas*, 30% mais barato.
  3. *A casa real é cortada sem ordem do trono.*
  Entre duas medidas, no mínimo 180 dias (punição dosada). Quem tomou qualquer saída desde que o cofre esvaziou não sofre a medida.

## 6. Entradas e saídas
Entradas: tesouro do mês, histórico do cofre, guarnições, dívida, revoltas. Saídas: cartões, Crônica, Fios `aperto`, `aperto:penhor`, `aperto:terras`, `aperto:corte`, `aperto:honra`, `aperto:joias`, linhas novas no Fio do tesouro (terras vendidas, corte cortada, pedágios e tarifas penhorados, impostos cedidos).

## 7. Interações
→ Tesouro (custo da corte, renda das terras, penhor, cessão). → Grupos e elenco (lembranças de cada saída). → Liga (crédito e penhor). → Conselho (o cartão continua com o assunto `tesouro`, em que o Conselho opina).

## 8. Critérios de aceitação
- Num reinado parado, o aviso chega antes do cofre zerar (testado nas sementes 3, 7 e 11).
- Nenhum botão do cartão tem número, seta ou previsão (testado).
- Medida automática só depois de aviso, boato e dois meses vazios, e no máximo uma a cada seis meses (testado).

## 9. Testes
`tests/aperto.test.ts` (9 testes) e `tests/cofre-parado.test.ts` (4 testes). Medição: `npx tsx tools/medir-cofre.ts parado|crises|saidas`; de onde entra e para onde sai, ano a ano: `npx tsx tools/raio-x-cofre.ts parado|sala [sementes]`.

## 10. Lacunas
- ~~A maior causa do cofre vazio num reino parado é a fome de 1428~~: consertada em `docs/systems/fome.md` (P20) e nas duas causas da seção 11 (P21).
- O empréstimo de honra sempre vem da casa mais rica; a casa ainda não pede um cargo ou um favor político em troca.
- Recomprar terras, reabrir a casa real e resgatar o porto antes do prazo ainda não existem.

## 11. Por que secava num reino parado (medido em 08/12/2026, P21)
Com a fome do 2º ano consertada (P20), o cofre ainda zerava nas 6 sementes medidas (dias 709 a 1279). O raio-x (`tools/raio-x-cofre.ts`) mostrou que as despesas ficavam iguais e o **imposto caía de 33 para 19-23 mil por mês**, por dois motivos:

1. **Mágoa sem teto.** Cada pedido de um grupo (Igreja, casa, Liga, Exército) que ficava na sala do trono sem ser recebido somava -3 na memória do grupo, uma entrada por assunto, sem limite. Num reino parado isso dava -30 a -50 só para a Igreja: ela chegava ao degrau 5, e os sermões e os agitadores das casas derrubavam o humor de camponeses e artesãos em todas as províncias. Vinham motins, gente indo embora e casas retendo um quarto do imposto. **Agora:** uma mágoa só por grupo ("O soberano preferiu ouvir outros"), -3 por semana, com piso de -12 (`GRUPO_PRETERIDO_PISO` em `systems/triagem.ts`). As pessoas com nome continuam lembrando de cada vez (com o teto que já tinham).
2. **Grão encalhado.** Com a colheita 15% maior (P20), sobrava grão todo ano e nada o tirava do mercado além de 1% de perdas e de um porto pequeno. Veyra chegava a 17 meses de estoque, a saca caía para 0,5-0,8 coroa e o imposto, que é cobrado sobre o valor da colheita, caía junto. **Agora:** o que passa de 8 meses de consumo vira ração e cerveja, 8% do excesso por mês (`SOBRA_MESES` e `SOBRA_USO` em `systems/economy.ts`), e aparece no Fio do estoque de grão. A reserva para um ano ruim continua (8 meses é mais do que o começo de partida, de 5).

Também: uma perda de acontecimento (`gain` negativo) tira só o que há no cofre (antes deixava o cofre negativo).

Medido (`medir-cofre.ts parado`, 6 sementes, 5 anos, sem o crédito de 1427): antes, o cofre zerava nas 6, entre o 2º e o 4º ano, com 11 a 24 meses vazio. Agora zera em 1 (semente 23, no dia 1296, com 9 meses vazio); as outras terminam 5 anos com 39 a 156 mil. Revolta no pior momento em 3 anos (`medir-fome.ts parado`): 3 somando as 6 sementes, igual a antes. Quem responde a toda crise gasta mais e ainda vê o aviso em 5 das 6 sementes, como deve ser: as respostas custam.
