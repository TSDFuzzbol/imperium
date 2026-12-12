# ADR-0024 · O castelo como menu do jogo

**Data:** 12/12/2026 · **Estado:** direção CONFIRMADA pelo Tales; números, textos e posições PROPOSTA

## Contexto
O Tales aprovou fazer do castelo o coração do jogo e escolheu, como diretor, depois de ver três prévias (https://claude.ai/artifact/4nQfypqt5iXMHU1Bx219ak): "a junção das 3, a base é a 3, mas os elementos das 1 e 2". Sobre o tempo: andar é livre, agir numa sala gasta uma das 3 tardes, e às vezes aparece uma tarde a mais.

## Decisão
- Nova primeira aba, **Castelo** (`src/ui/castelo.ts`): as salas isométricas recortadas sem fundo (`assets/castelo/`, `tools/arte/castelo.py`) montadas numa maquete de arrastar, com zoom. A cozinha usa a arte das cozinhas do disfarce.
- Da planta de cima: rostos de quem está em cada sala na placa da sala; a cozinha da gente de baixo. Do corredor: "Ouvir da porta", de graça.
- Regras no motor (`src/engine/systems/castelo.ts`), sem sorteio do mundo (hash da semente com o dia): `ondeEsta`, `quemNaSala`, `ouvirDaPorta`, `tardeExtra`. `tardesLivres` soma a tarde a mais.
- Agir numa sala usa as ações da agenda que já existem (conversar, estudar, mandar o Pardal investigar), com o mesmo custo em tardes.

## Consequências
- O Castelo abre o jogo; as outras abas continuam iguais (e cada sala leva à sua com "Entrar").
- Um teste antigo de `tests/filhos.test.ts` passou a contar a tarde a mais das semanas que a têm.
- Ainda fora: lavanderia, estábulo, capela, masmorra (sem arte), a passagem do faxineiro e as cartas de Teodoro escondidas. Cada uma espera a escolha do Tales.
