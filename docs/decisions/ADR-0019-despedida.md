# ADR-0019: A despedida do soberano mora no reinado que acabou

- **Data:** 08/12/2026
- **Estado:** PROPOSTA (a ideia de um fim que conta como o soberano será lembrado foi CONFIRMADA pelo Tales em 08/12/2026)

## Contexto
O fim do reinado já existia (morte só depois de anos de aviso, abdicação, título da Crônica), mas acabava num aviso de uma linha e numa entrada da Crônica. O Tales pediu um encerramento que conte como o soberano será lembrado, tirado da Crônica, da memória da corte, das ambições e do herdeiro, sem prever nada antes (ADR-0017) e sem repetir texto.

## Decisão
- O motor monta a lembrança inteira (`lembrancaDoReinado`, em `src/engine/systems/lembranca.ts`) no momento da sucessão, antes de a coroa mudar de mãos, porque depois disso a memória da corte vira a página. O resultado fica salvo no próprio reinado (`w.legado.reinados[i].lembranca`), e a tela só desenha.
- A escolha das variantes é por índice (número do reinado e anos), sem o RNG do mundo, para não mudar o resto da partida.
- A tela abre sozinha enquanto a lembrança não foi vista (`vista`), por cima de qualquer outra folha, em tela cheia e com o tempo parado.
- A memória do elenco é resumida numa lembrança só na sucessão (30% do que sentia), em vez de guardar lembranças em segunda pessoa que já não valem para quem herda.

## Consequências
- O save cresce alguns KB por reinado que acaba. Saves antigos continuam funcionando: reinados sem `lembranca` aparecem no livro sem botão de reler.
- Pedidos de audiência criados antes da sucessão não são reescritos (limitação anotada na spec).
