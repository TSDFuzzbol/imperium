# Ambições do reinado

- **Estado:** direção CONFIRMADA pelo Tales em 29/11/2026 ("as duas juntas": ambições + rival crescente). Ambições, etapas, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/ambicoes.test.ts`).
- **Código:** `src/engine/systems/ambicoes.ts` (dados e regras), pedido do escrivão em `src/engine/reports.ts` (`ambicaoDispatch`), medição mensal em `src/engine/sim.ts`, linha na sala do trono em `src/ui/app.ts` (`ambicaoLine`).

## Por quê
O Tales achou o jogo "meio sem propósito". Os jogos que prendem dão ao jogador um objetivo que ele mesmo escolhe (as ambições de Crusader Kings) e uma pressão de fora (Frostpunk, King of Dragon Pass). Esta parte é o objetivo; o rival vem em outro PR.

## Regras
- A partir do dia 14, o **Escrivão da Crônica** pede audiência: "que rei a Crônica vai lembrar?". Ocupa um lugar da semana. "Ainda não sei" faz ele voltar em 14 dias.
- Quatro ambições, cada uma com **3 etapas** medidas no fim de cada mês. Sem prazo e sem derrota (regra do Tales: nada de timers, fases ou chefe final).

| Ambição | Etapa 1 | Etapa 2 | Etapa 3 | Quem gosta |
|---|---|---|---|---|
| Pão em todas as mesas | 25.000 sacas no celeiro | 6 meses seguidos sem grão a 1,35 ou mais em nenhuma província | 12 meses seguidos sem fome (camponeses < 5%) | Bento, Isaura, Tia Brásia |
| A coroa sem dívida | dívida 15% menor que no dia da escolha | metade da do dia da escolha | zero | Otaviano, Lisandro |
| Ser aceito pelas casas | unção da Ordem | as 8 casas com aceitação ≥ 10 | as 8 casas ≥ 25 por 3 meses | Dama Ysolène, Duque Vhalmar |
| Amado pelo povo | humor médio ≥ 20 | nenhuma província abaixo de 15 | humor médio ≥ 35 por 6 meses | Pardal, Muda, Tia Brásia |
| Paz pela força na fronteira | guarnição da fronteira com 6.000 soldados e moral ≥ 75% por 3 meses | o rival em vigia por 6 meses seguidos | vencer uma guerra contra o rival (contada desde a escolha) | Ulric, Duque Vhalmar |

- Etapas de meses seguidos contam a sequência; um mês que falha zera.
- Cumprir uma etapa: linha na Crônica (peso 3), Fio `ambicao:<id>:<n>` ligado ao Fio da escolha, e +3 na estima de quem gosta da ambição.
- Escolher: Fio `ambicao:<id>`, Crônica, e +2 em quem gosta.
- Depois da terceira etapa, o escrivão volta com as ambições que faltam.
- A sala do trono mostra a ambição, a etapa, a meta, o valor de agora e, se for o caso, os meses seguidos.
- Save: `World.ambition` é opcional; saves antigos não têm e recebem o escrivão normalmente. Sem migração.

## Calibração (jogando 3 anos sem foco, sementes 3 e 7)
- "Amado pelo povo" é a mais fácil: etapa 1 em ~8 meses.
- As outras não andam sem foco: o cofre zera. É de propósito, mas precisa de jogo de verdade para confirmar que um jogador focado chega à etapa 1 no primeiro ano.

## Lacunas
- "Deixar um herdeiro" ficou de fora: não existe casamento nem filhos ainda.
- A ambição contra o rival entra com o PR do rival.
