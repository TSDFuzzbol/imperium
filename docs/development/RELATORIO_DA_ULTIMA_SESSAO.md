# Relatório da última sessão

**08/12/2026 · Thread "Testar uma partida inteira de 3 anos"** · branch `claude/project-thread-817b4u`

## Pedido do Tales
1. "sim" à ideia de jogar uma partida inteira de 3 anos no celular e listar o que ficou ruim (PR #60, já na main).
2. Sobre a repetição achada nessa partida: "acho q nao deveria voltar nunca, nao faz sentido ficar voltando". No cartão, escolheu "Nunca repete e escrevo mais casos".

## O que foi feito nesta parte (regra CONFIRMADA, textos e números PROPOSTA)
- Caso visto não volta (ADR-0020): petições (nem em outra província), pedidos pessoais, acontecimentos do narrador, ecos e os pedidos da rede do castelo chegam uma vez só. O que o reino pede pelo estado dele (pão caro, casa ofendida...) só volta quando a situação acaba e recomeça. Avisos de estado com números (soldo, fronteira, cofre, crises) ficam de fora.
- 256 casos novos de petição (288 no total), os 24 tipos comuns com 11 versões cada, com opções, lembranças e linhas da Crônica próprias (`mais` em `src/data/peticoes.ts`). As petições são gastas devagar para durarem cerca de 3 anos.
- 16 textos novos para os favores de quem gosta do rei (`mais` em `src/data/pedidos.ts`); 54 falas e 18 gestos novos para quem não tem nome (`src/data/reacoes.ts`).
- Bug achado no caminho: duas petições tinham o id `colheita`, e o granizo usava as opções da festa. A da festa virou `festa-colheita`.

## Medido
3 sementes × 3 anos, respondendo a tudo: cerca de 3 audiências por semana do começo ao fim, todas novas (antes 5 a 6, com repetição; sem os casos novos, caía para 1 ou 2 no 2º ano). No último trimestre do 3º ano ainda cai para 1,5 a 2,5.

## Testes
`npm run typecheck`, `npm test`, `npm run build`, `node tools/audit.cjs`, `node tools/playtest.cjs` (3, 7 e 11). Novo teste: nenhum caso volta em 3 anos. Testes mudados com motivo: a sala do trono (agora 3 por semana, não 4), o sovina nos ecos (recusa menos gente, colhe menos troco: 2,5 vezes e não 3) e o rival (a incursão é sorteada; agora vale em uma de quatro partidas, porque com uma semente só o teste quebrava a cada mudança na ordem dos sorteios).

## O que ainda não está bom
- Depois de uns 3 anos, as petições acabam (o fim do 3º ano já fica mais vazio); um reinado mais longo precisa de mais casos escritos.
- As notícias da fronteira ("Quantos homens há do outro lado") ainda vêm a cada 2 meses, por serem aviso de estado.
- "30 Fevereiro": o calendário de 30 dias por mês aparece na tela (PR #4 segue aberto).
- O cartão de reação fica 5 a 9 segundos por cima do começo das telas quando se troca de aba.
- O teste dos ecos do jogador sovina passou a pedir "o dobro de troco que de favor" e "bem menos favor que o generoso" (era 3x): depois da main de 08/12 o sovina tem 20 trocos e 10 favores, e os favores vêm de acontecimentos cuja última opção é generosa, não de deixar gente esperando. Comentário no teste.
