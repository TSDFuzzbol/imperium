// Prosas do Duque Vhalmar Rhovar (PROPOSTA, 11/12/2026). Mania: nunca senta ("um Rhovar não senta em cadeira alheia") e
// aperta o punho da espada sempre que ouve "plebeu", mesmo quando é ele quem diz. Bordão: "Rhovan lembra, Majestade."
// Escreve versos ao cavalo Trovão, em segredo. Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const VHALMAR: Prosa[] = [
  {
    id: 'prosa:vhalmar:trovao-doente', quem: 'vhalmar', gatilho: 'sempre', cena: 'O Duque está de pé no pátio, como sempre. Mas hoje tem palha no cabelo e olheiras.',
    abre: 'O Trovão {mancou da pata de trás|recusou a aveia|não deixou ninguém entrar na baia}, Majestade. Passei a noite no estábulo. Não por fraqueza. Por estratégia. Um Rhovar sem cavalo é só um homem alto.',
    respostas: [
      { tom: 'acolher', texto: 'Chamar o melhor ferrador do reino para ver o Trovão.', acao: true, peso: 4, reage: 'O ferrador veio de Rhovan em dois dias. Era uma pedra no casco. O Duque segurou a cabeça do cavalo o tempo todo e falou baixinho com ele. Fingiu que era tosse.' },
      { tom: 'brincar', texto: 'O Trovão quer um verso novo, só isso.', peso: 2, reage: 'O punho da espada rangeu. "Que verso?" Ele olhou em volta. Ninguém. "Talvez." À noite, alguém ouviu alguém recitando no estábulo.' },
      { tom: 'direto', texto: 'Vá dormir, Duque. Eu mando um cavalariço ficar.', peso: 1, reage: '"Um cavalariço." Ele olhou você de cima. "O Trovão morde cavalariço." Ficou mais uma noite. Um Rhovar não larga o posto.' },
    ],
  },
  {
    id: 'prosa:vhalmar:cadeira', quem: 'vhalmar', gatilho: 'sempre', cena: 'Há uma cadeira nova na sala, de madeira escura, com o brasão de Rhovan entalhado.',
    abre: 'Trouxe de Rhovan, Majestade. Para mim. Um Rhovar não senta em cadeira alheia. Esta não é alheia. É minha. Vou deixar aqui. Não vou sentar hoje. Mas vou deixar.',
    respostas: [
      { tom: 'acolher', texto: 'Ela fica. É o lugar de Rhovan nesta sala.', peso: 4, reage: 'Ele bateu os calcanhares. Não sentou. Mas, quando achou que você não via, passou a mão no encosto, como quem faz carinho num cavalo.' },
      { tom: 'brincar', texto: 'E quando é que o Duque vai sentar?', peso: 2, reage: '"Quando Rhovan mandar." Ele cruzou os braços. "Rhovan ainda não mandou." Você tem certeza de que ele já testou a cadeira, escondido.' },
      { tom: 'provocar', texto: 'Uma cadeira de plebeu ia ser mais confortável.', peso: 1, reage: 'O punho da espada rangeu, alto. Depois ele quase riu. "Mais confortável, talvez. Menos digna." E saiu de pé, como entrou.' },
    ],
  },
  {
    id: 'prosa:vhalmar:duelo', quem: 'vhalmar', gatilho: 'sempre', cena: 'O Duque está de pé com uma luva de couro na mão, batendo-a na palma.',
    abre: 'O filho da Casa {Merrow|Dorn|Avarenne} chamou o meu cavalo de "pangaré". Em público. Em Rhovan isso se resolve com aço ao amanhecer. Vim avisar o senhor antes. Por educação.',
    respostas: [
      { tom: 'direto', texto: 'Proíbo o duelo. Ele pede desculpas em público.', peso: 2, reage: 'O Duque apertou a luva até estalar. "Em público." Pensou. "Ajoelhado?" Você negou. "Em pé, então. Mas alto." Aceitou.' },
      { tom: 'brincar', texto: 'Desafia ele para uma corrida, não para um duelo.', peso: 3, reage: 'Os olhos dele brilharam. "Uma corrida. O Trovão contra o pangaré dele." Ele quase sorriu. "Rhovan vai lembrar disto, Majestade. Com alegria."' },
      { tom: 'acolher', texto: 'O Trovão não precisa de quem o defenda.', peso: 1, reage: '"Todo mundo precisa, Majestade." Ele guardou a luva. "Mas o Trovão é paciente. Mais do que eu."' },
    ],
  },
  {
    id: 'prosa:vhalmar:rhovan', quem: 'vhalmar', gatilho: 'sempre', cena: 'O Duque está diante do mapa, com o dedo em cima de Rhovan, e não tira.',
    abre: 'Em Rhovan a neve chega {em outubro|antes da colheita terminar|quando os gansos vão embora}, Majestade. As casas são de pedra porque madeira não aguenta. As pessoas também. O senhor nunca esteve lá.',
    respostas: [
      { tom: 'acolher', texto: 'Me conte como é. Tudo.', peso: 4, reage: 'Ele falou por uma hora, de pé. Dos lobos, do pão preto, da mãe dele cantando no inverno. No fim, pareceu surpreso de ter falado tanto. "Rhovan lembra, Majestade. Eu também."' },
      { tom: 'direto', texto: 'Vou visitar Rhovan antes do inverno.', peso: 3, reage: '"Antes do inverno." Ele tirou o dedo do mapa. "Vou mandar preparar o salão. E esconder a minha cadeira. O senhor não vai sentar nela."' },
      { tom: 'provocar', texto: 'Pedra fria e gente fria. Combina.', peso: -2, reage: 'O punho rangeu. "Gente fria aguenta o que gente quente não aguenta, Majestade." Ele saiu com o maxilar apertado.' },
    ],
  },
  {
    id: 'prosa:vhalmar:plebeu', quem: 'vhalmar', gatilho: 'sempre', cena: 'O Duque está com a mão longe da espada, de propósito, presa atrás das costas.',
    abre: 'Estou tentando parar de apertar a espada quando ouço "pl…", aquela palavra, Majestade. A Madre disse que é pecado de orgulho. Treino todo dia. {Ainda aperto|Já apertei menos|Hoje apertei só duas vezes}.',
    respostas: [
      { tom: 'brincar', texto: 'Plebeu. Plebeu. Plebeu.', peso: 2, reage: 'A mão dele voou para a espada e voltou para as costas, três vezes. Na terceira, ele riu, um riso curto e enferrujado. "Isso não foi justo, Majestade."' },
      { tom: 'acolher', texto: 'Eu não ligo para a espada, Duque. Ligo para o resto.', peso: 3, reage: 'Ele soltou as mãos devagar. "O resto." Ficou pensando. "O resto é mais difícil de treinar." Mas pareceu aliviado.' },
      { tom: 'direto', texto: 'Por que essa palavra incomoda tanto?', peso: 2, reage: '"Porque meu avô era um." Ele disse isso olhando a parede. "Rhovan lembra. Mas não conta para todo mundo."' },
    ],
  },
  {
    id: 'prosa:vhalmar:inverno', quem: 'vhalmar', gatilho: 'inverno', cena: 'O Duque está na janela aberta, em manga de camisa. Lá fora, neva.',
    abre: 'Isto não é frio, Majestade. Em Rhovan isto é primavera. Os seus guardas tremem como varas. Posso treinar os homens? Uma semana. Correndo na neve. Sem capa.',
    respostas: [
      { tom: 'direto', texto: 'Pode. Mas com capa.', peso: 2, reage: '"Com capa." Ele disse a palavra como quem engole um remédio. Na semana seguinte, os guardas voltaram corados, mancando e estranhamente orgulhosos.' },
      { tom: 'brincar', texto: 'Só se o Duque correr na frente.', peso: 3, reage: '"Naturalmente." Ele correu na frente, sem capa, cantando uma marcha de Rhovan. Metade da guarda acabou cantando junto.' },
      { tom: 'acolher', texto: 'Feche a janela, Duque. O senhor também é gente.', peso: 1, reage: 'Ele fechou. Devagar. "Sou Rhovar, Majestade. É quase gente." Mas esfregou os braços quando achou que você não olhava.' },
    ],
  },
  {
    id: 'prosa:vhalmar:verao', quem: 'vhalmar', gatilho: 'verao', cena: 'O Duque sua dentro da armadura de gala, sem tirar uma peça.',
    abre: 'Vim pedir licença para levar o Trovão ao rio, Majestade. Ele sofre no calor. Eu não. Mas ele sofre. É só por ele.',
    respostas: [
      { tom: 'acolher', texto: 'Vá. E tire essa armadura também.', peso: 3, reage: 'Ele tirou só o elmo. No rio, porém, alguém viu o Duque de Rhovan sem armadura, com a água até a cintura, jogando água no cavalo e rindo.' },
      { tom: 'brincar', texto: 'O Trovão podia escrever um verso sobre o rio.', peso: 2, reage: '"O Trovão não escreve." Ele baixou a voz. "Eu escrevo por ele. Às vezes." O punho rangeu de vergonha.' },
      { tom: 'direto', texto: 'Não precisa de licença para isso, Duque.', peso: 1, reage: '"Um Rhovar pede licença na casa alheia." Ele bateu os calcanhares, e a armadura chiou de calor. "Mesmo para o rio."' },
    ],
  },
  {
    id: 'prosa:vhalmar:rival', quem: 'vhalmar', gatilho: 'rival', cena: 'O Duque tem uma carta amassada na mão. O selo é de {rival}.',
    abre: 'Os de {rival} me escreveram, Majestade. Oferecem terras se Rhovan ficar de fora. Eu vim mostrar. Um Rhovar não esconde carta de inimigo. Esconde de amigo, às vezes. De inimigo, nunca.',
    respostas: [
      { tom: 'acolher', texto: '{Obrigado} por trazer, Duque. Eu confio em Rhovan.', peso: 4, reage: 'Ele ficou muito tempo calado. Depois rasgou a carta em quatro, na sua frente. "Rhovan lembra, Majestade. Isto também vai lembrar."' },
      { tom: 'direto', texto: 'E quanto eles ofereceram?', peso: 2, reage: '"Três vales e um castelo." Ele disse sem emoção. "Pouco. Rhovan vale mais." Uma pausa. "Eu valho mais."' },
      { tom: 'provocar', texto: 'Tentado, Duque?', peso: -1, reage: 'O punho da espada rangeu alto. "Se eu estivesse tentado, Majestade, o senhor não teria visto a carta." Ele jogou a carta no fogo e saiu.', teste: { skill: 'rostos', dc: 10, pesoFalha: -3, falha: 'Ele não respondeu. Jogou a carta no fogo e saiu. Você não conseguiu ler nada no rosto dele, e isso preocupa.' } },
    ],
  },
  {
    id: 'prosa:vhalmar:guerra', quem: 'vhalmar', gatilho: 'guerra', cena: 'O Duque está de armadura completa, com o elmo debaixo do braço.',
    abre: 'Os homens de Rhovan estão na fronteira, Majestade. Eu vou amanhã. Vim dizer duas coisas. A primeira: o Trovão fica com o senhor, se eu não voltar. A segunda eu não sei dizer.',
    respostas: [
      { tom: 'acolher', texto: 'Diga a segunda quando voltar.', peso: 5, reage: 'Ele ficou imóvel. Depois estendeu a mão, coisa que um Rhovar só faz a um igual. Você apertou. "Quando eu voltar." Saiu sem olhar para trás.' },
      { tom: 'direto', texto: 'O senhor volta. É uma ordem.', peso: 3, reage: '"Uma ordem." Ele bateu os calcanhares. "Um Rhovar cumpre ordens, Majestade. Até as impossíveis." Quase sorriu.' },
      { tom: 'brincar', texto: 'O Trovão não ia me aceitar. Então volte.', peso: 3, reage: '"Ele morde o senhor no primeiro dia." O Duque riu, alto, de verdade. "Está bem. Volto. Pelo bem do senhor."' },
    ],
  },
  {
    id: 'prosa:vhalmar:magoado', quem: 'vhalmar', gatilho: 'magoado', cena: 'O Duque está de pé no canto mais longe da sala, com a mão no punho da espada.',
    abre: 'Rhovan lembra, Majestade: {lembra}. Não estou aqui para discutir. Um Rhovar não discute com a coroa. Só lembra. E Rhovan lembra por muito tempo.',
    respostas: [
      { tom: 'acolher', texto: 'Errei com Rhovan. Diga como consertar.', peso: 3, reage: 'Ele soltou a espada. "Um Rhovar não ouve isso com frequência." Pensou muito. "Venha a Rhovan. Diga isso lá, na praça. Rhovan vai lembrar disso também."' },
      { tom: 'direto', texto: 'Eu respondo pelo reino inteiro, não só por Rhovan.', peso: 0, reage: '"O reino inteiro." Ele repetiu, seco. "Rhovan também é o reino, Majestade. O pedaço mais frio e mais teimoso."' },
      { tom: 'provocar', texto: 'Rhovan lembra demais.', peso: -3, reage: 'O punho rangeu tanto que um guarda olhou. "É o que nos mantém vivos, Majestade." Ele saiu. A cadeira de Rhovan ficou vazia por uma semana.' },
    ],
  },
  {
    id: 'prosa:vhalmar:grato', quem: 'vhalmar', gatilho: 'grato', cena: 'O Duque estende um papel dobrado, sem olhar para você.',
    abre: 'É um verso, Majestade. Não sobre o Trovão. Sobre isto: {lembra}. Não leia na minha frente. Se ler na minha frente, eu nego que escrevi.',
    respostas: [
      { tom: 'acolher', texto: 'Guardar o verso sem ler, até ele sair.', acao: true, peso: 4, reage: 'Ele saiu depressa demais. O verso não rimava, e tinha três palavras riscadas. Era a coisa mais sincera que um Rhovar já tinha escrito para a coroa.' },
      { tom: 'brincar', texto: 'Ler em voz alta, na frente dele.', acao: true, peso: 1, reage: 'Ele ficou vermelho até as orelhas e saiu da sala de costas, batendo na porta. Do corredor, gritou: "Eu nego, Majestade!"' },
      { tom: 'direto', texto: 'Vou mandar emoldurar.', peso: 2, reage: '"Emoldurar." Ele parou na porta. "Numa parede escondida." Pausa. "Mas emoldure."' },
    ],
  },
  {
    id: 'prosa:vhalmar:casado', quem: 'vhalmar', gatilho: 'casado', cena: 'O Duque está de pé ao lado de {conjuge}, ensinando como segurar uma rédea.',
    abre: 'Seu cônjuge monta mal, Majestade. Mas aprende rápido. Em Rhovan, isso vale mais que nascer sabendo. Vim pedir licença para ensinar. Três manhãs por semana.',
    respostas: [
      { tom: 'acolher', texto: 'Licença dada. Com prazer.', peso: 3, reage: 'Ele bateu os calcanhares. Na primeira manhã, {conjuge} caiu duas vezes. O Duque riu as duas. Na terceira manhã, ninguém caiu, e ele não disse nada, mas ficou orgulhoso.' },
      { tom: 'brincar', texto: 'Ensina a mim também. Eu monto pior.', peso: 2, reage: '"Isso eu já sabia, Majestade." Ele nem hesitou. "Quatro manhãs por semana, então. O senhor precisa de mais."' },
      { tom: 'direto', texto: 'Por que o interesse, Duque?', peso: 1, reage: '"Porque um cônjuge que cai do cavalo é vergonha para a coroa." Ele desviou o olhar. "E porque gosto de ensinar. Não diga a ninguém."' },
    ],
  },
  {
    id: 'prosa:vhalmar:cofre-baixo', quem: 'vhalmar', gatilho: 'cofre-baixo', cena: 'O Duque põe em cima da mesa uma bolsa pesada de couro.',
    abre: 'Rhovan ouviu que o cofre está vazio, Majestade. Isto é prata da casa. Não é empréstimo. Não é presente. É de Rhovan para Eldoria. O senhor só está guardando.',
    respostas: [
      { tom: 'acolher', texto: 'Eldoria agradece a Rhovan.', peso: 3, reage: '"Rhovan lembra, Majestade." Pela primeira vez, a frase soou quente. Ele foi embora de pé, como sempre, mas mais leve.' },
      { tom: 'direto', texto: 'Não posso aceitar sem dar algo em troca.', peso: 1, reage: '"Então não aceite. Guarde." Ele não pegou a bolsa de volta. "Um Rhovar não leva de volta o que pôs na mesa."' },
      { tom: 'brincar', texto: 'O Otaviano vai querer contar moeda por moeda.', peso: 2, reage: '"Que conte." O Duque cruzou os braços. "São mil e duzentas. Se der mil cento e noventa e nove, eu volto a Rhovan buscar o ladrão."' },
    ],
  },
  {
    id: 'prosa:vhalmar:viagem', quem: 'vhalmar', gatilho: 'viagem', cena: 'O Duque espera você no pátio, de pé, como se não tivesse saído dali desde a sua partida.',
    abre: 'O senhor voltou de {viagem}. Bom. O castelo ficou mole sem o senhor, Majestade. Os guardas dormiam de pé, e não do jeito certo. Como foi a estrada? Diga a verdade, não a de corte.',
    respostas: [
      { tom: 'direto', texto: 'Ruim. Buracos, pontes caídas e gente cansada.', peso: 3, reage: '"Isso é a verdade." Ele assentiu, satisfeito. "Rhovan manda pedreiros, se o senhor mandar pedra. Pedra Rhovan não tem para dar."' },
      { tom: 'brincar', texto: 'Senti falta do senhor de pé no pátio.', peso: 2, reage: 'O punho da espada rangeu, de vergonha. "Eu estava aqui, Majestade. Só isso." Mas ficou mais um pouco no pátio depois que você entrou.' },
      { tom: 'acolher', texto: 'O povo de lá falou bem de Rhovan.', peso: 2, reage: '"Falou?" Ele tentou não parecer contente. Falhou. "Rhovan lembra de quem fala bem também, Majestade. Não só do resto."' },
    ],
  },
];
