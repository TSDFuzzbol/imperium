// Prosas da Dama Ysolene Vaelmont (PROPOSTA, 11/12/2026). Mania: aponta com o leque fechado como quem aponta uma espada e
// chama todo mundo pelo nome da casa. Bordão: "Nove gerações, Majestade." Odeia o cravo que toca desde os cinco anos.
// Fofoca sobre outra casa vai entre aspas ou com o nome da casa, para não parecer que fala de si. Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const YSOLENE: Prosa[] = [
  {
    id: 'prosa:ysolene:retrato', quem: 'ysolene', gatilho: 'sempre', cena: 'A Dama Vaelmont para diante de um retrato no corredor e aponta para ele com o leque fechado.',
    abre: 'Este é o meu {trisavô|bisavô|tio-avô}, Majestade. Pintado de perfil porque tinha um olho de vidro. Nove gerações e nenhum Vaelmont foi pintado de frente. Somos uma casa de perfil.',
    respostas: [
      { tom: 'brincar', texto: 'E a senhora, posa de frente ou de perfil?', peso: 3, reage: '"De costas, Majestade. É o meu melhor ângulo." O leque escondeu um sorriso. "Ninguém nunca me perguntou isso."' },
      { tom: 'direto', texto: 'O que aconteceu com o olho dele?', peso: 2, reage: '"Um duelo com a Casa Dorn." Ela abriu o leque. "Ele perdeu o olho. O Dorn perdeu a casa. Nós contamos isso como vitória."' },
      { tom: 'provocar', texto: 'Uma casa de perfil esconde metade do rosto.', peso: 2, reage: 'O leque parou. "Exatamente, Majestade." Ela parecia encantada. "Finalmente alguém de coroa que entende de retratos."', teste: { skill: 'rostos', dc: 9, pesoFalha: -2, falha: '"Esconde a metade feia." Ela fechou o leque. "Sugiro que o senhor encomende o seu de perfil também."' } },
    ],
  },
  {
    id: 'prosa:ysolene:jantar', quem: 'ysolene', gatilho: 'sempre', cena: 'A Dama Vaelmont tem uma lista na mão, escrita com letra perfeita.',
    abre: 'O lugar à mesa diz tudo, Majestade. Ontem a Casa {Merrow|Dorn|Avarenne} sentou à direita do sal. À direita do sal! Em nove gerações nunca vi tal coisa. Quem fez a mesa merece a forca.',
    respostas: [
      { tom: 'brincar', texto: 'Fui eu. Achei que o sal precisava de companhia.', peso: 2, reage: 'Ela fechou o leque, devagar. "O senhor." Uma pausa longa. "Então o sal está perdoado. O senhor, não. Ainda."' },
      { tom: 'direto', texto: 'Ensine o mordomo a fazer a mesa direito.', peso: 3, reage: '"Ensinarei." Ela sorriu como uma professora cruel. "Ele vai chorar. Mas vai aprender."' },
      { tom: 'acolher', texto: 'Na próxima, a senhora faz a mesa.', peso: 3, reage: 'Pela primeira vez, ela não teve resposta pronta. "Eu?" O leque abriu e fechou. "Aceito. E o senhor vai sentar onde eu mandar."' },
    ],
  },
  {
    id: 'prosa:ysolene:cravo', quem: 'ysolene', gatilho: 'sempre', cena: 'Ouve-se o cravo no salão. A Dama Vaelmont toca com cara de quem lava louça.',
    abre: 'Pediram uma peça. {A sonata da primavera|A marcha dos Vaelmont|Aquela que Teodoro adorava}. Eu toquei {dezessete|vinte e três|trinta} vezes este ano. Se pedirem de novo, Majestade, eu juro que toco com os cotovelos.',
    respostas: [
      { tom: 'brincar', texto: 'Toca com os cotovelos. Eu quero ouvir.', peso: 4, reage: 'Ela tocou. Com os cotovelos. Foi horrível e foi a melhor coisa que a corte ouviu em meses. Ela saiu rindo de verdade, com o cabelo desarrumado.' },
      { tom: 'acolher', texto: 'Ninguém vai pedir de novo. Ordem minha.', peso: 3, reage: '"O senhor faria isso por mim?" Ela fechou o cravo com cuidado. "Nove gerações, e nenhum rei proibiu uma música."' },
      { tom: 'direto', texto: 'Por que não toca outra coisa?', peso: 2, reage: '"Porque esta minha mãe tocava." Ela respondeu sem pensar, e se arrependeu. Abanou o leque. "Esqueça que eu disse isso."' },
    ],
  },
  {
    id: 'prosa:ysolene:fofoca', quem: 'ysolene', gatilho: 'sempre', cena: 'A Dama Vaelmont se aproxima com o leque aberto na frente da boca.',
    abre: 'Fiquei sabendo, Majestade, que "a Casa de Veyr {vendeu a prata da avó|deve ao alfaiate desde a primavera|está casando a filha com um mercador}". Eu não espalho, claro. Só conto ao senhor. E a umas poucas pessoas.',
    respostas: [
      { tom: 'provocar', texto: 'E o que falam da Casa Vaelmont?', peso: 2, reage: 'O leque parou. "Nada que seja verdade." Ela pensou. "Nada que seja provado." Mudou de assunto com uma elegância que você admirou.' },
      { tom: 'direto', texto: 'Fofoca não é assunto de rei.', peso: -1, reage: '"Fofoca é o único assunto de rei, Majestade. O resto é contabilidade." Ela se afastou, sem pressa, ofendida.' },
      { tom: 'brincar', texto: 'Quantas são as "poucas pessoas"?', peso: 3, reage: '"Onze." Ela respondeu rápido demais. Depois riu, por trás do leque. "Doze, contando o senhor. É pouco, para nove gerações."' },
    ],
  },
  {
    id: 'prosa:ysolene:sobrinha', quem: 'ysolene', gatilho: 'sempre', cena: 'A Dama Vaelmont tem uma carta aberta e uma ruga entre as sobrancelhas.',
    abre: 'Minha {sobrinha|prima|afilhada} fugiu com um músico, Majestade. Um tocador de alaúde. Nove gerações de casamentos certos, e ela foge com um alaúde. A casa quer que eu traga a menina de volta.',
    respostas: [
      { tom: 'acolher', texto: 'E a senhora, quer trazer de volta?', peso: 4, reage: 'Ela ficou muito tempo calada. "Eu queria ter fugido com um alaúde." O leque tremeu. "Não diga a ninguém. Nem a mim."' },
      { tom: 'direto', texto: 'Eu mando os guardas buscar, se a senhora pedir.', peso: 1, reage: '"Não peço." Ela dobrou a carta. "Ainda não. Deixe a menina aprender o que custa um alaúde."' },
      { tom: 'brincar', texto: 'Um alaúde é melhor que um cravo, pelo menos.', peso: 3, reage: 'Ela riu, alto, e tapou a boca com o leque, horrorizada consigo mesma. "Bem melhor, Majestade. Bem melhor."' },
    ],
  },
  {
    id: 'prosa:ysolene:verao', quem: 'ysolene', gatilho: 'verao', cena: 'A Dama Vaelmont abana o leque de verdade, pela primeira vez, e com raiva.',
    abre: 'Este calor é uma ofensa pessoal, Majestade. As casas antigas vão para o campo no verão. Os Vaelmont ficam, porque alguém tem que vigiar o senhor. Espero que valha o suor.',
    respostas: [
      { tom: 'brincar', texto: 'Estou fazendo o possível para ser interessante.', peso: 3, reage: '"Esforço notado." Ela abanou mais devagar. "O senhor quase vale o suor. Quase."' },
      { tom: 'acolher', texto: 'Vá para o campo. Eu prometo não fazer nada.', peso: 1, reage: '"É exatamente isso que me preocupa, Majestade." Mas ela pensou. "Uma semana. E deixo três olhos no castelo."' },
      { tom: 'provocar', texto: 'Ninguém pediu que a senhora ficasse.', peso: -1, reage: '"Não. Ninguém pede aos Vaelmont. Os Vaelmont ficam." O leque estalou. "Nove gerações, Majestade."' },
    ],
  },
  {
    id: 'prosa:ysolene:outono', quem: 'ysolene', gatilho: 'outono', cena: 'A Dama Vaelmont veste uma capa cor de vinho. Cada folha que cai parece combinar com ela.',
    abre: 'Época de caça, Majestade. As casas vão à floresta matar veado e fechar acordo. O senhor caça? Não? Então o senhor perde metade dos acordos do ano. A outra metade se faz nos bailes.',
    respostas: [
      { tom: 'direto', texto: 'Então me leve à caçada. Eu aprendo.', peso: 3, reage: '"Levo." Ela sorriu como quem pega uma presa. "E o senhor vai errar todos os tiros. É ótimo: casa nenhuma confia em coroa que acerta tudo."' },
      { tom: 'brincar', texto: 'Eu caçava ratos na despensa. Serve?', peso: 2, reage: '"Ratos." O leque ficou parado no ar. "Não conte isso à Casa Dorn. Ou conte. Vão achar que é piada, e rir. Riso também fecha acordo."' },
      { tom: 'acolher', texto: 'Prefiro os bailes. Me ensina a dançar?', peso: 3, reage: '"Ensinar a coroa a dançar." Ela fingiu desgosto. "Amanhã, às seis. Não chegue às seis e um."' },
    ],
  },
  {
    id: 'prosa:ysolene:cargo', quem: 'ysolene', gatilho: 'cargo', cena: 'A Dama Vaelmont tem tinta nos dedos, o que nunca acontece.',
    abre: 'Ser {cargo} dá trabalho, Majestade. Eu escrevo cartas até tarde. Minha mãe teria vergonha: dama não trabalha. Mas eu confesso. Estou gostando.',
    respostas: [
      { tom: 'acolher', texto: 'O reino agradece o trabalho, Dama Vaelmont.', peso: 3, reage: '"O reino." Ela olhou a tinta nos dedos com algum orgulho. "Nove gerações e eu sou a primeira a sujar as mãos. Que escândalo."' },
      { tom: 'brincar', texto: 'Escândalo: uma Vaelmont que trabalha.', peso: 3, reage: '"Não espalhe." O leque cobriu um sorriso. "Já basta a Casa Merrow comentar que eu acordo cedo."' },
      { tom: 'direto', texto: 'O que a senhora mudaria primeiro, se pudesse?', peso: 2, reage: 'Ela respondeu na hora, com uma lista. Três coisas sensatas e uma que só beneficia os Vaelmont. Você reparou. Ela viu que você reparou.' },
    ],
  },
  {
    id: 'prosa:ysolene:trama', quem: 'ysolene', gatilho: 'trama', cena: 'A Dama Vaelmont fecha o leque e, sem ele na frente, parece mais velha e mais séria.',
    abre: 'Alguém nesta corte está se mexendo, Majestade. Eu conheço o silêncio de quem planeja. Minha avó planejava assim. Não sei quem. Ainda. Só aviso porque os Vaelmont preferem a coroa que conhecem.',
    respostas: [
      { tom: 'direto', texto: 'O que a senhora viu, exatamente?', peso: 2, reage: '"Cadeiras vazias em jantares cheios. Cartas que chegam sem selo." Ela bateu o leque na palma. "Isso é tudo. Por enquanto."' },
      { tom: 'provocar', texto: 'E se for a senhora planejando?', peso: 2, reage: 'Ela riu, devagar. "Se fosse eu, Majestade, o senhor já estaria à direita do sal." O leque abriu. "Não sou eu. Desta vez."', teste: { skill: 'rostos', dc: 10, pesoFalha: -3, falha: '"Que deselegante." Ela saiu sem fazer a reverência. A corte inteira viu.' } },
      { tom: 'acolher', texto: '{Obrigado} por avisar. Não vou esquecer.', peso: 3, reage: '"Ninguém esquece um favor dos Vaelmont, Majestade." Ela sorriu. "Nós garantimos isso."' },
    ],
  },
  {
    id: 'prosa:ysolene:casado', quem: 'ysolene', gatilho: 'casado', cena: 'A Dama Vaelmont observa {conjuge} do outro lado do salão, com o leque parado.',
    abre: 'Seu casamento está {aprovado|tolerado|em observação} pela corte, Majestade. Não por mim. Eu não aprovo nada. Mas a Casa Dorn parou de apostar que acaba antes do inverno. Isso é um elogio.',
    respostas: [
      { tom: 'brincar', texto: 'E a senhora apostou quanto?', peso: 3, reage: '"Nada. Os Vaelmont não apostam." Ela fez uma pausa. "Eu disse ao Quell que duraria. Ele anotou. Considere isso a minha aposta."' },
      { tom: 'direto', texto: 'O que falta para a senhora aprovar?', peso: 2, reage: '"Que use verde às quintas." Ela disse muito séria. Você nunca vai saber se era piada.' },
      { tom: 'acolher', texto: 'Ajude {conjuge} com as casas, Dama.', peso: 3, reage: 'Ela pensou como quem calcula uma dívida. "Um chá. Uma vez por mês. E eu escolho o chá." Pela primeira vez, pareceu um sim.' },
    ],
  },
  {
    id: 'prosa:ysolene:magoado', quem: 'ysolene', gatilho: 'magoado', cena: 'A Dama Vaelmont fica de pé, longe, com o leque fechado apontado para o chão.',
    abre: 'A Casa Vaelmont não esquece, Majestade: {lembra}. Nove gerações guardam rancor com cuidado, como prata. Eu vim porque fui chamada. Só por isso.',
    respostas: [
      { tom: 'acolher', texto: 'Diga o que a casa precisa para esquecer.', peso: 2, reage: '"Esquecer, não. Perdoar, talvez." Ela pensou. "Um gesto. Em público. Os Vaelmont foram feridos em público." E saiu, deixando a conta aberta.' },
      { tom: 'provocar', texto: 'Prata também escurece, se ficar guardada.', peso: 1, reage: 'O leque subiu, devagar. "Que frase bonita." Ela quase sorriu. "Vou pensar nela. Não no senhor. Na frase."', teste: { skill: 'lingua', dc: 10, pesoFalha: -3, falha: '"Prata se limpa, Majestade. Rancor, não." Ela saiu.' } },
      { tom: 'direto', texto: 'Fiz o que era certo para o reino.', peso: -1, reage: '"Para o reino." Ela repetiu como quem examina uma moeda falsa. "Os Vaelmont também são o reino, Majestade. Há mais tempo que o senhor."' },
    ],
  },
  {
    id: 'prosa:ysolene:veterano', quem: 'ysolene', gatilho: 'veterano', cena: 'A Dama Vaelmont aparece sem ser anunciada e se senta. Ela nunca se senta antes do soberano.',
    abre: 'Um ano e tanto, Majestade. A corte apostava que o senhor não passaria de um inverno. O senhor passou de vários. Eu vim admitir uma coisa, uma vez só: eu errei. Não repita.',
    respostas: [
      { tom: 'brincar', texto: 'Posso pôr isso num quadro?', peso: 3, reage: '"De perfil, se for pôr." Ela abriu o leque. "Para ninguém ver a minha cara admitindo."' },
      { tom: 'acolher', texto: 'A senhora me ensinou boa parte do caminho.', peso: 4, reage: 'Ela fechou o leque e ficou com ele parado no colo. "Ensinei." Disse baixo. "Nove gerações, e nenhum rei disse isso a uma Vaelmont."' },
      { tom: 'provocar', texto: 'Eu sabia que a senhora ia errar.', peso: 1, reage: '"Mentira." Ela se levantou, satisfeita. "Mas mentira bem dita. O senhor aprendeu alguma coisa, afinal."' },
    ],
  },
  {
    id: 'prosa:ysolene:comeco', quem: 'ysolene', gatilho: 'comeco', cena: 'A Dama Vaelmont entrega um pergaminho enrolado, amarrado com fita azul.',
    abre: 'A lista das casas, Majestade. Quem odeia quem, quem deve a quem, quem dormiu com quem. Teodoro tinha uma igual. Não pergunte como eu sei disso. Leia antes do primeiro baile.',
    respostas: [
      { tom: 'direto', texto: 'O que a senhora quer em troca?', peso: 2, reage: '"Que o senhor lembre quem entregou." Ela soltou a fita. "Só isso. Por enquanto. Os Vaelmont cobram devagar."' },
      { tom: 'acolher', texto: 'É o presente mais útil que já ganhei.', peso: 3, reage: '"Útil." Ela pareceu gostar da palavra. "Os presentes bonitos a corte já deu. Os úteis, só eu."' },
      { tom: 'provocar', texto: 'O nome da senhora está na lista?', peso: 2, reage: '"Em todas as colunas, Majestade." O leque abriu. "Uma dama de nove gerações não fica de fora de nada."' },
    ],
  },
  {
    id: 'prosa:ysolene:fome', quem: 'ysolene', gatilho: 'fome', cena: 'A Dama Vaelmont olha pela janela, para a estrada de {prov}, e não abana o leque.',
    abre: 'Os criados que vêm de {prov} trazem a fome na cara, Majestade. Minha avó dizia que fome no campo vira faca na cidade em três meses. Ela errou uma vez. Foi em dois.',
    respostas: [
      { tom: 'direto', texto: 'O que as casas antigas faziam numa hora dessas?', peso: 2, reage: '"Abriam um celeiro, com muito barulho, e fechavam dois, em silêncio." Ela fechou o leque. "Não recomendo. Mas era o que faziam."' },
      { tom: 'acolher', texto: 'A senhora está preocupada de verdade.', peso: 3, reage: 'Ela não negou. "As facas da cidade começam pelas casas antigas, Majestade. Nós somos as mais fáceis de achar."' },
      { tom: 'provocar', texto: 'Então os celeiros Vaelmont podem abrir primeiro.', peso: 1, reage: '"Podem." O leque bateu na palma, uma vez. "Se o celeiro real abrir antes. Nove gerações não abrem a porta sozinhas."' },
    ],
  },
];
