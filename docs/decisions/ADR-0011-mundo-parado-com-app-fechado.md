# ADR-0011: o mundo não anda com o app fechado

- **Estado:** CONFIRMADO pelo Tales em 29/11/2026 (card na thread "gente com memória")
- **Data:** 29/11/2026
- **Quem decidiu:** Tales

## Contexto
No celular, o jogador fecha o app a qualquer hora. Se o tempo do jogo corresse enquanto ele está fora, ele perderia pedidos, prazos e crises sem ter tido chance de agir.

## Opções
1. O mundo continua andando com o app fechado.
2. O mundo para; ao abrir, só um resumo do que mudou desde a última sessão.

## Decisão
Opção 2. O motor só avança quando o jogo está aberto. Ao abrir, a folha "Enquanto você estava fora" (`src/engine/systems/recap.ts`) mostra até 3 mudanças com rosto, ligadas a decisões antigas. O único campo gravado é `recapMark`, a marca da última abertura.

## Consequências
- Nada se perde por fechar o app.
- O resumo nunca muda o mundo: ele só lê.
