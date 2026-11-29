# Relatório da última sessão

**29/11/2026 · Thread "Refazer a criação do soberano"** · branch `claude/project-thread-b0admv`

## Pedido do Tales
"Pode refazer tudo" (a criação do soberano), e depois: "quero jogar, deixe ele o mais polido e divertido possível". A criação antiga era um formulário de 6 passos em cards escuros, com retrato SVG que não combinava com o pixel isométrico.

## O que foi feito
- **Criação em cena** (`src/ui/creation.ts`, `src/ui/creation.css`): o jogo abre no quarto de Teodoro III à noite (maquete nova `assets/cenas/leito.png`, mesmo pipeline e paleta das salas). Cada escolha é uma resposta ao rei: quem você era, por que ele gostava de você, de onde você veio, o que sabe fazer. Teodoro responde a cada escolha com uma fala própria. Ele morre antes do amanhecer (cena escurecida); de manhã vem o espelho (aparência e nome), o arauto no gabinete (12 brasões) e a coroação na sala do trono.
- **Retrato pixel do soberano** (`src/ui/pixelPortrait.ts`): busto 40×48 desenhado por regras, com pele, cabelo, corte (5 para rei, 4 para rainha: solto, trança, coque, curto), barba, rosto, cicatriz, idade (rugas e grisalho), coroa e manto real com arminho.
- **Brasão**: `sovereign.brasao` (save v4, migração 3 → 4 com 'trigo'). O brasão aparece na crônica da coroação.
- Mecânica mantida: ofícios, laços, origem, 6 pontos de habilidade sobre a base, traços.
- `tools/audit.cjs` e `tools/playtest.cjs` passam pela criação nova (o macaco também aperta Voltar e digita nomes estranhos).
## Próximo passo
Tales jogar a criação no celular e dizer o que trocar.

---

_Na mesma data, a thread "Dar gente com memória" entrou com a triagem semanal (PR #9, save v3). Por isso o brasão ficou no save v4._


---

# Thread "Dar gente com memória ao Imperium" · branch `claude/project-thread-89npok`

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
