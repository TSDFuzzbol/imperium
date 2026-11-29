# Relatório da última sessão

**29/11/2026 · Thread "Dar gente com memória ao Imperium"** · branch `claude/project-thread-89npok`

## Pedido do Tales
Antes de criar mais sistemas ou telas, dar ao reino **gente com memória**. São 5 passos, nesta ordem: elenco, triagem semanal, "enquanto você estava fora", carta do rei antigo e efeito visível em até 1 mês. Um PR pequeno por vez. Este é o **PR 1: o elenco**.

## O que foi feito
- **Elenco de 12 pessoas** (`src/data/elenco.ts`, PROPOSTA; nomes revistos a pedido do Tales): Ulric Daskar, Isaura Penhalva, Teseu Marravel, Lisandro Quell, Madre Clemência de Vey, Otaviano Lume, Tia Brásia, Pardal, Rosalva, Bento Cardo, Duque Vhalmar Rhovar e Dama Ysolène Vaelmont. Cada pessoa tem cargo, objetivo, medo, quem ela conhece e três jeitos de abrir a fala.
- **Memória** (`src/engine/systems/elenco.ts`): toda resposta a uma audiência vira uma lembrança de quem pediu. Isso vale para atender, pedir paciência, adiar, dispensar, deixar vencer e tentar um teste de habilidade. Quem conhece a pessoa fica sabendo, com menos força. As lembranças esquecem com o tempo, e as graves esquecem mais devagar.
- **A memória mexe no jogo:**
  1. muda a primeira frase da pessoa na próxima audiência, que pode ser de primeira vez, de gratidão ou de ressentimento;
  2. muda a chance dos testes de habilidade com ela, até 2 pontos para mais ou para menos;
  3. entra na aceitação do grupo dela, como causa nos Fios: "Ulric Daskar fala mal de você".
- **Seis pedidos que já existiam ganharam rosto:** soldo e Karsk (Ulric), colheita (Isaura), tarifa (Teseu), crédito (Lisandro), unção (Clemência), cofre (Otaviano), fome e motins em Veyra (Bento e Isaura).
- **Pedidos novos da rede dos de baixo:**
  - a Tia Brásia quer ver o soberano;
  - um Vaelmont bateu no Pardal, e defender o menino custa a Dama Vaelmont;
  - a Muda (Rosalva) troca um segredo pelo remédio da filha. Com o segredo, aparece a opção de cobrar o tesoureiro.
- **Cartão da audiência:** mostra o nome e a linha "Lembra: …". Tocar no nome abre os Fios da pessoa. Não há tela nova.
- **Save versão 2** (`src/engine/save.ts`): migração v1→v2 testada com um save real gerado pela `main` de 28/11. Importar um save agora também passa pela migração. Antes, um texto sem `people` derrubaria o jogo.
- `tools/audit.cjs` aceita altura (`node tools/audit.cjs 360 640`).

## Testes
- typecheck ok, 33 testes passam e 1 `todo`, build ok.
- Novos em `tests/elenco.test.ts`: memória e volta ressentida, efeito na aceitação, esperar como escolha, chance do teste, rede, Pardal, rainha, migração, save e **medição do efeito em 30 dias**.
- **Efeito em 30 dias:** 119 de 119 respostas, em 3 sementes e 3 momentos do jogo, mudam algo visível em até 30 dias. Na primeira rodada, adiar uma audiência sem nome não mudava nada visível. A medição agora conta o cartão que continua no Salão.
- Save: elenco ocupa ~3,5 KB depois de 1 ano. O save inteiro continua ~410 KB por ano (problema antigo, E1).
- Auditoria em 390×844 e 360×640: nenhum erro, transbordo ou contraste baixo nas telas tocadas. Ficam 2 avisos antigos na Mesa ("No cofre" com 11,8 px e um campo de 20 px), que não vêm deste PR.
- Teste do macaco com as sementes 7, 21 e 99: sem erros. Passada só nas audiências com as sementes 3, 8 e 13: 117 cliques e nenhum texto quebrado.

## O que ficou fraco (honesto)
- **Ainda são 6 a 7 audiências abertas ao mesmo tempo.** A triagem (PR 2) é o que vai tornar "quem fica de fora" uma escolha.
- **Os duques quase não falam.** Vhalmar e Ysolène lembram, mas só aparecem de lado: na convocação da casa e no caso do Pardal.
- **Isaura e Otaviano não têm grupo.** A memória deles só muda as falas, os testes e o segredo, não a aceitação de um grupo.
- **Fala escrita à mão repete:** cada pessoa tem de 1 a 2 frases por humor.
- **O rosto ainda é o gerado pelo cargo.** Ninguém tem retrato próprio até a frente de arte terminar.

## Próximo passo
PR 2: triagem semanal (3 pedidos por semana, o rei atende 1 ou 2, quem foi ignorado volta dizendo "você ficou do lado dele").
