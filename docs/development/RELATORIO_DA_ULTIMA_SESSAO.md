# Relatório da última sessão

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

_Outra thread em paralelo, no mesmo dia:_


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
