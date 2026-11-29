# Relatório da última sessão

**29/11/2026 · Sessão "E1 parte 1: salvamento versionado"** · branch `claude/persistencia-versionada`

## O que foi feito
- **Bug achado e corrigido:** o jogo só abria save `version === 1`; qualquer outro caía numa partida nova e o salvamento automático apagava o save antigo. Importar aceitava qualquer texto com `provinces` e `rng`.
- Novo `src/persistence/`: `migrate.ts` (versão, migrações em cadeia, `SaveError`, exportar/importar) e `store.ts` (IndexedDB, cópia antes de migrar, `recuperacao` para save que não abre). O motor não importa daí. ADR-0010.
- Interface: usa o módulo; salvar avisa se o aparelho recusar; o aviso agora aparece também na tela de criação.
- `tests/persistence.test.ts` + `tests/fixtures/save-v1.json` (7 testes): v1 abre e o futuro é idêntico (mesma semente, 60 + 300 dias), save sem versão, não altera a entrada, cadeia em ordem, versão futura e migração quebrada, texto inválido, exportar/importar.

## Testes
typecheck ok; 28 testes passam, 1 `todo`; build ok. Testado no navegador: salvar, recarregar (mesmo dia), e save de versão 99 injetado no aparelho: abre a criação, mostra o aviso e guarda o texto original em `recuperacao`, sem apagar.

## O que não está bom (honesto)
- O save continua crescendo ~500 KB por ano (4,5 MB em 10 anos). O orçamento dos Fios (E1, parte 2) não foi feito; o `test.todo` do tamanho continua.
- O texto guardado em `recuperacao` não tem botão para copiar: está seguro no aparelho, mas só quem mexe no código chega nele. PENDENTE de interface.
- Vários espaços de salvamento esperam o ok do Tales.

## Próximo passo recomendado
E1 parte 2: resumir fatos antigos dos Fios (mexe no motor, precisa de cuidado com o determinismo) e trocar o `test.todo` por um teste de 30 anos.
