# ADR-0010: Salvamento versionado, com migração e sem perder o original

**Estado:** IMPLEMENTADO e TESTADO (29/11/2026), parte 1 do módulo E1. Não muda regra de jogo.

## Contexto
O jogo só abria um salvamento com `version === 1`. Qualquer outro caso caía numa partida nova, e o salvamento automático então **sobrescrevia** o save antigo do Tales. A primeira vez que o formato do mundo mudasse, o reinado dele seria apagado em silêncio. Importar também aceitava qualquer texto com `provinces` e `rng`, sem checar versão.

## Decisão
- `WORLD_VERSION` (em `src/engine/types.ts`) é o número do formato. `migrate()` (`src/persistence/migrate.ts`, código puro) aplica migrações em cadeia, uma versão por vez, sem alterar o que recebeu. Save sem campo de versão conta como v1. Versão mais nova que a do jogo, migração que falta ou que quebra viram `SaveError` com mensagem pronta para o jogador.
- `src/persistence/store.ts` guarda no IndexedDB. Antes de migrar, grava uma cópia do original (`antes-da-migracao`). Se o save não abre, grava o texto bruto em `recuperacao`, que o salvamento automático nunca sobrescreve, e o jogo avisa na tela.
- Exportar e importar passam pelo mesmo módulo, então importar um save antigo migra em vez de quebrar.
- O motor não importa nada de `src/persistence/`.

## Como mudar o formato do mundo daqui para frente
Suba `WORLD_VERSION`, acrescente `N: (raw) => ({...raw, campoNovo: padrão})` em `MIGRATIONS` e guarde um save da versão antiga em `tests/fixtures/` com teste de que o futuro continua igual.

## Fora desta decisão
Orçamento dos Fios e vários espaços de salvamento (E1, parte 2). Botão para copiar o salvamento guardado em `recuperacao` (PENDENTE: hoje ele fica no aparelho, sem botão).
