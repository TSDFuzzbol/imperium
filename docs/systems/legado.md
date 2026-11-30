# Fim do reinado e legado

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026. Regras, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/legado.test.ts`).
- **Código:** `src/engine/systems/legado.ts`; ações `sucessor` e `abdicar` em `src/engine/systems/agenda.ts` (tardes 0, fora da lista); cartão "A coroa" no Quarto (`src/ui/app.ts`).
- **Regra do Tales para os riscos:** punição bem dosada. A morte só chega depois de anos de aviso, e a partida nunca termina por surpresa: continua com quem herda.

## Regras
| O quê | Como |
|---|---|
| Idade | `idadeSoberano(w)`: `nasceu` (quem herdou) ou `age` + anos passados. |
| Sinais | A partir dos 60, um sinal por ano na Crônica. |
| Aviso | Aos 68, o médico fala a sós (Crônica de peso 3 e pausa). Diz quem herda e onde mudar. |
| Morte | Só a partir dos 70: 8% no ano, +4% por ano, até 60%. Sorteio mensal equivalente. O Quarto mostra a chance do ano. |
| Quem herda | Escolha do jogador no Quarto. Sem escolha: primeiro filho, depois o cônjuge, depois alguém do povo escolhido pelo conselho. |
| Abdicar | Botão "Passar a coroa em vida", com confirmação que mostra o título antes. Bloqueado só durante uma viagem. |
| Título | 3+ ambições: "o Grande". Uma ambição: título dela (pão: "o que Alimentou Eldoria"; dívida: "o Prudente"; casas: "o Conciliador"; povo: "o Amado"; fronteira: "o Guardião da Fronteira"). Sem ambição: menos de 3 anos "o Breve"; povo com aceitação média > 20 "o Bom", < −20 "o Severo", senão "o Humilde". |
| Legado | Cada ambição cumprida no reinado: lembrança em todos os grupos (+3 no povo, +2 nos outros), que perde só 1% por mês. |
| Herdeiro | Habilidades: 1 em tudo, +1 Tinta e +1 Rostos (criado no castelo), +1 na melhor habilidade de quem reinou, +1 a cada 3 tardes de ensino. Todos os grupos: +1 "a coroa ficou no sangue". |
| Regência | Herdeiro com menos de 16: o cônjuge (se o soberano morreu), quem abdicou, ou a Tia Brásia divide o governo. Uma tarde a menos por semana; sem cortejar, casar, disfarce ou viagem. Acaba aos 16, com Crônica. |
| Cônjuge herda | Habilidades: 1 em tudo, +3 na que a pessoa admira, +1 Rostos, +1 Teia. A casa ou grupo dela +4. Os filhos continuam. |
| Alguém do povo | Ofício, laço, província e aparência sorteados; base do ofício + 3 pontos. Povo +2, casas −2. |
| O que zera | A agenda da semana e a família (menos os filhos, quando o cônjuge herda). Uma viagem em curso acaba. Quem foi cônjuge ou namoro do soberano anterior não pode ser cortejado. |
| O que continua | Tudo o mais: cofre, províncias, rival, tramas, ambição em curso, brasão. |

## Limitações conhecidas
- O retrato do herdeiro criança é de adulto.
- Os irmãos do herdeiro somem da família.
- As 12 pessoas da corte continuam com as memórias do soberano anterior.
- O herdeiro guarda o `oficio` do pai em alguns textos (relatórios, disfarce).
