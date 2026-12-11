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

