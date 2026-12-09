// Reação na hora (PROPOSTA de 02/12/2026): o Tales pediu "mostrar como a pessoa reagiu depois de alguma ação,
// não apenas responder e esperar, mas já ter um feedback na hora".
// Quando o soberano responde uma audiência, a pessoa reage ali mesmo: uma fala curta e o rosto muda.
// Só dados: as regras ficam em src/engine/systems/reacao.ts.
// Marcas no texto: as mesmas das conversas ({nome}, {menino}, {obrigado}/{Obrigado}); "o senhor" vira "a senhora" para uma rainha.
import type { PersonId } from '../engine/types';

/** Como a pessoa sai da sala. `surpreso`: estava ressentida e o soberano a tratou bem. */
export type TomReacao = 'encantado' | 'grato' | 'contido' | 'magoado' | 'furioso' | 'surpreso';

/** Falas do elenco, na voz de cada um: `boa` quando sai contente, `ma` quando sai magoado. */
export const REACOES: Record<PersonId, { boa: string[]; ma: string[] }> = {
  ulric: {
    boa: ['Soldado não agradece, Majestade. Informa: os homens vão saber disso hoje.', 'Rhovan não esquece quem lembra dela, Majestade.', 'Vou contar essa aos homens. Sem aumentar nada, desta vez.'],
    ma: ['Entendido, Majestade. Vou informar os homens. Eles não vão gostar.', 'Do outro lado do Dorn vão rir disso, Majestade.', 'Soldado não reclama. Mas lembra.'],
  },
  isaura: {
    boa: ['Anotado e somado, Majestade. A conta fecha, para variar.', 'Os números agradecem. Eu também, discretamente.', 'Vou amarrar isso com a fita vermelha. É das boas notícias.'],
    ma: ['Os números não mentem, Majestade. Eles vão mostrar o erro.', 'Anotado. Com a data, para quando perguntarem.', 'Vou refazer as contas. O resultado não vai mudar, mas vou refazer.'],
  },
  teseu: {
    boa: ['Ha! Vento a favor, capitão! Digo, Majestade!', 'Isso é o que eu chamo de maré boa! Altamar vai brindar!', 'Capitão, o senhor sabe navegar. Eu digo isso de pouca gente.'],
    ma: ['O mar não espera ninguém, Majestade. E eu também não vou esperar muito.', 'Calmaria. A pior coisa que pode acontecer a um navio.', 'Vou voltar para o porto. Lá pelo menos o vento responde.'],
  },
  lisandro: {
    boa: ['Ganhei uma aposta com isso, Majestade. Contra mim mesmo.', 'Vou anotar no caderninho: o soberano paga suas dívidas. Raro.', 'Apostava três contra um que o senhor recusava. Feliz em perder.'],
    ma: ['Anotado no caderninho vermelho, Majestade. Na página das perdas.', 'A Liga vai ajustar as apostas sobre o senhor. Para baixo.', 'Eu apostei que o senhor faria isso. Ganhei, e não gostei.'],
  },
  clemencia: {
    boa: ['Que a Ordem o abençoe, Majestade. Hoje, pelo menos.', 'Vou rezar pelo senhor. Uma oração inteira, sem cortes.', 'Um pecado a menos na sua conta, Majestade. Eu conto.'],
    ma: ['Que a Ordem nos perdoe. Ao senhor, principalmente.', 'Vou somar isso aos outros, Majestade. Nos dedos.', 'Rezarei pelo senhor. Vai precisar.'],
  },
  otaviano: {
    boa: ['As contas agradecem, Majestade. E eu, que as faço.', 'Um, dois, três... perdi a conta de contente, Majestade.', 'Teodoro teria feito o mesmo. Talvez um pouco mais devagar.'],
    ma: ['As contas não perdoam ninguém, Majestade. Nem o senhor.', 'Um, dois... comecei de novo. Isso me deixou nervoso.', 'Vou registrar no livro. Com a minha letra mais feia.'],
  },
  brasia: {
    boa: ['Esse é o meu {menino}. Digo, Majestade. Vou fazer um caldo.', 'Coroa não enche barriga, mas isso aí encheu meu coração.', 'Teodoro ia gostar de ver isso. Vou limpar as mãos para não chorar.'],
    ma: ['Coroa não enche barriga, Majestade. Nem a sua, nem a de ninguém.', 'Hum. Vou voltar para a cozinha. Lá as panelas me ouvem.', 'Não foi assim que eu te ensinei, {menino}. Digo, Majestade.'],
  },
  pardal: {
    boa: ['Juro pela minha mãe, Majestade, nunca ninguém fez isso por mim!', 'Vou correr contar pra cozinha! Digo, pra ninguém, Majestade.', 'Obrigadão, Majestade! Tem um pão no meu bolso. Não tem não.'],
    ma: ['Tá bom, Majestade. Juro que tô bem. Pela minha mãe.', 'Eu achei que o senhor era diferente. Mas tudo bem. Tá bom.', 'Vou voltar pros recados. Recado não fica triste.'],
  },
  rosalva: {
    boa: ['(sorri pela primeira vez, e olha para a porta) Eu não disse nada, Majestade.', 'O senhor é bom. Eu não disse isso.', 'Vou lavar as suas roupas com o sabão bom. Ninguém precisa saber.'],
    ma: ['(abaixa os olhos e some pelo corredor) Eu não disse nada, Majestade.', 'Tudo bem. As paredes também não respondem.', 'Eu ouvi. Eu sempre ouço.'],
  },
  bento: {
    boa: ['Desculpe, Majestade, mas... obrigado! Três Moinhos vai saber!', 'Desculpe chorar, Majestade. É o chapéu que aperta.', 'Desculpe, mas eu vou contar para todo mundo. Todo mundo mesmo.'],
    ma: ['Desculpe, Majestade, mas... os moinhos não param de esperar.', 'Desculpe ter vindo, Majestade. Não incomodo mais.', 'Desculpe, mas o que eu digo lá em casa agora?'],
  },
  vhalmar: {
    boa: ['Rhovan lembra, Majestade. Desta vez, do lado bom.', 'Hm. Para um plebeu, o senhor sabe o que deve a uma casa antiga.', 'Trovão vai ganhar um verso sobre isso. É o maior elogio que eu faço.'],
    ma: ['Rhovan lembra, Majestade. Rhovan sempre lembra.', 'Um Rhovar não se ajoelha duas vezes para ouvir não.', 'Eu sabia que não devia ter vindo. Meu pai também não viria.'],
  },
  ysolene: {
    boa: ['Nove gerações, Majestade. Nenhuma foi tão bem tratada.', 'A casa Vaelmont vai lembrar disso. Com carinho, pela primeira vez.', '(fecha o leque devagar) Muito bem, Majestade. Muito bem.'],
    ma: ['Nove gerações, Majestade. Já vimos reis irem embora.', '(aponta com o leque fechado) A casa Vaelmont não esquece.', 'Que pena. Eu tinha começado a gostar do senhor.'],
  },
};

/** Falas de quem não tem voz própria (gente sem nome e personagens criados durante a partida). */
export const REACAO_GERAL: Record<TomReacao, { fala: string[]; gesto: string[] }> = {
  encantado: {
    fala: ['Que os deuses guardem o senhor, Majestade!', 'Eu não esperava tanto. Não vou esquecer.', 'Vão cantar isso na minha terra, Majestade.', 'Vou acender uma vela pelo senhor todo domingo.', 'Minha mãe não vai acreditar quando eu contar.', 'O senhor não sabe o que isso vale lá em casa.', 'Vou dar o seu nome ao próximo bezerro, Majestade. É uma honra, juro.', 'Que o senhor viva cem anos, e mais um pouco.', 'Eu vim com medo e vou embora cantando.', 'Na minha terra, ninguém mais fala mal da coroa. Eu não deixo.', 'Eu sabia! Eu disse a todos que o senhor era dos nossos.', 'Vou contar isso aos meus netos, Majestade, e eles aos deles.'],
    gesto: ['Faz uma reverência funda e sai quase correndo.', 'Beija a sua mão antes que os guardas impeçam.', 'Sai rindo pelo corredor.', 'Esquece o chapéu na antessala e volta correndo para buscar.', 'Sai abraçado ao guarda da porta.', 'Ajoelha, levanta, ajoelha de novo e sai.'],
  },
  grato: {
    fala: ['{Obrigado}, Majestade. É mais do que eu tinha.', 'Vou contar lá fora que o rei ouve.', 'É justo, Majestade. Justo.', 'Isso resolve, Majestade. Não tudo, mas resolve.', 'Deus lhe pague, Majestade. Ou a Ordem, que dá no mesmo.', 'Lá fora vão saber que valeu a viagem.', 'Eu sabia que vinha ao lugar certo.', 'Agradeço em nome de todos os que ficaram em casa.', 'Não é muito, Majestade, mas é o que faltava.', 'Vou voltar mais leve do que vim.', 'Fico lhe devendo uma, e eu pago as minhas.', 'Então ainda tem quem ouça a gente.'],
    gesto: ['Faz uma reverência e sai de cabeça erguida.', 'Aperta o chapéu contra o peito e agradece duas vezes.', 'Sai devagar, com alívio no rosto.', 'Guarda o recibo do escrivão dentro da camisa.', 'Repete a decisão baixinho, para não esquecer no caminho.', 'Faz o sinal da Ordem e sai.'],
  },
  contido: {
    fala: ['Entendo, Majestade.', 'Se é o que o senhor diz.', 'Vou esperar, então. De novo.', 'Está bem. Se não pode, não pode.', 'Eu volto para casa com a resposta, então.', 'Era o que eu temia, mas obrigado por ouvir.', 'Vou dizer lá fora o que o senhor disse. Palavra por palavra.', 'Pelo menos o senhor me olhou nos olhos.', 'Não era o que eu queria. Mas era uma resposta.', 'Se a coroa mudar de ideia, sabe onde me achar.', 'Vou rezar para o senhor estar certo, Majestade.', 'Os meus vão perguntar. Eu vou repetir.'],
    gesto: ['Faz uma reverência curta, sem sorrir.', 'Sai sem dizer mais nada.', 'Olha para os conselheiros antes de sair.', 'Aperta o chapéu nas mãos e sai.', 'Faz que vai dizer alguma coisa, e não diz.', 'Sai devagar, contando os passos até a porta.'],
  },
  magoado: {
    fala: ['Fiz uma viagem longa para ouvir isso, Majestade.', 'Vou ter que explicar isso para os meus.', 'Achei que o senhor fosse diferente.', 'Andei doze dias para isto, Majestade. Doze.', 'Eu pensei que o rei de agora fosse diferente do de antes.', 'Na minha terra, isso vai ser lembrado.', 'Então é assim que a coroa trata quem não tem nome.', 'Lá fora diziam que o senhor era um de nós. Vou ter que corrigir.', 'Tudo bem. A gente se vira, como sempre.', 'Eu não vou chorar aqui, Majestade. Só lá fora.', 'Achei que a porta do castelo era mais larga.', 'Meu pai dizia que rei não escuta pobre. Eu não acreditei.'],
    gesto: ['Sai de ombros caídos.', 'Engole o que ia dizer e sai.', 'Sai devagar, olhando para trás uma vez.', 'Olha para o chão o caminho inteiro até a porta.', 'Esfrega os olhos com a manga e sai.', 'Para na porta, pensa em voltar, e vai embora.'],
  },
  furioso: {
    fala: ['Isso não vai ficar assim, Majestade.', 'Lá fora vão saber como o rei trata quem pede.', 'Eu não esqueço uma porta fechada.', 'A coroa vai se lembrar deste dia, Majestade. Eu garanto.', 'Na minha aldeia, vão rasgar o seu edital.', 'Teodoro, pelo menos, fingia que se importava.', 'Hoje o senhor ganhou um inimigo pequeno. Os pequenos são muitos.', 'Guardem bem a porta, que eu volto. E não volto sozinho.', 'Então a coroa escolheu de que lado está.', 'Vou contar em cada taverna do caminho.', 'Um rei que não ouve não dura, Majestade.', 'Que os céus lhe deem o mesmo que o senhor me deu.'],
    gesto: ['Dá as costas antes de ser dispensado.', 'Bate o pé e sai sem reverência.', 'Os guardas precisam acompanhar até a porta.', 'Cospe no chão antes de sair. O guarda finge que não viu.', 'Joga o chapéu no chão e não volta para pegar.', 'Sai falando alto pelo corredor inteiro.'],
  },
  surpreso: {
    fala: ['Eu vim para brigar, Majestade. Agora não sei o que dizer.', 'Eu me enganei sobre o senhor. Talvez.', 'Isso eu não esperava.', 'Eu tinha um discurso pronto, Majestade. Joguei fora agora.', 'Então era verdade o que diziam do senhor.', 'Vou ter que pensar no que eu vinha pensando.', 'Ninguém lá em casa vai acreditar.', 'Eu esperava tudo, menos isto.', 'Pode repetir, Majestade? Para eu ter certeza.', 'Hum. Talvez a coroa não seja o que eu pensava.', 'O senhor me desarmou, e eu vim armado. De palavras, só.', 'Eu vou embora sem saber se fico bravo ou contente.'],
    gesto: ['Fica um instante sem saber o que fazer com as mãos.', 'Abre a boca, fecha, e faz uma reverência desajeitada.', 'Sai devagar, pensando.', 'Coça a cabeça e ri sozinho.', 'Esquece de fazer reverência e volta para fazer.', 'Fica parado no meio da sala até o guarda tocar o ombro.'],
  },
};
