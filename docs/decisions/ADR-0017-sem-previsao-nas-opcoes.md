# ADR-0017: As opções não contam antes o que vai acontecer

**Data:** 03/12/2026 · **Estado:** CONFIRMADO (Tales)

## Contexto
O PR #48 pôs em cada opção das audiências uma prévia ▲ quem ganha e ▼ quem perde, e o PR #49 pôs no botão de prometer "(cobram em cerca de um mês)" e um aviso "⚠" antes da crise da palavra. O Tales jogou e disse: "nao gostei de ja falar antes mesmo de responder oq vai acontecer, isso vira um jogo de estatistica e nao imersivo. o foco do jogo é ser imersivo".

## Decisão
- Os botões mostram só o que o soberano diz ou faz. Nada de setas, nomes de grupos que ganham ou perdem, prazos ou avisos de crise no botão.
- A consequência aparece depois: na reação na hora, nos ecos "Porque você…", nas cobranças, na carta do escrivão, nos Fios e na fala das pessoas.
- O risco continua anunciado (regra do Tales de punição dosada), mas pela boca do mundo: antes da crise da palavra, o cartão da disputa traz "No fundo da sala, alguém cochicha que sua palavra já não vale o que valia."
- Fica no botão o que o rei saberia de qualquer jeito: o preço em coroas e "faltam X coroas" quando o cofre não paga. A chance dos testes de habilidade continua (decisão anterior do Tales).
- `previa` saiu de `src/engine/systems/dilemas.ts`; o motor continua igual (o rival lembra, o outro lado cobra).
