# Sistema: casamento com peso e herdeiro que cresce

- **Estado das regras:** ideia CONFIRMADA pelo Tales (08/12/2026, "pode fazer todas"); textos, regras e números PROPOSTA
- **Estado do código:** TESTADO
- **Código:** `src/engine/systems/linhagem.ts`; ganchos em `sim.ts` (`linhagemMensal`, antes da pergunta do herdeiro), `agenda.ts` (`aoCasar` depois do pedido aceito, `tardeDeEnsino`), `legado.ts` (`linhagemNaCoroa`), `cenas.ts` (as batidas entram no catálogo; tipos de cena `marco` e `casa`); tela no Quarto (`familiaBlock`)
- **Fonte de design:** `docs/systems/familia.md`, `docs/systems/herdeiro.md`, `docs/systems/cenas-de-fora.md`

## 1. Objetivo
Casar e criar um herdeiro passam a mexer no reino. Quem o soberano escolhe para casar muda o que as casas nobres sentem por anos. O herdeiro vive uma fase da vida de cada vez, e cada fase é uma cena com escolha que deixa marca nele e na corte.

## 2. O casamento e as casas
| O quê | Como (PROPOSTA) |
|---|---|
| Dote | Casar com uma aliança: a casa paga o dote ao cofre (Avarenne 3.000, Veyr 2.000, Dorn 4.000 coroas). |
| Quem ficou para trás | A aliança mais cortejada (afeto 25+) que não foi escolhida: a casa dela lembra −4 (some devagar). 150 dias depois, ela casa com o herdeiro de outra casa presente, e as duas viram uma família só (`casas.unioes`, para as tramas lerem). Chega o convite: ir com presente (500 coroas, a casa faz as pazes +4, o cônjuge sente ciúme), mandar presente (200, +1) ou ignorar (−2 e −1). |
| Pedidos da família | Casado com aliança: 120 dias depois do casamento e a cada 180, o cônjuge traz um pedido da casa (3 por casa, nunca repete). Atender agrada a casa e desagrada a rival (Merrow, Liga, povo de Veyra, Exército, Caldran, povo de Dornhelm…), às vezes custa coroas, e o cônjuge fica feliz (+8). Dizer não e explicar é teste de Leitor de Rostos: falhou, o cônjuge se magoa (−8); a casa lembra −3 de qualquer jeito. Deixar o cônjuge decidir: com afeto 60+ ele escolhe a coroa; abaixo disso, atende a casa e as outras casas notam "quem manda pela cama do soberano". Só vem se o afeto do cônjuge for 30+. |
| Desfeitas da corte | Casado com alguém do povo: 90 dias depois e a cada 240, uma casa esnoba o cônjuge em público (o baile da Dama Vaelmont, a missa da Casa Merrow, o brinde da Casa Caldran; cada uma uma vez). Defender: a casa −3, as outras −1, o povo do cônjuge +2, o cônjuge +10. Piada (Língua de Prata): deu certo, a casa −1 e o cônjuge +6; não deu, o cônjuge −4. Fingir que não viu: a casa +1, o cônjuge −8. |

## 3. O herdeiro cresce
Só o herdeiro (o filho mais velho) vive os marcos, para não repetir com cada filho. Um marco abre no mês em que a idade chega (janela de 3 anos); o que ficou para trás num save antigo é pulado ("o que passou, passou"). No máximo uma cena por mês; marcos têm prioridade sobre a pergunta do herdeiro e sobre os pedidos da casa. Nada abre com a comitiva fora.

| Idade | Marco | Escolha e marca |
|---|---|---|
| 0 | Batizado | Padrinho: a família do cônjuge, a casa mais de mal com a coroa, a Ordem da Fé ou um casal do povo. O padrinho lembra +5 por muito tempo; a família do cônjuge, se não for ela, −2; uma casa escolhida faz as outras −1. Na coroação, o padrinho lembra de novo. |
| 1 | Primeira palavra | Não é cena: a ama conta. Com 2 tardes juntos ou mais, chama o soberano; senão, o cônjuge ou a ama. |
| 2 | Febre | Nunca mata. Médico (800 coroas), ervanária da praça (povo de Valtheris +2) ou velar a noite (2 tardes, cônjuge +5). |
| 4 | Preceptor | Frade (Ordem, mão branda, palavra franca, ensina Remorso), capitão (Exército, ousado e duro, Aço), escrivão da Liga (cauteloso e astuto, Tinta e Pó), mestre-escola (povo, perto do povo, Língua de Prata), sábio da casa do padrinho ou do cônjuge (nobreza, Peso da Coroa) ou você mesmo (as tardes com o filho ensinam o dobro; as casas acham estranho). Todo mês o preceptor puxa o jeito 0,25 e a cada 120 dias uma lição vira ensino (que conta na sucessão). |
| 7 | Diante da corte | O traço mais forte aparece em público (8 textos, um por lado de cada eixo). Rir junto reforça o traço e os grupos reagem; corrigir em público puxa de volta (a criança do contra faz de birra); conversar a sós puxa de volta com uma tarde. Sem traço: apresentar aos senhores, deixar brincar com os pajens ou sentar no degrau do trono. |
| 9 (e 12) | Noivado | Até 3 casas pedem a mão (a família do cônjuge, a casa do padrinho e a casa mais de bem). Prometer: a casa +6 por muito tempo, as outras −2 (família e padrinho −3). "Ainda é cedo" uma vez só: a pergunta volta aos 12. "Vai escolher quando crescer": casas −2, povos +1. |
| 13 | A noite / o Conselho | Com menos tardes que anos de idade, ou do contra: foge para a taverna (buscar pessoalmente, mandar a guarda, esperar). Senão, pede para ver o Conselho (cadeira, cortina, ainda não). |
| 16 | Maioridade | Uma tarefa: governar a província da casa do noivado (ou Valtheris), comandar a guarda, assento no Conselho ou ficar ao seu lado. Na coroação, quem foi governado e a guarda comandada lembram +3. |
| 18 | Casamento | **Quem decide é o herdeiro** (Tales, 09/12/2026: "ele q sabe"). Prometido a uma casa, cumpre, a não ser que tenha crescido perto do povo (lado 3+), seja do contra e tenha ficado sozinho, ou seja franco e ousado ao mesmo tempo; aí casa com alguém do povo (ou com outra casa, se for do lado da nobreza). Livre: perto do povo casa com alguém do povo, senão com a casa mais de bem com a coroa. O jogador só reage: abençoar, dar festa para a cidade (1.500 coroas), tentar convencer a cumprir (Língua de Prata) ou abençoar e mandar 2.000 coroas à casa. Noivado quebrado: a casa prometida −6 (com compensação, −2). |

## 4. Dados
`Familia.casas` (`CasasDoCasamento`) e `Filho.crescer` (`Crescer`): campos opcionais, saves antigos começam vazios. Sem migração.

## 8. Critérios de aceitação
`tests/linhagem.test.ts`. Capturas: `npx tsx tools/linhagem-saves.ts dist/linhagem && node tools/shot-linhagem.cjs dist/linhagem`.

## 10. Lacunas
- Só o herdeiro vive os marcos; os irmãos não.
- O cônjuge ainda não fala no Conselho; os pedidos da casa vêm só pela cena no quarto.
- As uniões entre casas (`casas.unioes`) ainda não são lidas pelas tramas.
- Retrato de criança ainda não existe.
