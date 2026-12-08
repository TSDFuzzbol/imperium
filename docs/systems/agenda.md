# A agenda do rei (as tardes)

- **Estado:** direção CONFIRMADA pelo Tales em 30/11/2026 ("quero o 1 2 e 3": agenda, crises com rosto, conselho que discute). Ações, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/agenda.test.ts`).
- **Código:** `src/engine/systems/agenda.ts` (regras), verbo `agenda` em `src/engine/decrees.ts`, bloco "Suas tardes" em `src/ui/app.ts` (`agendaBlock`).

## Por quê
Jogando 3 anos (29/11/2026), o jogo era uma caixa de entrada: alguém chega, você aperta um botão, o tempo passa. O rei nunca tomava a iniciativa, e uma fome que matava 1.200 por mês em Esteren só aparecia na Crônica. Nos jogos que acertam o minuto a minuto (King of Dragon Pass, Crusader Kings), o jogador gasta poucas ações no que **ele** quer. Dos verbos da Memória Mestra §3.2, esta agenda traz: viajar, aparecer em público, conversar (confiar), investigar e estudar.

## Regras
- As audiências são de manhã (5 por semana, CONFIRMADO). As **tardes** são do soberano: **3 por semana**, não acumulam. A semana da agenda é a mesma da sala do trono (`w.week.index`).
- Cada ação gasta tardes, fica registrada em `w.log` (verbo `agenda`), deixa Fio e entra na Crônica.

| Ação | Tardes | Limite | Efeito |
|---|---|---|---|
| Visitar uma província | 2 | 1 por semana | Humor do povo de lá +8 (some 15%/mês); memória do grupo `povo:<prov>` +4; relatório **visto** sem erro; moral da guarnição +0,03; +4 na estima de quem é dessa província. Voltar em menos de 60 dias vale um terço e não mexe na estima. |
| Aparecer na praça de Valtheris | 1 | 1 por semana | Teste de Encanto (dificuldade 9, mais a aceitação do povo da capital). Sucesso: humor +6 e grupo +3. Falha: humor −3 e grupo −2. |
| Conversar a sós | 1 | 1 por pessoa por semana | Só quem está na corte (Otaviano, Tia Brásia, Pardal, Muda, Dama Vaelmont, Madre Clemência, Lisandro, e o Duque Vhalmar se a Casa Rhovar estiver presente). +4 de estima (+1 se conversaram há menos de 30 dias). A primeira conversa conta o que a pessoa quer e teme; as seguintes trazem o que ela mais lembra de você. A Muda conta o segredo do tesoureiro se a estima dela chegar a 6. |
| Mandar o Pardal descobrir algo | 1 | 1 por semana | Teste de Teia (dificuldade 9, mais a estima do Pardal). As contas do tesoureiro (revela a dívida dele com a Liga, que abre a cobrança na audiência), os homens do rival (a estimativa vira o número real até o próximo mês) ou quem fala mal de você (o grupo com menor aceitação e as queixas dele, com Fio). |
| Estudar à noite | 1 | 1 por semana | Uma noite de estudo numa habilidade. Com `nível × 2` noites, a habilidade sobe 1 ponto (máximo 6). |

- A dica de cada província vem do último relatório que chegou, não da verdade.
- Textos variam pelo sorteio de apresentação (`talkRng`, ADR-0010): não mudam o clima nem a colheita.
- Save: `World.agenda` e `World.lastAgenda` são opcionais. Saves antigos começam com as 3 tardes livres. Sem migração.

## Disfarce (30/11/2026)
> Desde 08/12/2026 a noite é uma cena de três batidas e o reconhecimento se decide no fim: ver `docs/systems/cenas-de-fora.md`.

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026 (uma das 5: disfarce, tramas, família, viagem, legado). Regras, textos e números são PROPOSTA. TESTADO (`tests/disfarce.test.ts`).
- **Regra do Tales para os riscos:** punição sim, mas bem dosada. Todo risco tem **aviso** (chance em % antes), **saída** e **troco** (até o fracasso rende algo). Nada estraga a partida de surpresa.
- **Ação:** "Sair disfarçado à noite", 1 tarde, 1 por semana, com a roupa do **ofício antigo** do soberano. Três lugares, cada um com uma verdade (sempre o valor real, não o relatório):
  - **Taverna do porto:** a província que pior está de verdade (fome, depois humor), e quanto o relatório errou.
  - **Cantina do quartel:** a aceitação do Exército, a maior queixa dele e a moral e o soldo da guarnição da capital.
  - **Cozinhas do palácio:** quem da corte mais fala mal de você e por quê (ou quem defende você; no começo, "a corte ainda não decidiu").
- **Chance de ser reconhecido** (mostrada na lista): taverna 15%, quartel 20%, cozinhas 30%; +15% por noite no mesmo lugar nos últimos 30 dias; −3% por ponto de Faro de Cão; −10% onde o ofício antigo ajuda a se misturar (cozinhas: faxineiro e cozinheiro; quartel: cavalariço e carrasco; taverna: lavadeiro, jardineiro e copista). Entre 5% e 60%.
- **Reconhecido:** o que foi ouvido fica (o troco). Aparecem duas saídas, que não gastam tarde: **rir e pagar uma rodada** (humor da capital +4, povo de Valtheris +3, cada casa presente −1; no quartel, Exército +2) ou **sair de fininho** (vira boato, nada muda). Se a semana virar sem escolha, fica só o boato.
- Cada noite deixa Fio (`disfarce:<lugar>`, `disfarce:brinde`, `disfarce:saida`) e entra na Crônica.
- Save: `AgendaState.disfarces` e `AgendaState.reconhecido` são opcionais. Sem migração.

## Viagem pelas províncias (30/11/2026)
> Desde 08/12/2026 a viagem tem três cenas (estrada, banquete, praça) e o herdeiro vai junto: ver `docs/systems/cenas-de-fora.md`.

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026. Regras, textos e números são PROPOSTA. TESTADO (`tests/viagem.test.ts`).
- **Ação:** "Viajar pelas províncias" pede as 3 tardes livres. Primeiro o destino (não gasta nada), depois o **regente** (ou desistir). A viagem dura a semana da partida e a seguinte; enquanto isso as tardes ficam tomadas. As audiências continuam: "os pedidos chegam por carta".
- **O que rende:** tudo o que a visita dá, mais humor +8 na província (todos os estratos), povo da província +4, a casa da província +4 ("hóspede da casa") e +3 na estima de quem é de lá.
- **Regente (aviso):** a chance de puxar para o seu lado aparece antes: 35% − 3% por ponto de estima, entre 5% e 60%.
  - Dama Vaelmont: Casa Vaelmont +5, outras casas presentes −3.
  - Madre Clemência: Ordem +5, Liga −3, povo da capital −2.
  - Otaviano Lume: Liga +4, Ordem −2.
  - Tia Brásia: nunca apronta, mas ao ser escolhida as casas presentes (menos a Vaelmont) −2 e o povo da capital +3.
- **Volta (saída e troco):** se o regente aprontou, você vê o que ele fez e escolhe **desfazer** (os efeitos voltam a zero, o regente −4 de estima) ou **deixar** (regente +2). Se não aprontou, o regente ganha +3 de estima.
- **Freios:** uma viagem a cada 8 semanas; a partir do Ultimato do rival, ninguém sai da capital (o motivo aparece no botão).
- Save: `World.viagem` e `AgendaState.planoViagem` são opcionais. Sem migração.

## Lacunas
- A visita de 2 tardes continua abstrata. A viagem longa tira o soberano da capital por duas semanas, mas as audiências continuam (por carta).
- As crises com rosto (PR 2) e o conselho que discute (PR 3) vão usar as tardes como resposta: visitar a província em crise, chamar quem fala por ela.
