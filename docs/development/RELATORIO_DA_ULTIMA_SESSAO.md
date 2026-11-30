# Relatório da última sessão

**30/11/2026 · Thread "Dar propósito ao jogo" (sem limite de audiências)** · branch `claude/project-thread-59sqjj`

## Pedido do Tales
"acho que os limites de respostas são ruins, tire isso pra poder atender todos que precisam".

## O que foi feito (CONFIRMADO pelo Tales, ADR-0014)
- O soberano pode receber todos na sala do trono. Saiu o limite de 5 por semana (`SLOTS`).
- Cada pessoa recebida chama a próxima da antessala para a mesma semana. Quem já foi recebido não volta na mesma semana.
- A linha da semana no Salão diz quantos você já recebeu e "Pode receber todos"; o tutorial mudou junto.
- Continua: quem fica na sala sem ser recebido até a semana virar lembra disso.
- As tardes da agenda (3 por semana) continuam com limite, porque são o tempo do rei fora da sala, não respostas.

## O que foi testado
- `npm run typecheck`, `npm test` (169 testes, todos passando), `npm run build`.
- Teste novo em `tests/triagem.test.ts`: responder todos esvazia a sala, puxa gente da antessala e ninguém se repete na semana.
- Jogando um ano respondendo tudo (sementes 3, 7 e 11): de 7 a 10 pessoas por semana, a sala esvazia toda semana.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.

## O que ainda não está bom
- Sem limite, a pressão de escolher quem ouvir sumiu. A pressão agora fica no que responder (custo, cofre, quem se irrita), nas crises e no rival.

## Depois: dias mais lentos (Tales, 30/11/2026: "os dias poderiam passar mais lento")
- Velocidades do relógio (PROPOSTA): normal 1 dia a cada 2,5 s (antes 0,7 s), rápido 0,9 s (antes 0,22 s), muito rápido 0,25 s (antes 0,06 s). Um mês no normal dura uns 75 segundos; no muito rápido, uns 8.
- Só mexe na interface (`SPEEDS` em `src/ui/app.ts`); o motor e os testes não mudam. Spec em `docs/systems/tempo.md`.
