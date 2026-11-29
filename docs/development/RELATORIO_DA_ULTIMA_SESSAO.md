# Relatório da última sessão

**29/11/2026 · Thread de direção de arte** · branch `claude/comodos-reagem`

## Pedido
Com o Tales fora, o coordenador pediu para seguir: fazer os cômodos reagirem ao reino (cofre, antessala) e corrigir os pontos fracos listados na sessão anterior.

## O que foi feito
- **Tesouraria reage ao cofre** (PROPOSTA): três camadas tiram o ouro dos sacos, dos baús e do baú grande conforme as coroas caem abaixo de 120 mil, 60 mil e 20 mil. As camadas são geradas por `tools/arte/camadas.py` a partir da pintura original.
- **Tela do Tesouro mais cheia:** livro do mês com o que entrou e o que saiu (lido do Fio do tesouro; cada linha abre o Fio) e o cofre mês a mês em barras. O celeiro agora diz "sacas".
- **Retratos das audiências** voltaram a ter chapéu: elmo (soldado), chapéu (mercador), capuz verde-cinza (camponês e espião), gorro (tesoureiro e intendente), diadema (nobre) e tonsura (clérigo).
- **Mapa:** só a capital mostra o nome da cidade; as províncias continuam com nome e estado. Acabou a sobreposição de nomes.

## Testes
- `npm test`: 44 testes passam.
- Auditoria 390x844 sem nenhum aviso; teste do macaco com sementes 7, 21 e 99 sem erros.

## O que ainda não está bom
- **Antessala do trono não reage** à fila de audiências. As figuras da fila estão pintadas em cima do tapete e do chão iluminado pela lua; apagá-las sem deixar mancha não ficou bom. O caminho certo é repintar o cômodo sem a fila e pôr as pessoas como camadas. Por ora o texto "Mais N pessoas esperam na antessala" cobre a informação.
- A tonsura do clérigo é discreta quando o cabelo é longo.
- A tesouraria começa já no nível 1 (o reino começa com ~61 mil coroas). Pode ser o certo para um reino endividado; os limites são PROPOSTA.
- Pergunta em aberto com o Tales: o que ele quis dizer com "interiores no castelo".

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

## PR 5: as cartas do rei antigo em doses
A Tia Brásia entrega 4 cartas de Teodoro, uma por vez. O motivo da escolha (veneno, os Vaelmont na mira, a dívida do tesoureiro, "procure quem ganhou com a minha morte") é PROPOSTA e está num card para o Tales. Detalhes em `docs/systems/personagens.md` §11. Testes: `tests/cartas.test.ts` (4).
Consertos achados jogando: o cartão dizia "Tia Brásia, a Tia Brásia", e a fala cobrava uma semana enquanto o "Lembra" mostrava outra (agora mostram a mesma; teste novo em `tests/duques.test.ts`).

## PR 6: pedidos que nascem do estado do mundo
Povo descontente, pão caro, guarnição desanimada, dívida, mês no vermelho e casa ofendida, sempre com os números e a causa do momento. No segundo ano, as semanas sem ninguém na sala caíram de cerca de 50% para cerca de 15%. Detalhes em `docs/systems/personagens.md` §12. Testes: `tests/mundo.test.ts` (3).

Consertos achados jogando um ano de novo:
- A cobrança "da última vez o senhor ficou do lado de…" aparecia meses depois. Agora só vale por 3 semanas; depois, a mágoa fica no humor e no "Lembra".
- Quem já tinha se apresentado repetia a apresentação. Agora entra direto no assunto, e quem já disse todas as falas do humor fica calado em vez de repetir.
- O "Lembra" do cartão mudava se a pessoa ficasse de fora de novo e deixava de combinar com a fala. Agora o cartão guarda a lembrança com que a pessoa chegou.
- Quem vai embora (Ulric aceita a dispensa, Isaura ou a Tia Brásia saem) agora vai mesmo: não pede mais nada pessoal, os assuntos do reino chegam por alguém sem nome, e as cartas de Teodoro passam a vir pela Muda.

## O que está fraco agora
- ~~Cerca de 40% das falas de abertura eram cobrança~~ Resolvido no PR seguinte: a cobrança pelo nome agora exige a segunda vez de fora (ou mágoa anterior) e tem pausa de 42 dias. Caiu para ~15% (sementes 3, 4, 7 e 11). Na primeira vez, a mágoa aparece no "Lembra" e às vezes numa frase neutra de volta.
- Com gente indo embora, as semanas vazias no segundo ano sobem para cerca de 20% a 25%.
- Em Dornhelm e Caldris, quem traz o pedido é um mensageiro sem nome.
- Um pedido que fica de fora volta toda semana até ser recebido ("A estrada de Veyra atola" apareceu 4 vezes). É a regra, mas cansa.

## Próximos passos
- A cena do vinho (a Brásia avisa no banquete), ligada às cartas, depois da resposta do Tales sobre o motivo.
