# Fim do reinado e legado

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026. Regras, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/legado.test.ts`).
- **Código:** `src/engine/systems/legado.ts` e `src/engine/systems/lembranca.ts`; ações `sucessor` e `abdicar` em `src/engine/systems/agenda.ts` (tardes 0, fora da lista); cartão "A coroa" no Quarto (`src/ui/app.ts`).
- **Regra do Tales para os riscos:** punição bem dosada. A morte só chega depois de anos de aviso, e a partida nunca termina por surpresa: continua com quem herda.

## Regras
| O quê | Como |
|---|---|
| Idade | `idadeSoberano(w)`: `nasceu` (quem herdou) ou `age` + anos passados. |
| Sinais | A partir dos 60, um sinal por ano na Crônica. |
| Aviso | Aos 68, o médico fala a sós (Crônica de peso 3 e pausa). Diz quem herda e onde mudar. |
| Morte | Só a partir dos 70: 8% no ano, +4% por ano, até 60%. Sorteio mensal equivalente. O Quarto mostra a chance do ano. |
| Quem herda | Escolha do jogador no Quarto. Sem escolha: primeiro filho, depois o cônjuge, depois alguém do povo escolhido pelo conselho. |
| Abdicar | Botão "Passar a coroa em vida", com confirmação. A confirmação não mostra mais o título (ADR-0017: o nome se descobre na cerimônia). Bloqueado só durante uma viagem. |
| Título nos corredores | O Quarto diz o nome que já corre nos corredores ("Nos corredores, já há quem diga o Breve quando você passa"). É o mesmo cálculo do título, dito como boato. |
| Título | 3+ ambições: "o Grande". Uma ambição: título dela (pão: "o que Alimentou Eldoria"; dívida: "o Prudente"; casas: "o Conciliador"; povo: "o Amado"; fronteira: "o Guardião da Fronteira"). Sem ambição: menos de 3 anos "o Breve"; povo com aceitação média > 20 "o Bom", < −20 "o Severo", senão "o Humilde". |
| Nada se repete | Cada título tem três variantes (o Amado, o Querido, o do Povo...). Se um reinado anterior já levou um nome, a Crônica escolhe o próximo. |
| Legado | Cada ambição cumprida no reinado: lembrança em todos os grupos (+3 no povo, +2 nos outros), que perde só 1% por mês. |
| Herdeiro | Habilidades: 1 em tudo, +1 Tinta e +1 Rostos (criado no castelo), +1 na melhor habilidade de quem reinou, +1 a cada 3 tardes de ensino. Todos os grupos: +1 "a coroa ficou no sangue". |
| Regência | Herdeiro com menos de 16: o cônjuge (se o soberano morreu), quem abdicou, ou a Tia Brásia divide o governo. Uma tarde a menos por semana; sem cortejar, casar, disfarce ou viagem. Acaba aos 16, com Crônica. |
| Cônjuge herda | Habilidades: 1 em tudo, +3 na que a pessoa admira, +1 Rostos, +1 Teia. A casa ou grupo dela +4. Os filhos continuam. |
| Alguém do povo | Ofício, laço, província e aparência sorteados; base do ofício + 3 pontos. Povo +2, casas −2. |
| O que zera | A agenda da semana e a família (menos os filhos, quando o cônjuge herda). Uma viagem em curso acaba. Quem foi cônjuge ou namoro do soberano anterior não pode ser cortejado. |
| O que continua | Tudo o mais: cofre, províncias, rival, tramas, ambição em curso, brasão. |

## A despedida: como será lembrado (PROPOSTA, 08/12/2026)
Ideia CONFIRMADA pelo Tales ("pode fazer todas", 08/12/2026). Código: `src/engine/systems/lembranca.ts`, falas em `src/data/despedidas.ts`, tela em `src/ui/despedida.ts`.

Quando o reinado acaba, o motor monta a lembrança antes de a coroa mudar de mãos e guarda em `reinados[i].lembranca`. A tela abre por cima de tudo, em tela cheia, com o tempo parado, em cinco páginas:

| Página | O que mostra | De onde vem |
|---|---|---|
| O momento | O leito (morte) ou o salão do trono (abdicação), o retrato de quem sai e a cena | 3 variantes para cada fim, que giram com o reinado; cita o cônjuge e Teodoro quando cabem |
| O que a corte diz | O cônjuge e três pessoas do elenco, com rosto, uma fala de despedida e a lembrança mais forte delas ("Lembra: ...", com os fios) | Uma pessoa de cada roda (castelo; salões e fé; reino de fora), quem sente mais em cada uma. Se todas sentem igual, uma do outro lado entra. Falas próprias de cada pessoa: duas se gosta (estima 2 ou mais), duas se não gosta, uma morna |
| O que o reino conta | Até 3 momentos da Crônica (o primeiro, o do meio e o último de peso 3; se faltar, de peso 2) e duas vozes do povo | A província que mais gosta e a que menos gosta; a fala muda se a província passou fome ou se revoltou neste reinado |
| Como a Crônica lembra | A biblioteca, o nome com o título, os anos, as ambições cumpridas e a frase do escrivão | Anos, ambições, média do povo e da corte |
| Quem herda | O salão do trono, o retrato e o texto de quem herda | O mesmo texto da Crônica, com o jeito do herdeiro |

Depois fica no **Livro dos reinados**, na Biblioteca (e na lista do Quarto): tocar num reinado relê a despedida. Não usa o sorteio do mundo (as variantes giram por índice).

**A corte vira a página:** cada pessoa do elenco guarda 30% do que sentia pelo soberano anterior, numa lembrança só ("Gostava de Aldo, e espera o mesmo de você" ou "Guarda mágoa do reinado de Aldo"), e se apresenta de novo. Segredos já contados e quem partiu continuam.

## Limitações conhecidas
- O retrato do herdeiro criança é de adulto.
- Os irmãos do herdeiro somem da família.
- Pedidos de audiência abertos antes da sucessão continuam com o texto de antes (por exemplo, "Servi a dois reis. Este não me ouve").
- A carta do escrivão do mês da sucessão diz "o que suas escolhas fizeram", mesmo quando as escolhas foram de quem saiu.
- O herdeiro guarda o `oficio` do pai em alguns textos (relatórios, disfarce).
