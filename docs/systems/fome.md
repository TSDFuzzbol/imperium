# Sistema: a fome do 2º ano (fome, culpa da coroa e o aviso do pão caro)

- **Estado das regras:** pedido CONFIRMADO pelo Tales (08/12/2026: "a revolta só vem do que o rei fez ou deixou de fazer, e dá sinais antes"); números, limiares e textos PROPOSTA
- **Estado do código:** TESTADO (`tests/fome.test.ts`)
- **Código:** `src/engine/systems/economy.ts` (`RENDIMENTO`), `src/engine/systems/people.ts` (`miseria`, `unrest`, luto), `src/engine/systems/crises.ts` (`abandono`), `src/engine/reports.ts` (cartão `carestia`)
- **Decisão:** ADR-0019

## 1. Objetivo
Até 08/12/2026, quase o reino inteiro se revoltava de fome no 2º ano, e isso acontecia igual respondendo ou não às crises (pendência P17). A fome vinha da conta, não do rei, e a revolta era só número: o jogador perdia o reino sem ter escolhido nada.

## 2. O que estava errado (medido)
`npx tsx tools/medir-fome.ts parado|crises 3`, sementes 3, 7, 11, 19, 23 e 42:
- **O reino colhia menos do que comia.** Num ano normal o estoque de grão ia de 5 meses de consumo em abril para 1,5 mês em agosto, e a colheita não repunha tudo (perdas de 1% ao mês nos celeiros, e anos ruins mais fundos que os bons). Bastava uma colheita de 80% para o grão acabar em julho do ano seguinte em todas as províncias (`tools/balanco-grao.ts`).
- **O medo do preço do pão** chegava ao máximo (-25) antes de qualquer fome, e com a fome de verdade o humor ia a -100 em dois meses.
- **A revolta não olhava o que o rei fez.** Bastava humor ≤ -65 por 3 meses. Revolta corta 40% da colheita, então a fome do ano seguinte vinha da própria revolta.
- **O luto somava sem fim** ("Nossos mortos de fome" chegava a -46).
- Resultado: no pior mês, 26 províncias em revolta somando as 6 sementes sem fazer nada, e 27 respondendo a toda crise.

## 3. Regras (PROPOSTA)
1. **Colheita com folga:** o campo rende `RENDIMENTO = 1,15` vezes o `grainYield` de cada província. Um ano normal sobra um pouco; um ano ruim aperta onde choveu mal, e o comércio leva grão de onde sobra.
2. **Miséria não é culpa:** o humor do povo de cada província guarda a parte que vem da natureza e do mercado (`Province.miseria`: fome, falta de bens, medo do preço do pão e o luto pelos mortos de fome), com a mesma inércia do humor.
3. **Fome dá motins (o aviso); revolta é contra o rei.** Motins seguem a regra de antes. Para passar de motins a revolta, além de humor ≤ -65 por 3 meses, o que o povo põe na conta do rei (o humor sem a miséria) precisa estar em -45 ou menos. Isso vem de impostos, repressão, soldados sem soldo que tomam comida, sermões e agitadores que a coroa deixou crescer, vizinhos que saquearam sem resposta.
4. **Abandono:** se a província tem uma crise de fome ou desordem aberta há 45 dias ou mais e a coroa não fez nada por ela nos últimos 60 dias (`abandono()` em `crises.ts`: grão, isenção, imposto, importação, tropas, soldo ou visita), a miséria volta a pesar contra o rei inteira.
5. **Saída:** a revolta esfria para motins quando o humor passa de -50 (como antes) ou quando a conta do rei passa de -35. Uma revolta de fome largada acaba quando a coroa volta a agir.
6. **Luto com teto:** "Nossos mortos de fome" pesa no máximo -25.
7. **O primeiro sinal:** entre janeiro e agosto, quando o grão de uma província passa de 1,6 coroa a saca e ainda ninguém passa fome, quem fala pela fome dela (Tia Brásia em Valtheris, Bento em Veyra, a pessoa da província nas outras) pede audiência: "o que tem nos celeiros não chega até a colheita". Uma província por vez (a do pão mais caro), e o assunto descansa 60 dias. As opções são as de sempre (celeiro, importar, isentar, pedir paciência) e não dizem o que vai acontecer (ADR-0017).

## 4. Fios
O Fio `inquietacao:<prov>` ganha uma linha quando há miséria: "Fome, pão caro e falta de bens não pesam contra o rei enquanto a coroa responde", ou "A coroa abandonou <província>: <crise> sem resposta há dois meses", ligada à crise. A Crônica da revolta por abandono diz: "Nas praças, dizem que o rei os deixou sozinhos."

## 5. Medição depois (3 anos, 6 sementes, pior mês somado)
| Modo | Antes | Depois |
|---|---|---|
| Parado | 26 | 11 |
| Responde a cada etapa de crise | 27 | 8 |
| Atento (volta a responder a cada 60 dias) | — | 6 |

Fome média dos camponeses no pior trimestre: de 50% para 8% (semente 7, a do ano ruim, parada). As revoltas que sobram são quase sempre de uma província por vez, curtas, e vêm de agitadores, sermões, casas nobres revoltadas, saques do rival sem resposta e repressão. Parada, a semente 7 ainda tem 4 províncias em revolta: é a fome largada.

## 6. Testes
`tests/fome.test.ts`: fome com resposta dá motins; fome largada vira revolta com Fio; a saída; o que a coroa fez ainda leva à revolta; teto do luto; o aviso do pão caro sem previsão nas opções; 2 anos parados sem o reino inteiro em revolta (sementes 3, 7, 11); responder evita revolta de fome (semente 7).

## 7. Lacunas
- O celeiro real tem 6.000 sacas e a importação traz 10.000; o reino come 230.000 por mês. Contra uma fome grande, a resposta conta mais pelo gesto (o povo vê que a coroa veio) do que pelo grão. Uma resposta de verdade em grão (comprar das casas, proibir a venda para fora, requisitar celeiros) seria um passo seguinte.
- O aviso do pão caro ainda não tem cena própria nem fala de outras pessoas do elenco.
- O cofre melhora, mas ainda seca: parado e sem o crédito da Liga (`tools/medir-cofre.ts parado`, 5 anos), o cofre zerava entre os dias 739 e 1.099 e ficava 14 a 30 meses vazio; agora zera entre os dias 709 e 1.189 e fica 12 a 25 meses vazio. A fome não era a única causa: o gasto fixo da coroa é maior do que a renda de um reino parado.


## Depois (08/12/2026, P21)
A colheita 15% maior fazia sobrar grão todo ano, e a sobra se acumulava até derrubar o preço da saca e o imposto. Agora o que passa de 8 meses de consumo vira ração e cerveja (`SOBRA_MESES`/`SOBRA_USO` em `economy.ts`). Medido de novo: revolta no pior momento em 3 anos num reino parado continua 3 somando 6 sementes. Ver `aperto.md` §11.
