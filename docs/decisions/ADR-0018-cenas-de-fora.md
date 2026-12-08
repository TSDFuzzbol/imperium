# ADR-0018: Cenas de fora em batidas, com o risco decidido no fim

**Data:** 08/12/2026 · **Estado:** PROPOSTA (técnica; a ideia das cenas é CONFIRMADA pelo Tales)

## Contexto
O disfarce e a viagem eram uma ação da agenda que devolvia um parágrafo. O Tales aprovou "viver o reino de dentro": as duas virarem cenas próprias. A regra de imersão (ADR-0017) proíbe mostrar consequência no botão, e a regra de punição dosada pede risco anunciado com saída.

## Decisão
- Um sistema único de cena (`src/engine/systems/cenas.ts`) com batidas: lugar, situação, opções. Disfarce, viagem e a pergunta do herdeiro usam o mesmo motor e a mesma folha na tela.
- As escolhas passam por `issue({ verb: 'agenda', acao: 'cena', alvo })`, então ficam no log de ordens e o mundo continua reproduzível.
- No disfarce, a sorte é sorteada na saída e o risco muda com as escolhas; reconhecem só no fim se sorte < risco. Assim a escolha muda o resultado de forma determinística, sem segundo sorteio escondido. A chance de antes continua na lista de lugares (risco anunciado).
- O herdeiro guarda "o que viu" com texto, para poder perguntar depois.

## Consequências
- Testes que esperavam o reconhecimento logo após `agir('disfarce')` passaram a jogar a noite (`tests/fixtures/cenas.ts`).
- Novas cenas entram como mais batidas no catálogo, sem tela nova.
