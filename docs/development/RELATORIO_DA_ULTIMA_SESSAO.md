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
