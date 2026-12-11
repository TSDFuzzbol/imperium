# Sistema: tempo e ciclo

- **Regras:** CONFIRMADO (D4: dias corridos, pausa, 3 velocidades, ciclos mensais). Calendário de 12 meses de 30 dias e início em 12/03/1427: PROPOSTA.
- **Código:** IMPLEMENTADO e TESTADO · `src/engine/sim.ts`, `src/engine/core.ts`, relógio da tela em `src/ui/app.ts`
- **Fonte:** Memória Mestra §13.2; ESPEC_FUNDACAO §1 e §3

## 1. Objetivo
Fazer o mundo andar sozinho, com o dia a dia vivo e o custo baixo dos ciclos mensais.
## 2. Escopo
Dentro: avanço de dia, fechamento de mês, ordem dos sistemas, pausa automática. Fora: estações com clima próprio (só a chuva mensal existe), ciclos mais longos para Estados estrangeiros.
## 3. Dependências
Todos os sistemas do ciclo mensal.
## 4. Estados e dados
`World.day` (dias desde o início), `World.pauseRequest`. Datas calculadas por `dateOf`.
## 5. Regras
`stepDay`: ordens que chegaram → relatórios que chegaram → audiências vencidas → (último dia do mês) ciclo mensal na ordem fixa de `monthly()` → dia + 1.
A interface roda 1 dia a cada 2,5 s, 0,9 s ou 0,25 s (PROPOSTA, mais lento a pedido do Tales em 30/11/2026; antes 700, 220 ou 60 ms) e para quando `pauseRequest` é preenchido ou quando **qualquer coisa nova pede resposta** (se a pausa automática estiver ligada, o padrão).

### 5.1 Pausa quando algo pede resposta (CONFIRMADO pelo Tales, 11/12/2026; detalhes PROPOSTA)
Pedido: "toda vez que aparecer coisa pro rei responder o tempo pare automaticamente, pra não perder nada".
`src/engine/systems/pendencias.ts` lista tudo que espera o soberano, cada item com uma chave estável:
audiências da sala do trono (inclui a adiada que voltou e o urgente do meio da semana), crises (abrir ou subir de etapa),
trama da corte (começar e cada pista nova), perguntas da agenda (`ESCOLHAS`: disfarce reconhecido, regente, parto, nome...),
conversa a sós esperando resposta e cenas que abrem por cima. A tela tira uma foto das chaves antes de cada dia e outra depois;
se nasceu uma chave, o tempo para e o aviso diz o mais grave: "Pausado: Fome em Esteren. E mais 2 esperam resposta."
O que entra na sala porque o rei respondeu alguém (a antessala anda) não para nada: o rei já está olhando.
O tempo só volta quando o jogador toca ▶. A carta do escrivão, as cenas e a despedida continuam parando sempre, sem aviso por cima.
Sistema novo que ponha algo para responder no Salão entra numa linha em `pendencias()`, sem precisar marcar `pauseRequest`.
## 6. Entradas e saídas
Entrada: o `World`. Saída: o `World` mutado; `true` se fechou um mês.
## 7. Interações
É o maestro: define a ordem e, portanto, as dependências implícitas entre sistemas.
## 8. Critérios de aceitação
Determinismo; um ano de jogo em menos de 1 s em servidor; nada de NaN ou negativo em 10 anos.
## 9. Testes
`tests/engine.test.ts` (determinismo, ordens viajam), `tests/longrun.test.ts` (10 anos, orçamento de tempo), `tests/pendencias.test.ts` (toda audiência e crise nova para o tempo no dia em que chega; dia sem novidade não para). Capturas: `tools/shot-pausa.cjs`.
## 10. Lacunas
Pessoas e agenda "por dia" (§13.2) ainda não existem, porque não há personagens. Estados estrangeiros em ciclos próprios: PENDENTE.
