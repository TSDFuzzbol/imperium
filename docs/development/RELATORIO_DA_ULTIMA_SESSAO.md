# Relatório da última sessão

**03/12/2026 · Thread "Transformar o jogo em simulador de histórias"** · branch `claude/project-thread-ooicuz`

## Pedido do Tales
"oq vc acha do jogo ser completamente randomico? como se fosse um simulador de historias". A proposta foi: não deixar tudo puro sorteio (as escolhas voltariam a não importar), e sim sortear muito mais coisas a cada partida e fazer os acontecimentos nascerem da memória da corte e das decisões. O Tales respondeu "pode ser".

## O que foi feito (tudo PROPOSTA; spec em `docs/systems/inicio.md`)
- **Começo sorteado** (`src/engine/systems/inicio.ts`, `src/data/inicio.ts`): a força de cada gancho de 1427 varia (inverno de Veyra, meses de soldo em Rhovan, cofre, dívida, oferta da Liga, raiva de Altamar, aceitação de cada grupo); 3 províncias ganham uma situação (12 possíveis, pelo menos uma boa e uma ruim); 3 pessoas do elenco lembram do soberano de antes; o rival ganha um governante com nome e temperamento que muda a ameaça; e um de 9 pedaços do passado do soberano volta meses depois como cartão "Do seu passado". A primeira página da Crônica conta tudo isso.
- **Acontecimentos que nascem da memória** (`src/data/eventos-memoria.ts`): 20 que só aparecem quando o povo, as casas, a Ordem, a Liga, o exército ou alguém do elenco lembra de uma escolha; pesam 4× mais no sorteio; o cartão mostra "Nasceu de uma escolha sua" com o porquê e a data; a resposta aponta a causa nos Fios; a carta do mês e o mapa contam junto com os ecos. Mais 9 do passado e 2 do começo, que chegam pela fila.
- **Bug corrigido:** com o cofre negativo, nada podia ser respondido, nem dispensado. Agora o que não custa nada sempre passa.
- Datas de lembranças da vida de antes aparecem como "antes da coroa".

## Correção do Tales: sem previsão nas opções (CONFIRMADO, ADR-0017)
- "nao gostei de ja falar antes mesmo de responder oq vai acontecer, isso vira um jogo de estatistica e nao imersivo". Saíram as setas ▲/▼ dos botões, o prazo "(cobram em cerca de um mês)" e o aviso ⚠ do botão de prometer. O aviso antes da crise virou cochicho da corte no texto do cartão. Preço e "faltam X coroas" ficaram.

## O que foi testado
- `npm run typecheck`, `npm test` (226 testes: 225 passam, 1 TODO antigo; 8 novos em `tests/inicio.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Na tela (390×844): cartão do velho mestre com a faixa dourada "Do seu passado", o neto do enforcado chegando, a Crônica com situações, laços, governante do rival e "O que poucos sabem".
- Medição: `npx tsx tools/medir-memoria.ts 720 3 7 11 21`: de 43 a 48 acontecimentos em 2 anos, 8 a 15 nascidos de escolhas.
- Testes mudados com motivo: ver o fim de `PENDENCIAS.md`.

## O que ainda não está bom
- O mapa e os 12 do elenco não são sorteados (são lore de Eldoria); a corte varia pelos laços e pelos forasteiros.
- Forasteiros ainda não puxam acontecimentos pela memória deles.
- Cada passado volta uma vez só.
- Com respostas sorteadas, uns 20% dos acontecimentos nascem de escolhas; com um jogador que mexe mais no reino, sobe.
