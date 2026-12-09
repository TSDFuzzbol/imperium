# Relatório da última sessão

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

# Sessão anterior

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

# Sessão anterior do mesmo dia

---

# Outra sessão do mesmo dia

**08/12/2026 · Thread "Dar peso ao casamento e ao herdeiro"** · branch `claude/project-thread-1qf354`

---

# Outra sessão do mesmo dia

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
