// As vozes do elenco e as conversas a sós (PROPOSTA de 30/11/2026: o Tales pediu personagens "bem caricatos",
// e que seja "legal e pessoal conversar com as pessoas na corte").
// Cada pessoa tem uma mania (o que se vê nela), um bordão e, na corte, uma historinha em três capítulos que só
// avança se o soberano volta a chamá-la. Cada cena tem três respostas de tons diferentes; a pessoa reage do jeito dela.
// Só dados: as regras ficam em src/engine/systems/conversas.ts.
// Marcas no texto: {nome} (nome do soberano), {errado} (o nome escrito errado pelo Pardal), {menino} (menino ou menina), {obrigado}/{Obrigado}, {conjuge}/{Conjuge} (primeiro nome do cônjuge).
import type { GroupId, PersonId, SkillId } from '../engine/types';

export type Tom = 'brincar' | 'acolher' | 'direto' | 'provocar';
export const TOM_NOME: Record<Tom, string> = { brincar: 'brincar', acolher: 'acolher', direto: 'ir direto', provocar: 'provocar' };

export interface Resposta {
  tom: Tom;
  texto: string; // o que o soberano diz (curto: vira botão no celular)
  acao?: true; // o texto é um gesto, não uma fala
  peso: number; // estima que a pessoa ganha (ou perde) com isso. PROPOSTA.
  reage: string; // como a pessoa reage (se tem teste, é a reação ao sucesso)
  teste?: { skill: SkillId; dc: number; falha: string; pesoFalha: number };
}
export interface Cena {
  id: string;
  cena?: string; // o que se vê antes de a pessoa falar
  abre: string; // o que ela diz
  seSabe?: string; // fala no lugar de `abre` quando o soberano já sabe do segredo dela
  quando?: 'solteiro' | 'casado'; // só aparece se a vida do soberano está assim agora
  respostas: Resposta[];
}
export interface Voz {
  mania: string;
  bordao: string;
}
export interface Conversas {
  arco: string; // o nome da historinha
  caps: [Cena, Cena, Cena];
  soltas: Cena[];
  frio: Cena; // quando a pessoa está magoada com o soberano
  premio: { grupo?: GroupId; peso: number; label: string; fim: string }; // ao fechar o terceiro capítulo (fim: o que muda, dito ao jogador)
}

export const VOZES: Record<PersonId, Voz> = {
  ulric: { mania: 'Toca a orelha que falta quando mente. Conta a história dela de um jeito diferente cada vez.', bordao: 'Soldado não reclama, Majestade. Informa.' },
  isaura: { mania: 'Traz as contas amarradas com fita vermelha e corrige em voz alta os números dos outros.', bordao: 'Os números não mentem. As pessoas, sim.' },
  teseu: { mania: 'Fala alto e balançando, como se estivesse no convés, e às vezes chama o soberano de "capitão".', bordao: 'O mar não espera ninguém.' },
  lisandro: { mania: 'Aposta em tudo: na chuva, na sopa, em quanto tempo o senhor leva para responder. Anota tudo num caderninho vermelho.', bordao: 'Quer apostar, Majestade?' },
  clemencia: { mania: 'Reza baixinho no meio das frases e conta nos dedos os pecados dos outros. Os dela, nunca.', bordao: 'Que a Ordem nos perdoe. A mim, principalmente.' },
  otaviano: { mania: 'Conta moedas de cobre na palma da mão enquanto fala. Quando fica nervoso, perde a conta e começa de novo.', bordao: 'As contas não perdoam ninguém, Majestade.' },
  brasia: { mania: 'Limpa as mãos no avental mesmo quando estão limpas. Chama o soberano de {menino}, e na frente dos outros finge que não.', bordao: 'Coroa não enche barriga.' },
  pardal: { mania: 'Fala correndo e come metade das palavras. Sempre tem alguma coisa da cozinha no bolso, e jura que não tem.', bordao: 'Juro pela minha mãe, Majestade.' },
  rosalva: { mania: 'Fala tão baixo que é preciso se inclinar. Olha para a porta antes de cada frase e cheira a sabão de cinza.', bordao: 'Eu não disse nada, Majestade.' },
  bento: { mania: 'Segura o chapéu com as duas mãos o tempo todo e pede desculpa antes de cada frase.', bordao: 'Desculpe, Majestade, mas...' },
  vhalmar: { mania: 'Nunca senta: "um Rhovar não senta em cadeira alheia". Aperta o punho da espada sempre que ouve a palavra plebeu, mesmo quando é ele quem diz.', bordao: 'Rhovan lembra, Majestade.' },
  ysolene: { mania: 'Aponta com o leque fechado como quem aponta uma espada. Chama todo mundo pelo nome da casa, nunca pelo nome próprio.', bordao: 'Nove gerações, Majestade.' },
};

export const CONVERSAS: Partial<Record<PersonId, Conversas>> = {
  otaviano: {
    arco: 'As moedas tortas',
    premio: { peso: 4, label: 'Você guardou a moeda torta dele', fim: 'Otaviano não esconde mais nada de você. Ou quase nada.' },
    caps: [
      {
        id: 'otaviano:1', cena: 'Otaviano chega com uma caixinha de madeira debaixo do braço, como quem carrega um bebê.',
        abre: 'Posso mostrar uma coisa, Majestade? Ninguém nunca pede para ver. Moedas cunhadas errado. Esta tem Teodoro de cabeça para baixo. Vale onze moedas certas. O erro é o que tem valor.',
        respostas: [
          { tom: 'acolher', texto: 'Mostre todas. Com calma.', peso: 3, reage: 'Ele abriu a caixa inteira. Quarenta e duas moedas, cada uma com a história de um ferreiro distraído. Quando você saiu, ele ainda contava. Sorrindo, pela primeira vez.' },
          { tom: 'brincar', texto: 'Então o reino é rico: metade das moedas sai errada.', peso: -1, reage: '"Isso não tem graça, Majestade." Fechou a caixa. Depois, baixinho: "Tem um pouco de graça." Mas não abriu mais.' },
          { tom: 'direto', texto: 'E quanto vale a caixa inteira?', peso: 1, reage: '"Trezentas e doze coroas. Não vendo." Respondeu tão depressa que dá para ver: já fez essa conta muitas vezes, em noites ruins.' },
        ],
      },
      {
        id: 'otaviano:2', cena: 'Hoje ele não trouxe a caixa. Contou as moedas do bolso três vezes antes de falar.',
        abre: 'Vou perguntar uma vez só, Majestade. O senhor vai me trocar? Tenho sessenta anos e só sei somar. Se me tirar do tesouro, eu não sei o que fazer com as mãos.',
        respostas: [
          { tom: 'acolher', texto: 'Enquanto as contas fecharem, o tesouro é seu.', peso: 4, reage: 'Ele perdeu a conta das moedas e não começou de novo. "Fecham, Majestade. Eu faço fechar." Saiu sem a reverência, de tão aliviado, e voltou do corredor para fazer.' },
          { tom: 'direto', texto: 'Depende do que mais você não me contou.', peso: 2, reage: 'Você olhou e ele desviou. "Tem uma coisa, sim. Ainda não. Me dê um tempo." É a primeira vez que ele admite que guarda um segredo.', teste: { skill: 'rostos', dc: 9, pesoFalha: -1, falha: '"Não há nada, Majestade." Ele nem piscou. Ou mente muito bem, ou não há mesmo. Você não conseguiu ler.' } },
          { tom: 'provocar', texto: 'Quem sabe somar sabe esconder.', peso: -3, reage: 'Otaviano empalideceu até as orelhas. "Servi Teodoro vinte anos sem ouvir isso." Contou as moedas de novo. Errou duas vezes.' },
        ],
      },
      {
        id: 'otaviano:3', cena: 'Ele trouxe a caixinha de novo, e tirou dela não uma moeda, mas uma carta dobrada.',
        abre: 'É da Liga, Majestade. Uma dívida minha, de antes do senhor. Foi por ela que defendi o crédito do Quell. Prefiro que saiba por mim do que por uma lavadeira.',
        seSabe: 'O senhor já sabe, eu sei que sabe. Mas quero dizer com a minha boca: devo à Liga. Foi por isso que defendi o crédito do Quell. Prefiro que ouça de mim.',
        respostas: [
          { tom: 'acolher', texto: 'Que bom que contou. Vamos resolver isso juntos.', peso: 4, reage: 'Ele sentou sem pedir licença, coisa que nunca fez. "Juntos." Repetiu a palavra como quem confere uma soma difícil. Deu certo.' },
          { tom: 'direto', texto: 'Pague. E nunca mais esconda nada de mim.', peso: 3, reage: '"Nunca mais, Majestade." Deixou uma moeda em cima da mesa: a de Teodoro de cabeça para baixo. "Para o senhor lembrar que eu prometi."' },
          { tom: 'provocar', texto: 'Eu sabia. Só queria ver se teria coragem.', peso: 1, reage: '"O senhor sabia." Ele riu, um riso curto de quem perdeu e gostou. "Teodoro nunca sabia de nada." Saiu mais leve, e um pouco assustado.' },
        ],
      },
    ],
    soltas: [
      {
        id: 'otaviano:solteiro', quando: 'solteiro', cena: "Otaviano traz uma folha comprida, dobrada em quatro.",
        abre: "Fiz as contas de um casamento, Majestade. Dote da Casa Avarenne, da Casa de Veyr, da Casa Dorn. Uma coluna para o dote, outra para o que cada sogra vai custar. A sogra sempre sai mais cara.",
        respostas: [
          { tom: 'brincar', texto: "E a coluna do amor, Otaviano?", peso: 2, reage: "Ele procurou na folha. Não tinha. \"O amor não entra no livro, Majestade. Não paga juros.\" Mas anotou na margem, a lápis, para apagar depois." },
          { tom: 'direto', texto: "Qual casamento fecha melhor as contas?", peso: 2, reage: "\"O da Casa Dorn. As minas.\" Respondeu sem piscar. Depois, mais baixo: \"Mas eu casei por amor, e nunca fechei uma conta em casa.\"" },
          { tom: 'acolher', texto: "Você é casado, Otaviano?", peso: 3, reage: "\"Fui. Trinta anos. Ela contava melhor que eu.\" Ele dobrou a folha. Foi a primeira vez que você o viu sem saber o que fazer com as mãos." },
        ],
      },
      {
        id: 'otaviano:casado', quando: 'casado', cena: "Otaviano abre o livro numa página marcada com uma fita.",
        abre: "A casa de {conjuge} gastou quarenta coroas em velas este mês, Majestade. Quarenta. Eu não digo nada. Só deixo registrado que não digo nada.",
        respostas: [
          { tom: 'brincar', texto: "Diga que fui eu que acendi.", peso: 2, reage: "\"O senhor?\" Ele ficou pálido. \"Eu apago velas desde 1402, Majestade.\" Mas riu, um riso curto, e riscou a linha do livro." },
          { tom: 'direto', texto: "Corte pela metade.", peso: 1, reage: "\"Pela metade.\" Anotou. Hesitou. \"Ou quase. Casamento no escuro, Majestade, sai mais caro.\"" },
          { tom: 'acolher', texto: "Deixa. É a primeira casa feliz deste castelo.", peso: 2, reage: "Ele pensou um tempo, contando moedas na palma. \"Uma casa feliz.\" Fechou o livro. \"Isso não tem rubrica. Vou abrir uma.\"" },
        ],
      },
      {
        id: 'otaviano:espirro', cena: 'Otaviano espirra três vezes e pede desculpas a cada uma.',
        abre: 'Perdão, Majestade. É o pó dos livros de conta. Ou é a morte chegando. Na minha idade, nunca se sabe qual dos dois.',
        respostas: [
          { tom: 'brincar', texto: 'Se for a morte, que ela traga os recibos.', peso: 2, reage: 'Ele quase riu. Tossiu para disfarçar. "Traria, Majestade. A morte é a única que paga em dia."' },
          { tom: 'acolher', texto: 'Vá ver o físico. É uma ordem.', peso: 2, reage: '"Uma ordem." Anotou num papelzinho, como anota tudo. Você desconfia que o papel vai para uma pasta chamada "ordens que eu cumpri".' },
          { tom: 'direto', texto: 'Então vamos às contas antes que seja a morte.', peso: 1, reage: '"Sábio, Majestade." Abriu o livro na hora. Falaram de trigo e de juros até a vela acabar. Ele pareceu feliz.' },
        ],
      },
      {
        id: 'otaviano:abaco', cena: 'Ele trouxe um ábaco velho de casa. Falta uma conta numa das varetas.',
        abre: 'Meu pai me deu este ábaco quando eu tinha sete anos. Falta a conta do nove. Aprendi a somar sem o nove, Majestade. Até hoje faço as contas pulando ele.',
        respostas: [
          { tom: 'brincar', texto: 'Então é por isso que o tesouro nunca fecha.', peso: 1, reage: '"Majestade!" Escandalizado. Depois, refazendo uma conta de cabeça: "Não. Não é por isso. Acho."' },
          { tom: 'acolher', texto: 'Me ensina a somar sem o nove?', peso: 3, reage: 'Ele ensinou. Você errou tudo. Ele corrigiu cada erro com uma paciência que ninguém sabia que ele tinha.' },
          { tom: 'direto', texto: 'Vou mandar fazer uma conta nova para ele.', peso: 2, reage: '"Não!" Abraçou o ábaco. "Perdão. Quero dizer: não precisa. Ele é assim. Eu também."' },
        ],
      },
    ],
    frio: {
      id: 'otaviano:frio', cena: 'Otaviano chega com o livro de contas fechado na frente do peito, como um escudo.',
      abre: 'Majestade. Se for para me despedir, prefiro que seja rápido. Já arrumei a mesa.',
      respostas: [
        { tom: 'acolher', texto: 'Não é despedida. É conversa.', peso: 3, reage: 'Ele demorou para acreditar. Abriu o livro, fechou, abriu de novo. "Conversa. Está bem." Não sorriu, mas ficou.' },
        { tom: 'direto', texto: 'Ninguém vai ser despedido hoje.', peso: 2, reage: '"Hoje." Ele ouviu a palavra que você não disse. Mas sentou.' },
        { tom: 'provocar', texto: 'Se eu quisesse, você já saberia.', peso: -2, reage: '"Saberia, sim." Saiu com o livro ainda no peito.' },
      ],
    },
  },

  brasia: {
    arco: 'O caldo de Teodoro',
    premio: { grupo: 'povo:valtheris', peso: 3, label: 'A cozinha do castelo fala bem do soberano', fim: 'Na cozinha, já contam que você sabe o segredo do caldo. O povo da capital gosta de ouvir isso.' },
    caps: [
      {
        id: 'brasia:1', cena: 'A Tia Brásia trouxe uma tigela tampada com um pano e não diz o que é antes de você provar.',
        abre: 'Prova. Não, não pergunta. Prova. E aí? Teodoro tomou esse caldo trinta anos e nunca adivinhou o que tem dentro. Morreu sem saber. Bem feito.',
        respostas: [
          { tom: 'brincar', texto: 'Tem carinho. E muito sal.', peso: 3, reage: '"Sal, ele diz!" Ela bateu com o pano no seu braço. "Carinho tem. Sal tem pouco. Errou, {menino}, mas errou bonito."' },
          { tom: 'direto', texto: 'Tem uma coisa tostada. E algo doce no fim.', peso: 4, reage: 'Ela parou de limpar as mãos. "Ninguém nunca chegou perto." Olhou você como quem olha um ladrão de receita. "Está quase. Não vou contar o resto."', teste: { skill: 'faro', dc: 10, pesoFalha: 1, falha: 'Você chutou hortelã. Ela riu tanto que precisou sentar. "Não tem hortelã nenhuma! Teodoro também chutava hortelã."' } },
          { tom: 'acolher', texto: 'Está igual ao de antes da coroa.', peso: 3, reage: 'Ela ficou quieta um tempo, coisa rara. "É o mesmo. Eu é que tinha medo de você ter mudado de gosto." Limpou as mãos no avental. Estavam limpas.' },
        ],
      },
      {
        id: 'brasia:2', cena: 'Ela fecha a porta da cozinha e manda o ajudante buscar uma lenha que ninguém precisa.',
        abre: 'Vou contar uma coisa que ninguém sabe. Teodoro descia aqui de madrugada, de camisola, para comer pão com banha escondido do físico. Sentava naquele banquinho ali. O seu banquinho, agora, se quiser.',
        respostas: [
          { tom: 'acolher', texto: 'Quero. Guarda o banquinho para mim.', peso: 4, reage: '"Já está guardado." Ela empurrou o banquinho com o pé até você. "Pão com banha, então?" Foi o melhor pão com banha de Eldoria.' },
          { tom: 'brincar', texto: 'De camisola? O rei Teodoro?', peso: 3, reage: '"Azul, com estrelinhas. Presente da rainha, que os deuses a guardem." Ela riu com a mão na boca. "Se contar para alguém, eu nego."' },
          { tom: 'direto', texto: 'Ele falava do reino aqui embaixo?', peso: 2, reage: '"Falava de tudo, menos do reino. Aqui era o lugar dele não ser rei." Ela olhou você de lado. "Pode ser o seu também."' },
        ],
      },
      {
        id: 'brasia:3', cena: 'A Tia Brásia está com o avental do avesso, sinal de que vai fazer uma coisa séria.',
        abre: 'Senta. Vou te ensinar o caldo. Casca de cebola tostada no fogo até quase queimar, e uma colher de mel no fim. Só isso. Trinta anos de segredo por uma casca e uma colher. Agora você sabe e eu posso morrer em paz. Não agora. Mas posso.',
        respostas: [
          { tom: 'acolher', texto: 'Não morre não. Quem mais vai me chamar de {menino}?', peso: 4, reage: '"Ninguém, porque ninguém tem coragem." Ela puxou sua orelha, de leve, como fazia antes. Depois olhou para a porta, para ver se ninguém viu.' },
          { tom: 'brincar', texto: 'Mel? Trinta anos e era mel?', peso: 3, reage: '"Era mel!" Ela ria e chorava ao mesmo tempo. "Teodoro ia ficar furioso." Fez o sinal da Ordem para o rei morto, e riu mais um pouco.' },
          { tom: 'direto', texto: 'Vou mandar servir esse caldo no banquete.', peso: 2, reage: '"No banquete? Para os duques?" Ela pensou. "Serve. Mas não conta de quem é. Deixa eles quebrarem a cabeça como o velho."' },
        ],
      },
    ],
    soltas: [
      {
        id: 'brasia:solteiro', quando: 'solteiro', cena: "A Tia Brásia está cortando cebola e olhando você de canto.",
        abre: "Então. Tem alguém? Não faz essa cara. Cozinhei para três rainhas e um rei viúvo. Sei quando alguém come pensando em outra pessoa.",
        respostas: [
          { tom: 'brincar', texto: "Só penso no seu caldo, Tia.", peso: 3, reage: "\"Mentiroso.\" Ela apontou a faca de cebola para você. \"Mas mentiroso educado. Puxou a mim.\"" },
          { tom: 'acolher', texto: "Tem alguém. Não sei se é recíproco.", peso: 3, reage: "\"Recíproco!\" Ela riu. \"Fala difícil desde que pôs a coroa.\" Depois, séria: \"Traz para comer aqui. Pela comida eu descubro em dez minutos.\"" },
          { tom: 'direto', texto: "Não tenho tempo para isso, Tia.", peso: -1, reage: "\"Tempo.\" Ela cortou a cebola com mais força. \"Teodoro também não tinha. Morreu sem ninguém para segurar a mão dele, a não ser eu.\"" },
        ],
      },
      {
        id: 'brasia:casado', quando: 'casado', cena: "A Tia Brásia está com um sorriso de quem sabe demais.",
        abre: "{Conjuge} desceu na cozinha ontem e me perguntou do que você gosta de comer. Eu disse: de tudo, até de casca de pão. Agora sabe mais de você do que a corte inteira.",
        respostas: [
          { tom: 'brincar', texto: "Não contou da vez que comi sabão, contou?", peso: 3, reage: "\"Contei.\" Ela nem fingiu arrependimento. \"Achou uma graça. Casamento bom começa rindo de bobagem.\"" },
          { tom: 'acolher', texto: "Que bom que vocês se dão bem.", peso: 3, reage: "\"Me dou bem com quem cuida de você.\" Ela limpou as mãos no avental. \"Se fizer você chorar, a sopa de {conjuge} vai ter alho até o fim dos tempos.\"" },
          { tom: 'direto', texto: "E o que mais você contou?", peso: 2, reage: "\"O necessário.\" Ela sorriu de um jeito que dava medo. \"Que você ronca. Que tem medo de ganso. Coisas de família.\"" },
        ],
      },
      {
        id: 'brasia:botao', cena: 'Ela traz um pano de prato dobrado com uma coisa dentro.',
        abre: 'Achei isso no seu quartinho de antes, nos fundos. Um botão de madeira. Era seu, não era? Guardei. Coroa não precisa de botão, mas gente precisa.',
        respostas: [
          { tom: 'acolher', texto: 'Era meu. Que bom que guardou.', peso: 3, reage: '"Eu guardo tudo. Até as suas manhas." Ela costurou o botão na sua capa ali mesmo, com você vestido, resmungando o tempo todo.' },
          { tom: 'brincar', texto: 'Pode ser o botão de qualquer um, Tia.', peso: 1, reage: '"De qualquer um, não. Esse tem a marca do seu dente, de quando você roía tudo." Você olhou. Tinha.' },
          { tom: 'direto', texto: 'Guarda para mim. Aqui em cima ele se perde.', peso: 2, reage: 'Ela guardou no bolso do avental, junto com uma chave, um pedaço de queijo e uma moeda furada. "Aqui não se perde nada."' },
        ],
      },
      {
        id: 'brasia:sopa', cena: 'A Tia Brásia está brava com alguém, e não é com você.',
        abre: 'Aquela Dama Vaelmont devolveu a minha sopa porque estava "plebeia demais". Plebeia! Sopa não tem nobreza, {menino}. Tem tempero ou não tem.',
        respostas: [
          { tom: 'brincar', texto: 'Manda de novo, com o dobro de alho.', peso: 3, reage: '"Com o triplo." Os olhos dela brilharam. Você desconfia que acabou de começar uma guerra na cozinha. E que vai ganhar.' },
          { tom: 'acolher', texto: 'Sua sopa é melhor que muita casa nobre.', peso: 2, reage: '"Que muitas, não. Que todas." Ela se acalmou. Um pouco. Limpou as mãos no avental três vezes.' },
          { tom: 'direto', texto: 'Vou falar com a Dama.', peso: 1, reage: '"Não fala nada, que fica pior. Deixa comigo." Ela sorriu de um jeito que dava medo. Melhor não perguntar.' },
        ],
      },
    ],
    frio: {
      id: 'brasia:frio', cena: 'A Tia Brásia veio, mas não trouxe nada. Nem caldo, nem pão. Isso nunca aconteceu.',
      abre: 'Pode falar. Mas eu não vou fingir que está tudo bem. Você esqueceu de onde veio, {menino}.',
      respostas: [
        { tom: 'acolher', texto: 'Tem razão. Me desculpa, Tia.', peso: 4, reage: 'Ela olhou um tempo. "Desculpa não enche barriga." Mas no dia seguinte tinha caldo na sua mesa. Sem bilhete.' },
        { tom: 'direto', texto: 'Não esqueci. Só ando sem tempo.', peso: -1, reage: '"Sem tempo." Ela repetiu como quem cospe um caroço. Saiu sem limpar as mãos no avental.' },
        { tom: 'brincar', texto: 'Nem um pãozinho, Tia?', peso: 1, reage: '"Pãozinho!" Ela quase riu. Quase. "Pãozinho é para quem lembra da cozinha." Saiu, mas deixou a porta aberta.' },
      ],
    },
  },

  pardal: {
    arco: 'As letras do Pardal',
    premio: { peso: 4, label: 'Você ensinou o Pardal a ler', fim: 'O Pardal agora lê os bilhetes que leva: as investigações dele ficam mais fáceis.' },
    caps: [
      {
        id: 'pardal:1', cena: 'O Pardal entra de lado, olhando para a porta do gabinete.',
        abre: 'Majestade, o que tá escrito na sua porta? Os pajens dizem que é "proibido Pardal". Eu acho que é mentira. Mas não sei ler, então não sei.',
        respostas: [
          { tom: 'brincar', texto: 'Está escrito "proibido Pardal". Em letra grande.', peso: 1, reage: 'Ele ficou parado. Depois viu sua cara. "O senhor tá mentindo!" Riu tanto que caiu um pão do bolso. "Não é meu. Juro pela minha mãe."' },
          { tom: 'acolher', texto: 'Vem cá que eu te mostro as letras.', peso: 4, reage: 'Você mostrou. G, A, B, I, N, E, T, E. Ele repetiu cada letra como se fosse um segredo de guerra. Saiu falando "gabinete" para o castelo inteiro.' },
          { tom: 'direto', texto: 'Quer aprender a ler?', peso: 3, reage: '"Eu? Ler?" Olhou para os lados, como se alguém fosse rir. Ninguém riu. "Quero. Mas não conta pros pajens."' },
        ],
      },
      {
        id: 'pardal:2', cena: 'As mãos do Pardal estão brancas de giz até os cotovelos.',
        abre: 'Majestade, vem ver! Escrevi na parede da cavalariça. Todas as letras que o senhor ensinou. A Tia Brásia disse que vai me matar. Mas primeiro vem ver.',
        respostas: [
          { tom: 'acolher', texto: 'Vamos ver agora mesmo.', peso: 4, reage: 'Na parede, letras tortas do tamanho de um cavalo. O R estava ao contrário. Você não disse nada. Ele percebeu sozinho e consertou, todo orgulhoso.' },
          { tom: 'brincar', texto: 'A Tia Brásia mata, mas eu salvo.', peso: 3, reage: '"Promete?" Ele cuspiu na mão e estendeu. Você apertou. É o acordo mais sério que você assinou este ano.' },
          { tom: 'direto', texto: 'Faltam letras. Eu te ensino o resto agora.', peso: 4, reage: 'Você explicou o Q, que não serve para nada sem o U. Ele achou a maior injustiça do mundo. Mas aprendeu.', teste: { skill: 'tinta', dc: 9, pesoFalha: 1, falha: 'Você se enrolou para explicar o Ç. Ele olhou você com pena. "Tudo bem, Majestade. Ninguém sabe tudo."' } },
        ],
      },
      {
        id: 'pardal:3', cena: 'O Pardal traz um papel dobrado em oito, amassado de tanto que segurou.',
        abre: 'Escrevi o seu nome, Majestade. Sozinho. Tá aqui: {errado}.',
        respostas: [
          { tom: 'acolher', texto: 'Está perfeito. Vou guardar.', peso: 4, reage: 'Ele ficou vermelho até as orelhas. Você guardou o papel na gaveta das coisas importantes, entre um tratado e uma carta de Teodoro. Ele viu onde você guardou.' },
          { tom: 'direto', texto: 'Quase. Olha essa letra aqui.', peso: 3, reage: 'Ele olhou, franziu a testa, pegou o carvão e consertou: {nome}. "Da próxima vez eu acerto de primeira." Agora ele lê os bilhetes que leva.' },
          { tom: 'brincar', texto: '{errado}? Gostei. Vou mudar meu nome.', peso: 3, reage: '"Pode não!" Ele ria e estava apavorado ao mesmo tempo. "Vão achar que o rei não sabe o próprio nome!" Pegou o papel de volta para consertar.' },
        ],
      },
    ],
    soltas: [
      {
        id: 'pardal:solteiro', quando: 'solteiro', cena: "O Pardal entra correndo e para no meio da sala, sem fôlego.",
        abre: "Majestade, os pajens tão apostando com quem o senhor vai casar. Eu apostei duas cenouras. Não posso dizer em quem. Mas é alguém bonito. Ou rico. Ou os dois.",
        respostas: [
          { tom: 'brincar', texto: "Duas cenouras? Aposta mais alto.", peso: 3, reage: "\"Três!\" Ele correu para mudar a aposta antes que você mudasse de ideia. Você acaba de mexer no mercado de cenouras do castelo." },
          { tom: 'direto', texto: "Em quem você apostou, Pardal?", peso: 2, reage: "Ele tapou a boca com as duas mãos. Depois, por entre os dedos: \"Não posso. É ética de pajem.\" Ninguém sabia que pajem tinha ética." },
          { tom: 'acolher', texto: "E você, Pardal? Gosta de alguém?", peso: 2, reage: "Ele ficou vermelho até a raiz do cabelo. \"Da filha da Rosalva, não.\" Ninguém tinha perguntado da filha da Rosalva." },
        ],
      },
      {
        id: 'pardal:casado', quando: 'casado', cena: "O Pardal estende um bilhete dobrado, olhando para o teto.",
        abre: "{Conjuge} me deu uma moeda pra trazer isso pro senhor. Eu não li. Quer dizer, eu vi. Tinha um coração desenhado. Ver não é ler.",
        respostas: [
          { tom: 'brincar', texto: "E o que mais tinha no bilhete?", peso: 2, reage: "\"Que o senhor ronca.\" Ele saiu correndo antes que você pudesse responder. Você ronca?" },
          { tom: 'acolher', texto: "Leva a resposta. Com outro coração.", peso: 3, reage: "Você desenhou um coração torto. Ele olhou, crítico. \"O de {conjuge} era melhor.\" Levou mesmo assim, correndo." },
          { tom: 'direto', texto: "Você abriu um bilhete que não era seu?", peso: 1, reage: "\"Não abri! Ele abriu sozinho.\" Ele pensou. \"Juro pela minha mãe.\"" },
        ],
      },
      {
        id: 'pardal:olho', cena: 'O Pardal tem um olho roxo e jura que caiu da escada.',
        abre: 'Caí da escada, Majestade. Uma escada com o filho do Lorde Merrow em cima. Mas caí sozinho. Juro pela minha mãe.',
        respostas: [
          { tom: 'acolher', texto: 'Ninguém encosta em você. Vou falar com ele.', peso: 3, reage: '"Não fala!" Depois pensou. "Fala só um pouquinho." Saiu andando mais reto do que entrou.' },
          { tom: 'brincar', texto: 'E a escada? Ficou como?', peso: 3, reage: '"A escada ficou com o nariz sangrando." Ele sorriu, com o olho roxo e tudo. "Juro pela minha mãe."' },
          { tom: 'direto', texto: 'Me ensina a cair desse jeito.', peso: 2, reage: 'Ele mostrou, no tapete do gabinete. Um guarda entrou na hora errada. A corte vai falar disso uma semana.' },
        ],
      },
      {
        id: 'pardal:bolso', cena: 'O Pardal tira do bolso, um por um: um pão, uma cenoura, uma colher de prata.',
        abre: 'Isso não é meu, Majestade. Nada disso. A colher eu achei. O pão me deram. A cenoura é do cavalo, mas ele não ia comer.',
        respostas: [
          { tom: 'brincar', texto: 'A colher é minha. A cenoura pode ficar.', peso: 3, reage: 'Ele devolveu a colher com uma reverência de duque. Comeu a cenoura na sua frente, devagar, para mostrar que agora era dele.' },
          { tom: 'direto', texto: 'Devolve a colher para a cozinha.', peso: 1, reage: '"Devolvo." Devolveu. Você sabe porque a Tia Brásia veio dizer que a colher apareceu. E que sumiu uma faca.' },
          { tom: 'acolher', texto: 'Você está com fome, Pardal?', peso: 3, reage: 'Ele demorou para responder. "Sempre, Majestade." Você mandou vir um prato. Ele comeu tudo e guardou o osso no bolso, por via das dúvidas.' },
        ],
      },
    ],
    frio: {
      id: 'pardal:frio', cena: 'O Pardal fica na porta. Não entra correndo, como sempre.',
      abre: 'O senhor me chamou? Pensei que o senhor não gostava mais de pardal.',
      respostas: [
        { tom: 'acolher', texto: 'Eu gosto. Errei com você. Entra.', peso: 4, reage: 'Ele entrou devagar. Depois mais rápido. No fim, já estava sentado na sua cadeira, contando fofoca. Ainda dá tempo.' },
        { tom: 'brincar', texto: 'De pardal eu gosto. De pardal ladrão...', peso: 1, reage: 'Ele não riu. "Eu nunca roubei do senhor." Saiu. Mas olhou para trás na porta.' },
        { tom: 'direto', texto: 'Tenho um recado para você levar.', peso: 1, reage: 'Ele pegou o recado e foi. Sem conversa. Do jeito que se trata um menino de recado.' },
      ],
    },
  },

  rosalva: {
    arco: 'A música da Nina',
    premio: { peso: 6, label: 'Você ouviu a música da filha dela', fim: 'Rosalva não vai esquecer esta tarde. Nem a Nina.' },
    caps: [
      {
        id: 'rosalva:1', cena: 'Rosalva olha para a porta antes de falar. Duas vezes.',
        abre: 'A minha menina, a Nina. Ela canta enquanto eu lavo. Os lençóis do senhor ficam com a música dela. Eu não disse nada, Majestade.',
        respostas: [
          { tom: 'acolher', texto: 'Que música ela canta?', peso: 3, reage: 'Rosalva cantarolou, tão baixo que parecia vento. Uma cantiga de Esteren sobre um peixe que queria ser rei. Parou no meio. "O resto ela sabe."' },
          { tom: 'brincar', texto: 'Então é por isso que eu durmo tão bem.', peso: 3, reage: 'Ela sorriu, coisa que quase ninguém viu. Tapou a boca com a mão molhada de sabão. Saiu sem dizer mais nada, sorrindo.' },
          { tom: 'direto', texto: 'E a febre dela?', peso: 2, reage: '"Melhor. Tosse de noite, ainda." Ela contou as noites nos dedos. Eram muitas. Depois agradeceu por você ter perguntado. Ninguém pergunta.' },
        ],
      },
      {
        id: 'rosalva:2', cena: 'Rosalva olha para a porta, e depois para o trono no fim do corredor.',
        abre: 'A Nina quer ver o trono. Só ver, de longe. Ela acha que é de ouro. Eu disse que é de madeira com tinta. Ela não acreditou.',
        respostas: [
          { tom: 'acolher', texto: 'Traga a Nina amanhã. Ela pode sentar.', peso: 4, reage: 'No dia seguinte, uma menina magrinha sentou no trono de Eldoria e balançou as pernas. Disse que era duro. Que preferia a pedra da lavanderia. Rosalva chorou atrás da coluna, sem fazer barulho.' },
          { tom: 'brincar', texto: 'Diga que é de ouro. Não estraga a mágica.', peso: 3, reage: '"É de ouro", ela repetiu, testando. Gostou. "Vou dizer que o senhor confirmou." Agora é oficial.' },
          { tom: 'direto', texto: 'Ela pode vir no dia de audiência pública.', peso: 2, reage: 'A Nina veio, ficou no fundo da sala e passou a audiência inteira olhando para a sua coroa, não para o trono.' },
        ],
      },
      {
        id: 'rosalva:3', cena: 'Rosalva entra com a menina pela mão. A Nina se esconde atrás da saia da mãe.',
        abre: 'Canta, Nina. A que você fez. (para você) Ela fez uma música. Sobre o senhor. Eu não ajudei. Eu não disse nada, Majestade.',
        respostas: [
          { tom: 'acolher', texto: 'Canta, Nina. Eu quero ouvir.', peso: 4, reage: 'A Nina cantou sobre um soberano que lavava a própria capa e dava sabão aos pobres. Não rimava. Você não lembra de ter ouvido nada mais bonito neste castelo.' },
          { tom: 'brincar', texto: 'Se é sobre mim, tem que falar do meu nariz.', peso: 3, reage: 'A Nina riu e inventou na hora um verso sobre o seu nariz. Rosalva tapou a boca dela, horrorizada. Você pediu bis.' },
          { tom: 'direto', texto: 'Cantar junto com ela.', acao: true, peso: 4, reage: 'Você cantou junto, desafinado. A Nina corrigiu. Rosalva riu alto: foi a primeira vez que alguém no castelo ouviu a voz dela inteira.', teste: { skill: 'encanto', dc: 9, pesoFalha: 2, falha: 'Você esqueceu a letra no segundo verso. A Nina olhou você com pena e cantou de novo, mais devagar, para você aprender.' } },
        ],
      },
    ],
    soltas: [
      {
        id: 'rosalva:solteiro', quando: 'solteiro', cena: "Rosalva olha para a porta e baixa ainda mais a voz.",
        abre: "Os lençóis contam muita coisa, Majestade. Os seus contam que o senhor dorme sozinho e se vira a noite inteira. Eu não disse nada.",
        respostas: [
          { tom: 'acolher', texto: "Não durmo bem, é verdade.", peso: 3, reage: "Ela assentiu. Na noite seguinte havia um raminho de lavanda debaixo do seu travesseiro. Ninguém viu quem pôs." },
          { tom: 'brincar', texto: "E os lençóis dos outros, contam o quê?", peso: 3, reage: "Ela olhou a porta duas vezes. Depois contou. Você nunca mais vai olhar o Lorde Merrow do mesmo jeito." },
          { tom: 'direto', texto: "Isso não é assunto seu, Rosalva.", peso: -2, reage: "Ela baixou a cabeça. \"Não é.\" Saiu com o cesto. Os lençóis passaram a vir dobrados com uma perfeição gelada." },
        ],
      },
      {
        id: 'rosalva:casado', quando: 'casado', cena: "Rosalva olha para a porta. Traz uma camisa sua dobrada no braço.",
        abre: "{Conjuge} pediu para eu lavar esta camisa com cuidado. Disse que tem o seu cheiro. Lavei sem sabão, só com água. Eu não disse nada.",
        respostas: [
          { tom: 'acolher', texto: "Você entende de gente, Rosalva.", peso: 3, reage: "\"De roupa\", ela corrigiu, baixinho. \"Roupa é gente sem ninguém dentro.\" Disse isso e foi embora, como quem não disse nada." },
          { tom: 'brincar', texto: "Então eu cheiro bem? Que alívio.", peso: 3, reage: "Ela fez uma careta pensativa, como quem avalia. Depois balançou a mão: mais ou menos. Riu sem som." },
          { tom: 'direto', texto: "Diga a {conjuge} que achei bonito.", peso: 2, reage: "Ela não disse. Mas no dia seguinte a camisa apareceu na cama de {conjuge}, dobrada com uma fita." },
        ],
      },
      {
        id: 'rosalva:lenco', cena: 'Rosalva olha para a porta. Tem um sorriso pequeno que ela tenta esconder.',
        abre: 'Hoje a Dama Vaelmont disse que o senhor come como cavalariço. Eu não disse nada. Mas pus sabão de cinza no lenço dela.',
        respostas: [
          { tom: 'brincar', texto: 'Muito bem. Sabão de cinza arde?', peso: 3, reage: '"Arde." Ela quase sorriu. "Um pouco. Só no nariz."' },
          { tom: 'acolher', texto: 'Não se arrisque por mim, Rosalva.', peso: 2, reage: 'Ela deu de ombros. Na lavanderia, arriscar é lavar seda com água quente. Isso aqui não é nada.' },
          { tom: 'direto', texto: 'Eu como como cavalariço, sim.', peso: 2, reage: 'Ela olhou você de cima a baixo e concordou, séria. Depois foi embora. Você não sabe se foi elogio.' },
        ],
      },
      {
        id: 'rosalva:sabao', cena: 'Rosalva mostra as mãos, vermelhas e rachadas.',
        abre: 'O sabão novo do castelo. Comprado da Liga. Queima. O velho, de cinza, era melhor e mais barato. Ninguém pergunta à lavadeira.',
        respostas: [
          { tom: 'acolher', texto: 'Eu pergunto. Volta o sabão de cinza.', peso: 3, reage: 'Ela ficou olhando as próprias mãos, como se já sentisse a diferença. Uma semana depois, a lavanderia inteira cheirava a cinza de novo.' },
          { tom: 'direto', texto: 'Quanto a Liga cobra pelo sabão?', peso: 2, reage: '"O dobro." Ela sabe o preço de tudo que passa pela lavanderia. Às vezes você esquece que quem lava sabe mais que quem compra.' },
          { tom: 'brincar', texto: 'Vou mandar o Quell lavar um lençol.', peso: 3, reage: 'Rosalva riu sem som, os ombros sacudindo. Imaginou a cena. Você também. Valeu mais que o sabão.' },
        ],
      },
    ],
    frio: {
      id: 'rosalva:frio', cena: 'Rosalva está na porta com um cesto de roupa, como se estivesse só de passagem. Desta vez, nem olha a porta.',
      abre: 'O senhor chamou. Eu vim. Não tenho nada para contar.',
      respostas: [
        { tom: 'acolher', texto: 'Não precisa contar. Só senta um pouco.', peso: 3, reage: 'Ela sentou na beirada da cadeira, com o cesto no colo. Ficou um tempo. Não disse nada. Mas ficou.' },
        { tom: 'direto', texto: 'Sei que tem. Mas não vou forçar.', peso: 2, reage: 'Ela olhou a porta, enfim. "Ainda não." Foi embora com o cesto. É um começo.' },
        { tom: 'provocar', texto: 'Para que serve uma Muda que não conta?', peso: -3, reage: 'Ela recebeu a frase como um tapa, sem mudar o rosto. Pegou o cesto e saiu. A porta fechou sem barulho nenhum.' },
      ],
    },
  },

  ysolene: {
    arco: 'O duelo de frases',
    premio: { grupo: 'casa:vaelmont', peso: 3, label: 'A Dama Vaelmont passou para o lado do soberano', fim: 'A Casa Vaelmont fica sabendo de que lado a Dama está agora.' },
    caps: [
      {
        id: 'ysolene:1', cena: 'A Dama Vaelmont senta antes de ser convidada, abre o leque e fecha de novo, com um estalo.',
        abre: 'Na minha casa, aos doze anos, aprendemos a ferir com uma frase. Teodoro nunca soube. Vamos ver o senhor. Eu começo: "O trono lhe cai bem, Majestade. Quase como se fosse seu."',
        respostas: [
          { tom: 'provocar', texto: 'Responder à altura.', acao: true, peso: 4, reage: 'Você disse: "Cai, sim. Já me levantei de lugares piores, e com mais elegância que muita gente de nove gerações." Ela ficou em silêncio. Depois bateu o leque na palma, uma vez. Na casa dela, isso é aplauso.', teste: { skill: 'lingua', dc: 10, pesoFalha: -1, falha: 'Você abriu a boca e saiu um "{obrigado}". Ela sorriu com pena. "{Obrigado}. Que encanto." Vai contar isso no jantar.' } },
          { tom: 'acolher', texto: 'Não sei ferir com frases. Me ensina?', peso: 2, reage: '"Ensinar." Ela provou a palavra. "Ninguém nunca me pediu isso." Ficou desconfiada, e lisonjeada. Mais lisonjeada.' },
          { tom: 'direto', texto: 'Não vim brincar de duelo, Dama.', peso: -1, reage: '"Não veio brincar." Ela fechou o leque devagar. "Então o senhor perdeu antes de começar." Mas guardou alguma coisa na cabeça. Você viu.' },
        ],
      },
      {
        id: 'ysolene:2', cena: 'Hoje ela veio sem o leque. As mãos não sabem onde ficar.',
        abre: 'Vou dizer uma coisa e o senhor vai esquecer que eu disse. Eu detesto o cravo. Toco desde os cinco anos, todo jantar, porque minha mãe tocava. Nove gerações de cravo, Majestade. É insuportável.',
        respostas: [
          { tom: 'brincar', texto: 'Decreto: o cravo está proibido nos jantares.', peso: 4, reage: 'Ela riu alto, de boca aberta, sem leque para esconder. Depois olhou em volta, horrorizada consigo mesma. "O senhor não fez isso." Fez. A corte não entendeu nada.' },
          { tom: 'acolher', texto: 'Então toque o que quiser. Ou nada.', peso: 3, reage: '"Nada." Ela gostou da ideia como quem gosta de um vestido novo. "Nunca pensei no nada."' },
          { tom: 'direto', texto: 'Por que está me contando isso?', peso: 1, reage: '"Porque o senhor é a única pessoa no castelo que não tem um cravo para tocar." Ela levantou. "E porque já disse. Esqueça."' },
        ],
      },
      {
        id: 'ysolene:3', cena: 'O leque está aberto, mas parado. Ela escolhe as palavras devagar.',
        abre: 'A corte apostava que o senhor não passaria de um inverno. Eu apostei também. Perdi. A Casa Vaelmont não gosta de perder, Majestade. Gosta menos ainda de estar do lado errado.',
        respostas: [
          { tom: 'acolher', texto: 'Fico feliz que tenha perdido.', peso: 3, reage: '"Feliz." Ela escondeu um sorriso atrás do leque, como fazem há nove gerações. "Eu também, Majestade. Não conte a ninguém."' },
          { tom: 'brincar', texto: 'Quanto perdeu? Eu cobro a metade.', peso: 4, reage: '"Trinta coroas e um cavalo." Ela riu. "O cavalo o senhor pode ter. Morde." Mandou o cavalo no dia seguinte. Morde.' },
          { tom: 'direto', texto: 'Então fique do lado certo. O meu.', peso: 4, reage: 'Você disse sem sorrir. Ela olhou longamente, com o leque parado. Depois inclinou a cabeça, devagar, como só se inclina para um soberano. "Do lado certo, Majestade."', teste: { skill: 'peso', dc: 10, pesoFalha: 1, falha: 'Saiu um pouco alto demais. Ela sorriu. "Calma, Majestade. Ninguém vence um Vaelmont gritando." Mas ficou, e isso já diz algo.' } },
        ],
      },
    ],
    soltas: [
      {
        id: 'ysolene:solteiro', quando: 'solteiro', cena: "A Dama Vaelmont aponta o leque para você, como quem escolhe um tecido.",
        abre: "A corte inteira sabe que o senhor não é casado, Majestade. Eu tenho uma sobrinha. Nove gerações, dentes bons, toca cravo. Infelizmente.",
        respostas: [
          { tom: 'brincar', texto: "Toca cravo? Então não.", peso: 3, reage: "Ela riu pelo nariz. \"Eu sabia que o senhor diria isso. Eu também não me casaria com ela.\" Fechou o leque, satisfeita com alguma coisa." },
          { tom: 'direto', texto: "Não caso para agradar casa nenhuma.", peso: 1, reage: "\"Todo mundo casa para agradar alguma casa, Majestade. Uns admitem.\" Ela levantou. \"Pense na sobrinha. Ou em quem vai pensar pelo senhor.\"" },
          { tom: 'acolher', texto: "E a senhora, Dama? Nunca casou?", peso: 2, reage: "Silêncio. \"Casei. Ele tocava cravo.\" Ela abriu o leque e nunca mais disse nada sobre isso." },
        ],
      },
      {
        id: 'ysolene:casado', quando: 'casado', cena: "A Dama Vaelmont fecha o leque com um estalo seco.",
        abre: "{Conjuge} usou azul no banquete, Majestade. Azul, numa terça-feira. Alguém precisa ensinar as regras a quem dorme na cama real.",
        respostas: [
          { tom: 'brincar', texto: "Eu escolhi o azul. Gosto de terça.", peso: 3, reage: "Ela olhou você longamente. \"Então o senhor também precisa de aula.\" Mas o leque tremeu de riso." },
          { tom: 'direto', texto: "Ninguém vai ensinar nada a {conjuge}.", peso: 1, reage: "\"Ninguém.\" Ela fechou o leque. \"Então a corte vai ensinar. E a corte ensina mal.\"" },
          { tom: 'acolher', texto: "Ensine a senhora, com gentileza.", peso: 3, reage: "\"Gentileza.\" Ela provou a palavra. \"Não é o meu forte. Posso tentar.\" Na semana seguinte, {conjuge} apareceu de verde, e a corte aprovou." },
        ],
      },
      {
        id: 'ysolene:pavao', cena: 'Ela aponta o leque fechado para a janela, onde passa alguém de chapéu.',
        abre: 'A Casa Merrow apareceu na corte com um chapéu de pena de pavão. Inteira, Majestade. A pena e o pavão. Precisamos de leis contra isso.',
        respostas: [
          { tom: 'brincar', texto: 'Proíbo pavões na corte. Inteiros.', peso: 3, reage: '"Só os inteiros." Ela aprovou com o leque. "O senhor está aprendendo." Vai contar a frase no jantar como se fosse dela.' },
          { tom: 'acolher', texto: 'Eu achei bonito o chapéu.', peso: -1, reage: 'Ela fechou o leque devagar. "Bonito." Silêncio. "Vou fingir que não ouvi, pelo bem da sua reputação."' },
          { tom: 'direto', texto: 'Que lei a senhora sugere?', peso: 2, reage: 'Ela sugeriu sete, com artigos e parágrafos. Tinha pensado nisso antes. Bem antes.' },
        ],
      },
      {
        id: 'ysolene:alho', cena: 'A Dama Vaelmont abana o leque aberto bem perto do nariz.',
        abre: 'A sua cozinheira me mandou uma sopa com tanto alho que o meu cachorro fugiu de casa. Imagino que foi um recado.',
        respostas: [
          { tom: 'brincar', texto: 'Foi um recado. Do alho.', peso: 3, reage: 'Ela riu pelo nariz, contra a vontade. "O alho tem uma casa poderosa, Majestade." Desde então, a sopa dela vem normal. Quase.' },
          { tom: 'acolher', texto: 'Vou pedir desculpas à senhora por ela.', peso: 1, reage: '"Não peça. Ela vai saber, e vai pôr mais alho." Ela conhece a Tia Brásia melhor do que parece.' },
          { tom: 'direto', texto: 'A senhora devolveu a sopa dela antes.', peso: 2, reage: '"Plebeia demais, eu disse." Ela olhou você por cima do leque. "Foi provocação, Majestade. Na corte, até a sopa é política."' },
        ],
      },
    ],
    frio: {
      id: 'ysolene:frio', cena: 'A Dama Vaelmont chega na hora exata, nem um minuto antes. O leque está fechado e parado.',
      abre: 'A Casa Vaelmont atende ao chamado, Majestade. É o que fazemos há nove gerações, mesmo com quem não merece.',
      respostas: [
        { tom: 'acolher', texto: 'Errei com a sua casa. Quero consertar.', peso: 3, reage: '"Errou." Ela repetiu como quem guarda num cofre. "Soberanos não costumam dizer isso. Vou pensar no conserto." O leque se mexeu, um pouco.' },
        { tom: 'provocar', texto: 'Responder com uma frase afiada.', acao: true, peso: 3, reage: 'Você disse: "Nove gerações atendendo, Dama. Está na hora de alguém atender a senhora." Ela parou. O leque abriu, devagar. "Isso foi quase bom."', teste: { skill: 'lingua', dc: 10, pesoFalha: -2, falha: 'A frase afiada saiu cega. "Que esforço", disse ela, e foi embora antes do fim da tarde.' } },
        { tom: 'direto', texto: 'Merecendo ou não, estou aqui.', peso: 1, reage: '"Está." Ela olhou em volta, como quem avalia um cômodo mal decorado. "É um começo modesto."' },
      ],
    },
  },

  clemencia: {
    arco: 'A cabra Brava',
    premio: { grupo: 'igreja', peso: 3, label: 'O soberano guarda o segredo da Madre', fim: 'A Madre fala bem de você nos mosteiros. Da cabra, nem uma palavra.' },
    caps: [
      {
        id: 'clemencia:1', cena: 'A Madre Clemência chega com terra nas sandálias e uma pressa que não combina com quem não tem pressa nenhuma.',
        abre: 'A paz da Ordem, Majestade. (baixinho) E a Brava ganhou ontem, por uma cabeça. (normal) Perdão. Eu disse alguma coisa? Não disse nada.',
        respostas: [
          { tom: 'direto', texto: 'Quem é a Brava, Madre?', peso: 3, reage: 'Você não deixou passar. Ela suspirou, derrotada. "Uma cabra de Vey. Corre nas feiras de Esteren. Corre muito." Fez o sinal da Ordem. "Eu só torço. Torcer não é pecado. Quase."', teste: { skill: 'rostos', dc: 9, pesoFalha: 1, falha: '"Brava? Uma irmã de Vey, muito brava. Daí o nome." Ela olhou para o teto. Você tem certeza de que não é. Mas não conseguiu provar.' } },
          { tom: 'brincar', texto: 'Por uma cabeça? Que corrida apertada.', peso: 2, reage: 'Ela arregalou os olhos. "Apertadíssima! A Teimosa vinha na frente até a curva do..." Parou. Rezou. "Que a Ordem nos perdoe."' },
          { tom: 'acolher', texto: 'Não ouvi nada, Madre. Que a Ordem a guarde.', peso: 2, reage: '"E ao senhor também." Ela pareceu aliviada, e um pouco decepcionada. Ninguém nunca pergunta à Madre sobre cabras.' },
        ],
      },
      {
        id: 'clemencia:2', cena: 'Ela fecha a porta, olha a janela, e só depois senta.',
        abre: 'Um pedido estranho, Majestade. A Brava corre no dia de São Ivo, em Esteren. Uma madre não pode apostar. Mas um soberano pode tudo, não pode? Duas coroas na Brava. Por caridade.',
        respostas: [
          { tom: 'brincar', texto: 'Duas na Brava. E uma na Teimosa, por garantia.', peso: 3, reage: '"Na Teimosa? Herege!" Ela riu e rezou ao mesmo tempo, coisa que só ela sabe fazer. Deu as duas coroas embrulhadas num lenço bordado.' },
          { tom: 'acolher', texto: 'Aposto por você. Fica entre nós.', peso: 4, reage: '"Entre nós e a Ordem." Ela segurou sua mão com as duas, firme. A Brava ganhou. A Madre fingiu surpresa.' },
          { tom: 'direto', texto: 'Madre, isso não é pecado?', peso: 1, reage: '"É um pecado pequeno, Majestade. Do tamanho de uma cabra." Ela contou nos dedos os pecados dos outros que eram maiores. Precisou das duas mãos.' },
        ],
      },
      {
        id: 'clemencia:3', cena: 'A Madre ajoelha na sua frente, o que nunca fez. Depois percebe e levanta, envergonhada.',
        abre: 'Vou me confessar com o senhor, que é mais discreto que o confessor de Vey. Eu crio cabras de corrida. Três. No mosteiro. Os irmãos acham que são para o leite. A Brava é minha.',
        respostas: [
          { tom: 'acolher', texto: 'O seu segredo está seguro comigo.', peso: 4, reage: '"Eu sabia." Ela pôs na sua mão uma fita azul, gasta. "A primeira vitória da Brava. Se um dia eu morrer, enterre a fita comigo e não conte aos irmãos."' },
          { tom: 'brincar', texto: 'Quero uma cabra da Coroa na próxima corrida.', peso: 4, reage: '"Uma cabra real!" Ela pensou nisso com um entusiasmo nada sagrado. "Vou escolher a mais rápida e chamá-la de Majestade." Isso vai dar problema. Do bom.' },
          { tom: 'direto', texto: 'E o leite? Os irmãos bebem o quê?', peso: 2, reage: '"Leite de cabra de corrida, Majestade. É mais magro." Disse tão séria que você quase acreditou. Depois riu, e rezou para compensar.' },
        ],
      },
    ],
    soltas: [
      {
        id: 'clemencia:solteiro', quando: 'solteiro', cena: "A Madre Clemência conta nos dedos antes mesmo de sentar.",
        abre: "O reino precisa de herdeiro, Majestade, e herdeiro precisa de casamento, e casamento precisa da Ordem. Vê como tudo acaba na Ordem? Três coisas.",
        respostas: [
          { tom: 'provocar', texto: "E se eu casar sem padre nenhum?", peso: -1, reage: "Ela contou um dedo a mais. \"Um pecado novo, Majestade. O senhor é criativo.\" Não sorriu, mas não foi embora." },
          { tom: 'acolher', texto: "Quando eu casar, a Madre celebra.", peso: 4, reage: "Ela ficou imóvel. Depois rezou, rápido, de olhos fechados. \"A Madre celebra.\" Repetiu como quem guarda numa caixa. Saiu andando mais leve." },
          { tom: 'direto', texto: "E se eu não quiser herdeiro?", peso: 1, reage: "\"Então o reino vai ter muitos.\" Ela contou nos dedos as casas que iam brigar pelo trono. Faltaram dedos." },
        ],
      },
      {
        id: 'clemencia:casado', quando: 'casado', cena: "A Madre Clemência olha bem nos seus olhos, como sempre faz.",
        abre: "Rezo pelo seu casamento toda manhã, Majestade. E por {conjuge}, que tem paciência de santo. O senhor ronca, não ronca? Dá para ver nos olhos.",
        respostas: [
          { tom: 'brincar', texto: "Quem contou? A Tia Brásia?", peso: 3, reage: "\"A Ordem vê tudo.\" Ela fez o sinal da Ordem. \"E a Tia Brásia conta o resto.\"" },
          { tom: 'acolher', texto: "Reze pelos dois, Madre.", peso: 3, reage: "Ela segurou suas mãos e rezou em voz alta. No fim acrescentou, baixinho: \"E que pare de roncar.\"" },
          { tom: 'direto', texto: "Eu não ronco.", peso: 1, reage: "\"Não ronca.\" Ela contou um dedo. \"Mentira pequena. Do tamanho de um ronco.\"" },
        ],
      },
      {
        id: 'clemencia:dedos', cena: 'A Madre conta nos dedos enquanto fala, de um em um.',
        abre: 'O Lorde Merrow mentiu três vezes na missa. A Casa Dorn dormiu no sermão. O banqueiro Quell cobrou juros de um órfão. Os meus? Não estamos falando dos meus, Majestade.',
        respostas: [
          { tom: 'brincar', texto: 'Sobra dedo para os seus, Madre?', peso: 2, reage: 'Ela escondeu as mãos nas mangas. "Os meus cabem num dedo só. O mindinho." Rezou rapidinho. "Talvez o anelar também."' },
          { tom: 'acolher', texto: 'E os meus, Madre? Quantos dedos?', peso: 2, reage: 'Ela olhou você de cima a baixo, com calma. Levantou dois dedos. Pensou. Levantou o terceiro. "Mas o senhor começou há pouco."' },
          { tom: 'direto', texto: 'O Quell cobrou juros de um órfão?', peso: 2, reage: '"De um órfão rico. Ainda assim." Ela fez o sinal da Ordem. "A Ordem vê tudo, Majestade. Principalmente o que a Liga faz."' },
        ],
      },
      {
        id: 'clemencia:reza', cena: 'Ela chega perto, perto demais, e olha bem nos seus olhos.',
        abre: 'O senhor reza? Não minta, eu vejo nos olhos. Hum. Reza pouco. Mas reza.',
        respostas: [
          { tom: 'acolher', texto: 'Rezar com ela, ali mesmo.', acao: true, peso: 4, reage: 'Você ajoelhou. Ela ajoelhou junto, com um estalo no joelho. Rezaram pelo reino, pelo pão e, baixinho, por alguém chamado Brava. Ela não explicou. Você não perguntou.', teste: { skill: 'vela', dc: 9, pesoFalha: 1, falha: 'Você ajoelhou e errou a ordem da oração. Ela corrigiu num sussurro, sem bronca. "Deus entende. A Ordem, menos. Treine."' } },
          { tom: 'brincar', texto: 'Rezo para a sopa da Tia Brásia não acabar.', peso: 2, reage: '"Essa eu também faço." Ela fez o sinal da Ordem. "Toda noite."' },
          { tom: 'direto', texto: 'Rezo quando tenho tempo, Madre.', peso: -1, reage: '"Quando tem tempo." Ela contou um dedo. "Anotado." Não disse para quem.' },
        ],
      },
    ],
    frio: {
      id: 'clemencia:frio', cena: 'A Madre Clemência reza em pé enquanto espera, alto o bastante para você ouvir que reza pelo senhor.',
      abre: 'A Ordem reza pelos que se perdem, Majestade. Hoje rezei pelo senhor duas vezes. Uma por obrigação.',
      respostas: [
        { tom: 'acolher', texto: 'Reze uma terceira, Madre. Eu preciso.', peso: 3, reage: 'Ela parou de rezar e olhou você de verdade. "Precisa." Rezou a terceira ali mesmo, com a mão no seu ombro. Era leve, a mão.' },
        { tom: 'direto', texto: 'O que a Ordem quer de mim, Madre?', peso: 1, reage: '"Respeito, Majestade. Ele é barato, e o senhor economiza demais." Ela contou um dedo e foi embora.' },
        { tom: 'brincar', texto: 'Duas vezes? Então estou bem coberto.', peso: 1, reage: '"Coberto." Ela fechou os olhos. "A fé não é um cobertor, Majestade." Mas o canto da boca subiu um pouco.' },
      ],
    },
  },

  lisandro: {
    arco: 'A única aposta perdida',
    premio: { grupo: 'liga', peso: 3, label: 'Lisandro Quell aposta no soberano', fim: 'Nas mesas de Merova, Lisandro anda apostando em você. A Liga nota.' },
    caps: [
      {
        id: 'lisandro:1', cena: 'Lisandro entra, olha o céu pela janela e anota alguma coisa no caderninho vermelho.',
        abre: 'Aposto uma coroa que o senhor vai me oferecer vinho antes do sino. Teodoro sempre oferecia. Aceita a aposta?',
        respostas: [
          { tom: 'brincar', texto: 'Aceito. E não vou oferecer vinho.', peso: 2, reage: 'O sino tocou. Você não ofereceu. Ele pagou a coroa com o sorriso de quem perdeu de propósito. "Gosto de soberanos que não são previsíveis." Anotou.' },
          { tom: 'acolher', texto: 'Vinho para o Quell, por favor.', peso: 2, reage: '"Ganhei." Ele bebeu o vinho, que também era seu. "Duas vezes." Anotou. Você desconfia que perdeu mais do que uma coroa.' },
          { tom: 'direto', texto: 'Não aposto com banqueiro.', peso: 1, reage: '"Sábio." Ele fechou o caderno. "Teodoro apostava. Perdeu um castelo para o meu pai." Disse isso como quem fala do tempo.' },
        ],
      },
      {
        id: 'lisandro:2', cena: 'O caderninho vermelho fica fechado em cima da mesa. Ele bate nele com a ponta do dedo.',
        abre: 'Vou contar uma coisa que nem a Liga sabe. Em trinta anos, perdi uma aposta só. Uma. Com Teodoro, numa noite de chuva. Ele nunca me disse o que ganhou.',
        respostas: [
          { tom: 'acolher', texto: 'E o que vocês tinham apostado?', peso: 3, reage: '"Que ele ia escolher um primo nobre para o trono. Todo rei sem filhos escolhe." Ele apontou a pena para você. "Ele disse que não. E olhe o senhor aí."' },
          { tom: 'brincar', texto: 'Ganhou o direito de rir de você para sempre.', peso: 3, reage: '"É o que eu temo." Lisandro riu. "Trinta anos de banco e o único homem que me venceu está morto. Não posso nem pedir revanche."' },
          { tom: 'direto', texto: 'Ver se ele está dizendo a verdade.', acao: true, peso: 3, reage: 'Estava. Pela primeira vez você viu o banqueiro sem o sorriso de banqueiro. "É verdade, Majestade. E ainda me incomoda."', teste: { skill: 'rostos', dc: 9, pesoFalha: 1, falha: 'O sorriso dele não mexeu nem um fio. Você não sabe se ele inventou tudo para ver a sua cara. Com Lisandro, nunca se sabe.' } },
        ],
      },
      {
        id: 'lisandro:3', cena: 'Ele põe o caderninho vermelho na sua frente, aberto na primeira página.',
        abre: 'A última, Majestade. Aposto o caderno inteiro, trinta anos de apostas, que o senhor vai ser lembrado melhor que Teodoro. Mas preciso de alguém que aposte contra. Ninguém aceita.',
        respostas: [
          { tom: 'brincar', texto: 'Eu aposto contra. Assim alguém ganha.', peso: 3, reage: '"Contra si mesmo!" Ele bateu na mesa, encantado. "O senhor é pior que eu." Apertou sua mão. "De qualquer jeito, a Liga fica feliz."' },
          { tom: 'acolher', texto: 'Não aposte. Só torça.', peso: 3, reage: 'Ele ficou um tempo olhando o caderno. "Torcer. Nunca fiz isso de graça." Guardou o caderno no bolso. "Vou tentar. Mas anoto."' },
          { tom: 'direto', texto: 'E se eu perder? O que o senhor ganha?', peso: 2, reage: '"Nada, Majestade. É a primeira aposta da minha vida que eu não quero ganhar." Ele mesmo pareceu surpreso com a frase.' },
        ],
      },
    ],
    soltas: [
      {
        id: 'lisandro:solteiro', quando: 'solteiro', cena: "Lisandro abre o caderninho vermelho numa página cheia de nomes.",
        abre: "A Liga tem uma tabela de apostas sobre o seu casamento, Majestade. A Casa Avarenne paga três para um. Eu aposto contra. Não leve a mal.",
        respostas: [
          { tom: 'brincar', texto: "E quanto paga eu nunca casar?", peso: 3, reage: "\"Dez para um.\" Ele anotou alguma coisa. \"Agora paga oito. O senhor acabou de mexer no mercado.\"" },
          { tom: 'direto', texto: "Por que contra a Avarenne?", peso: 2, reage: "\"Porque a Avarenne quer o porto, não o senhor. Eu leio contratos, Majestade, e casamento é o contrato mais caro que existe.\"" },
          { tom: 'acolher', texto: "Aposte no que eu escolher por amor.", peso: 2, reage: "\"Amor.\" Ele riu baixinho. \"É a única aposta que eu nunca soube calcular.\" Mas anotou: \"por amor, um para um\"." },
        ],
      },
      {
        id: 'lisandro:casado', quando: 'casado', cena: "Lisandro risca uma linha do caderninho, devagar.",
        abre: "Perdi dinheiro com o seu casamento, Majestade. Apostei em outra pessoa. {Conjuge} foi uma surpresa até para mim, e eu não me surpreendo desde 1399.",
        respostas: [
          { tom: 'brincar', texto: "Quanto perdeu? Quero saber o meu preço.", peso: 3, reage: "\"Quarenta coroas.\" Ele sorriu. \"O senhor vale mais. Mas o mercado é burro.\"" },
          { tom: 'acolher', texto: "Que bom ter surpreendido o senhor.", peso: 2, reage: "\"Também acho, curiosamente.\" Guardou o caderno. \"Faz bem perder às vezes. Não espalhe.\"" },
          { tom: 'direto', texto: "Em quem o senhor tinha apostado?", peso: 1, reage: "Ele disse o nome. Você não vai repetir. Mas agora entende por que aquela pessoa olha torto para {conjuge} nos banquetes." },
        ],
      },
      {
        id: 'lisandro:chuva', cena: 'Lisandro olha pela janela com o caderninho aberto.',
        abre: 'Aposto que chove antes do jantar. E aposto que o senhor está pensando que eu sou um velho esquisito. Ganho as duas?',
        respostas: [
          { tom: 'brincar', texto: 'A primeira, não sei. A segunda, sim.', peso: 3, reage: 'Ele riu de verdade. Choveu antes do jantar. Ganhou as duas. Anotou as duas.' },
          { tom: 'acolher', texto: 'O senhor não é esquisito. É prevenido.', peso: 2, reage: '"Prevenido." Ele gostou. "Vou pôr isso na lápide."' },
          { tom: 'direto', texto: 'O que o senhor quer, Quell?', peso: 1, reage: '"Hoje? Ver se chove." Ele não mentiu. Só não disse o resto.' },
        ],
      },
      {
        id: 'lisandro:bolso', cena: 'Ele chacoalha o bolso do casaco, que tilinta.',
        abre: 'Uma aposta honesta, Majestade. Adivinhe quantas moedas tenho no bolso. Se acertar, conto quem na Liga fala mal do senhor. Se errar, me deve um jantar.',
        respostas: [
          { tom: 'direto', texto: 'Adivinhar pelo peso do casaco.', acao: true, peso: 3, reage: '"Dezessete", você disse. Ele contou. Dezessete. Ficou branco. Pagou a aposta: o nome do sócio da Liga que mais fala mal do senhor, e uma piada sobre ele que você vai usar no próximo jantar.', teste: { skill: 'rostos', dc: 10, pesoFalha: 2, falha: '"Doze?" Eram quarenta. Ele sorriu como um gato. "Jantar, Majestade. Eu escolho o vinho." Escolheu o mais caro da adega.' } },
          { tom: 'brincar', texto: 'Nenhuma. Banqueiro não anda com dinheiro.', peso: 3, reage: 'Ele virou o bolso: só um sino de prata, sem moeda nenhuma. "Ninguém nunca acertou isso." Estava encantado. "O senhor tem cabeça de banqueiro. Que desperdício num trono."' },
          { tom: 'acolher', texto: 'Não aposto o jantar do reino.', peso: 1, reage: '"O jantar do reino!" Ele riu. "O senhor fala como o Otaviano." Não foi elogio. Também não foi insulto.' },
        ],
      },
    ],
    frio: {
      id: 'lisandro:frio', cena: 'Lisandro chega pontual e não abre o caderninho vermelho. Mau sinal.',
      abre: 'Hoje não aposto, Majestade. Quando um banqueiro não aposta, é porque já sabe o resultado.',
      respostas: [
        { tom: 'acolher', texto: 'Aposte que eu ainda conserto isso.', peso: 3, reage: 'Ele pensou. Abriu o caderno. Anotou. "Aposta aceita. Contra o senhor, por enquanto." Mas abriu o caderno.' },
        { tom: 'direto', texto: 'Então diga o resultado.', peso: 1, reage: '"A Liga empresta mais caro a quem não ouve." Ele fechou o casaco. "É aritmética, não rancor."' },
        { tom: 'brincar', texto: 'Nem na chuva, Quell?', peso: 1, reage: 'Ele olhou a janela. "Vai chover." Uma pausa. "Está bem, essa eu aposto." Quase sorriu.' },
      ],
    },
  },

  vhalmar: {
    arco: 'Os versos do duque',
    premio: { grupo: 'casa:rhovar', peso: 3, label: 'O duque leu os versos dele para o soberano', fim: 'Rhovan vai saber que o duque respeita você. Dos versos, ninguém vai saber.' },
    caps: [
      {
        id: 'vhalmar:1', cena: 'O duque fica de pé, como sempre. Ao tirar a luva, cai dela um papel dobrado. Ele não percebe.',
        abre: 'Vim falar de cavalos, Majestade. Rhovan precisa de cavalos. Os do outro lado da fronteira são mais rápidos que os nossos, e isso é uma vergonha para a casa.',
        respostas: [
          { tom: 'direto', texto: 'O senhor deixou cair isto, duque.', peso: 2, reage: 'Ele pegou o papel tão depressa que quase desembainhou a espada junto. "Contas. São contas da casa." Ficou vermelho até a barba. Não eram contas: você viu uma rima.' },
          { tom: 'provocar', texto: 'Pisar no papel e ler depois.', acao: true, peso: 2, reage: 'Você pisou no papel, falou de cavalos meia hora e leu quando ele saiu: "Ó Trovão, meu corcel de crina escura, mais fiel que esposa, mais firme que armadura." É péssimo. É do duque.', teste: { skill: 'mao', dc: 9, pesoFalha: -1, falha: 'O duque viu seu pé. Pegou o papel e olhou você como quem olha um ladrão de cavalos. "Rhovan lembra, Majestade."' } },
          { tom: 'acolher', texto: 'Me fale dos cavalos de Rhovan.', peso: 2, reage: 'Ele falou de cavalos uma hora inteira. De pé. Você nunca viu ninguém falar com tanto amor de um bicho que morde. O papel ficou no chão; ele não viu, e você não disse.' },
        ],
      },
      {
        id: 'vhalmar:2', cena: 'O duque não senta, mas hoje encosta na janela. É o mais perto de sentar que um Rhovar chega.',
        abre: 'Uma pergunta, Majestade. Para um amigo. Um amigo de Rhovan escreve versos. Sobre um cavalo. O amigo quer saber se isso é coisa de fraco.',
        respostas: [
          { tom: 'acolher', texto: 'O seu amigo tem coragem. Eu não teria.', peso: 4, reage: '"Coragem." O duque repetiu, aliviado. "Vou dizer a ele." Saiu de peito estufado, e ninguém em Rhovan entendeu por quê.' },
          { tom: 'brincar', texto: 'Depende do cavalo. É o Trovão?', peso: 3, reage: 'Ele ficou mudo. Depois a barba tremeu. "Como o senhor sabe do Trovão?" E riu, pela primeira vez na sua frente, um riso de quem foi pego. "Rhovan lembra. Mas não conte."' },
          { tom: 'direto', texto: 'Coisa de fraco é ter vergonha, duque.', peso: 2, reage: 'Ele apertou o punho da espada. Depois soltou. "Talvez." Não disse mais nada, mas deixou o papel em cima da sua mesa ao sair.' },
        ],
      },
      {
        id: 'vhalmar:3', cena: 'O duque pigarreia três vezes e tira o papel de dentro da luva.',
        abre: 'Vou ler, Majestade. Uma vez. Se alguém ouvir, eu nego e mato. "Ó Trovão, meu corcel de crina escura, mais fiel que esposa, mais firme que armadura." É só isso. É o que tenho.',
        respostas: [
          { tom: 'acolher', texto: 'É bonito. De verdade.', peso: 4, reage: '"De verdade." O duque desviou o olho, como um menino. Depois fez uma coisa que nunca fez: sentou. Na cadeira alheia. Por um instante só, mas sentou.' },
          { tom: 'brincar', texto: 'A duquesa sabe que perdeu para o cavalo?', peso: 3, reage: '"Sabe, Majestade. Ela mesma diz." Ele riu alto, de pé, segurando o punho da espada. "Rhovan vai lembrar desta tarde. Para o bem."' },
          { tom: 'direto', texto: 'Sugerir uma rima melhor.', acao: true, peso: 4, reage: '"...mais fiel que a guarda, mais leal que a jura." Ele repetiu, mexendo os lábios. Riscou o papel e escreveu a sua. "Rhovan agradece. O Trovão também."', teste: { skill: 'lingua', dc: 9, pesoFalha: 1, falha: 'Você rimou "armadura" com "fartura". O duque olhou você com pena de verdade. "Majestade. Deixe a poesia comigo."' } },
        ],
      },
    ],
    soltas: [
      {
        id: 'vhalmar:solteiro', quando: 'solteiro', cena: "O duque fica de pé, aperta o punho da espada e pigarreia.",
        abre: "Em Rhovan, Majestade, um soberano sem cônjuge é como um cavalo sem sela: bonito, mas ninguém confia. Tenho uma prima.",
        respostas: [
          { tom: 'brincar', texto: "Ela monta bem, pelo menos?", peso: 3, reage: "\"Melhor que eu.\" Disse com orgulho e despeito ao mesmo tempo. \"E morde menos que o cavalo dela.\"" },
          { tom: 'direto', texto: "Não caso para agradar Rhovan.", peso: -1, reage: "\"Ninguém casa com Rhovan para agradar.\" Ele bufou. \"Casa-se com Rhovan para sobreviver.\" Mas não insistiu." },
          { tom: 'acolher', texto: "Agradeço a oferta, duque. Vou pensar.", peso: 2, reage: "\"Pense.\" Ele fez uma reverência curta. \"Rhovan é boa em esperar. A prima, nem tanto.\"" },
        ],
      },
      {
        id: 'vhalmar:casado', quando: 'casado', cena: "O duque está de pé, como sempre, mas mexe nas luvas sem parar.",
        abre: "{Conjuge} montou no meu cavalo ontem sem pedir, Majestade. O Trovão deixou. O Trovão não deixa ninguém. Isso me incomoda.",
        respostas: [
          { tom: 'brincar', texto: "O Trovão gosta mais de {conjuge}.", peso: 2, reage: "Ele ficou de pé, mais de pé que o normal. Depois soltou o ar. \"Talvez.\" É a coisa mais humilde que um Rhovar já disse." },
          { tom: 'acolher', texto: "{Conjuge} sabe tratar bicho bravo.", peso: 3, reage: "\"Sabe.\" Ele olhou você de lado. \"Deve ter treinado com o senhor.\" E riu, com a barba tremendo." },
          { tom: 'direto', texto: "Vou pedir que não monte mais nele.", peso: 1, reage: "\"Não!\" Rápido demais. \"Quero dizer: o Trovão gostou. Rhovan não tira o gosto de um cavalo.\"" },
        ],
      },
      {
        id: 'vhalmar:porque', cena: 'O duque cruza os braços e descruza. Está incomodado com alguma coisa.',
        abre: 'Em Rhovan, um plebeu, quero dizer, um homem do povo, me perguntou por que eu não gosto do senhor. Não soube responder. Isso me incomoda.',
        respostas: [
          { tom: 'brincar', texto: 'Diga que é ciúme do meu cavalo.', peso: 2, reage: '"O seu cavalo é baixo, Majestade." Ele pensou. "Mas tem bons dentes." É o maior elogio que um Rhovar faz a um cavalo alheio.' },
          { tom: 'direto', texto: 'Talvez porque não haja motivo, duque.', peso: 3, reage: 'Ele ficou de pé um tempo, que é como sempre fica, só que mais quieto. "Talvez." Soltou o punho da espada.' },
          { tom: 'acolher', texto: 'Quando descobrir, me conte.', peso: 2, reage: '"Contarei." Ele fez uma reverência curta, a primeira que você viu. "Rhovan não mente, Majestade. Só demora."' },
        ],
      },
      {
        id: 'vhalmar:depe', cena: 'O duque não senta, e por educação os seus conselheiros também não. A sala parece um velório.',
        abre: 'Majestade, por que estão todos de pé?',
        respostas: [
          { tom: 'brincar', texto: 'Por respeito ao senhor. Ninguém senta.', peso: 3, reage: 'Ele olhou em volta. Todos de pé, sofrendo. Pela primeira vez, entendeu. "Sentem." Ninguém sentou. "Sentem, pelo amor de Rhovan!" Sentaram.' },
          { tom: 'acolher', texto: 'Sente comigo, duque. Só hoje.', peso: 1, reage: '"Um Rhovar não senta em cadeira alheia." Ele pensou. "Mas pode encostar." Encostou na mesa. É um avanço histórico.' },
          { tom: 'direto', texto: 'Porque o senhor não senta.', peso: 2, reage: 'Ele ficou ofendido. Depois pensativo. Depois puxou uma cadeira, olhou para ela com desconfiança e continuou de pé. "Vou pensar."' },
        ],
      },
    ],
    frio: {
      id: 'vhalmar:frio', cena: 'O Duque Vhalmar entra de capa, de luvas e de espada. Não tira nenhuma das três.',
      abre: 'Vim porque o senhor chamou, Majestade, e um Rhovar atende. Não vim porque quis.',
      respostas: [
        { tom: 'acolher', texto: 'Quero consertar o que fiz com Rhovan.', peso: 3, reage: '"Consertar." A palavra ficou no ar. "Rhovan lembra das desfeitas. Também lembra de quem pede desculpa." Tirou uma luva. Uma só.' },
        { tom: 'direto', texto: 'Encarar o duque em silêncio até ele falar.', acao: true, peso: 3, reage: 'Você não disse nada. Ele não disse nada. Depois de um tempo enorme, ele bufou: "Está bem. O senhor não cede. Isso Rhovan respeita."', teste: { skill: 'peso', dc: 10, pesoFalha: -2, falha: 'Você encarou. Ele encarou de volta, e ganhou. Foi embora sem pedir licença. Você se sentiu como um pajem.' } },
        { tom: 'brincar', texto: 'Nem para falar de cavalos?', peso: 1, reage: '"Cavalos." O rosto dele mudou, contra a vontade. "Outro dia." Mas disse outro dia, e não nunca.' },
      ],
    },
  },
};
