# Ecos das escolhas e gente que age

**Estado:** IMPLEMENTADO e TESTADO (`tests/ecos.test.ts`). Regras, números e textos são **PROPOSTA** (03/12/2026).
**Pedido do Tales (03/12/2026):** "o jogo ta bem chato", "sinto que as escolhas n mudam nada". Ele escolheu fazer, nesta ordem: ecos + gente que age; dilemas de verdade; o mundo muda na tela.
**Código:** `src/engine/systems/ecos.ts` (regras), `src/data/ecos.ts` (os ecos), `src/ui/app.ts` (`dispatchCard`, faixa "Porque você…").

## O problema medido
Antes desta mudança, jogando no motor (sementes 3, 7 e 11), aceitar sempre a primeira opção dava 5 anos de reino calmo e todos os grupos satisfeitos; a consequência de cada escolha aparecia meses depois, numa linha da Crônica ou num número, e as pessoas do elenco só mudavam o tom da fala.

## Regras (PROPOSTA)
1. **Semente.** Toda resposta numa audiência cuja lembrança pesa 4 ou mais (para o bem ou para o mal) pode plantar uma semente: 30% de chance com peso 4, mais 6% por ponto, até 60%. Adiar não planta. Eco não planta eco. Uma pessoa do elenco só tem uma semente de cada vez. No máximo 10 sementes esperando (sai a mais fraca).
2. **Brotar.** A semente brota entre 12 e 40 dias depois e vira cartão na sala do trono, na frente da fila (`RANK.eco = -4`), no máximo 1 por semana.
3. **Qual eco.** Gente do elenco volta com o seu favor ou o seu troco (24 escritos, um de cada para cada um dos 12). Se o dela já veio há menos de 150 dias, ou se quem pediu não tem nome, vem um eco do tipo de gente (soldado, mercador, povo, clero, nobre; 22 escritos), sorteado.
4. **Efeito de verdade.** Quando o cartão chega, o efeito já aconteceu: cofre, celeiro, estoques, soldados, moral, pressão do rival, humor do povo, aceitação dos grupos ou estima de alguém. Fica um Fio e uma linha na Crônica que começa com "Porque você…".
5. **O cartão diz o porquê.** Faixa verde ("Uma escolha sua voltou") ou vinho ("Uma escolha sua cobrou o preço") com a lembrança, de quem e o mês. As opções do cartão são a resposta ao que aconteceu (agradecer, pagar, punir, pedir desculpas).
6. **Gente que age.** Todo mês, quem do elenco tem estima de +9 ou mais (ou -9 ou menos) pode agir sozinho (25% por mês, no máximo uma vez a cada 150 dias), planta uma semente que brota em 4 a 20 dias e usa a lembrança própria que mais pesou como "porquê".
7. **Punição dosada (regra do Tales).** Todo troco tem pelo menos duas respostas, uma delas conserta. Com a tensão do narrador em 55 ou mais, o troco espera 14 dias em vez de chegar.
8. **Determinismo.** Fluxo de sorteio próprio (`w.rngEco`). Campos opcionais (`w.ecos`, `w.rngEco`, `Dispatch.eco`): saves antigos começam vazios, sem migração.

## Números medidos (1 ano, sementes 3 e 7)
- Aceitando tudo: 21 a 26 ecos, quase todos bons.
- Deixando todos esperarem: 16 a 19 ecos, quase todos troco.

## O que não está bom ainda
- Cada pessoa tem só um favor e um troco; depois do primeiro, o eco geral do tipo dela cobre a vez.
- Os ecos gerais de soldado falam do "vau" mesmo longe da fronteira.
- O "sim a tudo" ainda vence: os favores até ajudam o rei generoso. É o PR 2 (dilemas de verdade).
