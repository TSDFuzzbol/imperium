# Dilemas de verdade

**Estado:** IMPLEMENTADO e TESTADO (`tests/dilemas.test.ts`). Regras, números e textos são **PROPOSTA** (03/12/2026).
**Pedido do Tales (03/12/2026):** "sinto que as escolhas n mudam nada". É o PR 2 de 3, depois dos ecos (`ecos.md`).
**Código:** `src/engine/systems/dilemas.ts`; teto da gratidão em `src/engine/systems/politics.ts` (`GRATIDAO_TETO`); prévia nos botões em `src/ui/app.ts` (`dispatchCard`).

## O problema medido
Aceitando sempre a primeira opção por 3 anos (sementes 3, 7 e 11), a Liga chegava a 94-98 de aceitação e a Ordem a 80-98, ao mesmo tempo, mesmo sendo rivais. Dizer sim a tudo não custava nada além de algumas coroas.

## Regras (PROPOSTA)
1. **Todo grupo tem um outro lado.** Liga x Ordem e Casa Merrow; Exército x Casa Rhovar e Liga; Vaelmont x Avarenne e povo de Valtheris; Avarenne x Caldran; o povo de cada província x a casa nobre dela. Cada par tem um motivo escrito.
2. **Sim desagrada o rival.** Uma resposta que agrada um grupo com peso 3 ou mais deixa no rival uma mágoa de metade desse peso. **Não agrada o rival** com um quarto do peso. A mágoa (ou o agrado) de um rival por um mesmo grupo não passa de 18 e esquece 12% por mês.
3. **A prévia aparece antes.** Cada opção do cartão mostra ▲ quem ganha e ▼ quem perde (até dois nomes de cada lado), juntando o grupo de quem pede, os rivais dele e os grupos que a opção escrita já mexe (acontecimentos, pedidos e ecos).
4. **O outro lado vem cobrar.** Um favor de peso 5 ou mais tem 35% de chance de trazer o rival à sala de 7 a 21 dias depois (no máximo uma cobrança a cada 14 dias), com a faixa "Porque você…" e duas saídas: compensar (1.500 a 3.500 coroas, o rival fica satisfeito) ou dizer que a coroa não faz troca (o rival se magoa).
5. **Gratidão tem teto.** Na legitimidade, as lembranças boas de um grupo somadas valem no máximo cerca de 25 pontos (curva suave). O Fio mostra a linha "Favores demais já não impressionam".

## Números medidos (3 anos, sementes 3, 7 e 11)
- Aceitando tudo: Liga 41-55, Ordem 33-41, Exército 14-37 (antes 80-98); o cofre fecha em 70 a 15 mil coroas.
- Deixando todos esperarem: igual a antes (reino em revolta nas sementes 7 e 11, rico no cofre).

## O que não está bom ainda
- Dizer sim a tudo ainda não leva a nenhuma crise: só deixa o rei sem dinheiro e com aplausos mornos.
- Faltam pedidos que se excluem de verdade (dois grupos pedindo coisas opostas na mesma semana).
