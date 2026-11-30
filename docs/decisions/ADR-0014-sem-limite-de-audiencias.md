# ADR-0014: sem limite de audiências por semana

- **Estado:** CONFIRMADO pelo Tales em 30/11/2026
- **Data:** 30/11/2026
- **Quem decidiu:** Tales ("acho que os limites de respostas são ruins, tire isso pra poder atender todos que precisam")

## Contexto
A triagem semanal limitava quantas pessoas o soberano recebia: 2, depois 5 (29/11/2026). O limite forçava escolha, mas fazia o jogador deixar de fora quem precisava de ajuda sem poder fazer nada.

## Decisão
- `canReceive` não bloqueia mais por número; a constante `SLOTS` saiu.
- Receber alguém chama o próximo da antessala para a mesma semana (`receive` chama `fillWeek`). A mesma pessoa não volta na semana em que já foi recebida.
- Continuam: no máximo 7 pedidos de pé na sala ao mesmo tempo (8 com urgente), e quem fica na sala sem ser recebido até a semana virar lembra disso.

## Consequências
- Quem responde tudo vê de 7 a 10 pessoas por semana (sementes 3, 7 e 11, um ano) e esvazia a sala. A escolha passa a ser o que responder, não quem ouvir.
- As tardes da agenda (3 por semana) continuam com limite: são o tempo do rei fora da sala do trono, não respostas.
