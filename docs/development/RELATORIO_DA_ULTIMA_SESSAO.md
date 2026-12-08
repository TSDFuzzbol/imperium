# Relatório da última sessão

**03/12/2026 · Thread "Dar controle total do castelo e do conselho"** · branch `claude/project-thread-hn76ev`

## Pedido do Tales
"Tenho que ter controle total sobre o castelo, quem está no conselho e mudar caso queira." O coordenador acrescentou: vale também para cargos e funções do palácio; candidatos do elenco, forasteiros e gente nova; trocar tem reação e memória, sem punição pesada; nada de previsão nas opções.

## O que já existia
O "Conselho discute" (PR #30) com três conselheiros fixos (Otaviano, Dama Vaelmont, Madre). Não havia cargos, nem como nomear ou trocar ninguém (M2 do roteiro).

## O que foi feito (PROPOSTA, menos os 8 cargos do Conselho, que são CONFIRMADOS; spec em `docs/systems/cargos.md`)
- **12 cargos:** os 8 do Conselho Real e 4 da casa do rei (mordomo, capitão da guarda, cozinheiro-mor, médico). No começo, os três de sempre no Conselho e a Tia Brásia na cozinha; o resto vago.
- **Na Mesa (Gabinete):** uma linha por cargo; tocar abre quem ocupa, "Deixar vago" e os candidatos (da corte, forasteiros acolhidos, 5 pessoas novas por partida que pedem para servir), cada um com quem é, como está com o soberano e o que a corte diz, sem número.
- **Reação e memória:** quem entra fica grato, quem sai guarda rancor (que esquece com o tempo); grupos reagem; gente de baixo no Conselho incomoda as casas e agrada o povo da capital; quem está ressentido demais recusa; o duque de Rhovan só aceita com a casa na corte. Tudo na Crônica e nos Fios, e o cartão de reação aparece na hora.
- **Faz diferença:** o jeito de cada pessoa para o cargo mexe todo mês num número do mundo (cofre, moral, celeiro, Ordem, casas, rival, tramas, saúde), e o primeiro mês de quem chega vira Crônica. Quem aconselha nas decisões grandes agora são os ocupantes dos cargos.
- **Coerência:** os pedidos do cofre vêm do tesoureiro de agora; as cenas do Otaviano como tesoureiro somem quando ele sai; o papel de cada pessoa nos cartões mostra o cargo atual ("Tesoureira", "Foi tesoureiro").

## Correção do Tales: sem previsão nas opções (CONFIRMADO, ADR-0017)
- "nao gostei de ja falar antes mesmo de responder oq vai acontecer, isso vira um jogo de estatistica e nao imersivo". Saíram as setas ▲/▼ dos botões, o prazo "(cobram em cerca de um mês)" e o aviso ⚠ do botão de prometer. O aviso antes da crise virou cochicho da corte no texto do cartão. Preço e "faltam X coroas" ficaram.

## O que foi testado
- `npm run typecheck`, `npm test` (240 testes: 239 passam, 1 TODO antigo; 14 novos em `tests/cargos.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas (com 6 capturas novas dos cargos); `node tools/playtest.cjs` nas sementes 3, 7 e 11.
- Jogando na tela 390×844: nomeei Ulric marechal, um indicado novo intendente e o Pardal mestre dos segredos; deixei o tempo correr; a Crônica contou o primeiro mês de cada um e o indicado novo apareceu discutindo a colheita no Conselho. Numa partida em que a Isaura estava magoada, ela recusou o tesouro na frente da corte.

## O que ainda não está bom
- Ainda não dá para criar, extinguir ou renomear cargos.
- Quem ocupa um cargo não executa as ordens (M3) nem pede audiência por causa do cargo.
- Ulric e Isaura continuam aparecendo nos pedidos de Rhovan e de Veyra depois de virem para a capital.
- O que a corte diz de cada candidato é sempre verdade.
