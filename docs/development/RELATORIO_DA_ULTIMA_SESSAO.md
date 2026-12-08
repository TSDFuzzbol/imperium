# Relatório da última sessão

**08/12/2026 · Thread "Fazer os cargos agirem pelo rei"** · branch `claude/project-thread-toa1jl`

## Pedido do Tales
O coordenador propôs seis ideias de imersão e o Tales respondeu "pode fazer todas". Esta sessão fez a primeira: **quem ocupa o cargo age pelo rei**. As outras estão em threads próprias.

## O que já existia
12 cargos (PR #52) com jeito escondido para o cargo, que mexia num número do mundo por mês. As ordens assinadas viajavam e valiam sozinhas, sem ninguém no meio (M3 do roteiro).

## O que foi feito (direção CONFIRMADA pela Memória Mestra 5.3; detalhes PROPOSTA; spec em `docs/systems/execucao.md`)
- Cada ordem é levada por quem ocupa o cargo do assunto: o tesoureiro leva impostos e soldo, o intendente o grão, o marechal as tropas, o confessor as doações, o primeiro-ministro as convocações. Cargo vago: um escrivão.
- Quando a ordem chega, a pessoa pode cumprir, cumprir bem, atrasar, desviar, exagerar, puxar para os seus ou engavetar, conforme o jeito para o cargo, a estima pelo soberano e uma índole escondida (Otaviano tem mão leve, o Duque Vhalmar é duro, a Madre puxa para a Ordem, o Pardal é lento…).
- Imersão: nada no botão. Em "Ordens a caminho" aparece só quem leva a ordem. O resultado chega pela Crônica, com Fio. Desvio só tem culpado quando há um mestre dos segredos que dê conta.
- Punição dosada: atraso de 5 a 14 dias, desvio de um quinto, engavetar só com mágoa funda e o gasto volta ao cofre.

## O que foi testado
- `npm run typecheck`, `npm test` (248 passam; 10 novos em `tests/execucao.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas, com uma captura nova da ordem a caminho (`18c-ordem-a-caminho`); `node tools/playtest.cjs` nas sementes 3, 7 e 19 sem erros.

## O que ainda não está bom
- A pessoa não resiste a uma ordem que contraria o que ela quer.
- Não dá para escolher a quem encarregar uma ordem, nem dar ordem secreta.
- Não dá para acusar ou prender quem desviou; só trocar a pessoa.
- Com o marechal e o intendente vagos no começo, uma em cada quatro ordens de tropas e de grão atrasa. Pode parecer duro no início.

## Também em 08/12/2026 (thread "Viver o reino de dentro", PR #58)
O Tales pediu para escolher se o herdeiro vai na viagem. Agora, com o herdeiro de 6 a 15 anos, aparece "O herdeiro vai junto?" antes do regente. Quem fica não vê a estrada. Detalhes das cenas e do jeito dos filhos em `docs/systems/cenas-de-fora.md` e `docs/systems/herdeiro.md`.
