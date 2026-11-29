# ADR-0009: save versionado com migrações

- **Estado:** PROPOSTA técnica, em uso desde 29/11/2026
- **Data:** 29/11/2026
- **Quem decidiu:** Claude, seguindo a regra do Tales "nunca renomeie campo do save; versione e migre"

## Contexto
O elenco acrescenta `World.people`. Saves antigos (`version: 1`) não têm esse campo, e a interface só carregava `version === 1`. Importar um save sem o campo derrubaria o jogo.

## Opções
1. Campo opcional (`people?`) com checagens espalhadas pelo código.
2. Versão nova do save e uma migração única ao carregar.

## Decisão
Opção 2. `src/engine/save.ts` tem `migrate(raw)`: aplica migrações em ordem (`1 → 2 → …`) até `SAVE_VERSION` e devolve `null` se o texto não for um mundo do Imperium ou vier de uma versão futura. A interface usa `migrate` ao carregar do aparelho e ao colar um salvamento. Campos nunca são renomeados.

## Consequências
- Toda mudança de formato ganha uma migração e um teste com um save real da versão anterior (`tests/fixtures/save-v1.json`, gerado pela `main` de 28/11/2026).
- O resto do módulo E1 (vários espaços, orçamento dos Fios) continua pendente.

## Histórico
- **v4 (29/11/2026):** `sovereign.brasao` (id de `src/data/brasoes.ts`). Migração `3 → 4` põe `'trigo'` (coroa e trigo) nas partidas antigas. Teste em `tests/criacao.test.ts`.
