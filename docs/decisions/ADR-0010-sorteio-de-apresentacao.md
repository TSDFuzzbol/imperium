# ADR-0010: sorteio à parte para o que só aparece na tela

- **Estado:** PROPOSTA técnica, em uso desde 29/11/2026
- **Data:** 29/11/2026
- **Quem decidiu:** Claude

## Contexto
As vozes de habilidade das audiências e a previsão da colheita usavam o mesmo sorteio do mundo (`w.rng`) que decide chuva, Karsk e escaladas. Com a triagem semanal e as audiências novas dos duques, mudar **quais cartões aparecem** passou a mudar **o clima do ano**. Um teste de cadeia (Veyra seca → grão mais caro em Valtheris) quebrou por isso, e não por erro da economia.

## Opções
1. Aceitar e reajustar os testes a cada audiência nova.
2. Um segundo fluxo de sorteio, guardado no mundo, só para apresentação.

## Decisão
Opção 2. `talkRng(w)` em `src/engine/rng.ts` devolve `w.rngTalk`, que nasce da semente na primeira vez que é usado. Usam esse fluxo: as vozes de `attachVoices` (inclusive a memória do ofício) e o erro da previsão da colheita. O teste de habilidade que o jogador faz (`runCheck`) continua no sorteio do mundo, porque o resultado muda o mundo.

O campo é opcional e criado na primeira vez: um save antigo sem ele continua igual e não precisa de migração (os campos existentes não mudam de nome nem de sentido).

## Consequências
- Acrescentar ou tirar audiências não muda chuva, colheita nem Karsk. Teste: `tests/duques.test.ts`, "o que aparece na sala não muda o clima".
- O determinismo continua: o fluxo vive no `World` e é salvo junto.
