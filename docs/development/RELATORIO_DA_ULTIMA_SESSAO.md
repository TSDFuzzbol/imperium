# Relatório da última sessão

**08/12/2026 · Thread "Consertar a fome do 2º ano"** · branch `claude/project-thread-t28gnk`

## Pedido do Tales
"sim" ao item 1 da lista do coordenador: consertar a fome do 2º ano. Quase o reino inteiro se revoltava de fome no 2º ano, mesmo respondendo às crises (P17, achado no aperto do cofre). A revolta deve vir só do que o rei fez ou deixou de fazer, com sinais antes, sem previsão nas opções, com punição dosada e saída.

## O que estava errado (medido em 6 sementes)
- Num ano normal o reino colhia menos do que comia (perdas nos celeiros e anos ruins mais fundos que os bons). Uma colheita de 80% esvaziava o grão de todas as províncias em julho do ano seguinte.
- A revolta só olhava o humor, e a fome levava o humor a -100 em dois meses. Revolta corta 40% da colheita: a fome do ano seguinte vinha da própria revolta.
- O luto pelos mortos de fome somava sem teto.
- Pior mês somado nas 6 sementes: 26 províncias em revolta parado, 27 respondendo a toda crise.

## O que foi feito (pedido CONFIRMADO; números e textos PROPOSTA)
- `docs/systems/fome.md`, ADR-0019.
- Colheita 15% maior em todo o reino (`RENDIMENTO` em `economy.ts`).
- O humor guarda a parte que vem da miséria (`Province.miseria`). Fome leva a motins; para virar revolta, a conta do rei (o humor sem a miséria) precisa estar em -45 ou menos, a não ser que a coroa tenha largado a crise de fome ou desordem da província por 60 dias (`abandono()` em `crises.ts`). Saída: quando a coroa volta a agir, a revolta esfria para motins.
- O Fio da ordem da província diz se a fome está pesando contra o rei ou não, e a Crônica da revolta por abandono diz "o rei os deixou sozinhos".
- Luto com teto de -25.
- O primeiro sinal: quando o grão passa de 1,6 coroa a saca antes da colheita e ainda ninguém passa fome, quem fala pela fome da província vem dizer que "não chega até a colheita". Uma por vez, opções sem previsão.
- Ferramentas de medição: `tools/medir-fome.ts` (parado, crises, atento; `detalhe` mostra a causa de cada revolta), `tools/balanco-grao.ts` (grão do reino mês a mês), `tools/por-que-humor.ts` (de que é feito o humor de cada província).

## O que foi testado
- `npm run typecheck`, `npm test` (302 passam depois de juntar a main, 8 novos em `tests/fome.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Depois: pior mês somado 11 parado, 8 respondendo a cada etapa, 6 respondendo a cada 60 dias. As revoltas que sobram são de uma província, curtas, e vêm de agitadores, sermões, casas nobres, saques do rival e repressão.
- Teste mudado com motivo: `tests/filhos.test.ts` agora põe 5.000 coroas no cofre antes de pagar o médico do parto, porque o cofre daquela semente mudou com a colheita maior e o teste é sobre o preço do parto, não sobre o cofre.

## O que ainda não está bom
- O cartão do pão caro não foi visto na tela (não há atalho para chegar a ele no build); usa o mesmo desenho dos outros cartões.
- O celeiro real (6 mil sacas) e a importação (10 mil) são pequenos perto do que o reino come (230 mil por mês). Contra fome grande, responder vale mais pelo gesto do que pelo grão.
- Agitadores e sermões ainda levam Valtheris e Altamar a revoltas curtas no 2º ano de quem não cuida da Ordem e das casas.
