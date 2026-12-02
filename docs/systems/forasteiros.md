# Forasteiros

**Estado:** direção CONFIRMADA pelo Tales em 02/12/2026 (PR 2 do plano "partidas imprevisíveis": "os personagens e eventos nao serem os mesmos"). Peças, regras e números: **PROPOSTA**.
**Código:** `src/data/forasteiros.ts` (as peças), `src/engine/systems/forasteiros.ts` (as regras). **Testes:** `tests/forasteiros.test.ts`.

## O que é
Além dos 12 do elenco fixo, cada partida monta **seis forasteiros** de peças, que chegam um de cada vez ao longo do reinado (o primeiro entre os dias 45 e 65, depois a cada 55 a 95 dias). Cada um tem:
- **nome e gênero** sorteados (40 prenomes, 20 apelidos);
- **ofício** (16: alquimista, trovador, mercenário veterano, cartógrafo, monge errante, fidalgo arruinado, inventor, domador de ursos, cozinheiro de além-mar, contrabandista aposentado, astrólogo, mestre de esgrima, tecelão, caçador de recompensas, livreiro, ervanário), que diz **o que faz pela coroa todo mês** enquanto está na corte;
- **mania** (24) e **bordão** (20), que aparecem no cartão, na fala e no bloco "Forasteiros na corte" do Salão;
- **origem** (10 lugares, alguns são reinos vizinhos);
- **ambição** (7: virar nobre, construir uma obra, vingar-se do rival, ficar rico com um privilégio, apagar o passado, ficar famoso, descobrir um segredo antigo), contada em **três pedidos** ao longo de meses;
- **segredo** (7: espião do rival, sangue escondido de uma casa, generosidade escondida, credor da Liga, desertor do rival, reza para a lua, nenhum), que **o Pardal descobre** depois do primeiro pedido.

Dentro da partida, ofício, mania, bordão e nome não se repetem; ambição e segredo só se repetem se faltar opção.

## Regras (PROPOSTA)
- **Chegada:** acolher na corte (estima +4), acolher com o Pardal de olho (+1; o segredo vem antes do primeiro pedido) ou deixar seguir viagem. Quem não é recebido duas vezes desiste e vai tentar a sorte em outro reino.
- **Serviço:** todo fim de mês, quem está na corte rende o efeito do ofício (coroas, humor do povo da capital, lembrança de um grupo, moral da fronteira, pressão do rival, estoque de Valtheris). Alguns custam (o urso come, o banquete custa). Cada mês deixa Fio.
- **Pedidos:** entre um pedido e outro, 60 a 120 dias. Cada pedido tem "sim", às vezes "meio-termo", e "não"; cada resposta muda a estima e pode custar, render ou ofender um grupo. No fim da ambição, a Crônica registra.
- **Memória e estima:** a pessoa guarda as últimas 12 lembranças. A fala de abertura muda com a estima (grata, neutra, magoada). Audiência sem resposta lembra -2. Com estima -10 ou menos, vai embora no fim do mês.
- **Sorteio próprio** (`w.rngGente`): montar gente não muda clima, rival nem narrador.

## Onde mexer
- Peças novas: só dados em `src/data/forasteiros.ts`. Marcas: `{nome}`, `{curto}`, `{oficio}`, `{de}`, `{rival}`, `{capital}`, `{casa}`, `{obra}`, `{produto}`, `{bordao}` e `{o/a}` para a palavra no gênero da pessoa.
- O teste confere todas as combinações de ofício, ambição e segredo, para homem e mulher, sem marcas sobrando.
- Ver os forasteiros de uma semente: `npx tsx tools/forasteiros.ts 3 7 2`.

## Ainda falta
- Conversa a sós com forasteiros (hoje só pelos pedidos).
- Forasteiros reagindo aos acontecimentos do narrador e entre si.
- Retratos próprios (hoje usam o retrato montado pelo ofício).
