# Relatório da última sessão

**03/12/2026 · Thread "Fazer as escolhas do rei pesarem"** · branch `claude/project-thread-w13fp7`

## Pedido do Tales
"o jogo ta bem chato" e "sinto que as escolhas n mudam nada". Claude jogou no celular e mediu no motor: aceitar sempre a primeira opção dava 5 anos de reino calmo em 3 sementes; cada escolha mexe pouco; a consequência chega tarde e longe da cena; o elenco lembra mas não age; o Salão parece formulário. O Tales escolheu fazer três PRs, nesta ordem: (1) ecos + gente que age, (2) dilemas de verdade, (3) o mundo muda na tela.

## PR 1: ecos das escolhas (tudo PROPOSTA)
- `src/engine/systems/ecos.ts` e `src/data/ecos.ts`: respostas fortes plantam sementes que voltam em 12 a 40 dias como cartão com a faixa "Porque você…", com efeito de verdade já aplicado (cofre, celeiro, soldados, moral, rival, humor, grupos, estima), Fio e Crônica. Gente do elenco com estima ±9 faz favor ou cobra troco sozinha. 46 ecos escritos (um favor e um troco para cada um dos 12; 22 gerais por tipo de gente).
- Punição dosada: todo troco tem saída no cartão; com o reino tenso, o troco espera.
- Bug achado e corrigido: a lembrança das opções dos acontecimentos guardava `{prov}` sem trocar pelo nome da província.
- Spec: `docs/systems/ecos.md`.

## PR 2: dilemas de verdade (tudo PROPOSTA)
- `src/engine/systems/dilemas.ts`: cada sim desagrada o rival do grupo (e cada não agrada um pouco), com teto; os botões mostram ▲ quem ganha e ▼ quem perde; um favor grande pode trazer o outro lado para cobrar a parte dele (compensar ou dizer não).
- `politics.ts`: gratidão tem teto (favores somados valem no máximo ~25 pontos), com linha própria no Fio.
- Medido em 3 anos aceitando tudo: Liga e Ordem caíram de 80-98 para 33-55; o cofre fica quase vazio. Spec: `docs/systems/dilemas.md`.
- Teste mudado com motivo: `tests/ecos.test.ts` passou a contar só os ecos (as cobranças também têm a faixa "Porque você…", mas são outro sistema).

## PR 3: o mundo mostra o que você fez (tudo PROPOSTA)
- `src/engine/systems/carta.ts`: no fim do mês, a carta do escrivão lista o que as escolhas causaram (ecos, cobranças, grupos que mudaram de opinião, províncias que mudaram de ânimo), cada linha com o porquê; o jogo pausa para mostrar.
- Mapa: bandeirinha verde ou vinho onde uma escolha voltou nos últimos 60 dias; a folha da província ganhou "Suas escolhas aqui".
- O cartão de reação não cobre mais as folhas abertas. Spec: `docs/systems/carta.md`.

## PR 4: pedidos que se excluem (tudo PROPOSTA)
- Depois do merge do #48, o Tales deu ok para "pedidos que se excluem". `src/engine/systems/disputas.ts` e `src/data/disputas.ts`: 12 disputas em que dois lados querem a mesma coisa. Dar a um magoa o outro. Prometer aos dois agrada agora e cobra em um mês: cumprir com um quebra a palavra com o outro, ou paga-se caro para atender os dois. Três palavras quebradas em um ano viram a crise "A palavra do rei não vale nada" (todos os grupos −6, sem promessa por 180 dias), com juramento na catedral como saída.
- O texto dos cartões agora aceita quebra de linha (uma fala por linha nas disputas).
- Medido em 3 anos: prometendo sempre, 13-14 palavras quebradas e 3 crises por partida; escolhendo lados, nenhuma. Spec: `docs/systems/disputas.md`; medição: `tools/medir-disputas.ts`.
- Testado: 6 testes novos em `tests/disputas.test.ts` (218 no total, 217 passam e 1 TODO antigo), build, `tools/audit.cjs` sem alertas, `tools/playtest.cjs` nas sementes 3, 7 e 11 sem erro, e jogando na tela até prometer e cumprir.

## O que foi testado
- `npm run typecheck`, `npm test` (6 testes novos em `tests/ecos.test.ts`, 5 em `tests/dilemas.test.ts` e 3 em `tests/carta.test.ts`), `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11, e jogando na tela dispensando todos (veio o troco da Madre) e atendendo todos (vieram os soldados que seguraram a linha).

## O que ainda não está bom
- Escolher sempre a primeira opção ainda não leva a crise: nas disputas, isso é escolher um lado. Quem leva à crise é prometer a todos.
- Algumas reações gerais usam a forma masculina para mulher ("Caçador" para Bertolina), bug antigo dos forasteiros.
- Cada pessoa tem só um favor e um troco escritos.
- Ecos gerais de soldado falam do "vau" mesmo longe da fronteira.

---

**02/12/2026 · Thread "Mostrar a reação na hora das escolhas"** · branch `claude/project-thread-xc8vil`

## Pedido do Tales
"acho que mostrar como a pessoa reagiu depois de alguma ação seria legal também, nao apenas responder e esperar, mas ja ter um feedback na hora".

## O que foi feito (tudo PROPOSTA)
- Ao responder uma audiência, sobe um cartão no pé da tela com a reação da pessoa: o retrato muda do rosto de antes para uma expressão nova, ela diz uma frase curta na própria voz, a estima anda numa barra (ex.: "+4 · Grato"), e embaixo aparece quem ficou sabendo, o que o grupo dela vai ouvir e quando a ordem chega. O jogo não para; o cartão some sozinho ou com um toque.
- Retratos ganharam 4 expressões: alegria (olhos fechados e riso), surpresa (olhos arregalados e boca em O), tristeza (lágrima) e raiva (sobrancelha baixa, bochecha vermelha, boca apertada).
- Os 12 do elenco têm 3 falas boas e 3 más cada um. Gente sem nome e personagens criados durante a partida usam falas gerais com um gesto.
- Quem estava ressentido e foi bem tratado sai "surpreso".
- Na conversa a sós, o rosto também muda depois da resposta.
- Coordenado com o thread "Deixar cada partida diferente e imprevisível": os acontecimentos aleatórios dele entram como audiências e já reagem; o tom dos gestos sem pessoa vem do `mem` da opção.
- Spec: `docs/systems/personagens.md` §16.

## O que foi testado
- `npm run typecheck`, `npm test` (8 testes novos em `tests/reacao.test.ts`), `npm run build`.
- `node tools/audit.cjs` (com 4 capturas novas da reação) sem alertas de letra, toque, contraste ou transbordo.
- `node tools/playtest.cjs` nas sementes 3, 7 e 11.

## O que ainda não está bom
- Debaixo de elmo, capuz ou chapéu as sobrancelhas somem; nesses rostos a raiva e a tristeza se leem mais pela boca e pela bochecha.
- Crises e ações da agenda (praça, visitas) ainda não mostram reação com rosto.
- O cartão cobre o pé da tela por alguns segundos; quem quer responder o próximo rápido precisa tocar para fechar.

---

**02/12/2026 · Thread "Deixar cada partida diferente e imprevisível"** · branch `claude/project-thread-em8x9q`

## Pedido do Tales
"o jogo tem q ser randomico pra ser legal, tipo ter uma base de coisas que pode acontecer (quanto mais melhor) e os personagens e eventos nao serem os mesmos. tem q ser dinamico, como o rimworld". Aprovou o plano em 3 PRs: (1) baralho de acontecimentos + narrador; (2) gente sorteada que volta e lembra; (3) mais acontecimentos encadeados.

## O que foi feito (PR 1, PROPOSTA nos números e textos)
- `src/data/eventos.ts`: 47 acontecimentos (bons, ruins e mistos), 10 deles continuações de outros. Cada um só aparece onde e quando faz sentido.
- `src/engine/systems/eventos.ts`: o narrador. Uns 15 acontecimentos por ano; com o reino em crise ou logo depois de um golpe, só vem coisa boa ou mista; desastres mandam sinal antes, e preparar deixa só 30% do golpe; riscos com chance em % que sobe com a habilidade do soberano; pesos embaralhados pela semente; quem traz a notícia tem nome e gênero sorteados.
- O resultado dos riscos aparece no cartão dos testes (`showCheck`) e vai para a Crônica. Retrato de mulher quando quem fala é mulher (`Dispatch.female`).
- Spec: `docs/systems/acontecimentos.md`. Decisão técnica: ADR-0015. Ferramenta: `tools/narrador.ts`.

## O que foi testado
- `npm run typecheck`, `npm test` (178 testes passando, 9 novos em `tests/eventos.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Jogando na tela até achar 6 acontecimentos: cartões, risco com dado (Peso da Coroa 48%, conseguiu) e Crônica.
- `tests/engine.test.ts` (seca → preço) passou a calar o narrador, porque um acontecimento mexia nos estoques de um lado só.

## O que ainda não está bom
- Depois de responder um acontecimento, o aviso diz só "Assinado: Responder pessoalmente." (é o mesmo de todos os gestos; o thread "Mostrar a reação na hora das escolhas" está mudando esse momento).
- Quem traz a notícia tem nome, mas não volta nem lembra. É o PR 2.

## Depois: PR 2, forasteiros (mesma branch, depois do merge do #44)
- `src/data/forasteiros.ts` e `src/engine/systems/forasteiros.ts`: seis forasteiros por partida, montados de peças (ofício com serviço mensal, mania, bordão, origem, ambição em três pedidos, segredo que o Pardal descobre). Lembram de tudo; com estima -10 vão embora; quem não é recebido duas vezes desiste.
- Bloco "Forasteiros na corte" no Salão, com retrato, mania, o que fazem e como estão com o soberano.
- Testado: 185 testes (7 novos em `tests/forasteiros.test.ts`), auditoria sem alertas, teste do macaco nas sementes 3, 7 e 11, e jogando na tela até quatro forasteiros chegarem.
- Mudou um teste: `tests/crises.test.ts` (ver PENDENCIAS.md, seção do fim). Não está bom ainda: forasteiro não tem conversa a sós, e o retrato é o genérico do ofício.

## Depois: PR 3, mais acontecimentos (mesma branch, depois do merge do #45)
- 39 acontecimentos novos: agora são 86 (68 sorteáveis e 18 continuações). Cadeias de até três passos (furto do tesouro → pista → ladrão; carta anônima → verdade; greve → volta; refugiados → ficam; poeta → sátira; mel → fama). Um deles só aparece com dois ou mais forasteiros na corte.
- **Bug do motor achado e corrigido:** todos os mundos usavam o mesmo objeto de soberano (`DEFAULT_SOVEREIGN`). Mexer nas habilidades de um mundo mudava o próximo mundo criado (quebra da regra 3, nada de estado escondido). Agora `createWorld` faz uma cópia. Teste novo cobre isso.
- `tests/filhos.test.ts` passou a calar o narrador: um granizo no ano 1 mudava quando o bebê vinha, e o cofre de um reino parado (sem ninguém jogando) já estava vazio no ano 3.
- Testado: 188 testes (187 passando, 1 TODO antigo), build, auditoria sem alertas, teste do macaco nas sementes 3, 7 e 11 sem erros.
- Não está bom ainda: os acontecimentos não leem a memória de quem está na corte. Um reino parado esvazia o cofre em uns 3 anos (isso já era assim antes; vale olhar a economia).

## Depois: ajustes do teste do Tales (03/12/2026)
- **"pq n tem opcao boa?"** (ponte de Rhovan sem a opção de pagar): a opção cara sumia para sempre se o cofre estivesse baixo no dia em que a pessoa chegava. Agora toda opção fica no cartão; a que o cofre não paga aparece apagada com "faltam X coroas" e volta a valer quando o dinheiro entra. Teste novo em `tests/peticoes.test.ts`.
- **"vi mt coisa parecida"**: medido em 3 sementes, 2 de cada 3 audiências eram petições e cada uma voltava ~14 vezes por ano. Agora: até 3 petições por semana (eram 6), cada caso descansa 70 dias (eram 21, e a lembrança se perdia porque os cartões só ficam 40 dias; agora fica em `w.peticoesVistas`), casos parecidos (obras, julgamentos, esmolas) não vêm colados, a petição não repete um assunto que o narrador acabou de trazer (ponte, lobos, febre, granizo...), e só um cartão de pão caro por vez no reino. O narrador ficou mais ativo: ~22 acontecimentos por ano (eram ~15). Resultado: cada petição chega no máximo ~5 vezes por ano.
- **Bug achado:** o que acontecia na corte mudava a chuva (audiências diferentes mexiam nos grupos, que puxavam o mesmo sorteio do clima). Agora o tempo tem sorteio próprio (`w.rngClima`).
- Testes mudados com motivo: `tests/peticoes.test.ts` (sala com 3+ pedidos em 80% das semanas, antes 6+ em 90%: o limite de 5 por semana não existe mais desde 30/11) e `tests/eventos.test.ts` (30 a 60 acontecimentos em 2 anos, antes 18 a 45).
