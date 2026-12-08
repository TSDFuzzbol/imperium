# ADR-0019 — Caso visto não volta

**Estado:** CONFIRMADO pelo Tales em 08/12/2026 ("acho q nao deveria voltar nunca, nao faz sentido ficar voltando"; e, no cartão, "Nunca repete e escrevo mais casos").

## Contexto
Numa partida de 3 anos jogada inteira no celular (thread "Testar uma partida inteira de 3 anos"), a mesma madre do orfanato apareceu 12 vezes com o mesmo texto, os favores de quem gosta do rei voltavam iguais a cada 3 meses e "A Casa Merrow está ofendida" aparecia todo mês.

## Decisão
- Petição, pedido pessoal, acontecimento do narrador, eco e pedido da rede do castelo chegam **uma vez só** por partida. A petição não volta nem em outra província.
- Um tipo de caso pode voltar com **outro caso**: outra história e outras opções (`mais` em `src/data/peticoes.ts` e `src/data/pedidos.ts`), com 70 dias entre dois casos do mesmo tipo.
- O que o reino pede pelo estado dele (pão caro, casa ofendida, moral baixa, conta no vermelho) só volta depois que a situação acabou e começou de novo, porque aí é outro caso.
- Ficam de fora, de propósito, os avisos de estado com números (soldo, colheita, tarifa, Liga, fronteira, rival, cofre, crises).
- As petições são gastas devagar, para durarem cerca de 3 anos (`TOTAL_PETICOES / 156` por semana, mais uma folga de 8).
- A chave de cada caso fica em `World.casos` (salva com o mundo).

## Consequências
- A sala do trono tem cerca de 3 audiências por semana, todas novas (antes eram 4 a 6, com repetição).
- Depois de uns 3 anos as petições acabam. Um reinado mais longo precisa de mais casos escritos.
