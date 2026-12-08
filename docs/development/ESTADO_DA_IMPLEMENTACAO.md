# Estado da implementação

**Atualizado em 29/11/2026** (elenco com memória, branch `claude/project-thread-89npok`). Base anterior: 27/11/2026, commit `66911ea`.

Legenda em `CLAUDE.md` §4. "Regras" diz se as regras do sistema foram aprovadas pelo Tales; "Código" diz o que existe de verdade.

## Resumo honesto

Existe uma **fatia jogável da fase 1 (Fundação técnica)**: um motor de simulação determinístico em TypeScript com economia, povo, tesouro, legitimidade por grupo, Karsk, decretos compostos, informação imperfeita e os Fios, mais uma interface mobile com criação de personagem, Salão, Reino, Crônica e Mesa. Quase todas as **fórmulas e números são PROPOSTA**: funcionam, mas não foram aprovados.

Desde 29/11/2026 existe um **elenco mínimo de 12 pessoas com nome e memória** ligado às audiências (ver linha "Elenco"). Ainda **não existe**: personagens que agem sozinhos, criar e extinguir cargos, vida privada, dinastia, diplomacia, guerra além de incursões, religião e a Corrente, texto livre por IA, outros Estados ativos. Ou seja, o pilar "agentes com interesses próprios" só existe em nível de **grupo** (casas, Ordem, exército, Liga, povo de cada província), não de pessoa.

## Por módulo

| Módulo | Onde | Regras | Código | Testes |
|---|---|---|---|---|
| Relógio (dias corridos, ciclo mensal) | `src/engine/sim.ts`, `core.ts` | CONFIRMADO (D4); calendário 12×30 e início em 12/03/1427 são PROPOSTA | IMPLEMENTADO | TESTADO |
| RNG determinístico e sementes | `src/engine/rng.ts` | CONFIRMADO (princípio 11) | IMPLEMENTADO | TESTADO (2 e 10 anos) |
| Estado do mundo serializável | `src/engine/types.ts`, `world.ts` | CONFIRMADO (motor separado da UI) | IMPLEMENTADO, `version: 4` com migrações v1→v2→v3→v4 (`src/engine/save.ts`) | TESTADO (salvar e carregar no meio; save v1 real migra e segue determinístico) |
| Os Fios (log de causalidade) | `src/engine/core.ts` (`fact`, `pruneFacts`) | PROPOSTA (12.3) | IMPLEMENTADO | TESTADO (cadeias; integridade em 10 anos) |
| Crônica | `core.ts` (`chron`), `sim.ts` | PROPOSTA | IMPLEMENTADO (guarda as últimas 400 entradas) | Parcial |
| Clima e colheita | `systems/economy.ts` | PROPOSTA | IMPLEMENTADO | TESTADO (seca → colheita → preço) |
| Produção, renda, comércio, consumo, preços (6 bens) | `systems/economy.ts` | PROPOSTA | IMPLEMENTADO | Parcial |
| População: demografia, migração, humor, memória, inquietação | `systems/people.ts` | PROPOSTA | IMPLEMENTADO | TESTADO (imposto → humor → inquietação) |
| Guarnições (soldo, moral, deserção) | `systems/people.ts` | PROPOSTA | IMPLEMENTADO | TESTADO (pagar soldo melhora a moral) |
| Tesouro e dívida | `systems/treasury.ts` | PROPOSTA | IMPLEMENTADO | TESTADO (o caixa fecha) |
| Aperto do cofre: o tesoureiro avisa antes de secar (3 etapas), 6 saídas com preço (empréstimo de honra das casas que volta a cobrar, cortar a casa real, vender terras, vender joias, imposto, crédito da Liga) e, sem providência, uma medida dosada pelo soberano (porto em penhor, terras às pressas, casa real cortada; no máximo uma a cada 6 meses) | `systems/aperto.ts` | PROPOSTA (pedido do Tales em 08/12/2026) | IMPLEMENTADO | TESTADO (`tests/aperto.test.ts`) |
| Legitimidade contínua por grupo e degraus | `systems/politics.ts` | Direção CONFIRMADA (D9); números PROPOSTA | IMPLEMENTADO | Parcial |
| Rival sorteado por partida, com ameaça em 5 degraus | `systems/karsk.ts`, `data/rivais.ts` | Sorteio CONFIRMADO; regras PROPOSTA | TESTADO (tropas limitadas desde 29/11/2026) | `tests/rival.test.ts` |
| Decretos compostos (12 verbos) | `src/engine/decrees.ts` | Base CONFIRMADA (D3); verbos e efeitos PROPOSTA | IMPLEMENTADO; ordens viajam pelas estradas; executor não distorce nem sabota ainda | TESTADO (ordem só vale quando chega) |
| Crises com rosto (fome, desordem, guarnição; 3 etapas; quem fala por elas) | `systems/crises.ts`, `data/crises.ts` | Direção CONFIRMADA (30/11/2026); limiares e textos PROPOSTA | IMPLEMENTADO | TESTADO (`tests/crises.test.ts`) |
| Acontecimentos e narrador (47 no baralho, sinais antes dos desastres, riscos com chance, continuações, pesos e nomes sorteados por partida) | `systems/eventos.ts`, `data/eventos.ts` | Direção CONFIRMADA (02/12/2026); números e textos PROPOSTA | IMPLEMENTADO | TESTADO (`tests/eventos.test.ts`) |
| Começo sorteado (força dos ganchos de 1427, situação de 3 províncias, 3 laços de antes com o elenco, quem governa o rival e o temperamento, um pedaço do passado do soberano que volta) | `systems/inicio.ts`, `data/inicio.ts` | PROPOSTA (direção aprovada pelo Tales em 03/12/2026: "simulador de histórias") | IMPLEMENTADO | TESTADO (`tests/inicio.test.ts`) |
| Acontecimentos que nascem da memória (32: escolhas, elenco, passado, começo; pesam 4× com teto de 45% do sorteio; faixa com o porquê no cartão e nos Fios) | `data/eventos-memoria.ts`, `systems/eventos.ts` | PROPOSTA (03/12/2026) | IMPLEMENTADO | TESTADO (`tests/inicio.test.ts`) |
| A corte lembra (08/12/2026): cada pessoa do elenco tem história quando gosta muito ou guarda mágoa (21 novas); forasteiros puxam histórias e podem voltar (5) | `data/eventos-corte.ts`, `systems/eventos.ts`, `systems/forasteiros.ts` | PROPOSTA (ideia aprovada pelo Tales: "pode fazer todas") | IMPLEMENTADO | TESTADO (`tests/corte-memoria.test.ts`) |
| O passado do soberano em três capítulos (29 novos, caminhos pela resposta) | `data/eventos-passado.ts` | PROPOSTA (08/12/2026) | IMPLEMENTADO | TESTADO (`tests/corte-memoria.test.ts`) |
| Ecos das escolhas: respostas fortes voltam semanas depois como cena com "Porque você…" e efeito de verdade; gente do elenco com estima alta ou baixa faz favor ou cobra troco (46 ecos escritos) | `systems/ecos.ts`, `data/ecos.ts` | PROPOSTA (pedido do Tales em 03/12/2026: "as escolhas n mudam nada") | IMPLEMENTADO | TESTADO (`tests/ecos.test.ts`) |
| Dilemas de verdade: cada sim desagrada o rival do grupo; nada disso aparece antes nos botões (ADR-0017); o rival vem cobrar a parte dele; gratidão tem teto na legitimidade | `systems/dilemas.ts`, `systems/politics.ts` | PROPOSTA (pedido do Tales em 03/12/2026) | IMPLEMENTADO | TESTADO (`tests/dilemas.test.ts`) |
| Carta do escrivão no fim do mês (o que as escolhas causaram, com porquê; pausa o jogo), bandeirinhas no mapa onde uma escolha voltou, "Suas escolhas aqui" na folha da província | `systems/carta.ts`, `ui/app.ts`, `ui/map.ts` | PROPOSTA (pedido do Tales em 03/12/2026) | IMPLEMENTADO | TESTADO (`tests/carta.test.ts`) |
| Disputas: dois lados querem a mesma coisa; prometer aos dois cobra depois; três palavras quebradas em um ano viram a crise da palavra do rei, com juramento como saída | `systems/disputas.ts`, `data/disputas.ts` | PROPOSTA (pedido do Tales em 03/12/2026) | IMPLEMENTADO | TESTADO (`tests/disputas.test.ts`) |
| Forasteiros (6 por partida montados de peças: ofício com serviço mensal, mania, bordão, ambição em 3 pedidos, segredo, estima) | `systems/forasteiros.ts`, `data/forasteiros.ts` | Direção CONFIRMADA (02/12/2026); peças e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/forasteiros.test.ts`) |
| O Conselho discute (os ocupantes dos cargos defendem opções nos pedidos grandes; veredito em 2 meses) | `systems/conselho.ts` | Direção CONFIRMADA (30/11/2026); pesos e textos PROPOSTA | IMPLEMENTADO | TESTADO (`tests/conselho.test.ts`) |
| Cargos: 8 do Conselho Real e 4 da casa do rei; nomear, trocar, deixar vago; candidatos do elenco, forasteiros e gente nova; gratidão e rancor; recusa; jeito para o cargo mexe num número do mundo por mês | `systems/cargos.ts`, `data/cargos.ts` | 8 cargos CONFIRMADOS; o resto PROPOSTA (pedido do Tales em 03/12/2026) | IMPLEMENTADO | TESTADO (`tests/cargos.test.ts`) |
| Quem cumpre as ordens: cada ordem é levada por quem ocupa o cargo do assunto; pode cumprir, cumprir bem, atrasar, desviar, exagerar, puxar para os seus ou engavetar, pela índole escondida, o jeito e a estima; desvio só tem culpado com mestre dos segredos | `systems/execucao.ts`, `data/execucao.ts` | Direção CONFIRMADA (Memória Mestra 5.3; Tales, 08/12/2026); números, índoles e textos PROPOSTA | IMPLEMENTADO | TESTADO (`tests/execucao.test.ts`) |
| Agenda do rei (3 tardes por semana: visitar, praça, conversa a sós, investigar, estudar) | `systems/agenda.ts` | Direção CONFIRMADA (30/11/2026); ações e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/agenda.test.ts`) |
| Conversas a sós com voz (mania e bordão dos 12, cena com 3 respostas, historinha em 3 capítulos para os 8 da corte, prêmio, cenas de solteiro e casado) | `src/data/conversas.ts`, `systems/conversas.ts` | PROPOSTA (pedido do Tales em 30/11/2026; textos e números PROPOSTA) | IMPLEMENTADO | TESTADO (`tests/conversas.test.ts`) |
| Reação na hora: quem pediu reage logo depois da resposta (rosto com expressão nova, fala na voz dela, estima antes e depois, quem soube, grupo, ordem) | `src/data/reacoes.ts`, `systems/reacao.ts`, `src/ui/reacao.ts` | PROPOSTA (pedido do Tales em 02/12/2026; tons, rótulos e falas PROPOSTA) | IMPLEMENTADO nas audiências, na conversa a sós, nos cargos, nas crises e nas audiências dos forasteiros (08/12/2026); ainda não nas outras ações da agenda | TESTADO (`tests/reacao.test.ts`, `tests/reacao-crises.test.ts`) |
| Vozes fora da corte (6 pretendentes com 3 encontros e 2 cenas de casados; Dona Fausta, Sargento Brum e Joca no disfarce) e assuntos do momento (fome, rival, filho) para os 8 da corte | `src/data/conversas-fora.ts`, `src/data/assuntos.ts`, `systems/conversas.ts` | PROPOSTA (pedido do Tales em 30/11/2026) | IMPLEMENTADO | TESTADO (`tests/conversas.test.ts`) |
| Disfarce do soberano (sair à noite com a roupa do ofício antigo; desde 08/12/2026 é uma cena de três batidas: chegar, ouvir, um acontecimento; ser reconhecido se decide no fim, com saída escolhida) | `systems/agenda.ts`, `systems/cenas.ts` | Ideia CONFIRMADA pelo Tales (30/11/2026); regras e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/disfarce.test.ts`, `tests/cenas.test.ts`) |
| Viagem pelas províncias (duas semanas fora, regente que pode puxar para o seu lado; desfazer ou deixar na volta; desde 08/12/2026 com três cenas: a estrada, o banquete da casa e a praça, e o herdeiro junto na comitiva) | `systems/agenda.ts`, `systems/cenas.ts` | Ideia CONFIRMADA pelo Tales (30/11/2026); regras e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/viagem.test.ts`, `tests/cenas.test.ts`) |
| Cenas de fora do palácio (folha com o lugar em pixel art: taverna, cantina do quartel, cozinhas, estrada, salão dos senhores; opções sem previsão) | `systems/cenas.ts`, `ui/app.ts`, `ui/salas.ts`, `assets/cenas/` | Ideia CONFIRMADA pelo Tales (08/12/2026); textos, regras e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/cenas.test.ts`) |
| O jeito dos filhos (quatro eixos formados pelo que veem o soberano fazer; temperamento; o herdeiro pergunta "por quê?"; a corte reage ao jeito quando ele herda) | `systems/herdeiro.ts` | Ideia CONFIRMADA pelo Tales (08/12/2026); eixos e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/herdeiro.test.ts`) |
| Família: namoro, casamento, filhos (gravidez ou adoção anunciada, parto com risco mostrado e nunca mortal, berço, herdeiro, tarde com os filhos) | `systems/familia.ts`, `data/pretendentes.ts` | Ideia CONFIRMADA pelo Tales (30/11/2026); regras e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/familia.test.ts`, `tests/filhos.test.ts`) |
| Tramas da corte (4 etapas com pistas, investigar, conversar, prender; estouro que se conserta) | `systems/tramas.ts` | Ideia CONFIRMADA pelo Tales (30/11/2026); regras e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/tramas.test.ts`) |
| Fim do reinado e legado (idade com aviso, quem herda, abdicar, título da Crônica, legado das ambições, regência) | `systems/legado.ts` | Ideia CONFIRMADA pelo Tales (30/11/2026); regras e números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/legado.test.ts`) |
| A despedida: como o soberano será lembrado (cerimônia em 5 páginas, vozes da corte e do povo, Livro dos reinados, a corte vira a página) | `systems/lembranca.ts`, `ui/despedida.ts`, `data/despedidas.ts` | Ideia CONFIRMADA pelo Tales (08/12/2026); textos e regras PROPOSTA | IMPLEMENTADO | TESTADO (`tests/lembranca.test.ts`) |
| Relatórios com atraso, fonte e certeza; despachos | `src/engine/reports.ts` | PROPOSTA (12.4) | IMPLEMENTADO | Parcial |
| Elenco: 12 pessoas com memória (falas, testes, aceitação do grupo, segredo da rede) | `src/data/elenco.ts`, `src/engine/systems/elenco.ts` | PROPOSTA (nomes revistos pelo Tales em 29/11; regras ainda PROPOSTA) | IMPLEMENTADO; as pessoas reagem, mas não agem sozinhas; triagem semanal (até 7 pedidos de pé na sala, sem limite de recebidos desde 30/11, com petições do povo) e duques com cena própria desde 29/11 | TESTADO (`tests/elenco.test.ts`, `tests/triagem.test.ts`, `tests/duques.test.ts`, inclui efeito visível em 30 dias) |
| Ambições do reinado (escrivão no dia 14, 4 ambições com 3 etapas, linha na sala do trono) | `src/engine/systems/ambicoes.ts` | direção CONFIRMADA (29/11), números PROPOSTA | IMPLEMENTADO | TESTADO (`tests/ambicoes.test.ts`) |
| Habilidades do soberano, vozes e testes 2d6 em % | `src/engine/skills.ts` | Nomes, % e 2d6 CONFIRMADOS; efeitos PROPOSTA | IMPLEMENTADO | TESTADO |
| Criação do soberano em cena (leito de Teodoro, ofício, laço, origem, habilidades, espelho, brasão, coroação) | `src/ui/creation.ts`, `creation.css`, `world.ts` | Refazer aprovado pelo Tales (29/11); fluxo, falas e efeitos PROPOSTA | IMPLEMENTADO | TESTADO (brasão e migração em `tests/criacao.test.ts`); auditoria e teste do macaco passam pela criação |
| Retrato do soberano em pixel art (40×48, por regras) | `src/ui/pixelPortrait.ts` | PROPOSTA | IMPLEMENTADO na criação, no cabeçalho, no Quarto e nas audiências (com elmo, chapéu, capuz, gorro, diadema ou tonsura conforme o ofício) | TESTADO (determinístico, todas as combinações) |
| Escolha do brasão (12 opções) | `src/data/brasoes.ts`, `src/ui/creation.ts` | Lista PROPOSTA | IMPLEMENTADO; fica em `sovereign.brasao` (save v4) e entra na crônica | TESTADO |
| Interface: Salão, Reino (mapa), Crônica, Mesa, Fios, tutorial | `src/ui/` | Estrutura de telas PROPOSTA (12.2) | IMPLEMENTADO (um arquivo `app.ts` de 765 linhas) | `tools/audit.cjs`, `tools/playtest.cjs` (manuais) |
| Retratos pintados em SVG | `src/ui/portrait.ts` | Estilo PROPOSTA (`docs/design/ART_STYLE.md`) | IMPLEMENTADO | Visual, manual |
| Visual pixel isométrico: cada tela abre com o seu cômodo (6 abas: Salão, Reino, Mesa, Tesouro, Crônica, Quarto), brasão do soberano por cima dos estandartes, chamas que tremulam, mapa com terreno em pixels, retratos em pixel, molduras e fonte pixeladas | `src/ui/salas.ts`, `src/ui/escudos.ts`, `src/ui/icones.ts`, `assets/salas/`, `assets/brasoes/` | Estilo CONFIRMADO (29/11); troca do visual inteiro CONFIRMADA (29/11); abas Tesouro e Quarto PROPOSTA | IMPLEMENTADO | `tools/audit.cjs`, `tools/playtest.cjs` (manuais) |
| Cômodos reagem ao reino: a tesouraria perde ouro em 3 níveis (abaixo de 120 mil, 60 mil e 20 mil coroas); a fila no tapete do trono mostra quem espera (até 4); berço só com bebê | `src/ui/salas.ts`, `tools/arte/camadas.py`, `tools/arte/antessala.py`, `assets/salas/tesouraria-vazio-*.png`, `assets/salas/trono-fila-*.png` | PROPOSTA (limites de coroas) | IMPLEMENTADO | Visual, manual |
| Apagar salvamento com confirmação (Quarto → O jogo) | `src/ui/app.ts` (`wipe`) | Pedido do Tales 29/11 | IMPLEMENTADO | `tools/audit.cjs`, manual |
| Tela do Tesouro: livro do mês (entradas e saídas lidas do Fio do tesouro, cada linha abre o Fio) e o cofre mês a mês | `src/ui/app.ts` (`livroDoMes`, `cofreNoTempo`) | PROPOSTA | IMPLEMENTADO | `tools/audit.cjs` |
| Salvamento local (IndexedDB), exportar e importar | `src/ui/app.ts` | — | IMPLEMENTADO, um espaço só; o save cresce ~500 KB por ano de jogo | Ver RESULTADOS |
| PWA e publicação no GitHub Pages | `tools/build.ts`, `.github/workflows/pages.yml` | CONFIRMADO (D5) | IMPLEMENTADO; fontes vêm do Google Fonts e não ficam offline | — |
| Personagens com nome (nível 1 de agentes) | — | PENDENTE (elenco não definido) | Não existe | — |
| Conselho com ocupantes, nomear e destituir | — | Cargos CONFIRMADOS; ocupantes PENDENTES | Não existe | — |
| Execução de ordens por agentes (cumprir, atrasar, distorcer, sabotar) | — | PROPOSTA (5.3) | Não existe | — |
| Vida privada, dinastia, sucessão | — | PENDENTE | Não existe | — |
| Diplomacia com os 7 Estados | — | PENDENTE (fase 4) | Não existe | — |
| Guerra além de incursões | — | PENDENTE (fase 5) | Não existe | — |
| Religião, Ordem da Fé como instituição, a Corrente | — | Direção CONFIRMADA; regras PENDENTES | Só a Ordem como grupo de legitimidade | — |
| Texto livre interpretado por IA | — | CONFIRMADO como extra (D3) | Não existe (o texto fica gravado no decreto) | — |
| Cartas do rei antigo, rede dos de baixo | — | PROPOSTA | Não existe | — |
| Convicções, fadiga e abalo | — | PROPOSTA | Não existe | — |

## Coisas no repositório que merecem atenção

- `pwa/` na raiz é uma cópia antiga do build. O que vai ao ar é `dist/pwa`, gerado pelo CI. Não apaguei; ver PENDENCIAS.
- `out/playtest-7.png` é uma captura de teste que entrou no commit inicial.
- `tools/` mistura ferramentas permanentes (build, audit, playtest, gen-map) com scripts de calibração de uma vez só (`dbg.ts`, `grain.ts`, `goods.ts`, `why.ts`, `shot*.cjs`).
