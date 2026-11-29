# ADR-0013: o rival é sorteado por partida

- **Estado:** CONFIRMADO pelo Tales em 29/11/2026 (direção); dados de cada rival PROPOSTA
- **Data:** 29/11/2026
- **Quem decidiu:** Tales ("o mais legal seria ser aleatorio qual dos reinos vai ser o rival")

## Contexto
Karsk era o único vizinho ativo, sempre em Rhovan. Para dar propósito, o Tales escolheu um rival que cresce, e que seja diferente a cada partida.

## Decisão
- O rival sai de um hash da semente (`rivalForSeed`), entre Karsk, Mordane, Valedorn, Edria e Theryn. Não usa o RNG do mundo: o clima e o resto da partida não mudam por causa do sorteio.
- A província de fronteira de cada rival é a que `PROV_DATA.foreign` já dizia.
- O estado militar continua em `World.karsk` (regra: não renomear campo do save). `World.rival` é opcional; sem ele, é Karsk.

## Consequências
- Rhovan continua com a história do soldo atrasado e do Duque Vhalmar, mesmo quando o rival é outro.
- Testes que dependiam de Karsk fixam `w.rival = 'karsk'` quando o assunto do teste não é o rival.
