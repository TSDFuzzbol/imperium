# Relatório da última sessão

**29/11/2026 · Thread de direção de arte** · branches `claude/arte-brasoes`, `claude/visual-pixel` e `claude/visual-polimento`

## Pedido do Tales
O Tales escolheu as maquetes isométricas em pixel art. Ele mandou:
- trocar o visual inteiro do jogo;
- deixar o jogador escolher o brasão, com bastante opção;
- deixar o jogo "o mais polido e divertido possível".

## O que foi feito
- **12 brasões** (`src/data/brasoes.ts`, `assets/brasoes/` em 4 tamanhos), separados da pintura dos cômodos. `tools/arte/estandartes.py` deixa os estandartes lisos e o jogo desenha o brasão escolhido por cima.
- **Correções nos cômodos:**
  - a sala de guerra ganhou o mapa real de Eldoria;
  - a flor-de-lis e a cruz saíram;
  - o berço virou camada que só aparece com bebê.
- **Visual inteiro em pixel:**
  - cada tela abre com o seu cômodo, com chamas que tremulam;
  - 6 abas: Salão, Reino, Mesa, Tesouro, Crônica e Quarto;
  - molduras de pixel, botões com sombra dura e Pixelify Sans nos títulos;
  - o terreno do mapa do Reino é desenhado em pixels;
  - retratos em pixel (`src/ui/pixelPortrait.ts`, da thread da criação) no cabeçalho, no Quarto e nas audiências.
- **Tesouro e Quarto** (PROPOSTA): o cofre saiu da Mesa. O soberano, as habilidades e as opções do jogo foram para o Quarto.

## Testes
- `npm test` passa: 44 testes.
- Auditoria em 390x844: sem erros, letra pequena, toque pequeno, contraste baixo ou transbordo.
- Teste do macaco com as sementes 7, 21 e 99: sem erros.

## O que ainda não está bom
- Os retratos das audiências usam o gerador do soberano: perdem chapéus e elmos que os pintados tinham.
- O mapa ainda tem muitos nomes de vila sobrepostos.
- A tela do Tesouro tem pouco conteúdo.
- Os cômodos não mudam com o estado do reino. Por exemplo, o cofre não esvazia quando o tesouro cai.

## Próximo passo sugerido
Cômodos que reagem ao mundo (cofre, celeiro, gente na antessala) e objetos tocáveis nas cenas.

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

## PR 3b: pedidos pessoais e visitas do elenco
Jogando um ano e respondendo tudo, a sala do trono ficava vazia em 2 de cada 3 semanas. Agora há 18 pedidos pessoais e 12 visitas, que nascem da estima ou da mágoa. Detalhes em `docs/systems/personagens.md` §9. Testes: `tests/pedidos.test.ts` (5).

## PR 4: "Enquanto você estava fora"
Ao abrir o jogo, uma folha mostra até 3 pessoas que mudaram o que sentem, cada uma com rosto, o que a corte conta e a decisão que causou a mudança (com link para os Fios). O mundo não anda com o app fechado: esta é a recomendação, e a pergunta está com o Tales. Detalhes em `docs/systems/personagens.md` §10. Testes: `tests/recap.test.ts` (5). Capturas em 390 e 360 conferidas.

## O que está fraco agora
- Do segundo semestre em diante, cerca de metade das semanas ainda fica vazia. Faltam pedidos que nasçam do estado do mundo, com números diferentes a cada vez.
- Um pedido que fica de fora volta toda semana até ser recebido ("A estrada de Veyra atola" apareceu 4 vezes). É a regra, mas cansa.

## Próximos PRs desta sequência
5. A carta do rei antigo em doses.
