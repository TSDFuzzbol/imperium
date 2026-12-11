// Prosas da Rosalva, a lavadeira que ouve tudo (PROPOSTA, 11/12/2026). Mania: fala tão baixo que é preciso se inclinar,
// olha para a porta antes de cada frase e cheira a sabão de cinza. Bordão: "Eu não disse nada, Majestade."
// A filha dela, a Nina, canta. Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const ROSALVA: Prosa[] = [
  {
    id: 'prosa:rosalva:mancha', quem: 'rosalva', gatilho: 'sempre', cena: 'Rosalva olha para a porta e estende uma camisa branca manchada.',
    abre: 'É do Lorde Merrow, Majestade. Ele disse que passou a noite rezando na capela. A mancha é de {vinho|graxa|terra vermelha}. Capela não tem disso. Eu não disse nada.',
    respostas: [
      { tom: 'direto', texto: 'E onde você acha que ele estava?', peso: 3, reage: 'Ela pensou um pouco, sempre de olho na porta. Disse um lugar. Você não vai repetir. Mas explica muita coisa sobre o Lorde Merrow.' },
      { tom: 'brincar', texto: 'Talvez a capela dele seja diferente.', peso: 2, reage: 'Rosalva tapou a boca com a mão molhada para não rir alto. "Bem diferente, Majestade." Dobrou a camisa com a mancha para dentro.' },
      { tom: 'acolher', texto: 'Você não precisa me contar essas coisas.', peso: 1, reage: '"Eu sei." Ela olhou para a porta. "Mas se eu não conto a ninguém, fica tudo aqui." Bateu de leve no próprio peito.' },
    ],
  },
  {
    id: 'prosa:rosalva:rio', quem: 'rosalva', gatilho: 'sempre', cena: 'Rosalva tem as mãos rachadas de água fria. Esconde atrás do avental.',
    abre: 'No rio, as lavadeiras da cidade falam do castelo, Majestade. Falam do senhor. Hoje disseram que {o senhor dorme de botas|o senhor fala com o cavalo|o senhor come de pé, como soldado}. Eu não disse se é verdade.',
    respostas: [
      { tom: 'brincar', texto: 'É verdade. Mas só às terças.', peso: 3, reage: 'Ela riu sem som, os ombros sacudindo. "Vou dizer que só às terças." Agora o rio inteiro sabe. E acredita.' },
      { tom: 'direto', texto: 'E o que mais falam do castelo?', peso: 3, reage: 'Ela contou, baixinho, três boatos. Dois eram mentira. O terceiro, você não sabia, e era verdade. Ela viu na sua cara qual era.' },
      { tom: 'acolher', texto: 'Mostra as mãos, Rosalva.', peso: 3, reage: 'Ela hesitou. Mostrou. Você mandou buscar banha de carneiro na cozinha. Ela passou nas mãos devagar, como se fosse um luxo, e era.' },
    ],
  },
  {
    id: 'prosa:rosalva:nina-letra', quem: 'rosalva', gatilho: 'sempre', cena: 'Rosalva traz um pedaço de pano com uma letra bordada torta.',
    abre: 'A Nina bordou, Majestade. É um {R|N|E}. Ela queria bordar o seu nome, mas só sabe essa letra. Disse que o resto o senhor completa. Eu não disse nada.',
    respostas: [
      { tom: 'acolher', texto: 'Diz para ela que eu completo, sim.', peso: 4, reage: 'Na semana seguinte veio outro pano, com duas letras. Depois três. A Nina está aprendendo o alfabeto inteiro só para bordar o seu nome.' },
      { tom: 'direto', texto: 'Quem está ensinando a Nina a bordar?', peso: 2, reage: '"Ninguém. Ela olha as damas pela janela." Rosalva olhou a porta. "Ela olha tudo. Puxou a mim."' },
      { tom: 'brincar', texto: 'É o bordado mais bonito do castelo.', peso: 3, reage: '"Mais que o da Dama Vaelmont?" Você assentiu. Rosalva guardou o pano no peito. "Vou contar a ela. Exatamente assim."' },
    ],
  },
  {
    id: 'prosa:rosalva:criada-nova', quem: 'rosalva', gatilho: 'sempre', cena: 'Rosalva olha para a porta três vezes. Três é muito, até para ela.',
    abre: 'Tem uma criada nova, Majestade. {Veio de Merovan|Disse que veio do porto|Não diz de onde veio}. Ela não sabe torcer pano. Toda lavadeira sabe torcer pano. Ela não é lavadeira. Eu não disse nada.',
    respostas: [
      { tom: 'direto', texto: 'Fica de olho nela e me conta.', peso: 3, reage: 'Ela assentiu, uma vez só. Nos dias seguintes, a criada nova não deu um passo sem que um cesto de roupa estivesse por perto.' },
      { tom: 'acolher', texto: 'Talvez ela só precise do trabalho. Ensina a torcer.', peso: 2, reage: 'Rosalva ensinou. A moça aprendeu depressa, e chorou no fim. Tinha fugido de um marido. Rosalva guardou o segredo, e agora você também.' },
      { tom: 'brincar', texto: 'Uma espiã que não sabe torcer pano. Que vergonha.', peso: 2, reage: '"Espiã ruim." Rosalva quase sorriu. "As boas sabem torcer." Olhou para as próprias mãos de um jeito que você não entendeu.' },
    ],
  },
  {
    id: 'prosa:rosalva:primavera', quem: 'rosalva', gatilho: 'primavera', cena: 'Os varais do pátio estão cheios. Rosalva tem pétalas de flor no cabelo, sem saber.',
    abre: 'Na primavera os nobres trocam a roupa de lã pela de linho, Majestade. Eu sei quem engordou no inverno. {Três casas|Quase todas as casas|Metade do Conselho}. Eu não disse nada.',
    respostas: [
      { tom: 'brincar', texto: 'E eu? Engordei também?', peso: 3, reage: 'Ela olhou você de cima a baixo, séria. "Um pouco, Majestade. A Tia Brásia." Depois riu, o riso sem som dela, até as pétalas caírem.' },
      { tom: 'acolher', texto: 'Tem flor no seu cabelo, Rosalva.', peso: 3, reage: 'Ela passou a mão, assustada. Achou a pétala. Ficou olhando para ela um tempo. Guardou no bolso do avental, em vez de jogar fora.' },
      { tom: 'direto', texto: 'Quem engordou e diz que a colheita foi ruim?', peso: 2, reage: 'Ela disse um nome. Uma casa que pediu menos imposto por causa da colheita. As camisas dizem outra coisa.' },
    ],
  },
  {
    id: 'prosa:rosalva:inverno', quem: 'rosalva', gatilho: 'inverno', cena: 'Rosalva lava roupa com água que solta fumaça de tão fria. A boca dela está roxa.',
    abre: 'O rio congelou na beira, Majestade. A gente quebra o gelo com o batedor. A Nina quer vir ajudar. Eu não deixo. Ela tosse. Eu não disse nada. Só estou dizendo.',
    respostas: [
      { tom: 'acolher', texto: 'Lave na cozinha da Brásia, com água quente.', peso: 4, reage: 'Brásia resmungou por um dia. No segundo, já tinha arrumado um canto e uma panela só para a água das lavadeiras. A Nina veio junto, e ficou perto do fogo.' },
      { tom: 'direto', texto: 'O físico vai ver a tosse da Nina.', peso: 4, reage: 'Rosalva levantou o rosto, e falou alto pela primeira vez no ano: "Hoje?" Depois baixou a voz de novo. "Hoje, Majestade?"' },
      { tom: 'brincar', texto: 'O rio também precisa de capa.', peso: 0, reage: 'Ela não riu. "O rio aguenta, Majestade. A gente que não." Continuou batendo a roupa no gelo.' },
    ],
  },
  {
    id: 'prosa:rosalva:trama', quem: 'rosalva', gatilho: 'trama', cena: 'Rosalva fecha a porta, encosta as costas nela, e só então fala.',
    abre: 'Tem um manto que volta da lavanderia toda semana com o forro descosturado e costurado de novo, Majestade. Alguém esconde papel ali. Eu não sei de quem é. Ainda. Eu não disse nada.',
    respostas: [
      { tom: 'direto', texto: 'Na próxima vez, abre o forro e me traz o papel.', peso: 3, reage: 'Ela olhou para você muito tempo. "Se me pegarem, eu sumo, Majestade." Assentiu mesmo assim. Saiu sem olhar a porta. Já estava olhando o futuro.' },
      { tom: 'acolher', texto: 'Não arrisque. Só me diga de quem é o manto.', peso: 2, reage: '"Vou descobrir pelo cheiro." Ela disse isso sem sorrir. Você não sabe se era brincadeira.' },
      { tom: 'brincar', texto: 'Talvez seja só uma carta de amor.', peso: 0, reage: '"Carta de amor não precisa de forro, Majestade." Ela abriu a porta. "Precisa de coragem. Isso aí é medo."' },
    ],
  },
  {
    id: 'prosa:rosalva:crise', quem: 'rosalva', gatilho: 'crise', cena: 'Rosalva tem o cesto vazio no braço. Hoje não veio lavar. Veio falar.',
    abre: 'As mulheres do rio estão com medo, Majestade. Falam do que está acontecendo no reino e baixam a voz, como eu. Ninguém nunca baixou a voz no rio. Eu não disse nada. Mas elas disseram.',
    respostas: [
      { tom: 'direto', texto: 'Do que elas têm mais medo?', peso: 3, reage: 'Ela contou: não do problema em si, mas de que o castelo não saiba, ou não ligue. "Eu disse que o senhor sabe." Olhou a porta. "Sabe, né?"' },
      { tom: 'acolher', texto: 'Diz a elas que a coroa está cuidando disso.', peso: 2, reage: '"Vou dizer." Ela ajeitou o cesto vazio. "Mas elas só acreditam no que veem, Majestade. Lavadeira é assim."' },
      { tom: 'provocar', texto: 'Lavadeira com medo lava mais rápido.', peso: -3, reage: 'Rosalva ficou imóvel. Depois saiu sem olhar a porta. Os lençóis daquela semana vieram ásperos, como se lavados com raiva.' },
    ],
  },
  {
    id: 'prosa:rosalva:filho', quem: 'rosalva', gatilho: 'filho', cena: 'Rosalva dobra paninhos de criança, cada um num quadrado perfeito.',
    abre: 'Os paninhos de {filho} cheiram a lavanda, Majestade. Eu ponho um raminho em cada um. A ama de leite diz que é bobagem. Mas a criança dorme melhor. Eu não disse nada.',
    respostas: [
      { tom: 'acolher', texto: 'Continua pondo a lavanda. Ordem minha.', peso: 4, reage: '"Ordem da coroa." Ela repetiu baixinho, saboreando. Passou na frente da ama de leite na saída, sem olhar a porta.' },
      { tom: 'brincar', texto: 'Põe um raminho nos meus lençóis também.', peso: 3, reage: '"Já ponho, Majestade." Ela olhou para você, surpresa. "Faz um ano. O senhor nunca notou?"' },
      { tom: 'direto', texto: 'O que mais você notou na criança?', peso: 2, reage: 'Ela pensou. "Chora quando o senhor sai do quarto. Para quando o senhor volta." Dobrou mais um paninho. "Eu não disse nada."' },
    ],
  },
  {
    id: 'prosa:rosalva:grato', quem: 'rosalva', gatilho: 'grato', cena: 'Rosalva deixa na mesa um sabão de cinza embrulhado em pano, com uma fita.',
    abre: 'É o melhor que eu sei fazer, Majestade. Para o senhor. Porque {lembra}. A Nina ajudou a amarrar a fita. Eu não disse nada. Mas queria dizer isso.',
    respostas: [
      { tom: 'acolher', texto: 'Vou usar todo dia. {Obrigado}, Rosalva.', peso: 4, reage: 'Ela fez que sim, rápido, e saiu antes que você visse o rosto dela. No corredor, ouviu-se uma risada baixinha. A Nina estava esperando.' },
      { tom: 'brincar', texto: 'Agora vou cheirar a lavadeira, como você.', peso: 3, reage: '"É o melhor cheiro do castelo, Majestade." Ela disse isso com orgulho, alto. Depois olhou a porta, envergonhada da própria voz.' },
      { tom: 'direto', texto: 'E o remédio da Nina, está dando?', peso: 3, reage: '"Está." Ela contou nos dedos. "Faltam dois meses." Depois: "Um e meio, se eu lavar mais." Você anotou de cabeça.' },
    ],
  },
  {
    id: 'prosa:rosalva:forasteiro', quem: 'rosalva', gatilho: 'forasteiro', cena: 'Rosalva traz uma roupa de tecido estranho, de corte estrangeiro.',
    abre: 'É de {forasteiro}, Majestade. As roupas dessa gente contam muito. Esta tem bolso escondido. Vazio. Eu olhei. Bolso escondido vazio é de quem tirou antes de mandar lavar. Eu não disse nada.',
    respostas: [
      { tom: 'direto', texto: 'Então essa pessoa sabe que você olha.', peso: 3, reage: 'Rosalva ficou muito quieta. "Sabe." Ela dobrou a roupa. "Agora eu também sei que sabe. Estamos quites."' },
      { tom: 'acolher', texto: 'Talvez seja só gente cuidadosa.', peso: 1, reage: '"Gente cuidadosa." Ela repetiu sem acreditar. "Na terra dela, talvez. Aqui é diferente."' },
      { tom: 'brincar', texto: 'Na próxima, costura o bolso fechado.', peso: 2, reage: 'Ela sorriu de canto, um sorriso de lavadeira. "Já costurei, Majestade. Com linha da cor errada. Para ver se reclamam."' },
    ],
  },
  {
    id: 'prosa:rosalva:comeco', quem: 'rosalva', gatilho: 'comeco', cena: 'Rosalva passa no corredor com o cesto e para. Olha a porta. Olha você.',
    abre: 'O senhor lavou a própria camisa ontem, Majestade. Eu vi a bacia. Gente de coroa não lava camisa. Mas eu entendi. É costume de antes. Eu não disse nada a ninguém.',
    respostas: [
      { tom: 'acolher', texto: 'É costume. Não quero perder.', peso: 3, reage: 'Ela assentiu devagar. Na semana seguinte, a bacia estava no seu quarto, cheia, com um sabão de cinza do lado. Sem bilhete.' },
      { tom: 'brincar', texto: 'Ficou mal lavada, não ficou?', peso: 3, reage: '"Ficou." Ela nem hesitou. "A gola. Tem que esfregar a gola primeiro." Ensinou ali mesmo, no corredor, baixinho.' },
      { tom: 'direto', texto: 'Não conte mesmo. A corte ia rir.', peso: 1, reage: '"Não conto." Ela ajeitou o cesto. "Mas a corte devia era aprender, Majestade."' },
    ],
  },
];
