# Cargos: o Conselho Real e a casa do rei

- **Estado:** pedido do Tales em 03/12/2026 ("tenho que ter controle total sobre o castelo, quem está no conselho e mudar caso queira"). Os 8 cargos do Conselho são CONFIRMADOS como ponto de partida (Memória Mestra 10.2, e o rei pode mudar tudo, 5.1). Os 4 cargos da casa do rei, quem começa em cada um, as aptidões, os efeitos, os textos e a gente nova são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/cargos.test.ts`).
- **Código:** regras em `src/engine/systems/cargos.ts`; dados em `src/data/cargos.ts`; decreto `nomear` em `decrees.ts`; mês em `sim.ts` (`cargosMensal`); tela no Gabinete (`cargosBlock` e `cargoSheet` em `src/ui/app.ts`).

## Os cargos
- **Conselho Real (8):** primeiro-ministro, chanceler, tesoureiro, marechal, mestre das leis, intendente do reino, confessor real, mestre dos segredos.
- **Casa do rei (4):** mordomo do castelo, capitão da guarda do castelo, cozinheiro-mor, médico da corte.
- **No começo:** a Dama Vaelmont é primeira-ministra, Otaviano Lume é tesoureiro, a Madre Clemência é confessora real e a Tia Brásia é cozinheira-mor. Os outros oito cargos estão vagos desde que Teodoro adoeceu.

## Regras
- Cada cargo tem no máximo uma pessoa, e cada pessoa no máximo um cargo. Nomear quem já tem cargo deixa o antigo vago. Todo cargo pode ficar vago.
- **Candidatos:** os 12 do elenco (menos quem foi embora), os forasteiros acolhidos e 5 pessoas novas que pedem para servir (montadas por partida, cada uma boa para um cargo que começa vago; sorteio em fluxo próprio, `w.rngCargos`).
- **Quem entra** ganha +6 de estima. **Quem sai** perde 6, ou 9 se perder justamente o que temia (Otaviano o tesouro, a Tia Brásia a cozinha, a Dama Vaelmont trocada por gente de baixo). Sem punição pesada: a lembrança esquece 10% por mês, como toda lembrança do elenco.
- **Grupos:** quem tem grupo e entra no Conselho agrada o grupo (+2); quem sai, desagrada (−2). Gente de baixo no Conselho (a rede, indicados plebeus, forasteiros que não são fidalgos) incomoda cada casa presente (−1) e agrada o povo da capital (+1).
- **O mundo não é obrigado a aceitar:** quem tem estima −8 ou menos recusa. O duque de Rhovan recusa enquanto a Casa Rhovar não estiver na corte. A recusa vai para a Crônica.
- **Jeito para o cargo** (escondido): 2 nasceu para isso, 1 dá conta, 0 fora do lugar. O jogador só lê o que "a corte diz" de cada candidato, sem número. Quem começa no cargo dá conta: a partida começa igual a antes.
- **Todo mês**, quem leva jeito melhora um número do mundo e quem está fora do lugar piora o mesmo número, sempre com Fio (`cargo-efeito:<cargo>`). Quem dá conta não muda nada.

| Cargo | O que muda |
|---|---|
| Primeiro-ministro | lembrança das casas presentes (±0,4 por mês, esquece 10%) |
| Chanceler | pressão do rival (∓0,008 por mês) |
| Tesoureiro | cofre (±1.200 coroas por mês) |
| Marechal | moral de todas as guarnições (±1,5 ponto por mês) |
| Mestre das leis | humor do povo de cada província (±0,3 por mês, esquece 10%) |
| Intendente do reino | celeiro real (±1.000 sacas por mês) |
| Confessor real | lembrança da Ordem (±0,4 por mês) |
| Mestre dos segredos | quando uma trama deixa de ser segredo: na 2ª etapa (leva jeito), na 3ª (dá conta) ou só na 4ª (vago ou fora do lugar); traz relatórios de pista, certos ou errados pelo jeito dele, e lê a letra das cartas sem assinatura (desde 08/12/2026, ver `tramas.md`) |
| Mordomo | cofre (±600 coroas por mês) |
| Capitão da guarda | quanto uma trama que estoura consegue desviar (metade, inteiro ou uma vez e meia) |
| Cozinheiro-mor | lembrança do povo da capital (±0,3 por mês) |
| Médico da corte | chance de morrer pela idade (×0,75, ×1 ou ×1,25) |

- **O primeiro mês** de quem chega vira uma entrada da Crônica, com um texto para cada jeito (bem, dá conta, mal). É assim que o jogador descobre se escolheu bem.
- **O Conselho que discute** (`conselho.ts`) são os ocupantes: em cada assunto, os cargos ligados a ele falam primeiro e os vagos pulam a vez, até três vozes. Cada cargo pesa as opções do seu jeito, e a pessoa puxa para o seu lado (Lisandro pela Liga, Vhalmar pela força, a rede pelo povo). Os três do começo mantêm as falas próprias no cargo de sempre.
- **Quem fala pelo tesouro** nos pedidos do cofre é o tesoureiro de agora (com o cargo vago, o escrivão). Os pedidos e cenas do Otaviano como tesoureiro só aparecem enquanto ele é tesoureiro.
- Quem vai embora da corte deixa o cargo vago no fim do mês.

## Na tela
- Gabinete (aba Mesa): "O Conselho Real" e "A casa do rei", uma linha por cargo com rosto, nome e como a pessoa está com o soberano. Tocar abre a folha do cargo: o que faz, quem ocupa hoje (e "Deixar vago"), e os candidatos em três grupos (da corte, forasteiros acolhidos, pedem para servir), cada um com quem é, o humor e o que a corte diz. Tocar num candidato pede confirmação, dizendo só fatos (quem sai, que cargo fica vago).
- A reação aparece na hora, com a fala de quem entra (ou de quem sai, ao deixar vago) e o que mais aconteceu.
- O bloco "O Conselho discute" nos cartões tem "Trocar quem senta no Conselho", que leva à Mesa.

## Save
- `World.cargos` e `World.rngCargos` são opcionais e criados na primeira vez. `Conselho.quem` e o placar passaram a aceitar qualquer id (elenco, forasteiro `fo1`, gente nova `nv1`). Sem migração.

## Lacunas
- Ainda não dá para criar, extinguir ou renomear cargos (M2 completo).
- Quem ocupa o cargo leva as ordens daquele assunto e pode cumprir, atrasar, desviar, exagerar ou engavetar: ver `docs/systems/execucao.md` (08/12/2026).
- Os conselheiros não pedem audiência pelo cargo (um marechal novo não vem falar da fronteira por ser marechal).
- Ulric e Isaura continuam aparecendo nos pedidos de Rhovan e de Veyra mesmo depois de virem para a capital.
