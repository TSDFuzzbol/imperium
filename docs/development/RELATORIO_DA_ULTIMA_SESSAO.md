# Relatório da última sessão

**11/12/2026 · Thread "Fazer os eventos usarem a memória da corte"** · branch `claude/project-thread-overds`

## Pedido do Tales
"pode ja fazer os eventos usarem a memoria da corte". Os 86 acontecimentos do baralho chegavam sempre com gente de fora, de nome sorteado; o que a corte lembrava do rei não aparecia neles.

## O que entrou (PROPOSTA)
- **Também na sala** (`src/engine/systems/apartes.ts`, `src/data/apartes.ts`): quando um acontecimento comum chega, a pessoa do elenco que tem a ver com o assunto (província, grupo ou ofício dela) e sente algo forte pelo rei (estima 4 ou mais, para cima ou para baixo) está na sala. O cartão mostra o rosto, a estima em palavras, um gesto, uma frase da voz dela (gratidão ou mágoa) e "Lembra:" com a lembrança que pesa.
- **A resposta vira memória:** se a resposta ajuda ou atrapalha o que essa pessoa quer, a estima dela muda (−3 a +3), com Fio, e a reação na hora diz "Ulric Daskar, que assistia, gostou do que viu".
- Frases nunca repetem na partida; a mesma pessoa descansa 45 dias entre um acontecimento e outro. Sem sorteio (não muda o RNG do narrador). Rainha ouve "a senhora".
- Ferramentas: `tools/aparte-save.ts` + `tools/shot-aparte.cjs` (capturas); `tools/medir-memoria.ts` agora conta quantos acontecimentos tiveram alguém assistindo.

## Testado
`npm run typecheck`, `npm test` (8 testes novos em `tests/apartes.test.ts`), `npm run build`, `node tools/audit.cjs`, `node tools/playtest.cjs` nas sementes 3, 7 e 11, capturas em 390×844 e 360×640 (cartão com mágoa, com gratidão e a reação). Medido em 3 anos: alguém da corte assiste a 31–34 de 67–75 acontecimentos, e as 12 pessoas aparecem.

## O que ainda não está bom
- Só os 12 do elenco assistem; forasteiros na corte e gente nova nos cargos ainda não (P33).
- São 4 frases por humor por pessoa: num reinado longo, quem aparece muito esgota e fica calado. Escrever mais é o próximo passo, se o Tales gostar.
- Os acontecimentos do baralho ainda não mudam de peso pela memória da corte (quem guarda mágoa não "puxa" assuntos); só quem aparece e como fala.

---

# Sessão anterior

**09/12/2026 · Thread "Mostrar as tropas de cada lugar"** · branch `claude/project-thread-vqkw3d`

## Pedido do Tales
"nao consigo ver quantas tropas tem em cada lugar tb". A camada Tropas existia, mas era a última aba (escondida fora da tela no celular), a tabela do Reino não tinha tropas e o rival não aparecia em lugar nenhum do mapa.

## O que entrou (PROPOSTA)
- Cartão **Tropas** na Sala de guerra (`src/ui/tropas.ts`), logo abaixo do mapa: cada guarnição com o número, uma barrinha em pixel comparável entre todas as linhas, moral só quando foge do comum, "sem soldo", "+N a caminho" (soldados enviados que ainda marcham) e qual província faz fronteira com o rival. Total do reino.
- **O que o rei sabe do rival**: só uma faixa "7.500 a 10.500", tirada da estimativa do comandante da fronteira (±15%, arredondada a 500), nunca o número verdadeiro. Tocar abre os Fios dessa estimativa.
- Camada **Tropas** virou a 2ª aba do mapa; nela aparece uma plaquinha com o nome do rival e a faixa, posicionada à mão para cada um dos cinco rivais sem cobrir nomes. O número da província mostra "+500" quando há tropas a caminho.
- Folha da província de fronteira: linha "Do outro lado: <rival> · X a Y homens".

## Testado
`npm run typecheck`, `npm test` (2 testes novos em `tests/tropas.test.ts`), `npm run build`, `node tools/audit.cjs` (390) sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, capturas com `tools/shot-tropas.cjs` em 390×844 e 360×640, com os cinco rivais.

## O que ainda não está bom
- A estimativa do rival não depende de espiões nem do Mestre dos Segredos: é sempre o comandante da fronteira. Ligar a precisão da faixa ao cargo de espionagem seria um próximo passo (PROPOSTA, não feito).
- Os números de Eldoria são os do relatório do intendente (erro de ~5%), como no resto da tela.

---

# Sessão de 09/12/2026 (Leitor de Rostos)

**09/12/2026 · Thread "Variar o que o Leitor de Rostos descobre"** · branch `claude/project-thread-hk1wi4`

## Pedido do Tales
"ta so aparecendo isso ai de 9100, toda vez": passar no teste de Leitor de Rostos disfarçado ("Perguntar mais, como quem não quer nada") trazia sempre "um homem que voltou da fronteira jura que Mordane tem uns 9100 homens em armas".

## A causa
`maisUmaVerdade` (em `systems/cenas.ts`) tinha só três saídas, em ordem fixa: a trama escondida, se houvesse; senão, o número de soldados do rival, que existe sempre. Sem trama aberta, era sempre o rival, e o número quase não muda. Nada guardava o que já tinha sido ouvido.

## O que entrou
- `src/engine/systems/ouvidos.ts`: boatos tirados do estado real (trama em dois passos, crises, rival, corte, grupos, províncias, pretendente, Liga, cofre, celeiro). Cada um tem uma chave; o que já se ouviu fica em `agenda.ouvidos` e não volta, a não ser que o mundo mude (ex.: mil soldados a mais). Urgentes primeiro. Sem novidade, a noite diz que não havia novidade.
- O nome de um cúmplice ouvido assim vira pista verdadeira no dossiê da trama.
- Os dois caminhos que usam isso (ficar quieto no balcão e o teste de Leitor de Rostos) passam a variar.
- Outros testes de habilidade: os das audiências (`skills.ts`) são frases fixas de cada caso, e o caso não volta (ADR-0020); não têm o problema.

## O que foi testado
`npm run typecheck`, `npm test` (339 passam, 3 novos em `tests/ouvidos.test.ts`: noites seguidas sem repetir em 3 sementes, o rival só volta com o exército mudado, trama em dois passos virando pista).

## O que ainda não está bom
- Os acontecimentos da noite disfarçada (3 a 4 por lugar) voltam depois de 120 dias. Ficou em PENDENCIAS: precisa de mais casos escritos.
- A primeira coisa ouvida em cada lugar (a fome do porto, o quartel, as cozinhas) mostra o estado real, mas pode sair parecida se o mundo não mudou.

---

## Sessão paralela no mesmo dia


**09/12/2026 · Thread "Reescrever os textos do jogo para fácil entendimento"** · branch `claude/project-thread-ob0k2y`

## Pedido do Tales
Prints de casos que ele não entendeu (Casa Rhovar "quer a parte dela", "Memória de criado", Rosalva e a jarra de vinho, Dama Vaelmont repetindo fofoca) e: "pode reescrever todos, tem q ser de facil entendimento". Depois: "pq eu n faço os dois?" (recompensar Rosalva e prender o copeiro).

## O que entrou
- Cartão: "Por que isto aconteceu" + "Porque você pagou todo o soldo atrasado, na audiência do Exército, em março de 1427" (antes: parênteses com grupo e mês).
- Pensamentos do soberano: "Você percebe · Teia" e "Você lembra do tempo de faxineiro", com as 20 vozes e as 14 lembranças reescritas em frases que se explicam. Herdeiro nascido no castelo não tem mais lembrança de criado (era um erro).
- Cobrança do outro lado (dilemas): título "A Casa Rhovar pede o mesmo que o Exército ganhou", fala que diz quanto, para quê e por quê, botões "Pagar 3.400 coroas à Casa Rhovar" e "Recusar: a coroa não paga um grupo só porque pagou outro"; os motivos dos rivais reescritos.
- "Fazer as duas": 45 casos (9 ecos e 36 acontecimentos) ganharam a opção que junta duas respostas que não se contradizem (`juntar`, `ambas`, `naOrdem` em `src/data/eventos.ts`).
- Textos reescritos: ecos (Rosalva, Otaviano, Teseu, Liga, Madre, casas...), audiências principais (soldo, porto, empréstimo da Liga, motins, bênção da Ordem, enviado do rival, casa ausente), acontecimentos (unção, padeiro, mestre, poeta, pintor que supunha faxineiro), crises, pedidos, tramas, a fofoca da Dama Vaelmont (agora entre aspas, como fala da outra casa) e a memória de quem ficou sem resposta.
- Guia `docs/design/ESCRITA.md`, ADR-0022, regra 9 no CLAUDE.md, linha na Memória Mestra.

## O que foi testado
`npm run typecheck`, `npm test` (336 passam; 1 teste trocou o título antigo do soldo pelo novo), `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, e a cobrança da Casa Rhovar gerada pelo motor e lida inteira.

## O que ainda não está bom
- Não li linha por linha as conversas a sós (`conversas.ts`, `conversas-fora.ts`, `assuntos.ts`) nem as 290 petições: as que li já eram claras; fica para quando o Tales apontar um caso.
- As opções juntas aparecem só em ecos e acontecimentos; petições e pedidos têm escolhas que se excluem de verdade, mas vale revisar quando o Tales achar um caso.

---

### Sessão anterior


**08/12/2026 · Thread "Criar tramas da corte com rosto"** · branch `claude/project-thread-ri0jad`

## Pedido do Tales
"pode fazer todas" à lista do coordenador; este thread fez o item 3: conspirações que o rei descobre aos poucos, por cartas, boatos e pela rede de confiança, usando a memória da corte, os cargos e o elenco.

## O que entrou
- Tramas nascem de mágoa ou de ambição, com um de cinco objetivos (cofre, cargo, rival, panfletos, ceia), cúmplices com rosto (gente do castelo, forasteiros, gente nova com cargo ou um criado sorteado) e um inocente que a trama quer ver preso. O mesmo líder nunca repete o objetivo na partida.
- Pistas com rosto no Salão: quem gosta do soberano conta o que viu, na voz de cada um (quem mora longe manda carta); cartas sem assinatura, uma delas falsa; boatos da cidade na Crônica; relatórios do Mestre dos Segredos (certos ou errados pelo jeito dele); a confissão de um cúmplice que fraqueja. Nenhum texto de pista se repete na mesma trama.
- Cartão "Algo se trama no castelo" no Salão: vela em pixel art, o ar do castelo, suspeitos com retrato, as pistas como bilhetes, e os botões de conversar a sós e mandar a guarda buscar. A carta sem assinatura chega com um envelope no lugar do rosto.
- Prender qualquer suspeito: líder acaba a trama; cúmplice conta quem lidera; inocente lembra. O resultado só aparece depois (ADR-0017).
- Spec reescrita em `docs/systems/tramas.md`; ferramentas `tools/medir-tramas.ts`, `tools/trama-save.ts` e `tools/shot-tramas.cjs`.

## Depois (09/12/2026)
O Tales respondeu "ele q sabe" à pergunta do noivado: entrou o marco dos 18 anos, em que o herdeiro decide sozinho se cumpre o noivado, e o jogador só reage.

## O que foi testado
`npm run typecheck`, `npm test` (315 passam, 13 deles das tramas), `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, e capturas do cartão da trama em 390×844 e 360×640 a partir de um salvamento com trama.

## Depois do merge (09/12/2026, respostas do Tales)
- "Contar à corte quem trama": ação nova para qualquer suspeito, na hora que o soberano escolher.
- Tramas de inveja até contra um soberano querido (0 ou 1 em 3 anos dizendo sim a tudo).
- Prender sem certeza ficou CONFIRMADO.

## O que ainda não está bom
- O teste do macaco não chega a ver tramas (ele joga só uns meses); a tela da trama foi vista pelas capturas.
- Quem trama não age diferente nas audiências.

---

### Sessão anterior do mesmo dia

---

### Outra sessão do mesmo dia

**08/12/2026 · Thread "Dar peso ao casamento e ao herdeiro"** · branch `claude/project-thread-1qf354`

---

### Outra sessão do mesmo dia

**08/12/2026 · Thread "Testar uma partida inteira de 3 anos"** · branch `claude/project-thread-817b4u`

## Pedido do Tales
1. "sim" à ideia de jogar uma partida inteira de 3 anos no celular e listar o que ficou ruim (PR #60, já na main).
2. Sobre a repetição achada nessa partida: "acho q nao deveria voltar nunca, nao faz sentido ficar voltando". No cartão, escolheu "Nunca repete e escrevo mais casos".

## O que foi feito nesta parte (regra CONFIRMADA, textos e números PROPOSTA)
- Caso visto não volta (ADR-0020): petições (nem em outra província), pedidos pessoais, acontecimentos do narrador, ecos e os pedidos da rede do castelo chegam uma vez só. O que o reino pede pelo estado dele (pão caro, casa ofendida...) só volta quando a situação acaba e recomeça. Avisos de estado com números (soldo, fronteira, cofre, crises) ficam de fora.
- 256 casos novos de petição (288 no total), os 24 tipos comuns com 11 versões cada, com opções, lembranças e linhas da Crônica próprias (`mais` em `src/data/peticoes.ts`). As petições são gastas devagar para durarem cerca de 3 anos.
- 16 textos novos para os favores de quem gosta do rei (`mais` em `src/data/pedidos.ts`); 54 falas e 18 gestos novos para quem não tem nome (`src/data/reacoes.ts`).
- Bug achado no caminho: duas petições tinham o id `colheita`, e o granizo usava as opções da festa. A da festa virou `festa-colheita`.

## Medido
3 sementes × 3 anos, respondendo a tudo: cerca de 3 audiências por semana do começo ao fim, todas novas (antes 5 a 6, com repetição; sem os casos novos, caía para 1 ou 2 no 2º ano). No último trimestre do 3º ano ainda cai para 1,5 a 2,5.

## Testes
`npm run typecheck`, `npm test`, `npm run build`, `node tools/audit.cjs`, `node tools/playtest.cjs` (3, 7 e 11). Novo teste: nenhum caso volta em 3 anos. Testes mudados com motivo: a sala do trono (agora 3 por semana, não 4), o sovina nos ecos (recusa menos gente, colhe menos troco: 2,5 vezes e não 3) e o rival (a incursão é sorteada; agora vale em uma de quatro partidas, porque com uma semente só o teste quebrava a cada mudança na ordem dos sorteios).

## O que ainda não está bom
- Depois de uns 3 anos, as petições acabam (o fim do 3º ano já fica mais vazio); um reinado mais longo precisa de mais casos escritos.
- As notícias da fronteira ("Quantos homens há do outro lado") ainda vêm a cada 2 meses, por serem aviso de estado.
- "30 Fevereiro": o calendário de 30 dias por mês aparece na tela (PR #4 segue aberto).
- O cartão de reação fica 5 a 9 segundos por cima do começo das telas quando se troca de aba.
- O teste dos ecos do jogador sovina passou a pedir "o dobro de troco que de favor" e "bem menos favor que o generoso" (era 3x): depois da main de 08/12 o sovina tem 20 trocos e 10 favores, e os favores vêm de acontecimentos cuja última opção é generosa, não de deixar gente esperando. Comentário no teste.
