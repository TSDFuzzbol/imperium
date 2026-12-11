# Sistema: personagens e agentes (nível 1)

- **Regras:** PROPOSTA · **Código:** IMPLEMENTADO em parte (29/11/2026): elenco mínimo com memória
- **Fonte:** Memória Mestra §3.3 (o momento), §6.3 (três níveis de agentes), §10 (forças); pedido do Tales de 29/11/2026 ("gente com memória antes de mais sistemas")
- **Código:** `src/data/elenco.ts` (quem são), `src/engine/systems/elenco.ts` (regras), `tests/elenco.test.ts`

## 1. Objetivo
Pessoas com nome, que o jogador reconhece e que lembram o que o soberano fez com elas.

## 2. O que existe (29/11/2026)
12 pessoas (`PersonId`):
- seis que pedem audiência: Ulric, Isaura, Teseu, Lisandro, Clemência e Otaviano;
- quatro da rede dos de baixo: Brásia, Pardal, Rosalva e Bento;
- dois chefes de casa que lembram mas quase não falam: Vhalmar e Ysolène.

Cada uma tem cargo, objetivo, medo, quem conhece (`links`, sempre nos dois sentidos) e falas de abertura para primeira vez, gratidão e ressentimento.

## 3. Estado
`World.people[id] = { memory: PersonMemory[], met, known }`. Cada lembrança tem id, dia, frase em segunda pessoa ("Você pagou só metade do soldo"), peso com sinal, se é grave e o Fio. A pessoa guarda no máximo 10 lembranças.

## 4. Regras (todas PROPOSTA)
- **Quando lembra:** a resposta a uma audiência vira lembrança, cada opção com peso próprio (`DispatchOption.mem`). Adiar (−1), pedir paciência (−2 por padrão), dispensar (−5), deixar vencer (−6) e testes (+2 / −3) têm peso padrão. Um ato que encerra dois pedidos da mesma pessoa conta uma vez só.
- **Quem fica sabendo:** cada pessoa em `links` recebe 35% do peso, como "Soube por …".
- **Esquecimento mensal:** 10% por mês, ou 3% se a lembrança for grave.
- **Disposição** é a soma dos pesos. Com 2 ou mais, a pessoa volta grata. Com −2 ou menos, volta ressentida.
- **Efeitos:**
  1. a primeira frase da próxima audiência;
  2. ±1 ponto nos testes a cada 6 de disposição, até ±2;
  3. 50% da disposição entra na aceitação do grupo da pessoa, antes da suavização mensal, como causa nos Fios.
- **Gestos** (verbo `gesto`): respostas pessoais que não são decretos de governo (receber a Brásia, defender ou não o Pardal, pagar o remédio da Rosalva, cobrar o tesoureiro). Cada gesto tem custo e efeito em `GESTURES`.
- **Segredos:** `Person.known`. O segredo da Rosalva (as dívidas do tesoureiro com a Liga) libera a opção de cobrar Otaviano: +6.000 coroas, Otaviano −12 (grave), Liga −3.

## 5. Determinismo
As regras do elenco não sorteiam nada. A fala de abertura é escolhida pelo número de visitas e de lembranças.

## 6. Lacunas
- As pessoas reagem, mas não agem sozinhas: não conspiram, não mudam de cargo, não morrem.
- Os chefes de casa têm cena própria desde o PR 3, mas só um pedido cada. Os outros chefes de casa ainda falam pelo mestre de cerimônias.
- Isaura e Otaviano não têm grupo, então a memória deles não entra na aceitação.
- Faltam ~28 pessoas da fatia vertical, o Conselho completo e a regra de execução de ordens (P2).

## 7. Triagem semanal (29/11/2026, PROPOSTA) · `src/engine/systems/triagem.ts`, `tests/triagem.test.ts`
- Os pedidos nascem na **antessala**. A cada 7 dias abre uma semana, e até **7 pedidos** entram na sala do trono. Um urgente pode entrar como oitavo. O soberano pode **receber todos** (CONFIRMADO pelo Tales em 30/11/2026, ADR-0014; antes eram 5 lugares, e antes disso 2). A mesma pessoa não entra duas vezes na mesma semana.
- Ordem de entrada: urgentes, depois os adiados, depois quem vence antes, depois uma ordem de assuntos (fome, motins, soldo, colheita, Karsk…).
- **Sem limite de respostas.** Responder num cartão (qualquer opção, pedir paciência, gesto ou teste) é receber a pessoa, e isso chama o próximo da antessala para a mesma semana (quem já foi recebido na semana não volta nela). Dispensar também abre espaço, e adiar devolve o pedido à antessala por 10 dias. Quem responde tudo vê de 7 a 10 pessoas por semana e esvazia a sala.
- Quando a semana vira, quem estava na sala e não foi recebido **fica de fora**. A lembrança cita quem foi recebido no lugar (−7) ou que ninguém foi recebido (−6), e o grupo da pessoa também lembra (−3). O assunto volta em 10 dias, se o motivo ainda existir, e a pessoa lembra disso no "Lembra" do cartão.
- **Cobrança pelo nome (PROPOSTA, ajustada em 29/11/2026 a pedido do Tales):** a fala só acusa pelo nome ("Da última vez o senhor ficou do lado de …") se for a segunda vez de fora no mesmo assunto (peso ≤ −10) ou se a pessoa já estava magoada antes (−6 ou pior, sem contar a espera). Quem cobrou não cobra de novo por 42 dias (`Person.cobrou`, campo opcional). Na primeira vez de fora, a pessoa às vezes volta com uma frase neutra, sem acusar ninguém: primeiro a frase própria dela (`back` em `src/data/elenco.ts`, uma por pessoa, desde 30/11/2026), depois 10 frases gerais giradas para cada pessoa começar num ponto diferente. Resultado num ano jogado com 2 respostas por semana: de ~40% para ~15% das falas de abertura.
- A ordem dos custos segue a regra antiga do tutorial: pedir paciência ofende menos que dispensar, e dispensar ofende menos que ficar de fora.
- Os pedidos também nascem toda semana, e não só no fim do mês. O descanso de cada assunto evita repetição.
- Save versão 3 (`World.week`). A migração põe os pedidos abertos na semana atual.

## 8. Duques com voz e falas que variam (29/11/2026, PROPOSTA) · `tests/duques.test.ts`
- **Duque Vhalmar Rhovar**, ausente, manda **carta** em vez do mestre de cerimônias (o cartão diz "Por carta"). Depois que a Casa Rhovar vem à corte, ele pede o **comando da guarnição de Rhovan**. Dar: ele +10, Casa Rhovar +8, moral de Rhovan +6 pontos, Exército −4 e Ulric −6 (perde o posto). Recusar: ele −8, Casa Rhovar −6, Exército +4 e Ulric +4.
- **Dama Ysolène Vaelmont** pede um lugar no **Conselho para o sobrinho Aldric** (o mesmo que bateu no Pardal). Dar: ela +10, Casa Vaelmont +6, as outras casas −2 cada, povo de Valtheris −2, e o Pardal −5 se o soberano já tinha se metido no caso dele. Recusar: ela −6, Casa −4, povo +1.
- As duas cenas entram na Crônica.
- Cada pessoa tem pelo menos **4 falas boas e 4 ruins**. A fala gira e não repete as 4 últimas que a pessoa disse (`Person.said`).
- Quem ficou de fora cobra com uma de **3 frases formais**, e a rede dos de baixo tem frase própria ("Você recebeu o Duque Vhalmar Rhovar e eu fiquei na porta com o caldo esfriando").
- Nomes com título entram com artigo ("Você recebeu a Dama Ysolène Vaelmont"). "Soube por o Meia-Orelha" virou "Soube pelo Meia-Orelha". Carta não conta como "recebeu alguém no lugar".
- Opções que já não valem (sem dinheiro, oferta da Liga já aceita) ficam apagadas no cartão.
- O que só aparece na tela usa um sorteio à parte (ADR-0010).

## 9. Pedidos pessoais e visitas (29/11/2026, PROPOSTA) · `src/data/pedidos.ts`, `tests/pedidos.test.ts`
- Cada pessoa traz pedidos do mundo dela: as viúvas e as lanças de Ulric, a semente e a estrada de Isaura, o farol e as velas estranhas de Teseu, o jantar e a moeda cortada de Lisandro, o orfanato e a missa da Madre, os livros do tesoureiro, o sobrinho e a festa da Tia Brásia, as letras do Pardal, a filha da Muda, o moinho de Bento, a caçada do duque e o baile da Dama. São 18 pedidos.
- **Visitas** nascem do que a pessoa sente. Com estima ≥ 6, ela vem retribuir: Ulric traz os homens para a revista, Isaura acha grão escondido, os armadores mandam uma bolsa, e assim por diante (8 pessoas). Com mágoa ≤ −5, ela vem cobrar: Ulric pede dispensa, Isaura ameaça largar o cargo, a Tia Brásia arruma a trouxa, a Madre ameaça os púlpitos (4 pessoas). Visita passa na frente dos pedidos comuns.
- Entram só quando há menos de 4 pedidos de pé (sala + antessala), primeiro de quem faz mais tempo que não aparece, e nunca dois da mesma pessoa ao mesmo tempo. A primeira semana é só da coroação.
- Atendido não volta (o farol consertado fica consertado), a não ser coisas que se repetem, como festa, baile, caçada, jantar e missa (200 a 300 dias). Recusado volta em 120 dias. Visita volta em 90 a 120 dias.
- Cada resposta é um gesto com efeito real: dinheiro, grão, moral da guarnição, humor do povo da província, aceitação dos grupos, memória de outras pessoas e, às vezes, a Crônica.
- Medição: jogando com 2 respostas por semana, as semanas vazias no primeiro semestre caíram de cerca de 2 em 3 para cerca de 1 em 6. **Ainda fraco:** do segundo semestre em diante, cerca de metade das semanas fica vazia, porque os pedidos escritos à mão acabam. A saída de verdade são pedidos que nascem do estado do mundo com números diferentes a cada vez.

## 10. "Enquanto você estava fora" (29/11/2026, PROPOSTA) · `src/engine/systems/recap.ts`, `tests/recap.test.ts`
- Quando você abre o jogo, aparece uma folha com até **3 pessoas** cujo sentimento mais mudou desde a última abertura. Cada uma vem com o rosto, uma frase neutra do que a corte conta e **a decisão que causou a mudança**, com o mês e o link para os Fios.
- Só conta mudança de pelo menos 2 pontos de estima, e só se houver uma lembrança nova com o mesmo sinal. Se a estima mudou só porque o tempo apagou lembranças, não há decisão para mostrar, e a pessoa fica de fora.
- Se passou menos de uma semana de jogo, não aparece nada.
- Há variedade: primeiro o caso mais forte de cada tipo (gostou, não gostou, soube por outra pessoa, ficou na antessala), e só depois o resto.
- O mundo **não anda** com o app fechado (CONFIRMADO pelo Tales em 29/11/2026). A folha só lê o mundo. O único campo que muda é `recapMark`, a marca de quando o jogo foi aberto. É opcional e não exige migração: um save antigo conta desde a coroação.

## 11. As cartas do rei antigo em doses (29/11/2026; motivo CONFIRMADO, texto PROPOSTA) · `src/data/cartas.ts`, `src/engine/systems/cartas.ts`, `tests/cartas.test.ts`
- Teodoro III deixou **4 cartas** com a Tia Brásia, para entregar "quando a coroa começar a pesar". Ela traz uma por vez, como pedido de audiência. A próxima só vem depois que a anterior foi aberta e depois de um tempo mínimo de reinado (dias 30, 100, 170 e 250).
- Abrir a carta é receber a Brásia. A carta entra na Crônica e nos Fios. "Guardar para depois" faz a carta voltar em 14 dias.
- **Motivo da escolha (CONFIRMADO pelo Tales em 29/11/2026):** não há segredo. Teodoro escolheu o soberano porque gostava muito dele, "e essa é a parte legal". As cartas são de um velho amigo, não pistas de um crime. A carta 1 promete a resposta para depois. A carta 2 aconselha sobre a corte e lembra das tardes juntos. A carta 3 é um conselho prático: o tesoureiro deve à Liga (libera a cobrança, como o segredo da Muda). A carta 4 dá o motivo: "de todo mundo neste castelo, era de você que eu gostava", com uma frase sobre o laço escolhido na criação (`LACO_CARTA`). Depois dela, a rede dos de baixo fica mais próxima do soberano (+3). O texto das cartas é PROPOSTA.
- Teodoro morreu de velho. A morte dele não é mistério. O laço "Eu salvei a sua vida" continua dizendo que alguém tentou matá-lo uma vez: é um gancho só desse laço, não o motivo da escolha. **CONFIRMADO pelo Tales em 30/11/2026:** "pode ficar, as vezes teve um atentado e a gente salvou ele". O atentado é só a história desse laço.
- **Cena do vinho (PROPOSTA revisada, ainda não existe):** continua como momento de assinatura (Memória Mestra §3.5), mas o alvo é o soberano novo, não uma continuação da morte de Teodoro. Nasce do estado do mundo: uma casa muito ofendida ou um credor contrariado num banquete, e quem avisa é alguém da rede dos de baixo que gosta do soberano (a Tia Brásia, a Muda ou o Pardal).
- O que a carta revela fica guardado em `Person.known` da Brásia (`carta:1`…`carta:4`). Não há campo novo no save.

## 12. Pedidos que nascem do estado do mundo (29/11/2026, PROPOSTA) · `src/engine/systems/mundo.ts`, `tests/mundo.test.ts`
- Seis pedidos que voltam sempre que o mundo pede, com os números do momento:
  - **Povo descontente:** a província de humor mais baixo, com a queixa que mais pesa ("O que mais se ouve é: …"). Respostas: mandar um arauto (800) ou isentar por 2 meses.
  - **Pão caro:** a província com o grão mais caro (a partir de 1,35 a saca). Respostas: mandar grão do celeiro ou pedir aos mercadores que segurem o preço (o preço cai 7% e a Liga não gosta).
  - **Guarnição desanimada:** a de moral mais baixa (abaixo de 70%, com pelo menos 500 homens). Resposta: um prêmio de 0,4 coroa por soldado (+7 pontos de moral).
  - **Dívida:** a Liga propõe receber 20 mil e baixar os juros em 3%, se o cofre tiver pelo menos 40 mil.
  - **Mês no vermelho:** o tesoureiro propõe cortar os banquetes da corte (poupa até 3 mil, as casas não gostam e o povo de Valtheris gosta).
  - **Casa ofendida:** a Dama Vaelmont oferece interceder junto à casa de aceitação mais baixa, citando o que a casa não esqueceu.
- Quem traz é a pessoa do elenco ligada ao lugar (Brásia em Valtheris, Bento em Veyra, Teseu em Altamar, Ulric em Rhovan, a Madre em Esteren, Lisandro em Merovan). Em Dornhelm e Caldris vem um mensageiro sem nome.
- Entram na mesma fila que os pedidos pessoais, quando há menos de 4 pedidos de pé: primeiro as visitas, depois os pedidos do mundo (do mais grave ao menos grave), depois os pedidos pessoais. Cada um descansa 60 dias depois de encerrado.
- As falas variam pela semana, sem sorteio.
- Medição (2 respostas por semana, sementes 1, 4, 9 e 21): no segundo ano, as semanas sem ninguém na sala caíram de cerca de 50% para cerca de 15%. O teste aceita até 16 semanas vazias em 52.

## 13. Petições do povo (29/11/2026, PROPOSTA) · `src/data/peticoes.ts`, `src/engine/systems/peticoes.ts`, `tests/peticoes.test.ts`
- Com 5 lugares por semana (regra antiga), o elenco e os pedidos do mundo não enchiam a sala: num ano jogado, a maioria das semanas tinha 0 a 2 pessoas. As petições são casos pequenos de gente comum (24 tipos: cerca, viúva, ladrão de cavalo, ponte, lobos, incêndio, desertor, bruxaria, salteadores…), cada um com nome e província.
- Entram por último, depois das visitas, dos pedidos do mundo e dos pedidos pessoais, até a sala e a antessala somarem 10 (`FILL_TO`), no máximo 6 novas por semana. O mesmo caso numa província descansa 42 dias; o mesmo tipo em qualquer província, 21 dias.
- A escolha do caso, da província e do nome vem de um hash da semente e da semana, não do RNG do mundo: as petições não mudam o clima nem Karsk.
- Cada resposta é um gesto (`peticao:<tipo>:<i>`): mexe no cofre ou no celeiro, deixa lembrança no povo da província (entra no humor) e às vezes em outro grupo (Ordem, Exército, Liga, uma casa), sempre com Fio. Alguns casos viram linha da Crônica.
- Quem não é recebido deixa a lembrança de "preterido" no povo da província (−3), como os outros pedidos.
- Resultado (sementes 3, 7 e 11, dois anos, 5 respostas por semana): quase toda semana tem 7 pedidos para 5 lugares. Cerca de metade dos cartões são petições.
- **Petições que mudam com a província (30/11/2026, PROPOSTA, a pedido do Tales):** cada província tem situações (`situacoes()`): saque recente, fome, pão caro (grão ≥ 1,35), soldo atrasado, fronteira com o rival em exigência ou acima, povo irado (humor ≤ −30), ou ano farto. Seis casos novos só chegam de uma província na situação deles (padeira com o pão caro, mãe com fome, aldeões saqueados, paliçada na fronteira, mulher de soldado sem soldo, festa da colheita), até 2 por semana e na frente das outras petições; descansam 56 dias. Nos casos de sempre, metade das vezes quem pede acrescenta uma frase sobre a província (3 jeitos por situação, `CONTEXTO`). O romeiro que agradece porque "o pão não faltou" não vem de província com fome ou pão caro. Testes em `tests/peticoes.test.ts`.
- Também: os pedidos do mundo podem vir de até 3 províncias ao mesmo tempo (`MULTI`), e descansam 28 dias (antes 60); pedidos pessoais não atendidos descansam 60 (antes 120).

## 14. Vozes caricatas e conversas a sós de verdade (30/11/2026, PROPOSTA) · `src/data/conversas.ts`, `src/engine/systems/conversas.ts`, `tests/conversas.test.ts`
O Tales pediu (30/11/2026): "os personagens tb tem q ser bem caricatos, tem q ser legal e pessoal conversar com as pessoas na corte". Antes, "Conversar a sós" era um resumo narrado ("falou do tempo, e você ouviu") e o soberano não dizia nada.

- **Voz de cada um (os 12):** uma **mania** (o que se vê na pessoa: Otaviano conta moedas e perde a conta quando fica nervoso; o Duque Vhalmar nunca senta em cadeira alheia; a Madre conta nos dedos os pecados dos outros) e um **bordão**. A mania aparece no cartão da primeira audiência e no topo de toda conversa; o bordão fecha a conversa quando não há cena nova.
- **A conversa:** chamar a sós (1 tarde, como antes) abre uma folha com o retrato, a mania, o que se vê, a fala da pessoa e **três respostas de tons diferentes** (brincar, acolher, ir direto, provocar). Algumas respostas são gestos com **teste de habilidade** (chance em % antes, dado do sorteio de apresentação, ADR-0010). A pessoa reage do jeito dela, e a estima muda pelo gosto dela (de −3 a +4; a lembrança "papo" soma e não empurra as lembranças das audiências para fora).
- **Historinha em 3 capítulos** para os 8 da corte, que só avança se o soberano volta e a estima deixa (capítulo 2 com estima 6, capítulo 3 com estima 10): As moedas tortas (Otaviano), O caldo de Teodoro (Tia Brásia), As letras do Pardal, A música da Nina (Rosalva), O duelo de frases (Dama Vaelmont), A cabra Brava (Madre Clemência), A única aposta perdida (Lisandro), Os versos do duque (Vhalmar). Capítulos entram na Crônica.
- **Prêmio ao fechar** (lido por outros sistemas): grupo da pessoa +3 (povo da capital, Casa Vaelmont, Ordem, Liga, Casa Rhovar); Otaviano conta ele mesmo a dívida com a Liga (abre a cobrança); o Pardal aprende a ler (+1 no teste de Teia das investigações); Rosalva guarda uma lembrança grave +6.
- **Cenas soltas:** 2 por pessoa, mais 2 que dependem da **vida do soberano** (solteiro: falam de casamento; casado: falam do cônjuge pelo nome). Quem está magoado (estima abaixo de −6) chega **frio**, com cena própria e chance de consertar.
- A cena depende de como a pessoa chega, antes do +4 da própria conversa. Enquanto a conversa espera resposta, não dá para chamar outra pessoa (o botão explica); a semana nova fecha a conversa sem castigo.
- Marcas no texto: `{nome}`, `{errado}` (o Pardal escreve o nome do soberano trocando duas letras), `{menino}`, `{obrigado}`, `{conjuge}`; "o senhor" vira "a senhora" para uma rainha.

**Lacunas:** Ulric, Isaura, Teseu e Bento têm voz, mas não conversa (não ficam na corte). As conversas acabarem em uns 4 meses foi resolvido pelos assuntos do momento (§15).

## 15. Vozes fora da corte e assuntos do momento (30/11/2026, PROPOSTA) · `src/data/conversas-fora.ts`, `src/data/assuntos.ts`, `src/engine/systems/conversas.ts`, `tests/conversas.test.ts`
O Tales disse "na corte ou fora dela". A mesma folha de conversa (fala, três respostas, reação) agora vale para mais gente.

- **Os 6 pretendentes** ganharam mania, bordão, **3 encontros** e **2 cenas de casados** cada. Depois de "Cortejar alguém" (o teste de sempre aparece primeiro, por cima), a pessoa fala e você responde. A resposta vale **2 de afeto por ponto** (`AFETO_PESO`, de −4 a +10), com Fio `familia:<id>`; se o afeto passa de 40, vira namoro pendente, como no cortejo (`mudarAfeto`). Casado, a "tarde com o cônjuge" abre as cenas de casal. Contagem em `familia.papos` e `familia.paposCasados`.
  - Celene (pergunta com pergunta, cheira a maresia), Dário (em posição de sentido até passeando, fica vermelho com elogio), Mirela (pesa tudo com os olhos, lupa de mineiro no pescoço), Tobias (ri das próprias piadas, giz no cabelo), Lia (cheira as coisas antes de responder, erva atrás da orelha), Gaspar (nunca senta de costas para a porta, conta as saídas).
- **Gente da rua, no disfarce:** se ninguém reconhece o soberano, o freguês de sempre do lugar puxa conversa achando que fala com um igual (3 noites cada): **Dona Fausta** na taverna do porto, **Sargento Brum** na cantina do quartel, **Joca** nas cozinhas. A resposta deixa uma lembrança pequena no grupo do lugar (metade do peso, `RUA_PESO`: povo da capital ou Exército), com Fio `rua:<lugar>`; o Joca, quando gosta, conta para a Tia Brásia (+1 de estima). Contagem em `agenda.rua`.
- **Assuntos do momento:** cada um dos 8 da corte tem uma cena para **fome** (os relatórios do castelo mostram 10% ou mais numa província), **rival** (em exigência ou acima) e **filho** (há filho no castelo). Entram depois dos capítulos e antes das cenas soltas, e a mesma pessoa só volta ao mesmo assunto depois de 42 dias (`ASSUNTO_PAUSA`), enquanto o mundo continuar assim. A lista da agenda avisa: "quer falar da fome em Veyra". Marcas novas: `{prov}`, `{rival}`, `{filho}`, `{o filho}`.
- Enquanto uma conversa espera resposta, também não dá para cortejar nem sair disfarçado.

**Lacunas:** a viagem pelas províncias ainda não tem gente com voz. Os assuntos do momento ganharam a companhia das prosas (§15.1).

### 15.1 Prosas: muitos assuntos, sorteados por partida (11/12/2026, PROPOSTA) · `src/data/prosas.ts`, `src/data/prosas/*.ts`, `src/engine/systems/conversas.ts`, `tests/prosas.test.ts`
O Tales pediu "papo de MUITA coisa pra acontecer no jogo, pra nunca ficar repetitivo", com "alguma parte randômica" de um save para outro.

- **110 prosas** novas para os 8 da corte (12 a 14 cada), na voz e na mania de cada um. Cada prosa tem um **gatilho**, o estado do mundo em que ela faz sentido: `sempre` (dia a dia), as quatro estações, `fome`, `fartura` (sem fome e celeiro real ≥ 8.000), `rival` (exigência a ultimato), `guerra`, `cofre-baixo` (menos de 2 meses de gasto), `cofre-cheio` (mais de 8), `trama` (aberta, não descoberta, e quem fala não é o líder), `crise`, `solteiro`, `casado`, `filho`, `cargo` (quem fala ocupa um), `grato`/`magoado` (a lembrança mais forte que a pessoa guarda do soberano pesa 3 ou mais, para um lado ou outro), `forasteiro` (há um na corte), `viagem` (voltou há 40 dias ou menos), `comeco` (primeiros 120 dias) e `veterano` (depois de um ano).
- **Ordem da conversa:** mágoa, capítulo da historinha, assunto do momento (fome/rival/filho), prosa ligada ao mundo (qualquer gatilho que não seja `sempre`), cena solta, prosa do dia a dia. Sem nada disso, a conversa sem cena de sempre (o bordão).
- **Prosa vista não volta na partida** (ADR-0020); fica em `papo.soltas`, junto das cenas soltas. Os assuntos do momento também deixaram de voltar a cada 42 dias: agora são uma vez só.
- **O que muda de uma partida para outra**, sorteado pela semente com um hash (`sorteioFixo`), sem gastar nenhum RNG do mundo e sem campo novo no save: 20% das prosas do dia a dia de cada pessoa ficam de fora (`PROSA_FORA`), a ordem das prosas, e as **variantes** escritas como `{isto|aquilo|outro}` em qualquer texto de conversa (o sobrinho do Otaviano se chama Cássio numa partida e Lúcio em outra; a galinha da Brásia é a "Dama" ou a "Duquesa"). A mesma partida sorteia sempre igual.
- Marcas novas, só na fala e nas reações das prosas: `{lembra}` (a lembrança mais forte, entre aspas: "Você mandou fechar a cozinha dos pobres"), `{cargo}`, `{forasteiro}`, `{viagem}`.

**Lacunas:** Ulric, Isaura, Teseu e Bento continuam sem conversa a sós. Num reinado longo, quem conversa toda semana com a mesma pessoa ainda esgota as prosas dela em alguns meses; o jeito é escrever mais.

## 16. Reação na hora (02/12/2026, PROPOSTA) · `src/data/reacoes.ts`, `src/engine/systems/reacao.ts`, `src/ui/reacao.ts`, `tests/reacao.test.ts`

Pedido do Tales (02/12/2026): "mostrar como a pessoa reagiu depois de alguma ação seria legal também, não apenas responder e esperar, mas já ter um feedback na hora".

- **Quando:** toda resposta a uma audiência (atender, pedir paciência, adiar, dispensar, gesto, teste de persuasão). No teste, a reação aparece quando o cartão do resultado fecha.
- **Como funciona no motor:** `onAnswer` (elenco) grava `w.resposta` (tipo da resposta, peso da lembrança, estima de antes). No fim de `issue`, `fecharReacao` transforma isso em `w.reacao`: tom, fala, gesto, estima antes/depois com rótulo, quem ficou sabendo, o que o grupo vai ouvir e quando a ordem chega. `issue` apaga a reação antiga no começo de toda ação.
- **Tom pelo peso (PROPOSTA):** peso ≥ 5 encantado; ≥ 1 grato; ≤ −5 furioso; ≤ −2 magoado; o resto contido. Quem estava ressentido (estima ≤ −2) e recebe peso ≥ 3 sai **surpreso**.
- **Rótulo da estima (PROPOSTA):** ≥ 14 Leal, ≥ 6 Grato, ≥ 2 Simpático, entre −2 e 2 Sem opinião, > −6 Desconfiado, > −14 Ressentido, abaixo Inimigo (feminino quando é mulher).
- **Falas:** cada um dos 12 tem 3 falas boas e 3 más na própria voz (`REACOES`). Quem não tem nome, ou foi criado na partida sem falas próprias, usa `REACAO_GERAL` (fala + gesto por tom). Texto entre parênteses no começo da fala vira gesto.
- **Sem sorteio:** a fala sai de um hash do id do pedido e do dia. Não consome o RNG do mundo (teste cobre).
- **Genérico:** `reagir(w, quem, peso, chave)` serve a qualquer personagem. Pedidos sem pessoa do elenco usam `petitioner`/`who`/`face`; num gesto sem pessoa, o tom vem do `mem` da opção.
- **Na tela:** cartão no pé da tela (acima das abas), sem parar o tempo. O retrato passa do humor de antes para a expressão nova (alegre, triste, bravo ou surpreso; o furioso treme, o encantado pula), a barra da estima anda de antes para depois, e embaixo vem quem soube, o grupo e a ordem. Some sozinho em 5 a 9 segundos (conforme o tamanho da fala) ou com um toque. Na conversa a sós, o rosto também muda depois da resposta.
- **Crises e forasteiros (08/12/2026, PROPOSTA):** a reação também aparece quando o soberano responde a uma crise (quem fala por ela reage; ver `docs/systems/crises.md`) e nas audiências dos forasteiros: o forasteiro reage com o próprio nome, o ofício (ou o cargo que ocupa), a estima de antes e de depois (`estimaDoAlvo`, guardada em `issue` antes da resposta) e falas próprias com o bordão (`REACAO_FORASTEIRO`). Mandado embora, a tela diz que pegou a estrada. O segredo contado pelo Pardal continua com a reação do Pardal. Testes em `tests/reacao-crises.test.ts`.
- **Expressões novas no retrato:** `Face.expr` opcional (`alegre`, `bravo`, `triste`, `surpreso`), só usada na reação.
