# Sistema: quem cumpre as ordens do rei

- **Estado das regras:** a direção é CONFIRMADA (Memória Mestra 5.3: "alguém precisa executá-la, e essa pessoa pode cumprir, atrasar, distorcer ou sabotar"; pedido do Tales em 08/12/2026, "pode fazer todas", sobre "quem ocupa o cargo age por você"). Quem leva cada tipo de ordem, as índoles, as chances, os efeitos e os textos são PROPOSTA.
- **Estado do código:** IMPLEMENTADO e TESTADO (`tests/execucao.test.ts`).
- **Código:** regras em `src/engine/systems/execucao.ts`; dados em `src/data/execucao.ts`; ligação em `src/engine/decrees.ts` (`issueInner` encarrega, `processOrders` executa, `applyDecree` recebe quanto chega); tela em `ordersBlock` (`src/ui/app.ts`).

## 1. Objetivo
Ordenar não é ser obedecido. Quem o rei põe num cargo passa a pesar nas ordens dele: uma tesoureira reta e capaz paga o soldo inteiro e às vezes melhor do que o pedido; um tesoureiro de mão leve deixa parte da prata no caminho; um marechal duro cumpre com força a mais; uma confessora que puxa para os seus faz a Ordem agradecer a ela, e não ao trono.

## 2. Quem leva cada ordem
| Ordem | Cargo |
|---|---|
| Taxar, isentar, tarifa do porto, pedágios | Tesoureiro |
| Pagar soldo | Tesoureiro |
| Comprar, importar e distribuir grão | Intendente do reino |
| Enviar tropas | Marechal |
| Doar à Ordem | Confessor real |
| Convocar uma casa | Primeiro-ministro |

Quem leva é quem ocupa o cargo **na assinatura** (guardado em `Order.exec`). Trocar a pessoa depois não muda a ordem que já saiu. Cargo vago: um escrivão leva a ordem. Crédito da Liga, gestos, agenda e nomeações valem na hora e não passam por ninguém.

## 3. O que pode acontecer quando a ordem chega
O sorteio usa o jeito para o cargo (de `cargos.ts`: 2 nasceu para isso, 1 dá conta, 0 fora do lugar), a estima pelo soberano e a **índole escondida** da pessoa.

- **Chance de sair do trilho:** 5% (nasceu para isso), 12% (dá conta), 30% (fora do lugar); +15% para quem é lento; +15% para quem tem mão leve; +15% com estima −4 ou menos; −5% com estima 8 ou mais. Entre 2% e 70%.
- **Quando sai do trilho**, a índole decide:
  - **reto** e **lento:** atrasa de 5 a 14 dias (uma vez só).
  - **mão leve:** desvia um quinto do soldo, do grão, dos soldados ou da doação; nos impostos, a primeira coleta volta 1.500 coroas mais leve. O que não chegou do soldo continua devido. A gratidão de quem recebe também cai um quinto.
  - **duro:** cumpre com força a mais. Impostos: raiva −4 na província; tropas: −6; distribuição de grão: −2; convocação: a casa guarda −3.
  - **puxa:** cumpre, mas cuida primeiro do seu grupo: o grupo dela ganha +2, e quem recebe sente só metade da gratidão.
  - Sem efeito possível para a índole (um duro levando soldo, alguém sem grupo que puxaria): atrasa.
- **Quem nasceu para o cargo**, quando nada sai do trilho, cumpre bem 40% das vezes: a gratidão de quem recebe vale 1,3 vez, a raiva 0,7 vez, e as tropas chegam com +5 de moral.
- **Engavetar:** quem tem estima −8 ou menos (a mesma em que recusa um cargo) engaveta metade das ordens. Nada acontece, e o que foi gasto volta: coroas ao cofre, sacas ao celeiro, soldados ao quartel.
- **Escrivão (cargo vago):** 25% de atraso, nunca outra coisa.

| Índole | Quem (PROPOSTA) |
|---|---|
| reto | Ulric, Isaura, Tia Brásia, Rosalva |
| lento | Pardal, Bento |
| mão leve | Otaviano, Lisandro |
| duro | Duque Vhalmar |
| puxa | Teseu (Casa Avarenne), Madre Clemência (Ordem), Dama Vaelmont (Casa Vaelmont) |

Forasteiros: pelo ofício (mercenário, espadachim e caçador duros; contrabandista mão leve; fidalgo puxa; alquimista, trovador, domador, astrólogo e inventor lentos; os outros retos). Gente nova: sai da semente (12 em 20 retos).

## 4. Imersão e informação imperfeita
- O botão de assinar não diz nada disso (ADR-0017). Em "Ordens a caminho" aparece só o fato: "Levada por Otaviano Lume, tesoureiro" ou "Levada por um escrivão, porque não há marechal".
- O resultado chega depois, na Crônica, com Fio `ordem:<id>`: "Uma ordem atrasa", "Faltou no caminho", "Uma ordem cumprida com mão pesada", "Fulano cuida dos seus", "Uma ordem bem cumprida", "Uma ordem engavetada". Ordem cumprida normalmente não gera entrada nova.
- **Desvio sem culpado:** sem um mestre dos segredos que dê conta (jeito 1 ou 2), a Crônica diz só que faltou e o Fio diz "Ninguém sabe onde foram". Com ele, "O rastro leva a Otaviano Lume", e o Fio nomeia quem desviou.

## 5. Determinismo e save
- Sorteio em fluxo próprio, `World.rngOrdens` (criado na primeira vez): não mexe no clima, no rival nem no narrador.
- `Order.exec` é opcional. Ordens de saves antigos (sem `exec`) valem como antes. Sem migração.

## 6. Mudança de comportamento
- No começo o marechal e o intendente estão vagos, então uma em cada quatro ordens de tropas e de grão atrasa até alguém ocupar o cargo. Otaviano, tesoureiro desde o começo, desvia de vez em quando (em ~1 de cada 4 soldos). Isso é de propósito: escolher quem serve passa a importar desde o primeiro mês.

## 7. Testes
`tests/execucao.test.ts`: quem leva cada ordem; mesma semente, mesmo destino; Otaviano desvia sem ser descoberto; com Rosalva mestra dos segredos o rastro aparece; Isaura nunca desvia e às vezes cumpre bem; mágoa funda engaveta e devolve; escrivão só atrasa e todos os soldados chegam; Vhalmar deixa raiva; a Madre puxa para a Ordem; ordens antigas sem `exec`.

## 8. Lacunas
- A pessoa não reage na hora a uma ordem que contraria o que ela quer (Teseu mandado subir a tarifa do porto deveria resistir mais).
- Não há como escolher outra pessoa para levar uma ordem ("a quem encarregar", Memória Mestra 5.3), nem ordem secreta.
- Ninguém é acusado ou preso por desvio: o jogador só pode trocar a pessoa.
- Os ecos e a carta do escrivão ainda não falam das ordens mal cumpridas.
