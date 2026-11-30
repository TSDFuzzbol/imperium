# Tramas da corte

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026. Regras, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/tramas.test.ts`).
- **Código:** `src/engine/systems/tramas.ts`; investigação "Quem se reúne à meia-noite", desmonte na conversa a sós e ação "Mandar prender" em `src/engine/systems/agenda.ts`; aviso vermelho nas tardes do Salão.
- **Regra do Tales para os riscos:** punição bem dosada. Aviso, saída e troco. Nada pula do nada para o golpe, e ninguém morre.

## Regras
| O quê | Como |
|---|---|
| Quem trama | Dama Vaelmont, Duque Vhalmar (se presente), Lisandro, Otaviano ou Madre Clemência, com estima de −15 ou menos. Todos podem ser chamados a sós. |
| Quando nasce | 25% por mês, se não houver trama aberta e já tiverem passado 120 dias da última. Começa pelo mais magoado. |
| Etapas | Sussurro, Recrutar, Preparar, Agir; ~4 semanas cada (cerca de 4 meses do primeiro aviso ao estouro). Cada etapa deixa Fio e crônica. |
| Pistas | Desde a primeira etapa, aviso nas tardes: a Muda ouviu passos; depois, de que lado vem. Na etapa 3 o líder aparece sozinho. |
| Saídas | **Investigar** (Pardal, teste de Teia) revela o líder. **Conversar a sós** com o líder revelado desmonta a trama, e ele fica devendo (+6). **Prender** acaba na hora, mas o líder (−10) e o grupo dele (−6) guardam. |
| Troco | Frustrar uma trama: cada casa presente (menos a do líder) +2. |
| Estouro | Até 3.000 coroas desviadas, o grupo do líder −6 e a nobreza da província dele −6. Nada de morte, nada de perder o trono. |

Save: `World.trama` é opcional. Sem migração.

## Lacunas
- Só uma trama por vez, e sempre com o mesmo tipo de estouro. Tramas diferentes (tomar um cargo, um veneno anunciado e frustrável) podem vir depois.
- Quem trama não age nas audiências de um jeito diferente.
