# O Conselho discute

- **Estado:** direção CONFIRMADA pelo Tales em 30/11/2026 (caminho 3 de 3). Quem aconselha, pesos e falas são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/conselho.test.ts`).
- **Código:** `src/engine/systems/conselho.ts`; conselho calculado quando o pedido nasce (`makeDispatches` em `reports.ts`), escolha registrada em `decrees.ts` (`seguiu`), veredito no fim do mês (`sim.ts`), bloco no cartão (`conselhoBlock` em `src/ui/app.ts`).

## Por quê
Uma decisão vira discussão quando pessoas com interesses diferentes defendem caminhos diferentes, e você depois vê quem tinha razão (King of Dragon Pass faz isso com o conselho do clã).

## Regras
- **Quem (desde 03/12/2026):** os ocupantes dos cargos ligados ao assunto, até três (ver `cargos.md`). No começo são os mesmos três de antes: Otaviano Lume (o cofre e, por baixo, a Liga, a quem ele deve), Dama Ysolène Vaelmont (força e as casas) e Madre Clemência (o povo, a fé e a paz). Quem pede a audiência não aconselha sobre o próprio pedido; quem foi embora não aconselha.
- **Quando:** só nos pedidos grandes: soldo, colheita, Liga, rival, tarifa, fome, ordem, tesouro, casas e Ordem da Fé.
- **Como escolhem:** cada opção recebe uma marca (Liga, sem Liga, povo, fé, força, paz, espera) e um custo. Cada conselheiro pesa as marcas do seu jeito e o custo (o tesoureiro conta cada moeda; a Madre não liga de gastar com o povo). O conselho fica guardado no pedido.
- **Ao escolher:** quem defendeu a opção escolhida ganha +2 de estima; quem defendeu outra perde 1.
- **Quem tinha razão:** cada decisão grande guarda um número do mundo (moral da guarnição, fome, cofre contando a dívida, ameaça do rival, humor, aceitação da casa ou da Ordem). No primeiro fim de mês depois de 60 dias, o número é medido de novo. Se melhorou, acertou quem foi seguido; se piorou, acertou quem disse outra coisa. Se quase nada mudou, ninguém ganha. A Crônica conta e deixa Fio; o cartão mostra o placar ("acertou 2 de 3").
- **Na tela:** uma linha por conselheiro (rosto pequeno, nome, a opção que defende e o placar). O porquê de cada um abre ao tocar em "por quê?".
- Save: `World.conselho` e `Dispatch.conselho` são opcionais. Sem migração.

## Lacunas
- O veredito mede só um número, e o mundo muda por muitos motivos. É um placar de corte, não uma verdade.
- Quem aconselha agora são os ocupantes dos cargos, que o soberano troca na Mesa (03/12/2026, ver `docs/systems/cargos.md`).
