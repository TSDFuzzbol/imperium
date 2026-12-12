# Pendências, conflitos e decisões do Tales

**Atualizado em 27/11/2026.** Cada item diz o que está em jogo, a recomendação de Claude e o estado. Quando o Tales responder, mude o estado, registre em `docs/decisions/` (se técnico) ou na Memória Mestra (se de design), e não apague a linha.

## A. Conflitos entre documentos

| # | Conflito | Fontes | Estado |
|---|---|---|---|
| C1 | Divisão de trabalho: a Diretriz Mestra (27/11, seção 5) dizia que o design é do Tales com o ChatGPT e Claude só implementa; a Memória Mestra v1.5 (26/11) diz que Tales e Claude fazem design e código juntos. | Diretriz §5; Memória Mestra §1 | **RESOLVIDO em 27/11/2026.** Tales: "vc também tem direito dentro do jogo, pode dar ideias e melhorar oq quiser". Design colaborativo (Tales, Claude e ChatGPT quando ele quiser); ideias de Claude entram como PROPOSTA até o ok do Tales. Ver ADR-0007. |
| C2 | A Diretriz diz "o protagonista é um homem de origem humilde"; a v1.5 confirma que o jogador pode criar **rei ou rainha** (26/11). O jogo já permite as duas coisas. | Diretriz §2; Memória Mestra §4.2 | **RESOLVIDO.** Tales confirmou em 26/11/2026 que pode jogar com rainha ("da sim"). Vale rei **ou** rainha; o "homem" da Diretriz é texto antigo. |
| C3 | População: a Diretriz diz ~2,4 milhões; a decisão D6 reduziu a **área** para ~110 mil km² e **manteve** os 2,4 milhões. | Diretriz §2; Memória Mestra §8.5 | **Sem conflito.** Registrado só para ninguém tropeçar. |
| C4 | A Diretriz diz "não implemente sistemas cujas regras não foram aprovadas", mas a fundação (aprovada com "manda bala" em 26/11) já roda economia, legitimidade, decretos e Karsk com fórmulas PROPOSTA. | Diretriz §3 e §12; ESPEC_FUNDACAO §4 | **Aguarda o Tales.** Recomendação: manter o que já roda, marcado como PROPOSTA (o jogo precisa de números para ser jogável), e não **expandir** nenhum sistema sem aprovar as regras primeiro. |
| C5 | A Memória Mestra v1.5 §0.3 e §17 dizem que "não existe jogo funcional" e que arquitetura e código não foram desenvolvidos. Hoje existe a fatia da fase 1 no ar. | Memória Mestra §0.3, §17 | **Aguarda o Tales.** Recomendação: Claude propõe uma v1.6 só com correções de estado (sem mexer em lore) para o Tales aprovar. |
| C6 | `PROPOSTA_ATRIBUTOS_DO_SOBERANO.md` usa os nomes antigos das habilidades (Ler Pessoas, Instinto, Erudição, Retórica, Intriga, Carisma, Majestade, Armas, Vigor) nas seções 1, 2 e 6, embora a tabela traga os nomes CONFIRMADOS (Encanto, Língua de Prata, Leitor de Rostos, Tinta e Pó...). | PROPOSTA_ATRIBUTOS §1, §2, §6 | **Aguarda o Tales.** Recomendação: atualizar o texto para os nomes confirmados (correção de consistência, sem mudar regra). |
| C7 | `ESPEC_FUNDACAO.md` ainda aponta para `/mnt/project-files/imperium/codigo/` e para o artifact como lugar do código. A fonte da verdade agora é este repositório. | ESPEC_FUNDACAO §cabeçalho, §8 | **Aguarda o Tales.** Recomendação: corrigir os caminhos. |
| C8 | Os documentos de origem (GDD 1.0, Seção 24, Documento de Desenvolvimento 1.1, Atlas de Asterra 1.0, Dossiê de Eldoria 1.2) não estão no repositório; só os resumos na Memória Mestra. A v1.4 também ficou de fora. | Memória Mestra §18 | **Aguarda o Tales.** Se ele tiver os arquivos, vale anexar em `docs/design/origem/`. |
| C9 | A Memória Mestra (§9) aponta que o Mar Interior de Ordan no centro do continente conflita com Eldoria no centro, e não diz em que mar fica Altamar. O código assumiu Altamar no litoral norte do Mar de Ordan (PROPOSTA). | Memória Mestra §9; ESPEC | **PENDENTE de design.** |

## B. Decisões de design que travam módulos futuros

| # | Decisão | Trava | Estado |
|---|---|---|---|
| P1 | Elenco da fatia vertical (~40 personagens com nome, Conselho, chefes das casas, rede dos de baixo) | Personagens, Conselho, nomear e destituir, execução de ordens | PARCIAL: 12 pessoas aprovadas para começar (29/11; nomes revistos, Tales pode trocar qualquer um). Faltam ~28 e as regras de como agem sozinhas |
| P2 | Regras de execução de ordens: quem executa, como decide cumprir, atrasar, distorcer ou sabotar | Decretos "de verdade" (pilar "ordenar não é ser obedecido") | PROPOSTA na Memória Mestra §5.3; falta especificação |
| P3 | Karsk: o que limita as tropas na fronteira (economia, guerra em outro front, política interna) | Corrigir o crescimento sem limite e a fase 4 | EM PARTE: desde 29/11/2026 a ameaça do rival tem degraus e as tropas têm limite (medo da guarnição, esgotamento depois da guerra). Faltam custo interno e estações. |
| P4 | Calibração da economia e da legitimidade: aprovar ou ajustar as fórmulas de `ESPEC_FUNDACAO.md` §4 e §5 | Passar sistemas de PROPOSTA para CONFIRMADO | PENDENTE |
| P5 | Vida privada, casamento, filhos e sucessão | Dinastia (D1) | PENDENTE |
| P6 | A Corrente e a religião | Ordem da Fé como instituição | PENDENTE |
| P7 | Texto livre por IA: qual serviço, custo, funcionamento offline e privacidade | Camada de texto livre (D3) | PENDENTE (técnico e de produto) |
| P9 | Criação em cena (29/11/2026): as falas de Teodoro, as respostas a cada ofício, laço e província, a morte dele no fim da noite e a coroação são PROPOSTA de Claude. Tales pode trocar qualquer texto | Nada trava | PROPOSTA |
| P10 | Reação na hora (02/12/2026): tons, rótulos da estima (Leal, Grato, Simpático, Sem opinião, Desconfiado, Ressentido, Inimigo), as 72 falas dos 12 e as falas gerais são PROPOSTA de Claude. Tales pode trocar qualquer texto ou limite. Em 08/12/2026 entraram as falas das crises (`REACAO_CRISE`), a estima +2 de quem fala pela crise na primeira resposta da coroa, e as falas dos forasteiros (`REACAO_FORASTEIRO`), também PROPOSTA | Nada trava | PROPOSTA |
| P11 | Ecos das escolhas (03/12/2026): limites (peso 4, 30-60%, 12-40 dias, 1 por semana, estima ±9 para agir), os 46 textos e efeitos são PROPOSTA de Claude. Tales pode trocar qualquer um | Nada trava | PROPOSTA |
| P12 | Dilemas (03/12/2026): pares de rivais e motivos, metade/um quarto do peso, teto 18, cobrança de 1.500 a 3.500 coroas, teto da gratidão em 25 são PROPOSTA de Claude | Nada trava | PROPOSTA |
| P13 | Carta do escrivão (03/12/2026): pausar o jogo todo fim de mês com a carta, limite de 5 pontos e 6 linhas, bandeirinhas de 60 dias são PROPOSTA de Claude. Se a pausa mensal incomodar, dá para virar só um aviso | Nada trava | PROPOSTA |
| P14 | Disputas e a palavra do rei (03/12/2026): as 12 disputas e seus textos, prometer aos dois, −9 por palavra quebrada, crise com 3 em um ano, 180 dias sem promessa e o juramento de 3.000 são PROPOSTA de Claude | Nada trava | PROPOSTA |
| P15 | Simulador de histórias (03/12/2026): as 12 situações de província, os 24 laços de antes, os 4 temperamentos e 12 nomes de governantes do rival, os 9 passados do soberano (inclui um irmão chamado Rui, um agiota, Mestre Gil, o enforcado Sancho Lameiro de 1419), os 32 acontecimentos da memória e o peso 4× são PROPOSTA de Claude. A força dos ganchos de 1427 agora varia por partida (Memória Mestra §10.4 diz que são condições iniciais). Tales pode trocar qualquer um | Nada trava | PROPOSTA |
| P16 | A corte lembra e o passado volta (08/12/2026): os 21 acontecimentos do elenco, os 5 dos forasteiros, os 29 capítulos do passado (inclui o túmulo da mãe do soberano em Merovan, um sobrinho filho de Rui, o velho mestre que morre dormindo, os dados viciados do capitão), os limiares ±6 e o teto de 45% são PROPOSTA de Claude. Tales pode trocar qualquer um | Nada trava | PROPOSTA |
| P17 | **Um reino parado se revolta inteiro no segundo ano** (medido em 08/12/2026, sementes 3, 7, 11, 19, 23 e 42): a colheita ruim de 1428 vira fome, a fome vira revolta, e entre o 2º e o 3º ano 6 a 8 províncias param de pagar imposto. Isso acontece mesmo quando um jogador de teste responde a toda crise com rosto (grão, isenção, importação, visita). É a verdadeira razão de o cofre zerar; o aperto do cofre só faz isso chegar pela boca das pessoas. Recomendação de Claude: rever, numa thread própria, a força das respostas às crises e a velocidade da fome até a revolta | Equilíbrio do reinado longo | **RESPONDIDO por P20** (consertado em 08/12/2026, `docs/systems/fome.md`) |
| P18 | O aperto do cofre (08/12/2026): as 3 etapas (6 meses, 1 mês, cofre vazio), as 6 saídas e seus preços, a dívida de honra que volta em 240 dias, a ordem das medidas automáticas (porto em penhor, terras às pressas, casa real cortada) e o intervalo de 180 dias são PROPOSTA de Claude. O antigo cartão "O cofre está baixo" saiu. Tales pode trocar qualquer um | Nada trava | PROPOSTA |
| P19 | **Repetição numa partida de 3 anos** (medido em 08/12/2026): a mesma petição 12 vezes, favores iguais a cada 3 meses, casa ofendida todo mês, reações genéricas iguais | Sensação de mundo vivo | **RESOLVIDO em 08/12/2026.** Tales: caso visto não volta nunca, e escrever mais casos (ADR-0020). Entraram 160 casos novos de petição, 16 textos de favores e 54 falas gerais. Os textos novos são PROPOSTA de Claude |
| P20 | A fome do 2º ano (08/12/2026, `docs/systems/fome.md`, ADR-0019): colheita 15% maior em todo o reino; fome leva a motins, mas a revolta só vem do que a coroa fez ou de uma crise largada por 60 dias; aviso do pão caro (1,6 coroa a saca) antes da fome; luto com teto de -25. Responde a P17 (o reino parado se revoltava inteiro no 2º ano). Números e textos são PROPOSTA de Claude | Nada trava | PROPOSTA |
| P21 | O cofre num reino parado (08/12/2026, `docs/systems/aperto.md` §11): (1) a mágoa de um grupo que não foi recebido na sala do trono vira uma só, de -3 por semana, com piso de -12 (antes somava sem teto: a Igreja e as casas iam ao último degrau só por isso, com sermões e agitadores em todas as províncias); (2) o grão que passa de 8 meses de consumo vira ração e cerveja (8% do excesso por mês), para a sobra da colheita de 1,15 não afundar o preço da saca e o imposto; (3) uma perda de acontecimento não deixa o cofre negativo. Números e textos são PROPOSTA de Claude. Efeito colateral: um reino parado tem menos crises de desordem (0 a 3 em três anos) | Nada trava | PROPOSTA |
| P8 | Cômodos do palácio como telas: trono = Salão, gabinete = Mesa, sala de guerra = Reino, tesouraria, biblioteca = Crônica, quarto = vida pessoal. Trocar as abas por cômodos? E o estilo antigo dos retratos em SVG fica ou sai? | Pôr a arte isométrica no jogo | PROPOSTA (ideia do Tales, 29/11/2026) |

## C. Decisões técnicas que precisam do ok do Tales

| # | Decisão | Recomendação | Estado |
|---|---|---|---|
| T1 | Manter TypeScript + motor próprio + PWA (ADR-0005) | Manter | PROPOSTA |
| T2 | Dividir `src/ui/app.ts` em telas e componentes; adotar ou não uma biblioteca de interface leve (Preact) quando a interface crescer (ADR-0006) | Dividir agora sem biblioteca; reavaliar ao entrar personagens | PROPOSTA |
| T3 | O que fazer com `pwa/` (cópia antiga do build) e `out/` no repositório | Apagar `pwa/` e `out/` e pôr `out/` no `.gitignore` (só com o ok, porque não fui eu que criei) | Aguarda o Tales |
| T4 | Mudar a publicação do GitHub Pages para "GitHub Actions" nas configurações do repositório | Necessário para o jogo atualizar sozinho | **RESOLVIDO** (27/11/2026): o Pages já publica por Actions e o site está no ar |
| T5 | Proteger a `main` (exigir PR e CI verde) nas configurações do GitHub | Recomendado | Aguarda o Tales |

## D. Problemas técnicos encontrados (sem decisão de design)

Ver `docs/testing/RESULTADOS.md` para os detalhes e como reproduzir.

1. **Corrigido neste PR:** soldados de Rhovan podiam ficar negativos depois de incursões de Karsk.
2. ~~Karsk acumula tropas sem limite~~ Corrigido em 29/11/2026: as tropas do rival seguem a pressão (6 a 22 mil).
3. "Meses de soldo atrasado" explode (passa de 270) quando a guarnição encolhe, porque o atraso dos soldados que morreram ou desertaram continua contando sobre os que sobraram.
4. Uma guarnição com zero soldados nunca se recupera (o sistema de guarnições pula províncias sem soldados).
5. O salvamento cresce ~500 KB por ano de jogo (4,5 MB em 10 anos), porque os Fios guardados pelas memórias se acumulam.
6. As fontes vêm do Google Fonts e não ficam disponíveis offline na PWA.
7. Textos do motor usam `toLocaleString('pt-BR')`, que depende da instalação de idioma do ambiente.
9. **Corrigido em 08/12/2026 (P21):** acontecimentos com perda (`gain` negativo, como "Teseu levou a frota") deixavam o cofre negativo; e o teste de crises num reino parado passou a pedir crises em metade de seis sementes e 6 no total (as desordens que sumiram vinham da mágoa sem teto).
8. Sem nenhuma ordem por 10 anos, 30 de 30 sementes chegam a humor −100 em alguma província, 6 perdem de 25% a 70% da população, e a Ordem nunca unge o soberano. Depende de P3 e P4.

## O mundo anda com o app fechado? (29/11/2026, CONFIRMADO)
Pergunta feita ao Tales num card da thread "gente com memória". Recomendação de Claude: **não**. Ao abrir, só um resumo com 3 consequências ("Enquanto você estava fora"), porque perder coisas por ter fechado o app frustra no celular. Implementado assim até ele responder.

**Resposta do Tales (29/11/2026): CONFIRMADO, não anda.** Ao abrir, só o resumo "Enquanto você estava fora".

## Por que Teodoro escolheu o plebeu? (29/11/2026, CONFIRMADO)
Pergunta feita ao Tales num card. Opções: (1) ele sabia que estava sendo envenenado (recomendada e implementada como PROPOSTA nas 4 cartas), (2) um plano contra as casas, (3) uma dívida antiga com o soberano. Trocar é só reescrever `src/data/cartas.ts` e o efeito da carta 3/4.

**Resposta do Tales (29/11/2026), nenhuma das três:** "nao tem segredo, justamente essa é a parte legal, ele so gostava muito do jogador". As 4 cartas foram reescritas assim; a cena do vinho passa a mirar o soberano novo (ver `docs/systems/personagens.md` §11).

**Laço "Eu salvei a sua vida" (30/11/2026, CONFIRMADO):** fica como está. "pode ficar, as vezes teve um atentado e a gente salvou ele sla". O atentado a Teodoro é só a história desse laço, sem mistério a resolver na partida.

## Propósito do jogo (29/11/2026, CONFIRMADO a direção)
O Tales achou o jogo "meio sem propósito". Escolheu as duas propostas juntas: **ambições do reinado** (o jogador escolhe 1 objetivo grande, 3 etapas, sem prazo nem derrota) e um **rival que cresce** conforme o mundo. E acrescentou: "o mais legal seria ser aleatorio qual dos reinos vai ser o rival" → sorteado por partida entre Valedorn, Edria, Theryn, Karsk e Mordane. Isso muda a situação inicial da Memória Mestra (Karsk na fronteira oriental). Detalhes de ambições e números: PROPOSTA, a implementar.

## Rival sorteado (29/11/2026, CONFIRMADO; detalhes PROPOSTA)
Implementado: o rival sai da semente entre os 5 vizinhos com fronteira. Província de fronteira de cada um segue o mapa que já existia no código (Edria→Veyra, Theryn→Merovan, e não Altamar/Veyra como foi dito antes na conversa). O rival que cresce e a ambição de enfrentá-lo entraram no PR #27. Em 30/11/2026: trégua de 12 meses depois de cada guerra e recrutamento na fronteira com soldo em dia.

## Personagens caricatos (30/11/2026, PROPOSTA esperando o Tales)
Cada pessoa do elenco ganhou mania, bordão e, na corte, uma historinha em 3 capítulos (ver `docs/systems/personagens.md` §14). Inventado por Claude: a Madre cria cabras de corrida, o Duque Vhalmar escreve versos para o cavalo Trovão, a Dama Vaelmont detesta o cravo, Lisandro só perdeu uma aposta (com Teodoro), Rosalva tem uma filha chamada Nina, Otaviano coleciona moedas cunhadas errado. Tudo PROPOSTA até o Tales aprovar ou trocar.
- Também inventado (30/11/2026): as personalidades dos 6 pretendentes (Celene, Dário, Mirela, Tobias, Lia, Gaspar), três pessoas novas da cidade que só aparecem no disfarce (Dona Fausta da taverna, Sargento Brum da cantina do quartel, Joca das cozinhas) e a história da Casa Vaelmont negociando com o rival em 1302, 1366 e 1401. O Duque Vhalmar comeu o próprio cavalo na fome de Rhovan em 1398, aos nove anos. PROPOSTA.

## Partidas imprevisíveis (02/12/2026, direção CONFIRMADA; detalhes PROPOSTA)
O Tales pediu o jogo "randomico... dinamico, como o rimworld" e aprovou o plano em 3 PRs. Inventado por Claude e esperando o ok: os 47 acontecimentos e seus textos (o Chapéu de Pena, a Companhia do Lobo Cinzento, o navio de velas roxas de além do Mar de Sal, o reino de Aurel, a porta de pedra com a biblioteca de antes de Eldoria, o urso que o rival manda de presente e que o Pardal chama de Conselheiro); o ritmo do narrador (uns 15 por ano, nenhum golpe com o reino em crise nem dois golpes em 35 dias); preparar um desastre deixa só 30% dele.
- Forasteiros (02/12/2026, PROPOSTA): seis por partida, montados de 16 ofícios, 24 manias, 20 bordões, 7 ambições e 7 segredos (ver `docs/systems/forasteiros.md`). Inventado por Claude: o urso Bigorna, o reino de Aurel com rei vaidoso, o deserto de Khem.
- Teste de crises (02/12/2026): `tests/crises.test.ts` pedia 3 crises em 3 anos em cada uma das sementes 3 e 7. Com os forasteiros, a 7 caiu para 2 (e a 3 subiu para 6). O teste agora pede 2 por semente e 9 somando as sementes 3, 7 e 11. Se o Tales quiser mais crise numa partida "parada", é calibração das crises.
- PR 3 (03/12/2026): 39 acontecimentos novos (86 no total), textos e números PROPOSTA. `tests/filhos.test.ts` passou a calar o narrador (testa família, não acontecimentos). Para olhar depois: um reino parado esvazia o cofre em uns 3 anos, mesmo sem acontecimentos.
- Repetição (03/12/2026, PROPOSTA): até 3 petições por semana, cada caso descansa 70 dias, famílias de casos parecidos, ~22 acontecimentos por ano. Sala com uns 4 a 5 pedidos por semana em vez de 7 ou 8. O tempo (chuva/praga) agora tem sorteio próprio.
- Simulador de histórias (03/12/2026, testes mudados com motivo): `tests/engine.test.ts` (seca → preço), `tests/conversas.test.ts` (bordão do Pardal) e `tests/agenda.test.ts` (segredo da Muda) passaram a criar o mundo com `{ inicio: false }`, porque o começo sorteado daquelas sementes punha celeiro cheio em Valtheris ou uma mágoa antiga na pessoa testada. `tests/ecos.test.ts` (generoso × sovina) passou a somar as duas sementes: com o narrador novo, a semente 3 deu 13 trocos e 5 favores (2,6×) porque a última opção de alguns acontecimentos é generosa; somado dá mais de 3×. `tests/disputas.test.ts` tinha um erro no próprio teste (tentava prometer durante a crise da palavra, quando não há essa opção).
- Bug corrigido (03/12/2026): com o cofre negativo, nenhum cartão podia ser respondido, nem dispensado ("O tesouro tem −3.033 coroas; isso custa 0"). Agora o que não custa nada sempre passa.


## Controle do castelo e do Conselho (03/12/2026, pedido CONFIRMADO; detalhes PROPOSTA)
O Tales pediu: "tenho que ter controle total sobre o castelo, quem está no conselho e mudar caso queira". Entrou: os 8 cargos do Conselho (CONFIRMADOS na Memória Mestra) mais 4 da casa do rei, com nomear, trocar e deixar vago na Mesa (ver `docs/systems/cargos.md`). Inventado por Claude e esperando o ok:
- Os 4 cargos da casa do rei (mordomo, capitão da guarda, cozinheiro-mor, médico da corte) e o que cada cargo muda por mês.
- Quem começa: Dama Vaelmont primeira-ministra, Otaviano tesoureiro, Madre Clemência confessora real, Tia Brásia cozinheira-mor; os outros oito vagos "desde que Teodoro adoeceu".
- Gratidão +6 de quem entra, rancor −6 de quem sai (−9 de quem perde o que temia), recusa com estima −8 ou menos, o duque de Rhovan só aceita com a casa na corte.
- 10 perfis de gente nova que pede para servir (5 por partida) e o que a corte diz de cada candidato.
- Mudança de comportamento: quem fala no "Conselho discute" agora sai dos cargos (até três vozes por assunto). No começo são os mesmos três de antes, então nada muda até o jogador trocar alguém. Teste mudado com motivo: `tests/conselho.test.ts` usa `estimaDe` (aceita qualquer pessoa) no lugar de `disposition` (só o elenco), porque um conselheiro agora pode ser forasteiro ou gente nova.
- Pergunta aberta: o "que a corte diz" de cada candidato é sempre verdade. Dá para fazer a corte errar às vezes (informação imperfeita).

## Viver o reino de dentro (08/12/2026, ideia CONFIRMADA; detalhes PROPOSTA)
O Tales aprovou ("pode fazer todas") o disfarce e a viagem em cenas próprias e o herdeiro que aprende vendo. Inventado por Claude e esperando o ok (ver `docs/systems/cenas-de-fora.md` e `docs/systems/herdeiro.md`):
- Os 24 textos de cena e o que cada escolha muda (memórias, coroas, risco de ser reconhecido).
- O reconhecimento passou para o fim da noite (antes era na hora de sair). A chance mostrada na lista de lugares continua.
- Os quatro eixos do jeito dos filhos, os três temperamentos, os pesos e o esquecimento de 3% por mês.
- Respondida (Tales, 08/12/2026, "escolher"): o jogador escolhe se o herdeiro de 6 a 15 anos vai junto na viagem.
- Novo (09/12/2026, PROPOSTA): os boatos de quem ouve mais disfarçado saem do mundo real e não se repetem (`systems/ouvidos.ts`); textos e pesos esperam o ok.
- Aberto (09/12/2026): os acontecimentos da noite disfarçada (3 a 4 por lugar) ainda voltam depois de 120 dias, o que vai contra o ADR-0020. Para nunca repetir, é preciso escrever mais acontecimentos por lugar, ou aceitar noites sem acontecimento quando acabarem.

## Quem cumpre as ordens (08/12/2026, direção CONFIRMADA; detalhes PROPOSTA)
O Tales aprovou "quem ocupa o cargo age por você" ("pode fazer todas"). Entrou: cada ordem é levada por quem ocupa o cargo do assunto e pode sair do trilho (ver `docs/systems/execucao.md`). Inventado por Claude e esperando o ok:
- A índole escondida de cada pessoa do elenco: Otaviano e Lisandro têm mão leve; o Duque Vhalmar é duro; Teseu, a Madre e a Dama Vaelmont puxam para os seus; o Pardal e o Bento são lentos; os outros são retos.
- As chances (5%, 12% ou 30% de sair do trilho, pelo jeito), o desvio de um quinto, o atraso de 5 a 14 dias, engavetar só com mágoa funda (e o gasto volta).
- Mudança de comportamento: com o marechal e o intendente vagos no começo, uma em cada quatro ordens de tropas e de grão atrasa; Otaviano desvia em cerca de 1 de cada 4 soldos. Se o Tales achar demais para o começo, é calibração.
- Pergunta aberta: dar ao rei como acusar ou prender quem desviou, quando o mestre dos segredos acha o rastro.

## Casamento com peso e herdeiro que cresce (08/12/2026, ideia CONFIRMADA; detalhes PROPOSTA)
O Tales aprovou ("pode fazer todas") a escolha do casamento mexer com as casas e o herdeiro crescer de verdade (ver `docs/systems/linhagem.md`). Inventado por Claude e esperando o ok:
- Os dotes (3.000, 2.000 e 4.000 coroas), os 9 pedidos das famílias, as 3 desfeitas da corte e o casamento de quem ficou para trás com outra casa.
- Os 7 marcos do herdeiro e as idades (0, 2, 4, 7, 9/12, 13, 16), com a primeira palavra contada pela ama no 1º ano.
- Os 6 preceptores e o que cada um ensina; o padrinho e o noivado lembrados por muito tempo (some 3% por mês).
- Mudança de comportamento: `tests/herdeiro.test.ts` (pergunta do herdeiro) passou a marcar os marcos da idade como já vividos, porque aos 8 anos o marco "diante da corte" abre antes da pergunta.
- Respondida (Tales, 09/12/2026, "ele q sabe"): aos 18 o herdeiro casa, e quem decide se cumpre o noivado é ele, pelo jeito e pela criação. As regras da decisão (lado 3+, do contra sozinho, franco e ousado) são PROPOSTA.

## Tramas da corte com rosto (08/12/2026, ideia CONFIRMADA; detalhes PROPOSTA)
O Tales aprovou ("pode fazer todas") as conspirações descobertas aos poucos, por cartas, boatos e pela rede de confiança. Entrou (ver `docs/systems/tramas.md`). Inventado por Claude e esperando o ok:
- Cinco objetivos (cofre, cargo, rival, panfletos, ceia com erva-de-sono) e o que cada um estraga. A ceia deixa o soberano até 14 dias de cama, sem tardes: ninguém morre, mas é o estouro mais sentido.
- CONFIRMADO (Tales, 09/12/2026, "Sim"): dá para prender qualquer suspeito que uma pista aponte, sem ter certeza; prender um inocente custa caro (ele e o grupo lembram). Antes só dava para prender o líder depois de descobrir quem era. A trama tenta incriminar alguém próximo do soberano com uma carta falsa.
- Respondida (Tales, 09/12/2026, "eu posso fazer o momento de contar pros outros também"): o líder só fica conhecido de todos na última etapa, e o soberano ganhou a ação "Contar à corte quem trama", na hora que escolher, para qualquer suspeito (acertar ou errar só se vê depois).
- Tramas por ambição, além da mágoa (a Dama sem o primeiro-ministério, Otaviano sem o tesouro, a Liga ou a Ordem maltratadas, o duque vendo a coroa pagar o rival).
- Respondida (Tales, 09/12/2026, "pode ser"): até um soberano querido sofre, de vez em quando, uma trama de inveja (4% por mês depois do primeiro ano). Medido em 3 anos: jogando de qualquer jeito, 2 a 4 tramas; dizendo sim a tudo, 0 ou 1.

## A despedida do soberano (08/12/2026, ideia CONFIRMADA; detalhes PROPOSTA)
O Tales aprovou ("pode fazer todas") o fim do reinado que conta como o soberano será lembrado. Entrou a cerimônia em cinco páginas e o Livro dos reinados (ver `docs/systems/legado.md`). Inventado por Claude e esperando o ok:
- As falas de despedida de cada pessoa do elenco (`src/data/despedidas.ts`) e as vozes do povo.
- A confirmação de abdicar não mostra mais o título, e o Quarto passou a dizer o título como boato dos corredores (pela regra da imersão, ADR-0017).
- A corte vira a página: cada pessoa guarda 30% do que sentia pelo soberano anterior e se apresenta de novo a quem herda. Antes, guardava tudo, com as lembranças em "você" erradas.
- Três variantes por título, para que dois reinados não tenham o mesmo nome.
- Pergunta aberta: a cerimônia usa a arte que já existia (o leito de Teodoro, o salão do trono e a biblioteca). Uma cena nova, como o cortejo pelas ruas de Valtheris ou a cripta dos reis, pode entrar se o Tales quiser.

## Decisões de 09/12/2026
| # | Decisão | Estado |
|---|---|---|
| P30 | Textos de fácil entendimento (quem pede, o quê, por quê) | **CONFIRMADO** pelo Tales. ADR-0022, `docs/design/ESCRITA.md`. |
| P31 | Opções não falsamente excludentes: se duas ações não se contradizem, o rei pode fazer as duas | **CONFIRMADO** pelo Tales. Quais casos ganharam a opção junta é PROPOSTA. |

## Também na sala (11/12/2026, pedido CONFIRMADO; detalhes PROPOSTA)
| # | Decisão | Estado |
|---|---|---|
| P32 | Os acontecimentos usam a memória da corte: quem do elenco assiste (por toque no assunto × estima), a frase pelo humor, "Lembra:" e a estima que muda com a resposta | Pedido do Tales ("pode ja fazer os eventos usarem a memoria da corte"). Limites (estima 4, toque 2, pausa 45 dias, ±3 de estima), as 96 frases e o que cada um acompanha são PROPOSTA. Ver `docs/systems/acontecimentos.md`. |
| P33 | Forasteiros na corte e gente nova nos cargos ainda não assistem aos acontecimentos, só os 12 do elenco | PROPOSTA de próximo passo |
| P34 | "Também na sala" com 12 frases por humor para cada um dos 12 (eram 4; 192 novas em `src/data/apartes-mais.ts`) | PROPOSTA (11/12/2026, pedido do Tales de nunca repetir) |

## Prosas da corte (11/12/2026, pedido CONFIRMADO; detalhes PROPOSTA)
| # | Decisão | Estado |
|---|---|---|
| P35 | 110 prosas com gatilho no estado do mundo; 20% das do dia a dia ficam de fora por partida; ordem e variantes `{a\|b}` sorteadas pela semente; prosa vista não volta | Pedido do Tales ("papo de MUITA coisa... de um save pro outro ter alguma parte randômica"). Textos, gatilhos e limites são PROPOSTA. Ver `docs/systems/personagens.md` §15.1. |
| P36 | Assuntos do momento (fome, rival, filho) não voltam mais a cada 42 dias: uma vez por partida, como os casos (ADR-0020) | PROPOSTA (consequência da regra CONFIRMADA de caso visto não voltar) |
| P37 | Ulric, Isaura, Teseu e Bento sem conversa a sós (não ficam na corte) | PENDENTE de design |

## Sensação de jogo (12/12/2026, pedido CONFIRMADO; detalhes PROPOSTA)
| # | Decisão | Estado |
|---|---|---|
| P38 | Audiência cara a cara: fila no Salão, uma pessoa por vez no palco da sala do trono, fala que aparece aos poucos, selo que bate, reação ali mesmo, "Chamar o próximo" | PROPOSTA (Tales pediu o jogo "dinâmico e gostoso de jogar", 12/12/2026) |
| P39 | Sons sintetizados do palácio, com chave no Quarto; cômodos tocáveis com falas de ambiente; neve e chuva; coroas que rolam no cabeçalho | PROPOSTA |
| P40 | O castelo como coração do jogo (planta com salas, tempo do rei, rede dos de baixo, cartas de Teodoro, ofício que abre passagens) | Direção CONFIRMADA pelo Tales (12/12/2026); cada parte espera a escolha dele, como diretor |
| P41 | Tela do castelo: maquete isométrica com rostos e "ouvir da porta"; andar livre, agir gasta tarde, tarde a mais ~1 semana em 5 | Escolhas CONFIRMADAS pelo Tales (12/12/2026); posições, costumes da corte, falas e a frequência da tarde a mais são PROPOSTA (ADR-0024) |
| P42 | Lavanderia, estábulo, capela, masmorra; passagem do faxineiro; cartas de Teodoro escondidas | PENDENTE (escolha do Tales) |
| P43 | Castelo como maquete de voxels, inteiro na tela, com a corte andando | Pedido CONFIRMADO (Tales, 12/12/2026); desenho e ritmo PROPOSTA (ADR-0025) |
