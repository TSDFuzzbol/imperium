# ADR-0015: narrador de acontecimentos com sorteio próprio

- **Estado:** direção CONFIRMADA pelo Tales em 02/12/2026; números e textos PROPOSTA
- **Data:** 02/12/2026
- **Quem decidiu:** Tales ("tem q ser dinamico, como o rimworld"; aprovou o plano em 3 PRs)

## Contexto
Só o rival era sorteado por partida. Os acontecimentos vinham quase todos do estado do mundo ou de listas fixas, então duas partidas pareciam a mesma.

## Decisão
- Um baralho de acontecimentos em dados (`src/data/eventos.ts`) e um narrador (`src/engine/systems/eventos.ts`) que escolhe um por vez, dosando tom pela tensão do reino.
- O narrador sorteia num fluxo próprio, `World.rngEv`, criado da semente na primeira vez (como `rngTalk`, ADR-0010). Assim os acontecimentos não deslocam o clima nem o rival.
- Estado novo em campos opcionais (`World.narrador`, `World.rngEv`, `Dispatch.female`): saves antigos carregam sem migração e o narrador começa do zero.
- Os acontecimentos entram como audiências normais (`topic` `evento:...`, respostas como gestos `evento:<id>:<i>`), com prioridade na antessala (`RANK.evento = -1`).

## Consequências
- Testes que isolam outra cadeia (ex.: seca → preço) chamam `calarNarrador(w)`, do mesmo jeito que fixam `w.rival`.
- Os acontecimentos mudam estoques e humor, então o mundo de cada semente muda em relação a antes deste PR (o determinismo continua).
