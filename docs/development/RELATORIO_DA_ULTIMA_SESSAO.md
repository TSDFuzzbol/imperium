# Relatório da última sessão

**29/11/2026 · Thread de direção de arte** · branch `claude/antessala`

## Pedido do Tales
"pode resolver então" (a antessala que ficou pendente), "tô achando as imagens meio baixas, meio escondidas, arrume isso" e "coloque um botão pra resetar o save".

## O que foi feito
- **A fila da sala do trono é a fila real.** `tools/arte/antessala.py` tira as 4 pessoas pintadas no tapete (refaz tapete e chão por síntese de textura do próprio cômodo) e salva cada pessoa como camada (`assets/salas/trono-fila-1..4.png`). A cena mostra quantas esperam: quem ainda não foi recebido na semana mais quem está na antessala, até 4 (`filaDoTrono` em `src/ui/salas.ts`).
- **Cômodos inteiros e em destaque:** cada tela mostra a maquete inteira, sem corte em cima e embaixo, sem o escurecido na borda de baixo, e o rótulo saiu de cima da imagem (fica embaixo, centralizado).
- **Apagar salvamento:** botão no Quarto, em "O jogo", com confirmação dentro do jogo ("Apagar de vez" / "Cancelar"). Apaga a partida do aparelho e volta para a criação do soberano. "Nova partida" continua existindo.

## Testes
- `npm test`: 71 testes passam. Auditoria 390x844 sem avisos (nova captura `20c-apagar-confirma`). Teste do macaco com 7, 21 e 99 sem erros (o macaco não aperta "Apagar de vez").
- Fluxo de apagar testado no navegador: salva, recarrega e continua; apaga, recarrega e começa a criação.

## O que ainda não está bom
- Com a maquete inteira, a cena ocupa quase a tela toda no celular (a biblioteca é a mais alta). O conteúdo da tela começa logo abaixo, depois de rolar um pouco. Se ficar alto demais, dá para reduzir só a biblioteca.
- Quando a fila está vazia, o primeiro degrau perto do tapete fica um pouco diferente do original.
- Se `tools/arte/estandartes.py` rodar de novo, é preciso rodar `tools/arte/antessala.py` depois.

---

# Thread "Dar gente com memória ao Imperium" · branch `claude/project-thread-89npok`

## PR 1 (#5, mergeado): elenco com memória
12 pessoas com nome que lembram o que o soberano fez. Detalhes em `docs/systems/personagens.md` §1-6.

## PR 2 (#9, mergeado): triagem semanal
- Toda semana chegam **3 pedidos** à sala do trono, e o soberano **recebe 2**. O resto espera na antessala.
- Quem estava na sala e não foi recebido **fica de fora**. Essa pessoa lembra de quem foi recebido no lugar dela e volta em ~10 dias cobrando pelo nome ("Da última vez o senhor ficou do lado de Ulric Daskar").
- Responder num cartão gasta um lugar. Dispensar e adiar não gastam.
- O Salão mostra quantas pessoas ainda dá para receber, quando a semana vira e quantas esperam na antessala. Os botões travam com o motivo.
- A casa ausente agora tem rosto: o pedido da Casa Rhovar fala pelo Duque Vhalmar.
- O tutorial do Salão foi reescrito. Ele dizia que adiar "não ofende ninguém", o que já não era verdade desde o PR 1.
- Save versão 3, com migração.
- Calibração (PROPOSTA): ficar de fora vale −7 se outra pessoa foi recebida e −6 se ninguém foi. Dispensar continua menos ofensivo que ficar de fora, como o tutorial já dizia.
## PR 3: duques com voz e falas que variam
Detalhes em `docs/systems/personagens.md` §8.
- O Duque Vhalmar escreve carta enquanto está fora e, na corte, pede o comando de Rhovan. A Dama Vaelmont pede o sobrinho no Conselho. As duas escolhas mexem com outras pessoas (Ulric, o Pardal, as outras casas) e entram na Crônica.
- Mais falas por humor, sem repetir em seguida. Quem fica de fora cobra de 3 jeitos, e a rede dos de baixo do jeito dela.
- Consertos achados jogando: "Soube por o Meia-Orelha"; nome com título sem artigo; o tesoureiro oferecia o crédito da Liga já aceito (agora a opção apaga); a carta do duque contava como "recebeu o duque no lugar".
- Sorteio à parte para vozes e previsão (ADR-0010): mudar os cartões não muda mais o clima.
- Testes: `tests/duques.test.ts` (6). Dois testes antigos foram ajustados sem mudar regra: um esperava a audiência fora da semana, e o do Pardal media valor absoluto da Dama, que agora pode já ter mágoa de semanas em que ficou de fora; ele passou a medir o efeito da escolha.

## PR 3b: pedidos pessoais e visitas do elenco
Jogando um ano e respondendo tudo, a sala do trono ficava vazia em 2 de cada 3 semanas. Agora há 18 pedidos pessoais e 12 visitas, que nascem da estima ou da mágoa. Detalhes em `docs/systems/personagens.md` §9. Testes: `tests/pedidos.test.ts` (5).

## PR 4: "Enquanto você estava fora"
Ao abrir o jogo, uma folha mostra até 3 pessoas que mudaram o que sentem, cada uma com rosto, o que a corte conta e a decisão que causou a mudança (com link para os Fios). O mundo não anda com o app fechado: esta é a recomendação, e a pergunta está com o Tales. Detalhes em `docs/systems/personagens.md` §10. Testes: `tests/recap.test.ts` (5). Capturas em 390 e 360 conferidas.

## PR 5: as cartas do rei antigo em doses
A Tia Brásia entrega 4 cartas de Teodoro, uma por vez. O motivo da escolha foi CONFIRMADO pelo Tales em 29/11/2026: não há segredo, Teodoro só gostava muito do jogador. As cartas foram reescritas assim (a última cita o laço escolhido na criação). Detalhes em `docs/systems/personagens.md` §11. Testes: `tests/cartas.test.ts` (4).
Consertos achados jogando: o cartão dizia "Tia Brásia, a Tia Brásia", e a fala cobrava uma semana enquanto o "Lembra" mostrava outra (agora mostram a mesma; teste novo em `tests/duques.test.ts`).

## PR 6: pedidos que nascem do estado do mundo
Povo descontente, pão caro, guarnição desanimada, dívida, mês no vermelho e casa ofendida, sempre com os números e a causa do momento. No segundo ano, as semanas sem ninguém na sala caíram de cerca de 50% para cerca de 15%. Detalhes em `docs/systems/personagens.md` §12. Testes: `tests/mundo.test.ts` (3).

Consertos achados jogando um ano de novo:
- A cobrança "da última vez o senhor ficou do lado de…" aparecia meses depois. Agora só vale por 3 semanas; depois, a mágoa fica no humor e no "Lembra".
- Quem já tinha se apresentado repetia a apresentação. Agora entra direto no assunto, e quem já disse todas as falas do humor fica calado em vez de repetir.
- O "Lembra" do cartão mudava se a pessoa ficasse de fora de novo e deixava de combinar com a fala. Agora o cartão guarda a lembrança com que a pessoa chegou.
- Quem vai embora (Ulric aceita a dispensa, Isaura ou a Tia Brásia saem) agora vai mesmo: não pede mais nada pessoal, os assuntos do reino chegam por alguém sem nome, e as cartas de Teodoro passam a vir pela Muda.

## O que está fraco agora
- ~~Cerca de 40% das falas de abertura eram cobrança~~ Resolvido no PR seguinte: a cobrança pelo nome agora exige a segunda vez de fora (ou mágoa anterior) e tem pausa de 42 dias. Caiu para ~15% (sementes 3, 4, 7 e 11). Na primeira vez, a mágoa aparece no "Lembra" e às vezes numa frase neutra de volta.
- Com gente indo embora, as semanas vazias no segundo ano sobem para cerca de 20% a 25%.
- Em Dornhelm e Caldris, quem traz o pedido é um mensageiro sem nome.
- Um pedido que fica de fora volta toda semana até ser recebido ("A estrada de Veyra atola" apareceu 4 vezes). É a regra, mas cansa.

## Próximos passos
- A cena do vinho, agora mirando o soberano novo (uma casa ofendida ou um credor contrariado), com o aviso vindo da rede dos de baixo.

### 29/11/2026, noite: 5 lugares por semana, petições do povo e propósito
- O Tales pediu 5 audiências por semana (antes 2). Com 5 lugares, a sala ficava quase vazia. Entraram as **petições do povo** (24 casos com nome e província), e agora quase toda semana tem 7 pedidos para 5 lugares.
- O Tales achou o jogo "sem propósito". Escolheu (card): **ambições do reinado** + **rival que cresce**, e o rival será **sorteado por partida** entre os vizinhos com fronteira. Próximos PRs.
- Ainda não está bom: metade dos cartões são petições, o que pode cansar; os textos das petições ainda não mudam com o estado da província.
- **Ambições do reinado** implementadas (PR seguinte): o Escrivão da Crônica pergunta no dia 14; 4 ambições com 3 etapas; aparece na sala do trono. Spec em `docs/systems/ambicoes.md`.
- **Rival sorteado por partida** (PR #26): Karsk, Mordane, Valedorn, Edria ou Theryn, pela semente. Fronteiras: Karsk–Rhovan, Mordane–Dornhelm, Valedorn–Caldris, Edria–Veyra, Theryn–Merovan. ADR-0013.
- **Rival que cresce** (PR seguinte): a ameaça tem 5 degraus (vigia, exigência, escaramuças, ultimato, guerra) e sobe com a fraqueza de Eldoria; cai com guarnição forte, tributo e depois de uma guerra. Enviado e ultimato pedem audiência com escolhas (tributo, presentes, recusa, resgate, mobilizar). As tropas do rival agora têm limite (corrige a falha de 150 a 340 mil soldados). Nova ambição "Paz pela força na fronteira". Linha do rival no Salão. Spec em `docs/systems/karsk.md`. Testes: 6 novos em `tests/rival.test.ts`.
- Ainda não está bom no rival: quem recusa tudo enfrenta guerra mais ou menos uma vez por ano, e fora de Rhovan a guarnição costuma perder. Calibração PROPOSTA, precisa de mais partidas jogadas.
- **30/11/2026, ajustes:** (1) rival equilibrado: trégua de 12 meses depois da guerra, recrutamento na fronteira com soldo em dia, e 4.500 soldados (antes 3.500) levados de Rhovan para a fronteira do rival. Recusando tudo por 3 anos: 1 guerra, vencida, em 6 de 6 sementes (antes 2 a 4, quase sempre perdidas fora de Rhovan). (2) Petições que mudam com a província: 6 casos novos que só chegam numa situação (pão caro, fome, saque, fronteira, soldo, ano farto) e uma frase sobre a província em metade das outras. (3) Cada pessoa do elenco tem a própria frase de volta, mais 10 gerais. (4) Laço "Eu salvei a sua vida": CONFIRMADO como está.
- Ainda não está bom: recusando tudo agora a guerra é vencida sempre; pode ter ficado fácil demais. Só perde quem atrasa o soldo da fronteira. Precisa de partidas jogadas para ajustar.
- Visto nas capturas em 360×640: na barra de cima, a dívida e o celeiro encostam um no outro quando os números são grandes ("780.00016.000"). Já existia; fica para a thread de arte ou um PR de polimento.

---

# Thread "Achar o que falta no núcleo do jogo" · branch `claude/project-thread-59sqjj`

## Pedido do Tales (30/11/2026)
Depois do diagnóstico "o rei nunca toma a iniciativa", ele escolheu os 3 caminhos: **agenda do rei**, **crises com rosto** e **conselho que discute**, nessa ordem, em PRs separados.

## PR 1: a agenda do rei
- 3 tardes por semana, além das 5 audiências da manhã: visitar uma província (2 tardes), aparecer na praça, conversar a sós, mandar o Pardal investigar, estudar à noite. Detalhes em `docs/systems/agenda.md`.
- Tudo mexe em estado que outros sistemas usam: humor e memória do povo, estima do elenco, relatório visto, segredo do tesoureiro, estimativa do rival, habilidades.
- Tela: bloco "Suas tardes" no Salão, com atalho logo abaixo da linha da semana. Tutorial ganhou "Suas tardes".
- Testes: `tests/agenda.test.ts` (7). Jogado na tela por 26 semanas com as 5 ações.
- Consertos achados jogando: a semana da agenda virava um dia antes da sala do trono (agora usa a mesma); falas repetidas (agora variam); "Faltam 1 noite"; nome da Dama sem artigo; aspas dentro de aspas.

## PR 2: crises com rosto
- Fome, desordem e guarnição viram crises em 3 etapas, medidas no fim do mês pelo estado do mundo, cada uma com alguém que fala por ela e respostas prontas no Salão. Quem fala lembra se a coroa agiu. Detalhes em `docs/systems/crises.md`.
- Testes: `tests/crises.test.ts` (5). Jogado na tela até o segundo ano sem agir: 6 crises abertas em junho de 1428.

## PR 3: o Conselho discute
- Nos pedidos grandes, Otaviano, a Dama Vaelmont e a Madre Clemência defendem opções diferentes, cada um pelo que quer. Seguir agrada quem defendeu; dois meses depois, a Crônica diz quem tinha razão, e o cartão mostra o placar. Detalhes em `docs/systems/conselho.md`.
- Testes: `tests/conselho.test.ts` (4).

## PR 4: polimento
- O Conselho no cartão encolheu de ~300 para ~125 pixels: uma linha por conselheiro; o porquê abre ao tocar.
- Crises: a primeira etapa precisa durar dois meses; fome e motins na mesma província viram uma crise só. Sem agir, o segundo ano caiu de 1 a 7 crises abertas para 0 a 3.

## O que ainda não está bom
- A viagem é instantânea: o soberano não sai da capital.
- Conversar a sós com a mesma pessoa toda semana ainda rende +1 de estima; dá para "farmar" devagar.

---

# Thread "Adicionar disfarce, tramas, herdeiro, viagens e legado" · branch `claude/project-thread-rx2yri`

## Pedido do Tales (30/11/2026)
Aprovou 5 ideias: disfarce do rei, tramas da corte, casamento e herdeiro, viagem pelas províncias, fim do reinado e legado. "Algumas talvez estejam muito apegadas a punir o jogador, porém uma certa punição seria legal." Depois: "também crie um sistema onde pode namorar, casar, ter filhos".

## Regra para os riscos (PROPOSTA)
Todo risco tem aviso (chance em % antes), saída (recuar ou consertar) e troco (até o fracasso rende algo). O pior resultado é um revés que se conserta em semanas. Morte só rara e anunciada.

## PR 1: disfarce
Nova ação das tardes: sair disfarçado à noite com a roupa do ofício antigo, em 3 lugares, para ouvir verdades que o relatório esconde. Reconhecido, o soberano escolhe entre pagar uma rodada e sair de fininho. Detalhes em `docs/systems/agenda.md` (Disfarce). Testes: `tests/disfarce.test.ts` (6). Capturas 390x844 e 360x640 conferidas, auditoria sem avisos, macaco com 7, 21 e 99 sem erros.

## PR 2: viagem pelas províncias
Duas semanas fora da capital, com um regente escolhido entre 4 pessoas (cada uma puxa para um lado, com a chance mostrada antes; a Tia Brásia nunca trai, mas as casas torcem o nariz). Na volta, se o regente aprontou, você desfaz (com mágoa) ou deixa (com gratidão). Detalhes em `docs/systems/agenda.md` (Viagem). Testes: `tests/viagem.test.ts` (8).

## PR 3: namoro e casamento
Seis pessoas para cortejar nas tardes (três alianças com casas, três amores de gente comum), cada uma admirando uma habilidade. Namoro assumido ou em segredo, pedido com chance mostrada, casamento com cerimônia, cônjuge que precisa de tempo. Cartão "Coração" no Quarto. Detalhes em `docs/systems/familia.md`. Testes: `tests/familia.test.ts` (7).

## PR 4: filhos
Casados e bem, um bebê é anunciado 9 meses antes (casal do mesmo sexo adota em 3 meses). O jogador escolhe quem cuida do parto, vendo o risco; parto difícil nunca mata. O bebê nasce, o jogador escolhe entre 3 nomes, o berço aparece no quarto até os 2 anos, e o primeiro filho é o herdeiro. Uma tarde por semana com os filhos ensina a habilidade em que o soberano é melhor. Testes: `tests/filhos.test.ts` (6).

## PR 5: tramas da corte
Quem guarda mágoa forte (−15) pode tramar, em 4 etapas de umas 4 semanas, com pista desde a primeira. O Pardal descobre quem lidera; conversar a sós desmonta e o líder fica devendo; prender acaba na hora, com mágoa do grupo dele. Se ninguém fizer nada, estoura: até 3.000 coroas e respeito perdidos, nunca morte. Detalhes em `docs/systems/tramas.md`. Testes: `tests/tramas.test.ts` (4).

## PR 6: fim do reinado e legado
O soberano envelhece. Ninguém morre de velhice antes dos 70; a partir dos 60 a Crônica registra um sinal por ano, aos 68 o médico avisa (o jogo pausa), e dos 70 em diante o Quarto mostra a chance do ano (8% aos 70, +4% por ano). No cartão "A coroa" do Quarto, o jogador escolhe quem herda (cada filho, o cônjuge ou alguém do povo, como Teodoro fez) e pode passar a coroa em vida, com confirmação que mostra antes o título que a Crônica vai dar. Ao fim do reinado, a Crônica julga com um título ("o que Alimentou Eldoria", "a Prudente", "o Breve"...), cada ambição cumprida vira lembrança quase permanente em todos os grupos, e a partida continua com quem herda. O herdeiro leva o que aprendeu nas tardes com o soberano (3 tardes = 1 ponto); herdeiro com menos de 16 anos governa com um regente, que toma uma tarde por semana, e não pode cortejar, casar, sair disfarçado nem viajar. Detalhes em `docs/systems/legado.md`. Testes: `tests/legado.test.ts` (7).

## O que ainda não está bom
- No legado: o retrato de um herdeiro criança é o de um adulto (o gerador de retratos não tem criança); os irmãos do herdeiro somem da família; as 12 pessoas da corte continuam lembrando do soberano anterior como se fosse o mesmo; quem herda guarda o "ofício antigo" do pai em textos de relatório (por exemplo, o jardineiro que lê os campos). Nada disso quebra a partida, mas precisa de mais trabalho.
- Quem larga a corte de lado por meses verá uma trama atrás da outra (uma a cada 4 meses, no máximo). É o desenho, mas precisa ser sentido jogando.
- O berço no quarto é pequeno e parece um baú com manta; quem faz a arte pode deixá-lo mais claro.
- As audiências continuam durante a viagem ("por carta"). Tirar o soberano da sala do trono mexeria na triagem e daria mágoa de quem ficou de fora, o que pune demais.
- No começo do jogo as chances de ser reconhecido são baixas (6% a 11% com Faro 3). Sobem quando se repete o lugar. Calibrar jogando.
- A ação usa uma "tarde", mas o texto fala de noite (igual ao estudo).

## Próximos passos (PROPOSTA)
As cinco ideias estão no jogo. Próximo: jogar partidas longas para calibrar os números e resolver a lista acima.
