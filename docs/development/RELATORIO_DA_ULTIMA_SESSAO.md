# Relatório da última sessão

**08/12/2026 · Thread "Criar tramas da corte com rosto"** · branch `claude/project-thread-ri0jad`

## Pedido do Tales
"pode fazer todas" à lista do coordenador; este thread fez o item 3: conspirações que o rei descobre aos poucos, por cartas, boatos e pela rede de confiança, usando a memória da corte, os cargos e o elenco.

## O que entrou
- Tramas nascem de mágoa ou de ambição, com um de cinco objetivos (cofre, cargo, rival, panfletos, ceia), cúmplices com rosto (gente do castelo, forasteiros, gente nova com cargo ou um criado sorteado) e um inocente que a trama quer ver preso. O mesmo líder nunca repete o objetivo na partida.
- Pistas com rosto no Salão: quem gosta do soberano conta o que viu, na voz de cada um (quem mora longe manda carta); cartas sem assinatura, uma delas falsa; boatos da cidade na Crônica; relatórios do Mestre dos Segredos (certos ou errados pelo jeito dele); a confissão de um cúmplice que fraqueja. Nenhum texto de pista se repete na mesma trama.
- Cartão "Algo se trama no castelo" no Salão: vela em pixel art, o ar do castelo, suspeitos com retrato, as pistas como bilhetes, e os botões de conversar a sós e mandar a guarda buscar. A carta sem assinatura chega com um envelope no lugar do rosto.
- Prender qualquer suspeito: líder acaba a trama; cúmplice conta quem lidera; inocente lembra. O resultado só aparece depois (ADR-0017).
- Spec reescrita em `docs/systems/tramas.md`; ferramentas `tools/medir-tramas.ts`, `tools/trama-save.ts` e `tools/shot-tramas.cjs`.

## O que foi testado
`npm run typecheck`, `npm test` (315 passam, 13 deles das tramas), `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, e capturas do cartão da trama em 390×844 e 360×640 a partir de um salvamento com trama.

## O que ainda não está bom
- Jogando "sim a tudo", nenhuma trama nasce em 3 anos (pergunta aberta em `PENDENCIAS.md`).
- O teste do macaco não chega a ver tramas (ele joga só uns meses); a tela da trama foi vista pelas capturas.
- Quem trama não age diferente nas audiências.

---

# Sessão anterior do mesmo dia

---

# Outra sessão do mesmo dia

**08/12/2026 · Thread "Dar peso ao casamento e ao herdeiro"** · branch `claude/project-thread-1qf354`

## Pedido do Tales
"pode fazer todas" para a lista do coordenador; o item desta thread: a escolha do casamento mexe com as casas nobres, e o herdeiro cresce de verdade. Regras dele: imersão (o botão não conta o que vai acontecer), punição dosada, nada se repete igual.

## O que entrou (tudo PROPOSTA; ver `docs/systems/linhagem.md`)
- **Casamento e casas:** dote pago ao cofre; quem foi cortejado e ficou para trás guarda rancor e, meses depois, casa em outra casa (as duas viram uma família só, e o convite chega); o cônjuge de uma casa traz pedidos da família (9 no total, nunca repete) e o soberano fica entre o cônjuge e as outras casas; o cônjuge que veio do povo é esnobado pela corte (3 desfeitas) e o soberano escolhe se defende.
- **Herdeiro que cresce:** batizado com padrinho, primeira palavra (contada pela ama, mostra o tempo junto), febre (nunca mata), preceptor (6 opções, ensina todo mês e conta na sucessão), primeira vez diante da corte (o jeito aparece em público), noivado (até 3 casas pedem a mão), os 13 anos (foge à noite ou pede o Conselho, conforme o tempo junto) e a maioridade (uma tarefa). Padrinho, noivado e tarefa pesam na coroação.
- Quarto: o cônjuge mostra a casa e o dote; cada filho mostra padrinho, preceptor, noivado e tarefa.
- O botão de fim das cenas dentro do castelo diz "Seguir" (antes dizia "Voltar ao castelo" até na pergunta do herdeiro).

## O que foi testado
`npm run typecheck`, `npm test` (307 passam; 13 novos em `tests/linhagem.test.ts`), `npm run build`, `node tools/audit.cjs` sem alertas, `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros, e capturas das 8 cenas em 390×844 (`tools/linhagem-saves.ts` + `tools/shot-linhagem.cjs`), sem undefined/NaN.

## O que ainda não está bom
- Só o herdeiro vive os marcos; os irmãos não.
- O noivado não vira casamento do herdeiro.
- As uniões entre casas ainda não alimentam as tramas.
- As cenas usam os cômodos que já existem (o batizado acontece na sala do trono, o noivado no salão); não há arte de capela nem de criança.

---

_Outra thread terminou no mesmo dia; o relatório dela segue abaixo._

## Relatório da sessão paralela

**08/12/2026 · Thread "Impedir que o cofre seque num reino parado"** · branch `claude/project-thread-v7gbpg`

## Pedido do Tales
"pode fazer todas" à lista do coordenador; item 2: o cofre ainda secava num reino parado depois do conserto da fome do 2º ano (PR #59), e a fome não era a única causa. Achar a outra causa medindo várias sementes e corrigir com dosagem leve.

## O que foi achado
Ferramenta nova `tools/raio-x-cofre.ts`: de onde entra e para onde sai o dinheiro, ano a ano. As despesas ficavam iguais; o **imposto caía de 33 para 19-23 mil por mês**. Duas causas:
1. **Mágoa sem teto:** cada pedido de um grupo deixado na sala do trono somava -3, sem limite. A Igreja ia ao degrau 5 só por isso; sermões e agitadores derrubavam o humor em todas as províncias, vinham motins, gente indo embora e casas retendo imposto.
2. **Grão encalhado:** com a colheita 15% maior do PR #59, a sobra se acumulava (Veyra com 17 meses de estoque) e a saca caía para 0,5-0,8 coroa; o imposto é cobrado sobre o valor da colheita.

## O que mudou (tudo PROPOSTA, P21)
- Uma mágoa só por grupo, -3 por semana, piso de -12 (`systems/triagem.ts`). Pessoas com nome continuam lembrando de cada vez.
- Grão acima de 8 meses de consumo vira ração e cerveja, 8% do excesso por mês, com Fio no estoque (`systems/economy.ts`).
- Bug: perda de acontecimento ("Teseu levou a frota") deixava o cofre negativo (`systems/eventos.ts`).

## Medido
`medir-cofre.ts parado`, 6 sementes, 5 anos: antes o cofre zerava nas 6 (dias 709 a 1279); agora em 1 (semente 23, dia 1296). Revoltas num reino parado em 3 anos: iguais (3 somando 6 sementes).

## Testes
`npm run typecheck`, `npm test` (306 passam, 1 todo), `npm run build`. Novo `tests/cofre-parado.test.ts`. Três testes mudaram porque esperavam o efeito do problema: o aviso do aperto agora só é exigido quando o cofre zera; o teste de crises num reino parado pede crises em metade de seis sementes (as desordens vinham da mágoa sem teto); a cadeia "seca em Veyra encarece o grão na capital" olha 3 meses em vez de 1 (a diferença era de 0,006 coroa e virava sorte).

## O que ainda não está bom
- Um reino parado agora tem poucas crises com rosto (0 a 3 em três anos). Se o Tales sentir falta de agitação, o caminho é o narrador, não a mágoa sem teto.
- Quem responde a toda crise gasta e ainda recebe o aviso do tesoureiro em 5 de 6 sementes: as respostas custam, e o aviso é o jogo funcionando.
- Pedágios e tarifas quase somem depois do 3º ano quando o porto vai em penhor; isso é a medida do aperto, não um bug.
- Esta branch inclui o PR #59 (fome do 2º ano), que ainda não estava na `main`.
