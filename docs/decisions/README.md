# Registro de decisões (ADR)

Cada decisão técnica ou de arquitetura importante ganha um arquivo `ADR-NNNN-titulo.md`. Decisões de **design e lore** ficam na Memória Mestra (`docs/design/`); aqui só se registra o reflexo técnico delas.

## Como escrever
Copie `ADR-0000-modelo.md`. Nunca apague um ADR: se a decisão mudar, crie outro que o substitua e marque o antigo como "Substituído por ADR-XXXX".

## Índice
| ADR | Título | Estado |
|---|---|---|
| 0001 | Motor de simulação separado da interface | CONFIRMADO (Memória Mestra §13, ESPEC) |
| 0002 | PWA primeiro | CONFIRMADO (D5) |
| 0003 | Determinismo por semente e mundo serializável | CONFIRMADO (princípio 11) |
| 0004 | Os Fios como log de causalidade | IMPLEMENTADO; o conceito na interface é PROPOSTA de design (12.3) |
| 0005 | Manter TypeScript + motor próprio + web | PROPOSTA |
| 0006 | Interface em módulos; biblioteca só se precisar | PROPOSTA |
| 0007 | Divisão de trabalho: design colaborativo | CONFIRMADO (27/11/2026) |
| 0008 | Branches, Pull Requests e CI | CONFIRMADO pela Diretriz Mestra §10 |
| 0009 | Save versionado com migrações | PROPOSTA técnica (29/11/2026) |
| 0010 | Sorteio à parte para o que só aparece na tela | PROPOSTA técnica (29/11/2026) |
| 0011 | O mundo não anda com o app fechado | CONFIRMADO (29/11/2026) |
| 0012 | Teodoro escolheu o plebeu porque gostava dele | CONFIRMADO (29/11/2026) |
| 0013 | O rival é sorteado por partida | CONFIRMADO (29/11/2026) |
| 0017 | As opções não contam antes o que vai acontecer (imersão) | CONFIRMADO (03/12/2026) |
| 0019 | Revolta só pelo que a coroa fez ou deixou de fazer (a fome do 2º ano) | Pedido CONFIRMADO; números PROPOSTA (08/12/2026) |
| 0020 | Caso visto não volta (petições, pedidos, acontecimentos e ecos chegam uma vez só) | CONFIRMADO (08/12/2026); textos PROPOSTA |
| 0021 | A despedida do soberano mora no reinado que acabou | Ideia CONFIRMADA; forma PROPOSTA (08/12/2026) |
| 0022 | Textos de fácil entendimento e "fazer as duas" quando não há conflito | CONFIRMADO (09/12/2026); redação PROPOSTA |
