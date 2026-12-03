# ADR-0016: Começo sorteado com fluxo próprio

**Data:** 03/12/2026 · **Estado:** aceita (técnica; o conteúdo do começo é PROPOSTA de design)

## Contexto
O Tales aprovou transformar o jogo num "simulador de histórias": cada partida precisa começar diferente. O começo depende da semente, mas o sorteio do mundo (`w.rng`) já alimenta clima, colheita e rival, e os testes de cadeia contam com ele.

## Decisão
- `sortearInicio` (`src/engine/systems/inicio.ts`) usa um gerador próprio, nascido de `seed ^ 0x1a17c0de`, e o descarta depois. `w.rng` sai de `createWorld` igual ao de antes.
- O que foi sorteado fica em `w.inicio` (campo opcional; saves antigos seguem sem ele e o rival usa temperamento neutro).
- O passado do soberano e as situações com continuação entram direto na fila do narrador, com o `Motivo` junto.
- Testes que isolam outra cadeia criam o mundo com `createWorld(seed, sovereign, { inicio: false })`, do mesmo jeito que usam `calarNarrador`.
- Lembranças da vida de antes têm dia −1; `quando(day)` (`core.ts`) escreve "antes da coroa" nessas datas.

## Consequências
- Mesma semente, mesmo começo (determinismo mantido, testado).
- A mesma semente de antes desta mudança agora começa diferente (cofre, aceitação, estoques), então medições antigas por semente não valem mais.
