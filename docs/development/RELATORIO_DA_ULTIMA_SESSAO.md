# Relatório da última sessão

**30/11/2026 · Thread "Deixar os personagens caricatos e marcantes"** · branch `claude/project-thread-pg5lwb`

## Pedido do Tales
"acho q os personagens tb tem q ser bem caricatos, tem q ser legal e pessoal conversar com as pessoas na corte, de bastante cuidado pros npcs e as interações com eles na corte ou fora dela"

## O que foi feito (tudo PROPOSTA)
- **Voz dos 12:** mania e bordão para cada pessoa do elenco (`src/data/conversas.ts`). A mania aparece na primeira audiência e no topo de cada conversa.
- **Conversa a sós de verdade:** folha com retrato, mania, cena, fala e três respostas de tons diferentes; algumas com teste de habilidade em %. A pessoa reage do jeito dela e a estima muda pelo gosto dela.
- **8 historinhas em 3 capítulos** (uma por pessoa da corte), com prêmio no fim que outros sistemas leem (grupo +3, o Pardal lê e investiga melhor, Otaviano confessa a dívida).
- **40 cenas** no total: 24 capítulos, 16 soltas (8 delas falam da vida do soberano: solteiro ou casado), 8 cenas de mágoa.
- Spec: `docs/systems/personagens.md` §14. Testes: `tests/conversas.test.ts` (12). Auditoria ganhou 5 capturas de conversa (22 a 22e).

## Testes
- `npm test` passa. Auditoria 390x844 sem avisos. Teste do macaco com 7, 21 e 99 sem erros (o macaco não usa a agenda; a conversa foi conferida pela auditoria e pelos testes).
- Simulação de um ano conversando 3 vezes por semana (sementes 3, 7, 11): todos os capítulos das historinhas saem, menos o da Madre, que fica magoada pelas audiências.

## O que ainda não está bom
- Quem conversa com todo mundo toda semana esgota as cenas em uns 4 meses; depois a conversa volta ao resumo (agora com o bordão).
- Ulric, Isaura, Teseu e Bento têm voz, mas não conversa. Os pretendentes do namoro, o disfarce e a viagem ainda não ganharam o mesmo cuidado.
- Achado de passagem (não mexi): o pedido do Ulric fala de Karsk mesmo quando o rival sorteado é outro (semente da auditoria: Theryn).

## Próximos passos
1. Pretendentes com voz e conversa no namoro.
2. Gente de fora da corte: quem você encontra no disfarce e na viagem.
3. Assuntos do momento nas conversas (fome, rival, filhos).
