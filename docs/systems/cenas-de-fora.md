# Sistema: cenas de fora do palácio (disfarce, viagem, a pergunta do herdeiro)

- **Estado das regras:** a ideia é CONFIRMADA pelo Tales ("pode fazer todas", 08/12/2026, ideia 5 da lista do coordenador); textos, regras e números são PROPOSTA
- **Estado do código:** TESTADO
- **Código:** `src/engine/systems/cenas.ts` (regras), `src/ui/app.ts` (`renderCenaFora`), `src/ui/salas.ts` (`cenaDeFora`), `assets/cenas/*.png`, `tools/arte/cenas-fora.py`
- **Fonte de design:** pedido do Tales de "viver o reino de dentro"; `docs/systems/agenda.md` (disfarce e viagem de 30/11/2026); ADR-0017 (sem previsão nas opções); ADR-0018

## 1. Objetivo
Sair disfarçado e viajar pelas províncias deixam de ser um parágrafo de resultado e viram cenas jogáveis, com lugar desenhado, situação e escolhas que mexem no mundo.

## 2. Escopo
Dentro: a noite disfarçada (taverna do porto, cantina do quartel, cozinhas do palácio), a viagem de duas semanas (estrada, banquete da casa, praça), a pergunta do herdeiro (no quarto). Fora: visitas curtas de duas tardes (continuam como antes), cenas de outras ações da agenda.

## 3. Dependências
Agenda (`agir`, `chanceReconhecer`, `sairDoDisfarce`, viagem e regente), elenco (`lembrar`), grupos e províncias (memórias), tesouro, tramas (`tramaAberta`), rival, família e herdeiro (`systems/herdeiro.ts`).

## 4. Estados e dados
- `World.cenaFora?: CenaFora` — a cena aberta (ou a última): tipo, alvo, batidas sorteadas, passo, dia em que a batida abre, reação mostrada, risco e sorte (disfarce), filho que foi junto (viagem), índice do que o filho viu.
- `World.cenasVistas?: Record<string, number>` — batida → último dia jogada, para não repetir em 120 dias.
- Campos opcionais: saves antigos funcionam sem migração.

## 5. Regras (PROPOSTA)
- Cada batida tem 2 a 4 opções. O botão diz só o que o soberano faz; preço em coroas pode aparecer; testes de habilidade mostram a chance em %, como no resto do jogo.
- **Disfarce:** 3 batidas na mesma noite: chegada (balcão, canto escuro, ou o ofício antigo quando o lugar é "a casa" dele), o que se ouve (a verdade de antes, mais um boato para quem ficou onde se ouve tudo ou passou no teste de Leitor de Rostos; ver "O que se ouve a mais" abaixo) e um acontecimento sorteado do lugar (3 a 4 por lugar). Cada escolha soma ou tira do risco de ser reconhecido. A sorte é sorteada na saída; no fim, reconhecem se sorte < risco final (entre 5% e 75%). Reconhecido, a saída (brindar ou de fininho) é uma batida da cena. Sem reconhecimento, o freguês do lugar puxa conversa, como antes. Durante a noite, as outras ações esperam. Se a semana virar com a noite aberta, ela acaba sem punição.
- **Viagem:** batidas nos dias 0, 4 e 9 da viagem: a estrada (ponte caída, salteadores, petição de um menino, romaria), o banquete da casa da província (o pedido muda com a aceitação da casa e com a fronteira) e a praça (gente do elenco daquela província, fome, ferreiro revoltado ou festa, conforme o estado real da província). Quando a batida abre, o tempo para. O que não foi respondido some quando a viagem acaba.
- O herdeiro de 6 a 15 anos pode ir junto na comitiva: o jogador escolhe, antes do regente, se leva ou deixa no castelo (CONFIRMADO pelo Tales, 08/12/2026: "escolher"). Quem vai é o único filho que vê o que acontece na viagem.
- **Pergunta do herdeiro:** todo mês, se o herdeiro tem 6 anos ou mais, viu algo há até 45 dias e não perguntou nos últimos 75, ele pergunta "por quê?". Explicar reforça o que viu, dizer para não copiar puxa de volta, calar ensina segredo. Espera 20 dias pela resposta.

## 6. Entradas e saídas
Entrada: `issue({ verb: 'agenda', acao: 'cena', alvo })`, com `alvo` = id da opção ou `continuar`. Saída: memórias de grupos, províncias e pessoas, coroas, Fios (`disfarce:*`, `viagem:*`, `filho:*`), Crônica, exemplos para os filhos.

## 7. Interações
Grupos, províncias e elenco lembram (e isso pesa na aceitação e na estima); o cofre paga ponte, pão e bolsas; a apreensão de sal entra no cofre; uma noite com o veterano conta como estudo de Mão Firme; seguir o copeiro pode revelar a trama; tudo que o soberano faz à vista vira exemplo para os filhos.

## 8. Critérios de aceitação
Ver `tests/cenas.test.ts`: três batidas na noite, opção do ofício, risco que muda com as escolhas e só se decide no fim, determinismo, saída dentro da cena, noite que acaba sozinha, nenhum botão com previsão, batidas da viagem nos dias certos, efeitos do banquete, batidas que somem na volta, herdeiro na comitiva.

## 9. Testes
`tests/cenas.test.ts`, `tests/herdeiro.test.ts`, `tests/disfarce.test.ts`, `tests/conversas.test.ts` (o freguês depois da noite).

## 10. Lacunas
- O banquete mostra um rei de coroa na cabeceira mesmo quando a soberana é rainha (a arte é uma só).
- As árvores e a grama da estrada ficaram marrons ao remapear para a paleta comum (só dois verdes).
- Visitas curtas e outras ações da agenda ainda não têm cena.

## O que se ouve a mais (PROPOSTA, 09/12/2026)
Código: `src/engine/systems/ouvidos.ts`. Antes, sem trama aberta, quem ouvia mais ouvia sempre o número de soldados do rival (o Tales viu "9100 homens" toda noite). Agora:
- Cada boato sai do estado real: a trama escondida (primeiro o grupo que se reúne, depois o nome de um cúmplice, que vira pista verdadeira), as crises abertas, as tropas do rival (com a estimativa do comandante quando ela erra por 500 ou mais), o que o rival prepara (pela etapa da ameaça), quem da corte fala bem ou mal do soberano (estima 4 ou mais, com o motivo), os grupos com aceitação forte (20 ou mais), fome e humor das províncias, o pretendente, a oferta da Liga, o cofre e a dívida, o celeiro e o preço do grão.
- Cada boato tem uma chave com o tamanho da coisa (mil soldados, etapa da crise, faixa do cofre). O que já se ouviu fica em `agenda.ouvidos` (os 200 mais recentes) e não se repete; só volta se o mundo mudou, e aí é notícia nova (ADR-0020).
- Os urgentes vêm primeiro (trama, crise na 2ª etapa ou pior, rival perto da guerra, pretendente forte); entre os do mesmo peso, sorteio do `rngTalk`.
- Sem nada novo, a noite diz que não havia novidade, em vez de repetir.
