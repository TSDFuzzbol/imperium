# Relatório da última sessão

**09/12/2026 · Thread "Variar o que o Leitor de Rostos descobre"** · branch `claude/project-thread-hk1wi4`

## Pedido do Tales
"ta so aparecendo isso ai de 9100, toda vez": passar no teste de Leitor de Rostos disfarçado ("Perguntar mais, como quem não quer nada") trazia sempre "um homem que voltou da fronteira jura que Mordane tem uns 9100 homens em armas".

## A causa
`maisUmaVerdade` (em `systems/cenas.ts`) tinha só três saídas, em ordem fixa: a trama escondida, se houvesse; senão, o número de soldados do rival, que existe sempre. Sem trama aberta, era sempre o rival, e o número quase não muda. Nada guardava o que já tinha sido ouvido.

## O que entrou
- `src/engine/systems/ouvidos.ts`: boatos tirados do estado real (trama em dois passos, crises, rival, corte, grupos, províncias, pretendente, Liga, cofre, celeiro). Cada um tem uma chave; o que já se ouviu fica em `agenda.ouvidos` e não volta, a não ser que o mundo mude (ex.: mil soldados a mais). Urgentes primeiro. Sem novidade, a noite diz que não havia novidade.
- O nome de um cúmplice ouvido assim vira pista verdadeira no dossiê da trama.
- Os dois caminhos que usam isso (ficar quieto no balcão e o teste de Leitor de Rostos) passam a variar.
- Outros testes de habilidade: os das audiências (`skills.ts`) são frases fixas de cada caso, e o caso não volta (ADR-0020); não têm o problema.

## O que foi testado
`npm run typecheck`, `npm test` (339 passam, 3 novos em `tests/ouvidos.test.ts`: noites seguidas sem repetir em 3 sementes, o rival só volta com o exército mudado, trama em dois passos virando pista).

## O que ainda não está bom
- Os acontecimentos da noite disfarçada (3 a 4 por lugar) voltam depois de 120 dias. Ficou em PENDENCIAS: precisa de mais casos escritos.
- A primeira coisa ouvida em cada lugar (a fome do porto, o quartel, as cozinhas) mostra o estado real, mas pode sair parecida se o mundo não mudou.
