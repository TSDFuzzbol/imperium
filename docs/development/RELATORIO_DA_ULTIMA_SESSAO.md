# Relatório da última sessão

**08/12/2026 · Thread "Dar peso ao casamento e ao herdeiro"** · branch `claude/project-thread-1qf354`

## Pedido do Tales
"pode fazer todas" para a lista do coordenador; o item desta thread: a escolha do casamento mexe com as casas nobres, e o herdeiro cresce de verdade. Regras dele: imersão (o botão não conta o que vai acontecer), punição dosada, nada se repete igual.

## O que entrou (tudo PROPOSTA; ver `docs/systems/linhagem.md`)
- **Casamento e casas:** dote pago ao cofre; quem foi cortejado e ficou para trás guarda rancor e, meses depois, casa em outra casa (as duas viram uma família só, e o convite chega); o cônjuge de uma casa traz pedidos da família (9 no total, nunca repete) e o soberano fica entre o cônjuge e as outras casas; o cônjuge que veio do povo é esnobado pela corte (3 desfeitas) e o soberano escolhe se defende.
- **Herdeiro que cresce:** batizado com padrinho, primeira palavra (contada pela ama, mostra o tempo junto), febre (nunca mata), preceptor (6 opções, ensina todo mês e conta na sucessão), primeira vez diante da corte (o jeito aparece em público), noivado (até 3 casas pedem a mão), os 13 anos (foge à noite ou pede o Conselho, conforme o tempo junto) e a maioridade (uma tarefa). Padrinho, noivado e tarefa pesam na coroação.
- Quarto: o cônjuge mostra a casa e o dote; cada filho mostra padrinho, preceptor, noivado e tarefa.
- O botão de fim das cenas dentro do castelo diz "Seguir" (antes dizia "Voltar ao castelo" até na pergunta do herdeiro).

## O que foi testado
`npm run typecheck`, `npm test` (307 passam; 13 novos em `tests/linhagem.test.ts`), `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, e capturas das 8 cenas em 390×844 (`tools/linhagem-saves.ts` + `tools/shot-linhagem.cjs`), sem undefined/NaN.

## O que ainda não está bom
- Só o herdeiro vive os marcos; os irmãos não.
- O noivado não vira casamento do herdeiro.
- As uniões entre casas ainda não alimentam as tramas.
- As cenas usam os cômodos que já existem (o batizado acontece na sala do trono, o noivado no salão); não há arte de capela nem de criança.
