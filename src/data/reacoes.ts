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
    fala: ['Que os deuses guardem o senhor, Majestade!', 'Eu não esperava tanto. Não vou esquecer.', 'Vão cantar isso na minha terra, Majestade.'],
    gesto: ['Faz uma reverência funda e sai quase correndo.', 'Beija a sua mão antes que os guardas impeçam.', 'Sai rindo pelo corredor.'],
  },
  grato: {
    fala: ['{Obrigado}, Majestade. É mais do que eu tinha.', 'Vou contar lá fora que o rei ouve.', 'É justo, Majestade. Justo.'],
    gesto: ['Faz uma reverência e sai de cabeça erguida.', 'Aperta o chapéu contra o peito e agradece duas vezes.', 'Sai devagar, com alívio no rosto.'],
  },
  contido: {
    fala: ['Entendo, Majestade.', 'Se é o que o senhor diz.', 'Vou esperar, então. De novo.'],
    gesto: ['Faz uma reverência curta, sem sorrir.', 'Sai sem dizer mais nada.', 'Olha para os conselheiros antes de sair.'],
  },
  magoado: {
    fala: ['Fiz uma viagem longa para ouvir isso, Majestade.', 'Vou ter que explicar isso para os meus.', 'Achei que o senhor fosse diferente.'],
    gesto: ['Sai de ombros caídos.', 'Engole o que ia dizer e sai.', 'Sai devagar, olhando para trás uma vez.'],
  },
  furioso: {
    fala: ['Isso não vai ficar assim, Majestade.', 'Lá fora vão saber como o rei trata quem pede.', 'Eu não esqueço uma porta fechada.'],
    gesto: ['Dá as costas antes de ser dispensado.', 'Bate o pé e sai sem reverência.', 'Os guardas precisam acompanhar até a porta.'],
  },
  surpreso: {
    fala: ['Eu vim para brigar, Majestade. Agora não sei o que dizer.', 'Eu me enganei sobre o senhor. Talvez.', 'Isso eu não esperava.'],
    gesto: ['Fica um instante sem saber o que fazer com as mãos.', 'Abre a boca, fecha, e faz uma reverência desajeitada.', 'Sai devagar, pensando.'],
  },
};
