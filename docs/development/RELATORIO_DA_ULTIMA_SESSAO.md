# Relatório da última sessão

**08/12/2026 · Thread "Mostrar reação nas crises e visitas"** · branch `claude/project-thread-e964r5`

## Pedido do Tales
Na lista de ideias do coordenador, o Tales disse "pode fazer todas". Esta sessão fez a 4: o cartão de reação (rosto, fala e estima, PR #43) também nas crises e nas visitas dos forasteiros. As outras ideias estão em outras threads.

## O que foi feito (tudo PROPOSTA)
- **Crises:** ao responder uma crise (grão, isenção, importação, tropas, soldo, ir em pessoa, praça na capital), quem fala por ela reage na hora. A primeira resposta tem fala própria da ação e dá +2 de estima a quem é do elenco; as seguintes têm falas de "de novo"; quem esperou a crise piorar ouve "Agora, Majestade? Bom. Antes tarde." Quem está muito ressentido não sai satisfeito com a segunda ajuda. Gente da província (fora do elenco) reage sem barra de estima.
- **Forasteiros:** a reação deixou de ser genérica: nome, ofício (ou cargo), estima de antes e de depois e falas com o bordão de cada um. Quem é mandado embora "pega a estrada".
- **Conserto:** "Aparecer na praça" estava no cartão da crise da capital, mas não contava como ação. Agora conta.
- Nada aparece antes nos botões (ADR-0017).

## O que foi testado
- `npm run typecheck`, `npm test` (246 testes: 245 passam, 1 TODO antigo; 7 novos em `tests/reacao-crises.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11.
- Na tela 390×844, com um save de crise de fome em Veyra e um forasteiro chegando: Bento reagiu ao grão e depois à isenção; o cartógrafo acolhido reagiu com estima +4.

## O que ainda não está bom
- As outras ações da agenda (estudar, investigar) ainda não têm reação com rosto.
- O segredo contado pelo Pardal ainda mostra a reação do Pardal, não a do forasteiro (de propósito: o forasteiro muitas vezes nem sabe).
- A barra de estima de quem está como "Inimigo" pinta do meio até a ponta, o que confunde um pouco (já era assim).

---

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
