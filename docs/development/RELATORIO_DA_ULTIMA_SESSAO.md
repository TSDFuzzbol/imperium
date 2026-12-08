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

## Sessão anterior no mesmo dia

**08/12/2026 · Thread "Fazer a memória da corte gerar histórias"** · branch `claude/project-thread-8mbgk3`

### Pedido do Tales
Das seis ideias para deixar o jogo mais imersivo, o Tales respondeu "pode fazer todas". Esta thread cuidou de duas: **a corte lembra o que você fez** (os acontecimentos nascem do que cada pessoa lembra, e os forasteiros também puxam histórias) e **o passado volta mais vezes** (o passado sorteado do soberano reaparece ao longo do reinado). As outras ideias estão em outras threads.

### O que foi feito (tudo PROPOSTA; spec em `docs/systems/acontecimentos.md`)
- **A corte lembra** (`src/data/eventos-corte.ts`): cada uma das 12 pessoas do elenco tem agora uma história quando gosta muito do soberano e outra quando guarda mágoa (21 novas, além das 4 que já existiam). O cartão diz qual lembrança puxou a história, e a resposta mexe na estima da pessoa. Quem foi embora não puxa história; quem ocupa um cargo no castelo sai da terra dele (corrige, para estes acontecimentos, o Ulric e a Isaura aparecendo em Rhovan e Veyra depois de virem para a capital).
- **Forasteiros puxam histórias** (5): o grato briga na taverna pelo nome do rei, o magoado devolve a chave, a Dama Vaelmont humilha quem tem a confiança do rei, e quem foi mandado embora ou partiu magoado pode voltar meses depois e ser acolhido de novo. Quem fala é o próprio forasteiro, com nome, ofício e rosto.
- **O passado em três capítulos** (`src/data/eventos-passado.ts`, 29 novos): cada resposta do primeiro capítulo leva a um segundo diferente (4 a 8 meses depois), e o segundo leva a um fecho (7 a 13 meses depois). O passado agora aparece três vezes em cerca de dois anos.
- **Teto da memória**: com muita gente lembrando ao mesmo tempo, os acontecimentos da memória ficam com no máximo 45% do sorteio. Sem o teto, num jogo em que o soberano ignora todo mundo, a corte magoada engolia o resto do baralho.
- Correções: Rui e Mestre Gil aparecem com o próprio nome no cartão (antes Rui vinha com nome sorteado).

### O que foi testado
- `npm run typecheck`, `npm test` (247 testes: 246 passam, 1 TODO antigo; 8 novos em `tests/corte-memoria.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Cartões novos olhados na tela 390×844: o forasteiro falando por si (com a faixa "Lourenço Cardoso lembra: você acolheu na corte quando chegou"), a Tia Brásia magoada e o capítulo 2 do irmão Rui com a faixa "Do seu passado".

### O que ainda não está bom
- As histórias do elenco usam um limiar fixo de estima (±6); a mesma pessoa só volta depois da pausa de 500 a 700 dias. Pode ser pouco para quem joga muito tempo.
- Os forasteiros ainda não puxam histórias pelo ofício (um trovador grato poderia compor uma canção, por exemplo).
- Os textos ainda dizem "o rei" em alguns lugares quando quem reina é rainha (problema antigo, não só destes).
