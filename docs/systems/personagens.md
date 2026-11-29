# Sistema: personagens e agentes (nível 1)

- **Regras:** PROPOSTA · **Código:** IMPLEMENTADO em parte (29/11/2026): elenco mínimo com memória
- **Fonte:** Memória Mestra §3.3 (o momento), §6.3 (três níveis de agentes), §10 (forças); pedido do Tales de 29/11/2026 ("gente com memória antes de mais sistemas")
- **Código:** `src/data/elenco.ts` (quem são), `src/engine/systems/elenco.ts` (regras), `tests/elenco.test.ts`

## 1. Objetivo
Pessoas com nome, que o jogador reconhece e que lembram o que o soberano fez com elas.

## 2. O que existe (29/11/2026)
12 pessoas (`PersonId`):
- seis que pedem audiência: Ulric, Isaura, Teseu, Lisandro, Clemência e Otaviano;
- quatro da rede dos de baixo: Brásia, Pardal, Rosalva e Bento;
- dois chefes de casa que lembram mas quase não falam: Vhalmar e Ysolène.

Cada uma tem cargo, objetivo, medo, quem conhece (`links`, sempre nos dois sentidos) e falas de abertura para primeira vez, gratidão e ressentimento.

## 3. Estado
`World.people[id] = { memory: PersonMemory[], met, known }`. Cada lembrança tem id, dia, frase em segunda pessoa ("Você pagou só metade do soldo"), peso com sinal, se é grave e o Fio. A pessoa guarda no máximo 10 lembranças.

## 4. Regras (todas PROPOSTA)
- **Quando lembra:** a resposta a uma audiência vira lembrança, cada opção com peso próprio (`DispatchOption.mem`). Adiar (−1), pedir paciência (−2 por padrão), dispensar (−5), deixar vencer (−6) e testes (+2 / −3) têm peso padrão. Um ato que encerra dois pedidos da mesma pessoa conta uma vez só.
- **Quem fica sabendo:** cada pessoa em `links` recebe 35% do peso, como "Soube por …".
- **Esquecimento mensal:** 10% por mês, ou 3% se a lembrança for grave.
- **Disposição** é a soma dos pesos. Com 2 ou mais, a pessoa volta grata. Com −2 ou menos, volta ressentida.
- **Efeitos:**
  1. a primeira frase da próxima audiência;
  2. ±1 ponto nos testes a cada 6 de disposição, até ±2;
  3. 50% da disposição entra na aceitação do grupo da pessoa, antes da suavização mensal, como causa nos Fios.
- **Gestos** (verbo `gesto`): respostas pessoais que não são decretos de governo (receber a Brásia, defender ou não o Pardal, pagar o remédio da Rosalva, cobrar o tesoureiro). Cada gesto tem custo e efeito em `GESTURES`.
- **Segredos:** `Person.known`. O segredo da Rosalva (as dívidas do tesoureiro com a Liga) libera a opção de cobrar Otaviano: +6.000 coroas, Otaviano −12 (grave), Liga −3.

## 5. Determinismo
As regras do elenco não sorteiam nada. A fala de abertura é escolhida pelo número de visitas e de lembranças.

## 6. Lacunas
- As pessoas reagem, mas não agem sozinhas: não conspiram, não mudam de cargo, não morrem.
- Os chefes de casa têm cena própria desde o PR 3, mas só um pedido cada. Os outros chefes de casa ainda falam pelo mestre de cerimônias.
- Isaura e Otaviano não têm grupo, então a memória deles não entra na aceitação.
- Faltam ~28 pessoas da fatia vertical, o Conselho completo e a regra de execução de ordens (P2).

## 7. Triagem semanal (29/11/2026, PROPOSTA) · `src/engine/systems/triagem.ts`, `tests/triagem.test.ts`
- Os pedidos nascem na **antessala**. A cada 7 dias abre uma semana, e até **3 pedidos** entram na sala do trono. Um urgente pode entrar como quarto. A mesma pessoa não entra duas vezes na mesma semana.
- Ordem de entrada: urgentes, depois os adiados, depois quem vence antes, depois uma ordem de assuntos (fome, motins, soldo, colheita, Karsk…).
- O soberano **recebe no máximo 2 pessoas por semana**. Responder num cartão (qualquer opção, pedir paciência, gesto ou teste) gasta um lugar. Dispensar e adiar não gastam: dispensar abre espaço para o próximo da antessala, e adiar devolve o pedido à antessala por 10 dias.
- Quando a semana vira, quem estava na sala e não foi recebido **fica de fora**. A lembrança cita quem foi recebido no lugar (−7) ou que ninguém foi recebido (−6), e o grupo da pessoa também lembra (−3). O assunto volta em 10 dias, se o motivo ainda existir, e a pessoa abre a fala cobrando: "Da última vez o senhor ficou do lado de …".
- A ordem dos custos segue a regra antiga do tutorial: pedir paciência ofende menos que dispensar, e dispensar ofende menos que ficar de fora.
- Os pedidos também nascem toda semana, e não só no fim do mês. O descanso de cada assunto evita repetição.
- Save versão 3 (`World.week`). A migração põe os pedidos abertos na semana atual.

## 8. Duques com voz e falas que variam (29/11/2026, PROPOSTA) · `tests/duques.test.ts`
- **Duque Vhalmar Rhovar**, ausente, manda **carta** em vez do mestre de cerimônias (o cartão diz "Por carta"). Depois que a Casa Rhovar vem à corte, ele pede o **comando da guarnição de Rhovan**. Dar: ele +10, Casa Rhovar +8, moral de Rhovan +6 pontos, Exército −4 e Ulric −6 (perde o posto). Recusar: ele −8, Casa Rhovar −6, Exército +4 e Ulric +4.
- **Dama Ysolène Vaelmont** pede um lugar no **Conselho para o sobrinho Aldric** (o mesmo que bateu no Pardal). Dar: ela +10, Casa Vaelmont +6, as outras casas −2 cada, povo de Valtheris −2, e o Pardal −5 se o soberano já tinha se metido no caso dele. Recusar: ela −6, Casa −4, povo +1.
- As duas cenas entram na Crônica.
- Cada pessoa tem pelo menos **4 falas boas e 4 ruins**. A fala gira e não repete as 4 últimas que a pessoa disse (`Person.said`).
- Quem ficou de fora cobra com uma de **3 frases formais**, e a rede dos de baixo tem frase própria ("Você recebeu o Duque Vhalmar Rhovar e eu fiquei na porta com o caldo esfriando").
- Nomes com título entram com artigo ("Você recebeu a Dama Ysolène Vaelmont"). "Soube por o Meia-Orelha" virou "Soube pelo Meia-Orelha". Carta não conta como "recebeu alguém no lugar".
- Opções que já não valem (sem dinheiro, oferta da Liga já aceita) ficam apagadas no cartão.
- O que só aparece na tela usa um sorteio à parte (ADR-0010).
