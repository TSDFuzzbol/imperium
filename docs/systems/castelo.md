# O castelo (sistema)

Direção CONFIRMADA pelo Tales em 12/12/2026; números e textos PROPOSTA. Ver ADR-0024.

- **Salas:** trono, gabinete, guerra, tesouraria, biblioteca, quarto, cozinha (`SALAS_CASTELO`).
- **Quem está onde:** `ondeEsta(w, id)` escolhe, por hash de semente + dia + pessoa, uma das salas de costume (`COSTUME`). Só quem está na corte (`naCorte`). Não muda o mundo.
- **Ouvir da porta:** `ouvirDaPorta(w, sala)` devolve uma fala de quem está lá (tom pela estima: ≥0 boa, <0 má) ou o silêncio da sala vazia. De graça; não muda o mundo.
- **Tarde a mais:** `tardeExtra(w)` devolve o motivo quando a semana tem uma tarde a mais (hash da semente + semana, 1 em 5, nunca na primeira semana). `tardesLivres` soma 1.
- **Agir:** a tela usa as ações da agenda (`conversa`, `estudar`, `investigar`, `filho`) com o mesmo custo; nada novo no motor.
- **De onde vem:** `deOndeVem(w, id)` é a sala de ontem; a tela faz a pessoa andar de lá até a de hoje. Não muda o mundo.
- **Arte:** `tools/arte/maquete.py` gera a maquete, o brilho de cada sala e `src/ui/castelo-mapa.ts` (portas, pátio, mapa de toque). ADR-0025.
