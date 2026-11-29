# Relatório da última sessão

**29/11/2026 · Thread "Dar gente com memória ao Imperium"** · branch `claude/project-thread-89npok`

O pedido do Tales tem 5 passos, e esta sessão está fazendo todos em sequência, com o OK dele de 29/11 para seguir sem parar. Os PRs são pequenos, cada um com merge quando o CI fica verde.

## PR 1 (#5, mergeado): elenco com memória
12 pessoas com nome que lembram o que o soberano fez. Detalhes em `docs/systems/personagens.md` §1-6.

## PR 2 (#9, mergeado): triagem semanal
- Toda semana chegam **3 pedidos** à sala do trono, e o soberano **recebe 2**. O resto espera na antessala.
- Quem estava na sala e não foi recebido **fica de fora**. Essa pessoa lembra de quem foi recebido no lugar dela e volta em ~10 dias cobrando pelo nome ("Da última vez o senhor ficou do lado de Ulric Daskar").
- Responder num cartão gasta um lugar. Dispensar e adiar não gastam.
- O Salão mostra quantas pessoas ainda dá para receber, quando a semana vira e quantas esperam na antessala. Os botões travam com o motivo.
- A casa ausente agora tem rosto: o pedido da Casa Rhovar fala pelo Duque Vhalmar.
- O tutorial do Salão foi reescrito. Ele dizia que adiar "não ofende ninguém", o que já não era verdade desde o PR 1.
- Save versão 3, com migração.
- Calibração (PROPOSTA): ficar de fora vale −7 se outra pessoa foi recebida e −6 se ninguém foi. Dispensar continua menos ofensivo que ficar de fora, como o tutorial já dizia.

## Testes
- `tests/triagem.test.ts` cobre: no máximo 3 por semana, sem repetir pessoa; 2 recebidos; ficar de fora e voltar cobrando pelo nome; a ordem dos custos; a antessala andando; determinismo; migração v2→v3.
- Efeito visível em 30 dias: 127 de 127 respostas. A medição pegou que pedir paciência à casa ausente não mudava nada. Isso foi corrigido dando a ela o rosto do duque.
- Auditoria em 390 e 360: nenhum erro, transbordo ou contraste baixo nas telas tocadas. Os 2 avisos antigos da Mesa continuam.
- Passada nas audiências (126 cliques) e teste do macaco: sem erros.

## O que ficou fraco
- A ordem de entrada na sala é fixa. O jogador não escolhe quem entra, só quem recebe.
- Adiar e depois deixar de fora custa caro. Isso é coerente, mas pode surpreender.

## PR 3: duques com voz e falas que variam
Detalhes em `docs/systems/personagens.md` §8.
- O Duque Vhalmar escreve carta enquanto está fora e, na corte, pede o comando de Rhovan. A Dama Vaelmont pede o sobrinho no Conselho. As duas escolhas mexem com outras pessoas (Ulric, o Pardal, as outras casas) e entram na Crônica.
- Mais falas por humor, sem repetir em seguida. Quem fica de fora cobra de 3 jeitos, e a rede dos de baixo do jeito dela.
- Consertos achados jogando: "Soube por o Meia-Orelha"; nome com título sem artigo; o tesoureiro oferecia o crédito da Liga já aceito (agora a opção apaga); a carta do duque contava como "recebeu o duque no lugar".
- Sorteio à parte para vozes e previsão (ADR-0010): mudar os cartões não muda mais o clima.
- Testes: `tests/duques.test.ts` (6). Dois testes antigos foram ajustados sem mudar regra: um esperava a audiência fora da semana, e o do Pardal media valor absoluto da Dama, que agora pode já ter mágoa de semanas em que ficou de fora; ele passou a medir o efeito da escolha.

## O que está fraco agora (achado jogando um ano)
- **A sala do trono fica vazia em 2 de cada 3 semanas** quando o jogador responde tudo. Há pedidos de menos para a regra de 3 por semana. Próximo PR: pedidos pessoais do elenco.

## Próximos PRs desta sequência
3b. Pedidos pessoais do elenco, para a sala não ficar vazia.
4. "Enquanto você estava fora".
5. A carta do rei antigo em doses.
