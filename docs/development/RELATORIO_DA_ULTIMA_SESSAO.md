# Relatório da última sessão

**08/12/2026 · Thread "Impedir que o cofre seque sozinho"** · branch `claude/project-thread-gxyzj0`

## Pedido do Tales
Das seis ideias do coordenador, o Tales disse "pode fazer todas". Esta thread fez a 6: o cofre não pode secar sozinho. O coordenador acrescentou: trocar o zero silencioso por pressão que venha das pessoas (tesoureiro, credores, povo), avisada antes pela boca do mundo, com saída e algo em troca (regra da punição dosada), sem números nem previsões nos botões.

## O que achei medindo (6 sementes, reinado parado)
- O cofre zerava entre o dia 740 e o 1.100 e ficava em zero para sempre, sem ninguém dizer nada antes.
- O rombo do primeiro ano é pequeno. O que esvazia o cofre é a fome de 1428 virando revolta: entre o 2º e o 3º ano, 6 a 8 províncias param de pagar imposto. Isso acontece até quando um jogador de teste responde a toda crise com rosto. Registrei como P16 em `PENDENCIAS.md`, porque mudar isso é decisão de design.

## O que foi feito (tudo PROPOSTA; spec em `docs/systems/aperto.md`)
- **Aviso antes:** três etapas medidas no fim do mês (6 meses de fôlego, menos de um mês, cofre vazio). Cada uma abre com o que se diz pelos corredores na Crônica, um Fio `aperto`, pausa e o cartão urgente do tesoureiro, que diz em palavras o que mais pesa (revolta, soldo, juros ou casa real).
- **Saídas com preço:** empréstimo de honra da casa mais rica (que volta em 240 dias para cobrar: pagar, ceder um ano dos impostos da província dela ou pedir prazo), cortar a casa real pela metade (para sempre), vender terras da Coroa (a renda cai para sempre), vender as joias de Teodoro (a Ordem não perdoa o cálice), subir o imposto, e o crédito da Liga, que volta a ser oferecido quando o cofre aperta. Cada uma mexe com alguém.
- **Se ninguém faz nada:** depois do aviso e de um boato, alguém age pelo soberano: a Liga toma o porto em penhor por um ano, depois o tesoureiro vende terras às pressas, depois a casa real é cortada. No máximo uma medida a cada seis meses, e quem toma qualquer saída não sofre nenhuma.
- O antigo cartão "O cofre está baixo" saiu; o dos banquetes some enquanto há aperto.
- **Polimento achado no caminho:** no cabeçalho, "Novembro de 1429" empurrava os botões de velocidade por cima do número do cofre. O ano agora fica embaixo do mês.

## O que foi testado
- `npm run typecheck`, `npm test` (248 testes: 247 passam, 1 TODO antigo; 9 novos em `tests/aperto.test.ts`), `npm run build`.
- `node tools/audit.cjs` sem alertas; `node tools/playtest.cjs` nas sementes 3, 7 e 11 sem erros.
- Na tela 390×844: o cartão do tesoureiro na sala do trono, as saídas sem número, a reação do Otaviano (+2) ao pedir o empréstimo de honra.
- Medição: `npx tsx tools/medir-cofre.ts parado|crises|saidas`. Reinado parado: o tesoureiro avisa de 90 a 420 dias antes do zero nas 6 sementes; 4 a 6 medidas pelo soberano em 5 anos.

## O que ainda não está bom
- Com 6 a 8 províncias em revolta, nenhuma saída do cofre basta: o cofre continua vazio boa parte do tempo (P16).
- A casa que empresta ainda não pede cargo ou favor político em troca; não dá para recomprar terras, reabrir a casa real nem resgatar o porto antes do prazo.
- O cartão do tesoureiro mostra os números do mês na fala (o rei saberia), mas nunca nos botões.
