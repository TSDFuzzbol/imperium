# Relatório da última sessão

**13/12/2026 · Thread "Deixar o jogo dinâmico e gostoso de jogar"** · branch `claude/project-thread-jhsjyw`

## Pedido do Tales
Ele escolheu "corte andando na maquete" e pediu: tudo cabendo na tela, bem centralizado e sem arrastar, além de um castelo mais crível, "tipo uma maquete".

## O que entrou (PROPOSTA) · ADR-0025
- Castelo novo, de um prédio só, em blocos isométricos (`tools/arte/maquete.py`): tabuleiro, fosso, muralha, portão, torre de menagem, salão, torres, casa forte e cozinha com fumaça.
- A maquete cabe inteira na tela e fica centralizada, sem zoom e sem arrastar. Tocar em qualquer prédio abre a sala dele, que ganha um brilho dourado.
- A corte anda pelo pátio, da sala de ontem até a de hoje.
- A folha da sala ficou mais compacta, com os botões em duas colunas.

## Testado
typecheck, `npm test` (362), build, audit em 390x844 e 360x640 sem alertas (com capturas novas do castelo, 07b a 07e), playtest com as sementes 3, 7 e 11 sem erros, e `tools/shot-castelo.cjs` (o toque na imagem abre a sala certa e a corte anda).

## O que ainda não está bom
- Em telas pequenas (360x640), a folha de uma sala cheia rola por dentro.
- Os bonequinhos são pequenos e não têm rosto.
- Ainda não existem a lavanderia, o estábulo, a capela e a masmorra, nem a passagem do faxineiro e as cartas de Teodoro.

---

# Sessão anterior (12/12/2026)

**12/12/2026 (noite) · Thread "Deixar o jogo dinâmico e gostoso de jogar"** · branch `claude/project-thread-jhsjyw`

## Pedido do Tales
Fazer do castelo o coração do jogo, escolhendo como diretor. Ele viu três prévias (planta de cima, corredor, maquete) e escolheu "a junção das 3, a base é a 3, mas os elementos das 1 e 2". Sobre o tempo: andar é livre, agir numa sala gasta uma das 3 tardes, e às vezes aparece uma tarde a mais.

## O que entrou (direção CONFIRMADA; números e textos PROPOSTA) · ADR-0024
- Aba **Castelo**, a primeira: as 6 salas e a cozinha montadas como maquete, de arrastar e aproximar. Cada sala tem uma placa com o nome e os rostos de quem está lá; a sala do trono mostra quantos esperam.
- Tocar numa sala abre embaixo: quem está, **Ouvir da porta** (de graça; a pessoa fala de você sem saber que você ouve, no tom da estima dela), **Entrar** (leva à aba da sala), **Receber quem espera** (trono), **Conversar com** cada um (1 tarde) e o que a sala oferece (biblioteca: estudar; cozinha: mandar o Pardal descobrir algo).
- A corte circula: cada dia a pessoa passa a tarde numa das salas de costume (`src/engine/systems/castelo.ts`, sem sorteio do mundo).
- Mais ou menos uma semana em cinco sobra **uma tarde a mais**, com o motivo escrito ("A chuva cancelou a missa...").
- Conserto: sair do palco da audiência durante o selo dava erro (achado pelo teste do macaco).

## Testado
`npm run typecheck`, `npm test` (361; `tests/castelo.test.ts` novo), `npm run build`, `node tools/audit.cjs` sem alertas (o mapa que rola fica fora da checagem de transbordo), `node tools/playtest.cjs` sementes 3, 7 e 11 sem erros, robô que respondeu 100 audiências.

## O que ainda não está bom
- Lavanderia, estábulo, capela e masmorra não existem (faltam arte e decisão). A passagem do faxineiro e as cartas de Teodoro escondidas também esperam a escolha do Tales.
- As pessoas ficam paradas na placa; elas ainda não andam pela maquete.
- Com 7 abas, os nomes embaixo ficam apertados no celular.

---

# Sessão anterior (mesmo dia)

**12/12/2026 · Thread "Deixar o jogo dinâmico e gostoso de jogar"** · branch `claude/project-thread-jhsjyw`

## Pedido do Tales
Focar no design para o jogo ficar "dinâmico e gostoso de jogar, e não só apertar botões". Joguei o build no celular (390×844): o Salão era uma rolagem de 6 ou 7 cartões longos de texto, cada um com 4 a 7 botões; os cômodos em pixel art eram só figura; não havia som; nada no corpo do jogo respondia ao toque.

## O que entrou (tudo PROPOSTA, só interface; o motor não mudou)
- **Audiência cara a cara** (`src/ui/app.ts`, camada `#palco`): o Salão mostra a **fila** (rosto, nome e assunto de quem espera) e o botão "Chamar o primeiro da fila". Ao chamar, a sala do trono fica ao fundo, a pessoa atravessa o tapete, a fala aparece aos poucos (um toque mostra tudo), e só depois entram as vozes, o conselho e as opções. As opções são as mesmas de antes, sem nenhuma previsão nova (ADR-0017).
- **O selo bate:** ao decidir, o sinete com o brasão do soberano bate na cera, a tela treme de leve e soa o baque. Depois a pessoa reage ali mesmo (rosto antes e depois, fala, estima), vai embora, e o botão chama o próximo. O teste de habilidade continua como era, por cima.
- **Sons do palácio** (`src/ui/som.ts`): todos sintetizados (sem arquivos): passos, selo, moedas, sino da semana, página, tambor de crise, resultado do teste, lenha, o cão. Liga e desliga no Quarto ("Sons do palácio").
- **Cômodos tocáveis** (`src/ui/toques.ts`): a fila do tapete chama a audiência, a mesa do mapa leva ao mapa, a mesa do gabinete abre um decreto, o livro da biblioteca leva à crônica, os baús soam e contam o cofre, o cão de Teodoro resmunga, a janela diz o tempo lá fora. As falas são só de ambiente: não mudam o mundo.
- **O tempo lá fora:** neve sobre o cômodo no inverno, chuva fina no outono.
- **Cabeçalho vivo:** o número das coroas rola até o valor novo (vermelho quando cai, verde quando sobe) e o dia vira.

## Testado
`npm run typecheck`, `npm test` (357 passam), `npm run build`, `node tools/audit.cjs` em 390×844 e 360×640 sem alertas (capturas novas 10a a 10i da audiência), `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, e um robô focado que responde audiências no palco por meses com o tempo correndo. `tools/shot-pausa.cjs` e `tools/shot-aparte.cjs` foram ajustados para o novo caminho.

## O que ainda não está bom
- Crises, tramas e conversas a sós ainda são cartões e folhas; poderiam entrar no palco do mesmo jeito.
- Os sons são simples (sintetizados). Não testei o som num iPhone de verdade (o navegador da nuvem não toca áudio).
- O teste do macaco quase nunca entra no palco; o robô focado cobre isso, mas não está no repositório.
- Direção nova aprovada pelo Tales no fim do dia: o castelo vira o coração do jogo (planta com salas, tempo do rei como recurso, rede dos de baixo, cartas de Teodoro escondidas). Ele quer escolher as partes como diretor; a primeira pergunta (como é a tela da planta) foi feita.

---

# Sessão anterior

**11/12/2026 · Thread "Encher a corte de conversas que não se repetem"** · branch `claude/project-thread-uf3rws`

## Pedido do Tales
"teria como vc criar papo de MUITA coisa pra acontecer no jogo? pra nunca ficar repetitivo, e claro mesmo dentro das coisas de um save pro outro ter alguma parte randomica no meio disso". Hoje cada um dos 8 da corte tinha 3 capítulos, 4 cenas soltas e 3 assuntos do momento (fome, rival, filho), e os assuntos voltavam a cada 6 semanas. O coordenador pediu também mais frases para o "Também na sala" (PR #72), que tinha só 4 por humor.

## O que entrou (PROPOSTA)
- **110 prosas** novas de conversa a sós (`src/data/prosas/`, uma pasta por pessoa), cada uma com um gatilho no mundo: estações, fome, fartura, rival, guerra, cofre vazio ou cheio, trama escondida, crise, solteiro/casado/filho, cargo que a pessoa ocupa, a lembrança mais forte que ela guarda de você (boa ou ruim, citada entre aspas), forasteiro na corte, volta de viagem, começo do reinado e depois de um ano.
- **Sorteio por partida**, pela semente e sem gastar RNG do mundo nem mudar o save: 20% das prosas do dia a dia de cada um ficam de fora, a ordem muda e as variantes `{isto|aquilo}` mudam nomes, números e detalhes (vale para qualquer texto de conversa).
- **Prosa vista não volta.** Os assuntos do momento (fome, rival, filho) também passaram a valer uma vez por partida, em vez de voltar a cada 42 dias (regra do caso visto, ADR-0020).
- **Também na sala:** 192 frases novas (`src/data/apartes-mais.ts`), de 4 para 12 por humor para cada um dos 12.

## Testado
`npm run typecheck`, `npm test` (357 passam; `tests/prosas.test.ts` novo: estrutura e marcas, sorteio diferente entre sementes e igual na mesma, gatilhos do mundo, nada repete em 40 conversas em 3 sementes). Dois testes antigos de `tests/conversas.test.ts` foram ajustados porque agora as prosas vêm antes das cenas soltas (eles marcam as prosas como já ouvidas para testar o que testavam). Em `tests/apartes.test.ts`, o teste de "esgotar as frases" agora marca as 12 como ditas. `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, captura da conversa em 390×844 com `tools/prosa-save.ts` + `tools/shot-prosa.cjs`.

## O que ainda não está bom
- Quem conversa toda semana com a mesma pessoa ainda esgota as prosas dela em alguns meses (12 a 14 cada, e parte só aparece quando o mundo está de um jeito). Depois disso a conversa vira a fala curta com o bordão. Precisa de mais escrita, de tempos em tempos.
- Ulric, Isaura, Teseu e Bento seguem sem conversa a sós (P37).
- As prosas não mudam o mundo além da estima de quem fala (como as cenas soltas). Ligar algumas a efeitos (a Brásia mandando pão, o Duque deixando prata) seria um próximo passo.

---

# Sessão anterior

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

# Sessão paralela no mesmo dia

**11/12/2026 · Thread "Pausar o tempo quando o rei precisa responder"** · branch `claude/project-thread-vibzr2`

## Pedido do Tales
"quero que toda vez que apareça coisa pro rei responder o tempo pare automaticamente, pra não perder nada".

## A causa
O tempo só parava quando um sistema marcava `pauseRequest` à mão: audiência **urgente**, crise, guerra, aperto do cofre, cenas, carta do mês. As audiências comuns (a maior parte do Salão), as pistas novas da trama, as perguntas da agenda e a conversa que espera resposta chegavam com o tempo correndo, e em ▶▶▶ dava para passar por cima delas.

## O que entrou
- `src/engine/systems/pendencias.ts`: lista tudo que espera o soberano, cada item com uma chave estável (audiências da sala, crises por etapa, trama e cada pista, perguntas da agenda, conversa a sós, cena aberta).
- O relógio (`tick` em `src/ui/app.ts`) tira uma foto dessas chaves antes e depois de cada dia. Chave nova = o tempo para. O aviso diz o mais grave e quantas coisas mais: "Pausado: O baile dos Vaelmont. E mais 6 esperam resposta."
- O tempo só volta quando o Tales toca ▶. O que entra na sala porque ele respondeu alguém (a antessala anda) não para nada: ele já está olhando.
- Quando o aviso de pausa aparece, o cartão de reação antigo sai, para não cobrir o aviso (eles ficam no mesmo lugar da tela).
- A chave "Pausar quando algo exigir o soberano" na Mesa continua existindo, ligada por padrão.

## Testado
`npm run typecheck`, `npm test` (4 testes novos em `tests/pendencias.test.ts`: toda audiência e toda crise nova param o tempo no dia em que chegam, em 3 sementes e 400 dias; dia sem novidade não para; olhar as pendências não muda o mundo; texto do aviso), `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11, capturas com `tools/shot-pausa.cjs` em 390×844 (8 paradas seguidas em ▶▶▶, todas com aviso, sem erros).

## O que ainda não está bom
- Com o rei respondendo tudo, o tempo para em média uma ou duas vezes por semana de jogo (a sala enche toda segunda-feira). É o que foi pedido, mas pode cansar em ▶▶▶; se incomodar, dá para juntar a pausa da semana numa só.
- Avisos só de leitura (Crônica, relatórios, ecos sem escolha) não param o tempo, de propósito: não pedem resposta.

---

# Sessão mais antiga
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

