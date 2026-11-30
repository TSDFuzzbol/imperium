// Assuntos do momento (PROPOSTA de 30/11/2026). Quando a historinha e as cenas soltas de alguém acabam, a conversa
// não fica vazia: cada pessoa da corte tem algo a dizer sobre o que está acontecendo no reino agora (fome numa
// província, o rival ameaçando, um filho no castelo). O assunto volta enquanto o mundo continuar assim, com intervalo.
// Só dados: a regra fica em src/engine/systems/conversas.ts.
// Marcas extras: {prov} (a província com mais fome), {rival} (o nome do rival), {filho} (o primeiro filho) e {o filho}
// ("o Tomás" ou "a Clara"), além das marcas de src/data/conversas.ts.
import type { Cena } from './conversas';
import type { PersonId } from '../engine/types';

export type Assunto = 'fome' | 'rival' | 'filho';
export const ASSUNTO_NOME: Record<Assunto, string> = { fome: 'da fome em {prov}', rival: 'do que {rival} quer', filho: 'de {filho}' }; // "quer falar ..."

export const ASSUNTOS: Partial<Record<PersonId, Record<Assunto, Cena>>> = {
  otaviano: {
    fome: {
      id: 'otaviano:fome', cena: 'Otaviano conta as moedas da palma duas vezes, perde a conta, e desiste.',
      abre: 'Grão para {prov} custa o dobro do que custava em Teodoro. Eu fiz a conta de quantos morrem se não comprarmos. Não consigo desfazer a conta, Majestade. Ela fica.',
      respostas: [
        { tom: 'direto', texto: 'Quanto custa não deixar ninguém morrer?', peso: 3, reage: 'Ele disse o número sem olhar o papel. Depois disse outro, menor: "Esse é o que dá para pagar sem a Liga." Ficou aliviado de alguém perguntar.' },
        { tom: 'acolher', texto: 'Essa conta não é só sua, Otaviano.', peso: 2, reage: 'Ele ficou um tempo calado. "Teodoro nunca disse isso." Guardou as moedas no bolso sem contar.' },
        { tom: 'brincar', texto: 'Põe na conta das moedas tortas.', peso: -2, reage: '"Não, Majestade." Foi a primeira vez que ele disse não sem pedir desculpa.' },
      ],
    },
    rival: {
      id: 'otaviano:rival', cena: 'Ele trouxe um papel dobrado em oito, e desdobra devagar, como se doesse.',
      abre: 'Quanto custa uma guerra com {rival}, Majestade? Eu calculei. Três invernos de tesouro em seis meses. E isso se ganharmos. Se perdermos, não precisa de tesoureiro.',
      respostas: [
        { tom: 'direto', texto: 'E quanto custa evitar a guerra?', peso: 3, reage: '"Bem menos." Ele virou o papel. Do outro lado, já tinha a conta da paz. "Eu esperava que perguntasse."' },
        { tom: 'provocar', texto: 'E se não pagarmos, nem com ouro, nem com sangue?', peso: 1, reage: '"Aí pagamos com terra." Ele dobrou o papel de novo, em oito. "As contas não perdoam ninguém, Majestade."' },
        { tom: 'brincar', texto: 'Mandamos para eles as moedas tortas.', peso: 1, reage: 'Ele quase riu. "Valem onze vezes mais, Majestade. Seria um mau negócio." Mas a testa desenrugou um pouco.' },
      ],
    },
    filho: {
      id: 'otaviano:filho', cena: 'Otaviano tira do bolso uma moeda embrulhada num lenço.',
      abre: 'Para {o filho}. É torta, claro. Teodoro me deu uma assim quando entrei no tesouro. Disse que um dia eu ia entender por que valia mais. Eu entendi. Demorou quarenta anos.',
      respostas: [
        { tom: 'acolher', texto: 'Eu guardo até {filho} ter idade de entender.', peso: 4, reage: 'Ele apertou o lenço na sua mão e não soltou logo. "Conte a história junto. Sem a história, é só cobre."' },
        { tom: 'direto', texto: 'Por que vale mais, afinal?', peso: 2, reage: '"Porque ninguém quis que saísse assim. E saiu. E ficou." Ele olhou para você. "Como certos reis, Majestade."' },
        { tom: 'brincar', texto: 'Já começa a fortuna da família!', peso: 1, reage: '"Onze moedas certas", ele corrigiu, sério. Depois sorriu. "É um começo."' },
      ],
    },
  },
  brasia: {
    fome: {
      id: 'brasia:fome', cena: 'A Tia Brásia está fazendo pão. Muito pão. Mais do que o castelo come.',
      abre: 'Não me olha assim. É para {prov}. Sei que não chega lá. Mas se eu não faço nada, fico pensando. E se eu fico pensando, queimo o caldo. Coroa não enche barriga, {menino}.',
      respostas: [
        { tom: 'acolher', texto: 'Eu ajudo a sovar.', acao: true, peso: 4, reage: 'Ela jogou farinha no seu rosto antes de deixar. Vocês sovaram até escurecer. Os pães foram numa carroça para {prov}, com o seu selo e o avental dela.' },
        { tom: 'direto', texto: 'O que a senhora faria no meu lugar?', peso: 3, reage: '"Abria o celeiro do castelo e ia ver com os próprios olhos." Limpou as mãos no avental. "Mas eu sou cozinheira. Você é que sabe."' },
        { tom: 'brincar', texto: 'Tanto pão, e nenhum para mim?', peso: -1, reage: '"Esse não." Ela tirou a forma de perto. "Esse tem dono, e o dono está com fome de verdade."' },
      ],
    },
    rival: {
      id: 'brasia:rival', cena: 'Ela bate a colher na panela com mais força que o necessário.',
      abre: 'Dizem que {rival} quer brigar. Eu já vi três guerras daqui desta cozinha. Sabe quem volta? Os que tinham mãe esperando com caldo. Os outros, não sei. Não volta ninguém para contar.',
      respostas: [
        { tom: 'acolher', texto: 'Ninguém vai precisar voltar, se eu puder evitar.', peso: 3, reage: '"Se puder." Ela repetiu baixinho, mexendo a panela. "Já é mais do que Teodoro dizia."' },
        { tom: 'direto', texto: 'E se a guerra vier mesmo assim?', peso: 2, reage: '"Aí eu faço caldo para mil." Ela nem pensou. "Mas você me avisa antes. Mil é muita cebola."' },
        { tom: 'provocar', texto: 'A senhora acha que tenho medo deles?', peso: -1, reage: '"Acho que devia ter." Ela apontou a colher para você. "Quem não tem medo de guerra nunca viu uma de perto, {menino}."' },
      ],
    },
    filho: {
      id: 'brasia:filho', cena: 'A Tia Brásia tem {o filho} no colo e uma colher de mingau na mão.',
      abre: 'Come igualzinho a você nessa idade. Cuspia o que não gostava e fazia cara de rei. Já era rei sem saber. Coroa não enche barriga, mas mingau enche.',
      respostas: [
        { tom: 'brincar', texto: 'Eu nunca cuspi nada!', peso: 3, reage: '"Cuspiu nabo na cara do padeiro." Ela gargalhou, e {o filho} riu junto, sem entender nada.' },
        { tom: 'acolher', texto: 'Cuida dessa criança como cuidou de mim.', peso: 4, reage: 'Ela fungou e fingiu que era a fumaça. "Melhor. Com você eu ainda era nova e não sabia nada."' },
        { tom: 'direto', texto: 'Herdeiro come à mesa, com a corte.', peso: -1, reage: '"À mesa ela come o que o físico manda. Aqui ela come o que gosta." Brásia não devolveu a colher.' },
      ],
    },
  },
  pardal: {
    fome: {
      id: 'pardal:fome', cena: 'O Pardal está com os bolsos vazios. Pela primeira vez, vazios de verdade.',
      abre: 'Dei tudo, Majestade. Tinha um menino de {prov} no portão, veio a pé com a irmã. Ela tem seis anos. Eu tinha seis quando vim. Juro pela minha mãe que não roubei nada pra dar. Quase nada.',
      respostas: [
        { tom: 'acolher', texto: 'Traz os dois para a cozinha da Brásia.', peso: 4, reage: 'Ele saiu correndo antes de você terminar. Voltou com os dois pela mão. Brásia fingiu brigar e serviu três pratos.' },
        { tom: 'direto', texto: 'Quantos estão chegando assim, de {prov}?', peso: 3, reage: '"Mais todo dia. Eu conto." Ele mostrou os dedos sujos de carvão: riscos na parede da cocheira. Muitos riscos.' },
        { tom: 'provocar', texto: '"Quase nada"? O que você pegou?', peso: -1, reage: '"Um pão. Dois." Ele baixou a cabeça. "Três. Mas eram dos velhos!" Você não teve coragem de ralhar.' },
      ],
    },
    rival: {
      id: 'pardal:rival', cena: 'O Pardal fala tão depressa que engole metade das palavras.',
      abre: 'Majestade-ouvi-no-porto-que-{rival}-tem-espião-aqui. Um homem de bota boa e mão macia. Bota boa e mão macia não trabalha, Majestade. Juro pela minha mãe. Quer que eu siga?',
      respostas: [
        { tom: 'direto', texto: 'Segue, mas de longe. E me conta tudo.', peso: 3, reage: 'Ele bateu continência, errado, com a mão esquerda. "De longe. Feito sombra." Saiu pela janela, não pela porta.' },
        { tom: 'acolher', texto: 'Não. Você é pequeno demais para isso.', peso: -1, reage: '"Pequeno é que ninguém vê, Majestade." Ele ficou emburrado. Você teve a impressão de que ele vai seguir de qualquer jeito.' },
        { tom: 'brincar', texto: 'E a sua bota, como é?', peso: 2, reage: 'Ele olhou para os pés descalços e riu. "Igual à de Teodoro: nenhuma." Depois, sério: "Mas eu sigo, se mandar."' },
      ],
    },
    filho: {
      id: 'pardal:filho', cena: 'O Pardal está de cócoras ao lado do berço, fazendo careta.',
      abre: 'Ensinei {o filho} a assobiar. Bom, eu assobio e ri. Já é meio caminho. Quando crescer, eu ensino os atalhos do castelo. Todos. Até o da despensa. Juro pela minha mãe que esse é segredo.',
      respostas: [
        { tom: 'brincar', texto: 'O da despensa eu já sei. Fui eu que fiz.', peso: 3, reage: 'Ele arregalou os olhos. "Foi o senhor? A tábua solta?" Olhou para você como para um herói. Ou um colega.' },
        { tom: 'acolher', texto: 'Você vai ser o irmão mais velho que eu não tive.', peso: 4, reage: 'Ele ficou mudo, coisa que nunca acontece. Depois assobiou, desafinado, para o berço. {Filho} riu.' },
        { tom: 'direto', texto: 'Nada de atalhos. Herdeiro usa a porta.', peso: -1, reage: '"Sim, Majestade." Ele piscou para o berço quando achou que você não via.' },
      ],
    },
  },
  rosalva: {
    fome: {
      id: 'rosalva:fome', cena: 'Rosalva olha para a porta antes de falar. Duas vezes.',
      abre: 'A roupa que chega de {prov} está mais larga, Majestade. Os mesmos homens. As mesmas camisas. Mais largas. Eu não disse nada.',
      respostas: [
        { tom: 'direto', texto: 'Quem mais você ouviu falar disso?', peso: 3, reage: 'Ela disse três nomes, um de cada casa. "Eles sabem. Não falam na sua frente." Depois olhou a porta de novo.' },
        { tom: 'acolher', texto: '{Obrigado} por me contar o que ninguém conta.', peso: 3, reage: 'Ela abaixou a cabeça para esconder o rosto. "A Nina perguntou se o rei sabe. Agora posso dizer que sabe."' },
        { tom: 'provocar', texto: 'E você? Também anda mais larga?', peso: 1, reage: 'Ela sorriu de canto. "Lavadeira come o que sobra do castelo. Ainda sobra." Uma pausa. "Por enquanto."' },
      ],
    },
    rival: {
      id: 'rosalva:rival', cena: 'Rosalva traz um lenço dobrado. Dentro, uma mancha seca de tinta.',
      abre: 'Estava na manga de um dos convidados da Dama Vaelmont. Tinta de selo estrangeiro. O selo de {rival} é verde assim. Eu não disse nada, Majestade.',
      respostas: [
        { tom: 'direto', texto: 'De quem era a manga?', peso: 3, reage: 'Ela disse o nome tão baixo que você precisou pedir de novo. Depois guardou o lenço no avental, como prova.' },
        { tom: 'acolher', texto: 'Cuidado. Isso pode te pôr em perigo.', peso: 2, reage: '"Lavadeira ninguém vê, Majestade." Ela dobrou o lenço. "É a única vantagem do ofício."' },
        { tom: 'brincar', texto: 'Tinta sai com sabão de cinza?', peso: 1, reage: '"Sai." Ela quase riu. "Mas eu não lavei. Achei que o senhor ia querer ver antes."' },
      ],
    },
    filho: {
      id: 'rosalva:filho', cena: 'Rosalva lava uma roupinha minúscula com mais cuidado que a seda da Dama.',
      abre: 'A Nina pediu para cantar para {o filho}. Eu disse que não é lugar de filha de lavadeira. Ela cantou do lado de fora da porta. Desculpe, Majestade. Eu não disse nada.',
      respostas: [
        { tom: 'acolher', texto: 'Diz para a Nina cantar de dentro.', peso: 5, reage: 'Rosalva levantou o rosto, e pela primeira vez falou alto: "De dentro?" Depois, baixinho de novo: "Ela vai chorar de alegria. Eu também."' },
        { tom: 'direto', texto: 'Ouvi. {Filho} dormiu na hora.', peso: 4, reage: '"Dormiu?" Ela torceu a roupinha até pingar a última gota. "Então a música serve para alguma coisa."' },
        { tom: 'brincar', texto: 'Só se ela me ensinar a cantar também.', peso: 3, reage: '"Ela vai cobrar, Majestade." Rosalva sorriu para a água da bacia. "Cobra até de mim."' },
      ],
    },
  },
  ysolene: {
    fome: {
      id: 'ysolene:fome', cena: 'A Dama Vaelmont abana o leque devagar, sem calor nenhum.',
      abre: 'Fome em {prov}. Que desagradável. A Casa Vaelmont tem celeiros, Majestade, e a Casa Vaelmont tem memória. Um rei que pede, deve. Nove gerações sabem cobrar.',
      respostas: [
        { tom: 'provocar', texto: 'E uma casa que deixa o povo morrer, deve o quê?', peso: 2, reage: 'O leque parou. "Touché." Ela fechou o leque e apontou para você. "Mandarei três carroças. Sem dívida. Desta vez."', teste: { skill: 'lingua', dc: 10, pesoFalha: -2, falha: '"Ameaças, Majestade? Com a boca vazia?" O leque voltou a abanar. Os celeiros dela ficaram fechados.' } },
        { tom: 'direto', texto: 'Quanto a Casa Vaelmont cobra?', peso: 1, reage: '"Um favor. Não hoje." Ela sorriu como quem guarda uma faca. Você ficou devendo, e sabe.' },
        { tom: 'acolher', texto: 'Peço como quem pede a uma amiga do reino.', peso: -1, reage: '"Amiga." Ela repetiu a palavra como se tivesse um gosto estranho. "Que gracioso. Vou pensar."' },
      ],
    },
    rival: {
      id: 'ysolene:rival', cena: 'Ela entra sem ser anunciada, como se o castelo fosse dela. Talvez já tenha sido.',
      abre: 'Os Vaelmont negociaram com {rival} em 1302, 1366 e 1401. Nunca perdemos uma vírgula. O senhor, Majestade, ainda não sabe nem onde fica a vírgula. Quer uma aula?',
      respostas: [
        { tom: 'acolher', texto: 'Quero. Ensine.', peso: 3, reage: 'O leque parou no ar. Ela não esperava isso. "Amanhã, depois das audiências. E traga papel. Muito papel."' },
        { tom: 'provocar', texto: 'Em 1401 vocês perderam um castelo, não?', peso: 2, reage: '"Uma torre." Ela fechou o leque com um estalo. "E ganhamos o vale." Mas sorriu: alguém tinha feito a lição de casa.', teste: { skill: 'tinta', dc: 9, pesoFalha: -2, falha: '"Castelo? Não. Isso foi a Casa Dorn." Ela abanou o leque, deliciada. "Que aula vai ser."' } },
        { tom: 'direto', texto: 'A vírgula é sua. O exército é meu.', peso: -1, reage: '"Que conveniente." O leque apontou o seu peito. "Os exércitos sempre acham que a guerra é deles."' },
      ],
    },
    filho: {
      id: 'ysolene:filho', cena: 'A Dama Vaelmont observa o berço de longe, como quem avalia uma peça de mercado.',
      abre: 'Já pensou no casamento de {o filho}, Majestade? Não me olhe assim. Nas casas antigas, isso se decide antes do primeiro dente. Os Vaelmont têm um sobrinho de quatro meses.',
      respostas: [
        { tom: 'brincar', texto: 'Deixe ao menos nascer o primeiro dente.', peso: 2, reage: '"Dentes são detalhes." O leque escondeu um sorriso. "Mas o senhor tem razão: o meu sobrinho ainda não tem nenhum."' },
        { tom: 'direto', texto: '{Filho} vai escolher, quando crescer.', peso: -1, reage: '"Que moderno." Ela não aprovou. "As escolhas sozinhas costumam sair caras, Majestade. Pergunte à sua coroa."' },
        { tom: 'provocar', texto: 'Um Vaelmont no berço? Não perde tempo, hein.', peso: 3, reage: 'Ela riu, de verdade, o que é raro. "Nove gerações, Majestade. Nenhuma perdeu tempo." E foi embora contente.' },
      ],
    },
  },
  clemencia: {
    fome: {
      id: 'clemencia:fome', cena: 'Madre Clemência conta nos dedos, e cada dedo é um pecado de alguém.',
      abre: 'Em {prov}, um padeiro guarda farinha para vender mais caro na semana que vem. Ganância. Um senhor de terras queima o que sobra para manter o preço. Ganância. Que a Ordem nos perdoe. A mim também, que só rezo.',
      respostas: [
        { tom: 'direto', texto: 'Os nomes, Madre. Eu cuido deles.', peso: 3, reage: 'Ela disse os nomes sem pestanejar. "Rezei por eles também, Majestade." Depois, mais baixo: "Rezei menos."' },
        { tom: 'acolher', texto: 'A senhora pode abrir as cozinhas da Ordem?', peso: 2, reage: '"Já abri. Faz duas semanas." Ela olhou para você por cima dos óculos. "Esperava que alguém perguntasse."' },
        { tom: 'provocar', texto: 'E os celeiros da Ordem, Madre? Estão cheios?', peso: -2, reage: 'Ela parou de contar nos dedos. "Estão." Silêncio. "Que a Ordem me perdoe. A mim, principalmente." Não disse mais nada.' },
      ],
    },
    rival: {
      id: 'clemencia:rival', cena: 'A Madre reza de olhos abertos, olhando o mapa na parede.',
      abre: '{rival} também tem padres. Eles também rezam pela vitória. Às vezes eu penso que a Ordem fica muito cansada nessas épocas, Majestade. Ouvindo os dois lados pedirem a mesma coisa.',
      respostas: [
        { tom: 'acolher', texto: 'Então reze para que ninguém precise vencer.', peso: 4, reage: 'Ela parou de rezar. "Isso eu nunca pedi." Um tempo. "Vou pedir hoje à noite."' },
        { tom: 'brincar', texto: 'A Ordem devia cobrar por oração.', peso: -1, reage: '"Já cobra, Majestade. Só que em culpa." Mas não sorriu.' },
        { tom: 'direto', texto: 'De que lado a Ordem fica, se vier a guerra?', peso: 2, reage: '"Do lado dos feridos." Ela respondeu rápido demais, como quem ensaiou. "E do seu. Se o senhor merecer."' },
      ],
    },
    filho: {
      id: 'clemencia:filho', cena: 'A Madre trouxe um terço pequeno, de contas de madeira clara.',
      abre: 'Para {o filho}. Não é para rezar ainda. É para morder: os dentes vão nascer. Que a Ordem nos perdoe por usar um terço assim. A mim, principalmente, que tive a ideia.',
      respostas: [
        { tom: 'brincar', texto: 'O primeiro terço mordido da história.', peso: 3, reage: '"Não é o primeiro." Ela quase sorriu. "O meu também foi mordido. Pela cabra Brava."' },
        { tom: 'acolher', texto: 'A senhora vai ensinar a rezar, quando crescer?', peso: 4, reage: 'Ela contou nos dedos alguma coisa que não disse. "Se eu durar. E se a criança tiver paciência. Você não tinha."' },
        { tom: 'direto', texto: 'É bento?', peso: 1, reage: '"Abençoado e lavado com sabão de cinza." Ela entregou com cuidado. "Nesta ordem."' },
      ],
    },
  },
  lisandro: {
    fome: {
      id: 'lisandro:fome', cena: 'Quell abre o caderninho vermelho numa página cheia de traços.',
      abre: 'A Liga apostou que o trigo de {prov} sobe mais um terço até o inverno. Eu apostei contra a Liga, Majestade, por esporte. Se o senhor abrir os celeiros, eu ganho. Quer apostar comigo contra eles?',
      respostas: [
        { tom: 'provocar', texto: 'Aposto. E o prêmio vai para {prov}.', peso: 3, reage: '"Ah!" Ele anotou com floreio. "Apostar com a caridade alheia. Teodoro faria isso." Pareceu orgulhoso de você.' },
        { tom: 'direto', texto: 'Quanto a Liga ganha com essa fome?', peso: 1, reage: 'Ele disse o número sem piscar. Depois fechou o caderninho. "Eu não disse isso, claro. Banqueiro não diz."' },
        { tom: 'acolher', texto: 'Gente com fome não é aposta, Quell.', peso: -1, reage: '"Tudo é aposta, Majestade." Ele guardou o caderninho. "Mas eu entendo. Fica para outra."' },
      ],
    },
    rival: {
      id: 'lisandro:rival', cena: 'Quell está de excelente humor, o que é sempre mau sinal.',
      abre: 'Os banqueiros de {rival} me ofereceram juros dobrados para eu não emprestar ao senhor, Majestade. Recusei. Não por amor: aposto que o senhor ganha. Quer apostar que eu acerto?',
      respostas: [
        { tom: 'brincar', texto: 'Aposto que já apostou dos dois lados.', peso: 3, reage: 'Ele riu tanto que o caderninho caiu. "Só um pouquinho do outro lado, Majestade. Ninguém é de ferro."' },
        { tom: 'direto', texto: 'O que eles queriam, de verdade?', peso: 2, reage: '"Saber quanto o senhor tem no cofre." Ele piscou. "Eu disse o dobro. Pode me agradecer depois."' },
        { tom: 'acolher', texto: 'Obrigado pela confiança, Quell.', peso: 1, reage: '"Não é confiança, Majestade. É cálculo." Ele anotou alguma coisa. "Mas aceito o obrigado."' },
      ],
    },
    filho: {
      id: 'lisandro:filho', cena: 'O caderninho vermelho tem uma página nova, com o nome de {o filho} no topo.',
      abre: 'Apostas abertas, Majestade: primeira palavra. A Tia Brásia aposta "mingau". A Madre aposta "Ordem". Eu aposto "não", porque é a palavra favorita de todo herdeiro. Quer entrar?',
      respostas: [
        { tom: 'brincar', texto: 'Aposto "Quell", só para estragar a banca.', peso: 3, reage: '"Isso seria um escândalo." Ele anotou, encantado. "Pago dez para um se acontecer."' },
        { tom: 'provocar', texto: 'Aposto na mãe ou no pai. Pago a banca inteira.', peso: 2, reage: '"Aposta segura demais, Majestade." Ele fez um muxoxo. "Mas a banca aceita. A banca aceita tudo."' },
        { tom: 'direto', texto: 'Ninguém aposta em criança minha.', peso: -2, reage: 'Ele fechou o caderninho devagar. "Como quiser." Mas você viu que ele não arrancou a página.' },
      ],
    },
  },
  vhalmar: {
    fome: {
      id: 'vhalmar:fome', cena: 'O Duque está de pé, como sempre, e o punho da espada brilha de tanto ser apertado.',
      abre: 'Rhovan também passou fome, em 1398. Nenhum rei veio. Nós comemos os cavalos. Eu comi o meu, Majestade. Eu tinha nove anos. Rhovan lembra. Agora o senhor sabe como {prov} vai lembrar.',
      respostas: [
        { tom: 'acolher', texto: 'Desta vez o rei vai. Venha comigo.', peso: 4, reage: 'Ele não respondeu. Mas no dia seguinte, o cavalo dele estava selado no pátio antes do seu.' },
        { tom: 'direto', texto: 'O que Rhovan pode mandar para {prov}?', peso: 2, reage: '"Sal e carne seca." Ele quase cuspiu as palavras. "Não por você. Por quem tem nove anos lá."' },
        { tom: 'provocar', texto: 'E ainda monta a cavalo, depois disso?', peso: -2, reage: 'O punho da espada rangeu. "Um Rhovar monta o que tiver de montar, Majestade." Ele saiu sem pedir licença.' },
      ],
    },
    rival: {
      id: 'vhalmar:rival', cena: 'Vhalmar está diante do mapa, com o dedo em cima da fronteira. Quando diz "plebeu", o punho da espada range.',
      abre: '{rival} quer brigar? Ótimo. Rhovan tem homens, e o Trovão não vê uma batalha faz dez anos. Mas um Rhovar não luta por plebeu. Luto por Eldoria. Que fique claro.',
      respostas: [
        { tom: 'direto', texto: 'Por Eldoria, então. Quantos homens?', peso: 3, reage: '"Quatrocentos. Quinhentos, se o senhor pedir com educação." Ele não sorriu, mas tirou o dedo do mapa.' },
        { tom: 'provocar', texto: 'O plebeu agradece, Duque.', peso: 2, reage: 'O punho apertou, depois soltou. "Rhovan lembra, Majestade." Pela primeira vez, pareceu uma promessa, e não uma ameaça.', teste: { skill: 'encanto', dc: 10, pesoFalha: -3, falha: 'Ele virou as costas. "Rhovan lembra, Majestade." Desta vez soou como ameaça.' } },
        { tom: 'acolher', texto: 'Prefiro que o Trovão continue sem batalha.', peso: 1, reage: '"Ele também." O Duque olhou para a janela. "Ele também, Majestade."' },
      ],
    },
    filho: {
      id: 'vhalmar:filho', cena: 'O Duque está parado diante do berço, de pé, como sempre. Faz isso há muito tempo.',
      abre: 'Pequeno. Nós, os Rhovar, nascemos maiores. É o sangue. Mas essa criança segurou o meu dedo e não soltou. Força de Rhovar, Majestade. Não sei de onde tirou.',
      respostas: [
        { tom: 'acolher', texto: 'Quer segurar no colo, Duque?', peso: 4, reage: 'Ele hesitou como quem vai entrar numa batalha. Segurou. Sentou, pela primeira vez, numa cadeira alheia. Não percebeu.' },
        { tom: 'brincar', texto: 'Força de plebeu. Tirou de mim.', peso: 2, reage: 'O punho da espada rangeu, e depois ele riu, um riso curto e enferrujado. "Plebeu forte. Que coisa."' },
        { tom: 'direto', texto: 'Será padrinho, se quiser.', peso: 5, reage: 'Vhalmar ficou muito tempo calado. "Um Rhovar padrinho do herdeiro." Ele bateu os calcanhares. "Rhovan vai lembrar disto, Majestade."' },
      ],
    },
  },
};
