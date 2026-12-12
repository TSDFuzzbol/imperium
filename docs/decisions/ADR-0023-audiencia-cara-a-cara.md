# ADR-0023 · Audiência cara a cara e sensação de jogo

**Data:** 12/12/2026 · **Estado:** PROPOSTA (pedido do Tales CONFIRMADO: "deixar o jogo dinâmico e gostoso de jogar, e não só apertar botões")

## Contexto
O Salão era uma lista de cartões longos com muitos botões. A decisão tinha o mesmo peso de qualquer toque, os cômodos eram só figura e o jogo não tinha som.

## Decisão
- A audiência acontece numa camada própria (`#palco`), fora do redesenho de cada dia, uma pessoa por vez, com a sala do trono ao fundo. O Salão mostra só a fila.
- O cartão da audiência é o mesmo `dispatchCard` (mesmas opções e regras); muda só a apresentação. A regra da imersão (ADR-0017) continua: nada de previsão nas opções.
- Ao decidir, o selo bate antes da reação; a reação aparece no palco em vez do cartão que some sozinho.
- Som sintetizado com Web Audio (`src/ui/som.ts`), sem arquivos, ligado por padrão e desligável no Quarto (guardado no aparelho). O motor não sabe que ele existe.
- Cantos tocáveis dos cômodos (`src/ui/toques.ts`) levam a lugares do jogo ou dão falas de ambiente que não mudam o mundo.

## Consequências
- Responder a semana leva mais toques (chamar, ler, decidir, próximo), mas cada decisão tem começo, meio e fim.
- Ferramentas de captura que clicavam `.disp` no Salão agora abrem o palco antes.
