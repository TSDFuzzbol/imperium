# Começo sorteado e acontecimentos que nascem da memória

**Estado:** IMPLEMENTADO e TESTADO (`tests/inicio.test.ts`). Direção aprovada pelo Tales em 03/12/2026 ("pode ser", respondendo à proposta de "simulador de histórias": sortear muito mais por partida e fazer os acontecimentos nascerem da memória). Todos os textos e números são **PROPOSTA**.

## Ideia
Um simulador de histórias bom sorteia o ponto de partida e os acasos, mas a história nasce das consequências. Por isso:
1. cada semente começa diferente (`src/engine/systems/inicio.ts`, dados em `src/data/inicio.ts`);
2. o narrador ganhou acontecimentos que só entram no baralho quando o mundo lembra de alguma coisa (`src/data/eventos-memoria.ts`).

## 1. O começo sorteado
Fluxo de sorteio próprio (`seed ^ 0x1a17c0de`), jogado fora depois: o sorteio do mundo (clima, colheita, rival) não muda. Tudo fica em `w.inicio`.

| O quê | Como | Onde aparece |
|---|---|---|
| Força dos ganchos de 1427 (Memória Mestra §10.4: "condições iniciais, não eventos fixos") | inverno de Veyra de −0,35 a −0,78; Rhovan com 1 a 3 meses de soldo atrasado; cofre 48 a 76 mil; dívida 690 a 870 mil; oferta da Liga 150 a 250 mil a 0,8–1,3%; raiva dos mercadores de Altamar −16 a −30; aceitação inicial de cada grupo ±6 (Rhovar ±4) | números do jogo, Fios da coroação |
| Situação de 3 províncias (12 possíveis: celeiro cheio, colheita fraca, febre, festa, rancor antigo, minas ricas, bandidos, guarnição velha, veteranos, gado doente, mercado novo, enchente) | pelo menos uma boa e uma ruim, cada uma numa província onde faz sentido; muda estoque, moral, soldados, riqueza, chuva ou mortos; o povo lembra (peso no humor, esquece 4% ao mês) | Fio `inicio:<prov>`, Crônica, humor |
| Laços de antes (3 dos 12 do elenco) | cada um com uma lembrança boa ou má da vida de antes (±7, grave); data "antes da coroa" | estima, primeira frase, ecos, Crônica |
| Quem governa o rival | nome sorteado e um de 4 temperamentos: Paciente (pressão 0,10; apetite ×0,75; faro ×1,2), Moço (0,20; ×1,3), Soberbo (0,15; faro para fraqueza ×1,5), Velho (0,12; ×0,85) | Crônica, Fio da ameaça (`Apetite de <nome>`) |
| Um pedaço do passado do soberano (9 possíveis: agiota, irmão em terra rival, amor deixado, nobre do chicote, menino do rio, pão roubado, velho mestre, sargento dos dados, canção do bispo) | entra na fila do narrador para voltar numa janela de dias | cartão com a faixa dourada "Do seu passado", Crônica ("O que poucos sabem") |

Duas situações (rancor antigo e bandidos) também puxam um acontecimento que chega meses depois, com a faixa "Vem do começo do reinado".

Testes que isolam outra cadeia podem criar o mundo sem o sorteio: `createWorld(seed, sovereign, { inicio: false })` (como `calarNarrador`).

## 2. Acontecimentos que nascem da memória
- `Evento.motivo(w, prov)` devolve o porquê (`Motivo`) ou nada. Sem motivo, o acontecimento não entra no baralho.
- Com motivo, pesa **4×** mais que um comum (`MOTIVO_PESO`).
- O porquê viaja na fila e vai para o cartão (`Dispatch.motivo`): faixa verde ou vinho "Nasceu de uma escolha sua" / "Uma escolha sua cobrou o preço", com data e "ver os fios".
- A resposta leva a causa nos Fios (o fato do acontecimento ganha a linha "Porque você…" apontando o decreto ou a lembrança).
- A carta do escrivão, as bandeirinhas do mapa e "Suas escolhas aqui" contam esses acontecimentos junto com os ecos (`voltas(w)` em `ecos.ts`).

20 acontecimentos de escolhas e da corte: imposto alto (coletor apedrejado) e baixo (guildas agradecem), isenção, pão dado, repressão (mães pedem os nomes na pedra), mortos de fome, requisição de comida, visita do soberano, saque sem socorro (milícia), vaia na praça, crédito da Liga (cadeira no Conselho), Casa Merrow contra a Liga (panfletos), doações à Ordem (procissão), sangue de fiéis (pregador), vitória (veteranos pedem terra), banquetes cortados (as casas festejam sem o soberano), Isaura ressentida (lê as cartas em público), Ulric grato (dobra a guarda), Vhalmar ressentido (janta com o enviado do rival), Brásia grata (caldo no portão).

Medido com `npx tsx tools/medir-memoria.ts 720 3 7 11 21` (respostas sorteadas, imposto mexido a cada 2 meses): de 43 a 48 acontecimentos em 2 anos, de 8 a 15 nascidos de escolhas, mais 1 do passado e às vezes 1 do começo.

## Onde mexer
- Situações, laços, temperamentos e passados: `src/data/inicio.ts`.
- Acontecimentos da memória: `src/data/eventos-memoria.ts` (helpers `doPovo`, `doGrupo`, `daPessoa`).
- Peso dos acontecimentos com motivo: `MOTIVO_PESO` em `src/engine/systems/eventos.ts`.

## Ainda falta
- Os forasteiros ainda não puxam acontecimentos pela memória deles.
- Desde 08/12/2026 cada passado volta três vezes, com caminhos que dependem das respostas (ver `docs/systems/acontecimentos.md`).
- Mapa e corte inteira não são sorteados: o mapa e os 12 do elenco são lore de Eldoria. O sorteio da corte é pelos laços e pelos forasteiros.
