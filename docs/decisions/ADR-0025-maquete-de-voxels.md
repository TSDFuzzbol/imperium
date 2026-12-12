# ADR-0025 · O castelo vira uma maquete inteira, na tela toda, com a corte andando

**Data:** 13/12/2026 · **Estado:** pedido CONFIRMADO pelo Tales; desenho, posições e ritmo PROPOSTA

## Contexto
Sobre a primeira versão (ADR-0024), o Tales escolheu "corte andando na maquete" e pediu: "deixe tudo sem precisar ficar usando slider pra mexer, tudo tem q caber perfeitamente na tela e tudo muito bem centralizado", e "não curti muito como ficou exatamente as salas, tenta construir um castelo mais crível, tipo uma maquete".

## Decisão
- O castelo agora é **um prédio só**, desenhado em blocos isométricos (voxels) por `tools/arte/maquete.py`: tabuleiro de madeira, grama, fosso com ponte, muralha com ameias, portão com duas torrinhas, torre de menagem (Quarto), salão de telhado vermelho (Trono), torres da Guerra e da Biblioteca, ala do Gabinete, casa forte (Tesouraria) e a cozinha de palha com chaminé que solta fumaça. As muralhas da frente são mais baixas para mostrar o pátio.
- O script também gera o brilho de cada sala (`assets/castelo/brilho-*.png`) e `src/ui/castelo-mapa.ts`, com as portas, o pátio e um **mapa de toque**: tocar em qualquer parte de um prédio abre a sala dele.
- Sem arrastar e sem zoom: a maquete se ajusta à largura e à altura livres (`container-type: size`), centralizada. Com uma sala aberta, a maquete encolhe e a folha fica embaixo; numa tela pequena, só a folha rola.
- A corte anda: cada pessoa sai da porta da sala de ontem (`deOndeVem`), passa pelo pátio e vai até a de hoje, e depois volta. Não muda o mundo.
- Os recortes das salas (ADR-0024) saíram; as salas por dentro continuam nas abas.

## Consequências
- A arte das salas de fora é gerada por código. Para mudar um prédio, edite o script e rode de novo.
- Os rótulos têm posições fixas (`ROTULO` em `src/ui/castelo.ts`). Se mudar a maquete, confira as capturas de `tools/shot-castelo.cjs`.
