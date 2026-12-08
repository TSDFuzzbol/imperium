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

## Outras sessões do mesmo dia

**08/12/2026 · Thread "Viver o reino de dentro"** · branch `claude/project-thread-a53p8a`

### Pedido do Tales
"pode fazer todas", respondendo à lista de ideias do coordenador. Esta thread fez a ideia 5: sair disfarçado e viajar pelas províncias em cenas próprias, e um herdeiro com personalidade que se forma com o que vê o rei fazer. Regras de sempre: imersão (nada de prever no botão), pixel art isométrica.

### O que já existia
Disfarce (PR #31) e viagem (PR #34) como ações da agenda que devolviam um parágrafo; filhos com tardes e ensino de habilidade (PR #36); herdeiro e sucessão (PR #38).

### O que foi feito (ideia CONFIRMADA; textos, regras e números PROPOSTA)
- **Cenas de fora** (`docs/systems/cenas-de-fora.md`, ADR-0018): uma folha com o lugar desenhado, a situação e duas a quatro coisas para fazer. A reação aparece embaixo, e "Continuar" leva à próxima batida.
- **A noite disfarçada:** chegar (balcão, canto escuro ou o ofício antigo), ouvir (a verdade, e mais uma para quem ouve bem: trama, tropas do rival ou cofre) e um acontecimento do lugar (10 ao todo: o cobrador, a canção, o sal sem pedágio, os dados viciados, as botas do recruta, o veterano de Teodoro, a colher de prata, o copeiro estranho, as sobras, a fofoca das criadas). Cada escolha muda a chance de ser reconhecido, que só se decide no fim. Reconhecido, a saída é dentro da cena.
- **A viagem:** a estrada na partida (ponte caída, salteadores, petição de um menino, romaria), o banquete da casa no 4º dia e a praça no 9º (gente do elenco daquela província, fome, ferreiro revoltado ou festa, conforme o estado real da província). O tempo para quando a cena abre.
- **5 cenários novos** em pixel art isométrica, mesma paleta dos cômodos: taverna, cantina do quartel, cozinhas, estrada (a carroça leva o brasão do jogador) e salão dos senhores (`assets/cenas/`, `tools/arte/cenas-fora.py`). Gerados no Figma e reduzidos como os cômodos.
- **O jeito dos filhos** (`docs/systems/herdeiro.md`): quatro eixos (mão dura ou branda, perto do povo ou da nobreza, franco ou astuto, ousado ou cauteloso). A criança copia o que vê a partir dos 4 anos: ações da agenda, decretos, respostas na sala do trono, brinde ou boato do disfarce, e de perto o que acontece na viagem (o herdeiro de 6 a 15 anos vai junto). Quem passa mais tardes com ela é copiado com mais força; a criança "do contra", esquecida, faz o contrário. No Quarto aparece em palavras; a ama conta na Crônica; o herdeiro pergunta "por quê?" e a resposta muda o jeito; quando herda, a corte reage ao jeito e uma habilidade sobe.

### O que foi testado
- `npm run typecheck`, `npm test` (263 testes passam; 17 novos em `tests/cenas.test.ts` e `tests/herdeiro.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros; `node tools/shot-cenas.cjs` (novo) joga uma noite na taverna e uma viagem na tela 390×844.
- Uma rodada de 25 sementes × 2 anos com disfarce e viagem toda semana e escolhas aleatórias: as 24 batidas apareceram, nenhum erro.
- Testes mudados com motivo: `tests/disfarce.test.ts` e `tests/conversas.test.ts` agora jogam a noite (`tests/fixtures/cenas.ts`), porque o reconhecimento e o freguês só acontecem no fim da cena.

### O que ainda não está bom
- O banquete mostra um rei de coroa na cabeceira mesmo quando quem governa é rainha.
- As árvores e a grama da estrada ficaram marrons (a paleta comum só tem dois verdes).
- Quem faz disfarce e viagem o tempo todo deixa o herdeiro no máximo de "perto do povo" e "ousado" em uns dois anos.
- O monte de acontecimentos é pequeno (3 a 4 por lugar); depois de alguns meses começa a repetir.
- Visitas curtas, a praça e as conversas a sós ainda não viraram cena.
