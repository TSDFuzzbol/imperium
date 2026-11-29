# ADR-0009: Meses com nomes próprios no Calendário Imperial

**Estado:** CONFIRMADO pelo Tales (29/11/2026, "Meses com nomes próprios").

## Contexto
O calendário já tinha 12 meses de 30 dias, mas com os nomes do nosso calendário. A crônica mostrava "30 de Fevereiro", que parecia bug, e os nomes reais quebravam o clima de um mundo inventado.

## Decisão
Os 12 meses de Eldoria passam a se chamar, em ordem: Geada, Degelo, Semeadura, Brotação, Florada, Sol Alto, Estio, Ceifa, Colheita, Fartura, Névoa e Noite Longa. Os nomes seguem o ano da lavoura: plantio e chuva nos meses 3 a 7, colheita nos meses 8 a 10 (`GROW_MONTHS`, `HARVEST_MONTHS`). A partida ainda começa no dia 12 do mês 3 (Semeadura). Os nomes em si são PROPOSTA de redação e podem mudar sem mexer em regra.

## Consequências
- Só texto mudou: `MONTHS` (`src/data/eldoria.ts`) e os textos que citavam mês pelo nome (tutorial, relatórios do intendente, rótulo de chuva, habilidade Couro, introdução).
- Nenhuma regra, constante de calibração ou campo do save mudou. Saves antigos continuam válidos porque guardam o dia, não o nome do mês.
- Tirado da introdução da criação o rótulo "PROPOSTA de criação em 4 passos" (a criação foi aprovada em 26/11/2026).
