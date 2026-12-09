# Sistema: o rival (antes Karsk)

> **29/11/2026 (CONFIRMADO pelo Tales):** o rival é sorteado em cada partida entre os 5 vizinhos com fronteira (Karsk, Mordane, Valedorn, Edria, Theryn). O sorteio vem de um hash da semente (`rivalForSeed`, `src/engine/world.ts`), sem gastar o RNG do mundo. Dados em `src/data/rivais.ts`: nome, capital, província de fronteira (a mesma de `PROV_DATA.foreign`: Karsk→Rhovan, Mordane→Dornhelm, Valedorn→Caldris, Edria→Veyra, Theryn→Merovan), o rio ou montanha que separa, 3 lugares de incursão, o forte e a tropa (PROPOSTA). O estado continua em `World.karsk` (não se renomeia campo do save); `World.rival` é opcional e saves antigos são Karsk. Incursões, notícias da fronteira (o capitão da província de fronteira; Ulric só quando é Rhovan), testes de habilidade, vozes, a casa nobre da fronteira e o comércio por terra (nada com o rival) seguem o rival. Testes: `tests/rival.test.ts`.

- **Regras:** PROPOSTA · **Código:** TESTADO (`tests/rival.test.ts`) · `src/engine/systems/karsk.ts`
- **Fonte:** Memória Mestra §10.4 e §14.1 (Karsk é o único vizinho realmente ativo na fatia vertical)

## 1. Objetivo
Um vizinho que age pelo que acredita ver (informação imperfeita) e explora a instabilidade de Eldoria.
## 2. Escopo
Dentro: pressão do rival, a escada de 5 degraus da ameaça, tropas na fronteira, incursões, a guerra, e as respostas da coroa (tributo, presentes, recusa, resgate, mobilização). Fora: economia e política interna do rival, diplomacia com os outros vizinhos.
## 3. Dependências
Guarnição da província de fronteira (defesa percebida), inquietação das províncias, pretendente, degrau da casa de fronteira, tesouro.
## 4. Estados e dados
`World.karsk`: `troops`, `aggression` (= pressão), `lastRaidMonth`, `estimate`, e os campos opcionais `pressure`, `stage`, `stageDay`, `tribute` (meses de tributo que ainda valem), `paid` (tributos já pagos), `wars`, `won`. Saves antigos sem esses campos começam em vigia.
## 5. Regras (29/11/2026, PROPOSTA)
**Pressão mensal** (0 a 1): `apetite (0,025) + 0,004 × tributos já pagos + 0,1 × fraqueza − 0,03 × (medo − 1) − alívio do tributo (0,05 por mês pago)`. Fraqueza = inquietação, pretendente, casa de fronteira em revolta, moral baixa, guarnição muito menor que o rival. Medo = guarnição percebida ÷ (60% das tropas do rival), até 2.

**Tropas** andam 15% por mês na direção de `6.000 + 16.000 × pressão` (antes cresciam sem limite).

**Escada da ameaça:** Vigia (0) → Exigência (0,25) → Escaramuças (0,45) → Ultimato (0,65) → Guerra (0,85). Para descer, a pressão precisa cair 0,08 abaixo do limiar. Cada mudança gera o Fio `rival:degrau` e uma página da Crônica; subir para Escaramuças ou acima pausa o jogo.
- **Exigência:** um enviado pede audiência (`rival:exigencia`). Tributo (8.000, +50% a cada tributo já pago, alivia 4 meses), presentes (2.000, pressão −0,1) ou recusa (pressão +0,05, exército gosta).
- **Escaramuças:** incursões passam a acontecer (no máximo a cada 2 meses).
- **Ultimato:** pedido urgente (`rival:ultimato`). Resgate (25.000, pressão −0,2 e 10 meses de alívio), mobilizar (12.000, +1.500 soldados e moral na fronteira) ou recusar.
- **Guerra:** uma batalha grande. Exército do rival 35–50% das tropas contra soldados × moral × 1,3 (o forte e o rio). Vitória: rival perde metade da força, pressão −0,75, memórias boas. Derrota: mortos, grão levado, até 15.000 de resgate, pressão −0,6, mágoa longa na província.

**Trégua (30/11/2026):** depois de uma guerra, por 12 meses a pressão não sobe (o rival se refaz). **Recrutamento:** a guarnição da fronteira com soldo em dia recruta 6% do que falta para 5.000 soldados por mês, tirando gente dos camponeses da província (Fio `recrutas:<província>`). Sem soldo, não recruta. **Fronteira armada por Teodoro:** quando o rival não é Karsk, 4.500 soldados (antes 3.500) saem de Rhovan para a fronteira dele.

Calibração de 30/11/2026, 3 anos, 6 sementes, recusando tudo: 1 guerra em 3 anos, e a fronteira resistiu em todas (antes: 2 a 4 guerras, com a guarnição fora de Rhovan chegando a zero). Pagando e presenteando: nenhuma guerra, ameaça quase sempre entre vigia e exigência.

Calibração antiga (29/11/2026) com 3 anos e 30 sementes: quem paga e presenteia fica quase sempre entre vigia e exigência; quem recusa tudo enfrenta uma guerra a cada ano, mais ou menos.
## 6. Entradas e saídas
Saída: fatos `karsk`, `rival:degrau`, `rival:guerra`, `incursao`, `rival:tributo`, `rival:recusa`, `rival:mobilizar`; perdas na fronteira; pausa automática.
## 7. Interações
→ População e economia da fronteira, → Legitimidade (exército, casas), → Tesouro (tributo, resgate), → Ambição "Paz pela força na fronteira".
## 8. Critérios de aceitação
Soldados da fronteira nunca negativos. Tropas do rival limitadas em 10 anos (antes: 150 a 340 mil). A ameaça sobe com fronteira fraca e cai depois da guerra. Tributo acalma e encarece.
## 9. Testes
`tests/rival.test.ts` (10 testes), `tests/longrun.test.ts`.
## 10. Lacunas
P3 respondida em parte: o que limita o rival agora é o medo da guarnição e o esgotamento depois da guerra. Ainda faltam estações, custo interno e mais de um vizinho ativo.

## O que o rei vê (09/12/2026, PROPOSTA)
Na Sala de guerra o rival aparece só como uma faixa "X a Y" em torno de `karsk.estimate` (±15%, arredondada a 500), no cartão Tropas, na plaquinha da camada Tropas do mapa e na folha da província de fronteira (`src/ui/tropas.ts`). O número verdadeiro (`karsk.troops`) nunca vai para a tela.
