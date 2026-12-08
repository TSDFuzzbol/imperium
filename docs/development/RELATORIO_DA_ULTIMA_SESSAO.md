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

**08/12/2026 · Thread "Impedir que o cofre seque sozinho"** · branch `claude/project-thread-gxyzj0`

## Pedido do Tales
Das seis ideias do coordenador, o Tales disse "pode fazer todas". Esta thread fez a 6: o cofre não pode secar sozinho. O coordenador acrescentou: trocar o zero silencioso por pressão que venha das pessoas (tesoureiro, credores, povo), avisada antes pela boca do mundo, com saída e algo em troca (regra da punição dosada), sem números nem previsões nos botões.

## O que achei medindo (6 sementes, reinado parado)
- O cofre zerava entre o dia 740 e o 1.100 e ficava em zero para sempre, sem ninguém dizer nada antes.
- O rombo do primeiro ano é pequeno. O que esvazia o cofre é a fome de 1428 virando revolta: entre o 2º e o 3º ano, 6 a 8 províncias param de pagar imposto. Isso acontece até quando um jogador de teste responde a toda crise com rosto. Registrei como P17 em `PENDENCIAS.md`, porque mudar isso é decisão de design.

## O que foi feito (tudo PROPOSTA; spec em `docs/systems/aperto.md`)
- **Aviso antes:** três etapas medidas no fim do mês (6 meses de fôlego, menos de um mês, cofre vazio). Cada uma abre com o que se diz pelos corredores na Crônica, um Fio `aperto`, pausa e o cartão urgente do tesoureiro, que diz em palavras o que mais pesa (revolta, soldo, juros ou casa real).
- **Saídas com preço:** empréstimo de honra da casa mais rica (que volta em 240 dias para cobrar: pagar, ceder um ano dos impostos da província dela ou pedir prazo), cortar a casa real pela metade (para sempre), vender terras da Coroa (a renda cai para sempre), vender as joias de Teodoro (a Ordem não perdoa o cálice), subir o imposto, e o crédito da Liga, que volta a ser oferecido quando o cofre aperta. Cada uma mexe com alguém.
- **Se ninguém faz nada:** depois do aviso e de um boato, alguém age pelo soberano: a Liga toma o porto em penhor por um ano, depois o tesoureiro vende terras às pressas, depois a casa real é cortada. No máximo uma medida a cada seis meses, e quem toma qualquer saída não sofre nenhuma.
- O antigo cartão "O cofre está baixo" saiu; o dos banquetes some enquanto há aperto.
- **Polimento achado no caminho:** no cabeçalho, "Novembro de 1429" empurrava os botões de velocidade por cima do número do cofre. O ano agora fica embaixo do mês.

## O que foi testado
- `npm run typecheck`, `npm test` (248 testes: 247 passam, 1 TODO antigo; 9 novos em `tests/aperto.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Na tela 390×844: o cartão do tesoureiro na sala do trono, as saídas sem número, a reação do Otaviano (+2) ao pedir o empréstimo de honra.
- Medição: `npx tsx tools/medir-cofre.ts parado|crises|saidas`. Reinado parado: o tesoureiro avisa de 90 a 420 dias antes do zero nas 6 sementes; 4 a 6 medidas pelo soberano em 5 anos.

## O que ainda não está bom
- Com 6 a 8 províncias em revolta, nenhuma saída do cofre basta: o cofre continua vazio boa parte do tempo (P17).
- A casa que empresta ainda não pede cargo ou favor político em troca; não dá para recomprar terras, reabrir a casa real nem resgatar o porto antes do prazo.
- O cartão do tesoureiro mostra os números do mês na fala (o rei saberia), mas nunca nos botões.

---

_Outras threads em paralelo, no mesmo dia:_


**08/12/2026 · Thread "Viver o reino de dentro"** · branch `claude/project-thread-a53p8a`

## Pedido do Tales
"pode fazer todas", respondendo à lista de ideias do coordenador. Esta thread fez a ideia 5: sair disfarçado e viajar pelas províncias em cenas próprias, e um herdeiro com personalidade que se forma com o que vê o rei fazer. Regras de sempre: imersão (nada de prever no botão), pixel art isométrica.

## O que já existia
Disfarce (PR #31) e viagem (PR #34) como ações da agenda que devolviam um parágrafo; filhos com tardes e ensino de habilidade (PR #36); herdeiro e sucessão (PR #38).

## O que foi feito (ideia CONFIRMADA; textos, regras e números PROPOSTA)
- **Cenas de fora** (`docs/systems/cenas-de-fora.md`, ADR-0018): uma folha com o lugar desenhado, a situação e duas a quatro coisas para fazer. A reação aparece embaixo, e "Continuar" leva à próxima batida.
- **A noite disfarçada:** chegar (balcão, canto escuro ou o ofício antigo), ouvir (a verdade, e mais uma para quem ouve bem: trama, tropas do rival ou cofre) e um acontecimento do lugar (10 ao todo: o cobrador, a canção, o sal sem pedágio, os dados viciados, as botas do recruta, o veterano de Teodoro, a colher de prata, o copeiro estranho, as sobras, a fofoca das criadas). Cada escolha muda a chance de ser reconhecido, que só se decide no fim. Reconhecido, a saída é dentro da cena.
- **A viagem:** a estrada na partida (ponte caída, salteadores, petição de um menino, romaria), o banquete da casa no 4º dia e a praça no 9º (gente do elenco daquela província, fome, ferreiro revoltado ou festa, conforme o estado real da província). O tempo para quando a cena abre.
- **5 cenários novos** em pixel art isométrica, mesma paleta dos cômodos: taverna, cantina do quartel, cozinhas, estrada (a carroça leva o brasão do jogador) e salão dos senhores (`assets/cenas/`, `tools/arte/cenas-fora.py`). Gerados no Figma e reduzidos como os cômodos.
- **O jeito dos filhos** (`docs/systems/herdeiro.md`): quatro eixos (mão dura ou branda, perto do povo ou da nobreza, franco ou astuto, ousado ou cauteloso). A criança copia o que vê a partir dos 4 anos: ações da agenda, decretos, respostas na sala do trono, brinde ou boato do disfarce, e de perto o que acontece na viagem (o herdeiro de 6 a 15 anos vai junto). Quem passa mais tardes com ela é copiado com mais força; a criança "do contra", esquecida, faz o contrário. No Quarto aparece em palavras; a ama conta na Crônica; o herdeiro pergunta "por quê?" e a resposta muda o jeito; quando herda, a corte reage ao jeito e uma habilidade sobe.

## O que foi testado
- `npm run typecheck`, `npm test` (263 testes passam; 17 novos em `tests/cenas.test.ts` e `tests/herdeiro.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros; `node tools/shot-cenas.cjs` (novo) joga uma noite na taverna e uma viagem na tela 390×844.
- Uma rodada de 25 sementes × 2 anos com disfarce e viagem toda semana e escolhas aleatórias: as 24 batidas apareceram, nenhum erro.
- Testes mudados com motivo: `tests/disfarce.test.ts` e `tests/conversas.test.ts` agora jogam a noite (`tests/fixtures/cenas.ts`), porque o reconhecimento e o freguês só acontecem no fim da cena.

## O que ainda não está bom
- O banquete mostra um rei de coroa na cabeceira mesmo quando quem governa é rainha.
- As árvores e a grama da estrada ficaram marrons (a paleta comum só tem dois verdes).
- Quem faz disfarce e viagem o tempo todo deixa o herdeiro no máximo de "perto do povo" e "ousado" em uns dois anos.
- O monte de acontecimentos é pequeno (3 a 4 por lugar); depois de alguns meses começa a repetir.
- Visitas curtas, a praça e as conversas a sós ainda não viraram cena.

---

**08/12/2026 · Thread "Fazer a memória da corte gerar histórias"** · branch `claude/project-thread-8mbgk3`

## Pedido do Tales
Das seis ideias para deixar o jogo mais imersivo, o Tales respondeu "pode fazer todas". Esta thread cuidou de duas: **a corte lembra o que você fez** (os acontecimentos nascem do que cada pessoa lembra, e os forasteiros também puxam histórias) e **o passado volta mais vezes** (o passado sorteado do soberano reaparece ao longo do reinado). As outras ideias estão em outras threads.

## O que foi feito (tudo PROPOSTA; spec em `docs/systems/acontecimentos.md`)
- **A corte lembra** (`src/data/eventos-corte.ts`): cada uma das 12 pessoas do elenco tem agora uma história quando gosta muito do soberano e outra quando guarda mágoa (21 novas, além das 4 que já existiam). O cartão diz qual lembrança puxou a história, e a resposta mexe na estima da pessoa. Quem foi embora não puxa história; quem ocupa um cargo no castelo sai da terra dele (corrige, para estes acontecimentos, o Ulric e a Isaura aparecendo em Rhovan e Veyra depois de virem para a capital).
- **Forasteiros puxam histórias** (5): o grato briga na taverna pelo nome do rei, o magoado devolve a chave, a Dama Vaelmont humilha quem tem a confiança do rei, e quem foi mandado embora ou partiu magoado pode voltar meses depois e ser acolhido de novo. Quem fala é o próprio forasteiro, com nome, ofício e rosto.
- **O passado em três capítulos** (`src/data/eventos-passado.ts`, 29 novos): cada resposta do primeiro capítulo leva a um segundo diferente (4 a 8 meses depois), e o segundo leva a um fecho (7 a 13 meses depois). O passado agora aparece três vezes em cerca de dois anos.
- **Teto da memória**: com muita gente lembrando ao mesmo tempo, os acontecimentos da memória ficam com no máximo 45% do sorteio. Sem o teto, num jogo em que o soberano ignora todo mundo, a corte magoada engolia o resto do baralho.
- Correções: Rui e Mestre Gil aparecem com o próprio nome no cartão (antes Rui vinha com nome sorteado).

## O que foi testado
- `npm run typecheck`, `npm test` (247 testes: 246 passam, 1 TODO antigo; 8 novos em `tests/corte-memoria.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Cartões novos olhados na tela 390×844: o forasteiro falando por si (com a faixa "Lourenço Cardoso lembra: você acolheu na corte quando chegou"), a Tia Brásia magoada e o capítulo 2 do irmão Rui com a faixa "Do seu passado".

## O que ainda não está bom
- As histórias do elenco usam um limiar fixo de estima (±6); a mesma pessoa só volta depois da pausa de 500 a 700 dias. Pode ser pouco para quem joga muito tempo.
- Os forasteiros ainda não puxam histórias pelo ofício (um trovador grato poderia compor uma canção, por exemplo).
- Os textos ainda dizem "o rei" em alguns lugares quando quem reina é rainha (problema antigo, não só destes).
