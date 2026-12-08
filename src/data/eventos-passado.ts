// O passado do soberano volta mais de uma vez (PROPOSTA de 08/12/2026; o Tales aprovou "pode fazer todas" para a ideia
// "seu passado volta mais vezes: o passado sorteado aparece ao longo do reinado, e não uma vez só").
// Cada um dos 9 passados (src/data/inicio.ts) agora é uma história em três capítulos:
//   1. o acontecimento de sempre (src/data/eventos-memoria.ts, 'p-...'), meses depois da coroação;
//   2. um segundo capítulo que depende do que o soberano respondeu no primeiro (cada resposta leva a um caminho);
//   3. um fecho, meses depois, que amarra a história à vida de antes da coroa.
// Todos chegam pela fila (cadeia) e carregam a faixa "Do seu passado"; `porque` diz o que mudou desde o capítulo anterior.
// Só dados: a regra fica em src/engine/systems/eventos.ts. Textos e números: PROPOSTA.
import type { Evento, Opcao, Efeito } from './eventos';

const nada = (label: string, extra: Efeito = {}): Opcao => ({ label, ...extra });
/** Prazos dos capítulos (PROPOSTA): o segundo vem 4 a 8 meses depois do primeiro; o fecho, 7 a 13 meses depois do segundo. */
export const CAP2: [number, number] = [120, 240];
export const CAP3: [number, number] = [210, 390];
const fecho = (id: string) => ({ segue: { id, dias: CAP3 } });

export const EVENTOS_PASSADO: Evento[] = [
  // ===================== O AGIOTA DE MEROVAN =====================
  {
    id: 'p-agiota-2-paz', tom: 'bom', peso: 1, cadeia: true,
    porque: 'Você acertou as contas com o agiota de Merovan',
    face: 'mercador', papel: 'Agiota de Merovan', genero: 'm',
    title: 'O agiota abriu uma casa de empréstimo para pobres',
    text: '"Majestade, de novo eu, {nome}. Depois que o senhor pagou, fiquei pensando: quanta gente enterrou a mãe com dinheiro meu? Abri uma casa em Merova que empresta sem juros para enterro. Quero pôr na porta: aqui o rei pagou a sua dívida."',
    options: [
      { label: 'Deixar pôr a placa e mandar um selo real', povo: 4, povoLabel: 'A casa de empréstimo do rei em Merova', grupos: [['liga', 'Empréstimo sem juros com selo real', -2]], ...fecho('p-agiota-3'), chron: 'Em Merova, uma casa empresta sem juros para quem precisa enterrar alguém. Na porta, uma placa e o selo do soberano.' },
      { label: 'Pôr dinheiro na casa dele (600)', cost: 600, povo: 3, povoLabel: 'O rei ajuda a enterrar os pobres de Merova', ...fecho('p-agiota-3') },
      nada('Pedir que deixe o rei fora da placa', { ...fecho('p-agiota-3') }),
    ],
  },
  {
    id: 'p-agiota-2-rancor', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'O agiota de Merovan saiu daqui sem o que veio buscar',
    face: 'mercador', papel: 'Filho do agiota de Merovan', genero: 'm',
    title: 'O filho do agiota quer a dívida, com a história junto',
    text: '"Majestade, sou {nome}, filho do agiota. Meu pai não fala mais do senhor, mas eu falo. Em Merova, conto para quem quiser ouvir a história do criado que pegou quarenta coroas e virou rei sem pagar. A história está fazendo sucesso. Eu prefiro o dinheiro."',
    options: [
      { label: 'Pagar as quarenta coroas, com juros justos (300)', cost: 300, grupos: [['liga', 'O rei pagou uma dívida antiga', 3]], ...fecho('p-agiota-3') },
      { label: 'Contar a história você mesmo, inteira, na praça de Merova', povo: 4, povoLabel: 'O rei contou que pegou dinheiro para enterrar a mãe', ...fecho('p-agiota-3'), chron: 'O soberano subiu na escada da praça de Merova e contou a história do empréstimo para o enterro da mãe. Ninguém mais quis ouvir a versão do filho do agiota.' },
      nada('Deixar que conte', { grupos: [['liga', 'O rei que não paga dívida', -3]], ...fecho('p-agiota-3') }),
    ],
  },
  {
    id: 'p-agiota-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'As quarenta coroas do agiota pagaram o enterro da sua mãe',
    face: 'clerigo', papel: 'Coveiro de Merovan', genero: 'm',
    title: 'O túmulo da sua mãe, em Merovan',
    text: '"Majestade, sou {nome}, coveiro em Merovan. Desde que a história do agiota correu, vem gente de longe ao cemitério procurar o túmulo da mãe do rei. Achamos: uma cruz de pau, já torta, com o nome quase apagado. O povo deixa flores. Eu queria saber o que fazer com ela."',
    options: [
      { label: 'Ir a Merovan e endireitar a cruz com as próprias mãos', povo: 5, povoLabel: 'O rei endireitou a cruz da mãe com as mãos', chron: 'O soberano foi ao cemitério de Merovan e endireitou a cruz de pau da mãe com as próprias mãos. Não deixou ninguém trocar por pedra.' },
      { label: 'Erguer uma capela no lugar (700)', cost: 700, grupos: [['igreja', 'Uma capela para a mãe do soberano', 3]], povo: 2, povoLabel: 'A capela da mãe do rei' },
      nada('Deixar a cruz como está', { povo: 1, povoLabel: 'O túmulo simples da mãe do rei' }),
    ],
  },
  // ===================== O IRMÃO RUI =====================
  {
    id: 'p-irmao-2-briga', tom: 'misto', peso: 1, cadeia: true, nomeFixo: 'Rui',
    porque: 'Você acolheu seu irmão Rui na corte',
    face: 'soldado', papel: 'Irmão do soberano', genero: 'm',
    title: 'Rui quebrou o nariz do sobrinho de um duque',
    text: '"Antes que te contem errado: fui eu. O rapaz da Casa Merrow disse que eu era desertor de {rival}, e que o rei tinha cheiro de estrebaria. A parte de mim, eu aguentava. Sou eu, Rui. O nariz dele está torto, e a casa dele quer o meu na forca."',
    options: [
      { label: 'Defender Rui diante da corte', grupos: [['casa:merrow', 'O soberano protegeu o irmão brigão', -4]], povo: 2, povoLabel: 'O irmão do rei defendeu a honra dele', ...fecho('p-irmao-3') },
      { label: 'Mandar Rui pedir desculpas de joelhos', grupos: [['casa:merrow', 'O irmão do rei se ajoelhou', 3]], ...fecho('p-irmao-3'), chron: 'Rui, o irmão do soberano, pediu desculpas de joelhos ao rapaz da Casa Merrow. Depois, na cozinha, contou a briga de novo, com mais socos.' },
      nada('Mandar Rui servir na fronteira por um tempo', { moral: 0.02, ...fecho('p-irmao-3') }),
    ],
  },
  {
    id: 'p-irmao-2-aviso', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Seu irmão Rui espiona para você em {rival}',
    face: 'campones', papel: 'Menino da fronteira', genero: 'm',
    title: 'Um bilhete de Rui: {rival} prepara uma surtida',
    text: '"O moço da fronteira mandou isto, e disse que era urgente. Sou {nome}. Ele mandou dizer também: na lua nova, {tropa} vão atravessar {linha} em três lugares. E que o irmão mais novo dele sempre chegava atrasado, para o senhor não chegar desta vez."',
    options: [
      { label: 'Reforçar os três passos antes da lua nova', moral: 0.04, rival: -0.05, ...fecho('p-irmao-3'), chron: 'Na lua nova, {tropa} encontraram os três passos da fronteira guardados. Voltaram sem atravessar. Do outro lado, alguém riu sozinho numa barraca.' },
      { label: 'Mandar Rui voltar para casa, que já fez demais', rival: -0.02, ...fecho('p-irmao-3') },
      nada('Desconfiar do bilhete', { rival: 0.03, ...fecho('p-irmao-3') }),
    ],
  },
  {
    id: 'p-irmao-2-preso', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Seu irmão Rui foi pego em {rival}',
    face: 'nobre', papel: 'Enviado de {rival}', genero: 'm',
    title: '{rival} diz que Rui está vivo, e tem preço',
    text: '"Majestade. Sou {nome}, enviado de {capital}. O sargento Rui está vivo, numa torre, e reclama da comida com uma voz que se ouve do pátio. Meu senhor está disposto a devolvê-lo. Por mil e quinhentas coroas, ou por uma promessa de paz na fronteira por um ano."',
    options: [
      { label: 'Pagar o resgate (1.500)', cost: 1500, povo: 2, povoLabel: 'O rei resgatou o irmão', ...fecho('p-irmao-3') },
      { label: 'Prometer um ano de paz na fronteira', rival: -0.04, grupos: [['exercito', 'O soberano trocou a fronteira pelo irmão', -3]], ...fecho('p-irmao-3') },
      nada('Negar que tem irmão', { rival: 0.02, ...fecho('p-irmao-3'), chron: 'O enviado de {rival} voltou sem nada. Em {capital}, dizem que o rei de Eldoria negou o próprio irmão.' }),
    ],
  },
  {
    id: 'p-irmao-2-carta', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Você pagou para seu irmão Rui sumir',
    face: 'mercador', papel: 'Marinheiro de passagem', genero: 'm',
    title: 'Uma carta de Rui, de um porto distante',
    text: '"Majestade, um homem num porto do sul me deu esta carta e duas moedas para entregar no castelo. Sou {nome}. A carta diz, li porque ele pediu: Gastei a sua bolsa numa taverna e num barco. Estou bem. Não precisava ter pago para eu ir. Bastava ter pedido. Rui."',
    options: [
      { label: 'Responder e pedir que volte', povo: 1, povoLabel: 'O rei escreveu para o irmão', ...fecho('p-irmao-3') },
      { label: 'Guardar a carta junto com a coroa', ...fecho('p-irmao-3') },
      nada('Queimar a carta', { ...fecho('p-irmao-3') }),
    ],
  },
  {
    id: 'p-irmao-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Seu irmão Rui viveu quinze anos em {rival}',
    face: 'campones', papel: 'Menino de {rival}', genero: 'm',
    title: 'Um menino de {rival} diz que é seu sobrinho',
    text: '"Meu pai é o Rui. Ele nunca disse que tinha irmão rei, mas a minha mãe achou a sua cara numa moeda e me mandou com uma trouxa e um bilhete. Eu sou {nome}. Falo {povo} melhor que a sua língua. Desculpa."',
    options: [
      { label: 'Criar o menino no castelo, como sobrinho do rei', povo: 3, povoLabel: 'O sobrinho do rei veio de {rival}', grupos: [['casa:vaelmont', 'Um sobrinho do rei falando {povo}', -2]], chron: 'O sobrinho do soberano, filho de Rui, chegou de {rival} com uma trouxa. Na primeira noite, ensinou à cozinha uma canção de {capital}.' },
      { label: 'Pagar a escola dele e mandar notícias à mãe (300)', cost: 300, povo: 2, povoLabel: 'O rei cuida do sobrinho' },
      nada('Mandar o menino de volta para a mãe', { povo: -1, povoLabel: 'O rei mandou embora o sobrinho' }),
    ],
  },
  // ===================== O AMOR DEIXADO PARA TRÁS =====================
  {
    id: 'p-amor-2-convite', tom: 'bom', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Você fez as pazes com quem deixou em {prov}',
    face: 'campones', papel: 'Filho do moleiro de {prov}|Filha do moleiro de {prov}',
    title: 'Um convite de casamento, de {prov}',
    text: '"Majestade, a minha mãe mandou o convite. Sou {nome}, e caso no mês que vem, em {prov}. Ela disse que o senhor não vai poder ir, que rei não vai a casamento de filho de moleiro. Mas disse também que queria muito que fosse. As duas coisas ao mesmo tempo."',
    options: [
      { label: 'Ir ao casamento, sem guarda e sem coroa', povo: 5, povoLabel: 'O rei dançou num casamento de aldeia', ...fecho('p-amor-3'), chron: 'O soberano foi a um casamento de aldeia em {prov}, de capa simples. Dançou com a mãe do noivo. Os velhos disseram que já tinham visto aquela dança antes, anos atrás.' },
      { label: 'Mandar um presente de casamento (300)', cost: 300, povo: 2, povoLabel: 'O rei mandou presente para um casamento de aldeia', ...fecho('p-amor-3') },
      nada('Mandar os parabéns', { ...fecho('p-amor-3') }),
    ],
  },
  {
    id: 'p-amor-2-cancao', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Você fingiu não lembrar de quem deixou em {prov}',
    face: 'campones', papel: 'Menestrel de {prov}', genero: 'm',
    title: 'Em {prov}, cantam o rei que esqueceu a noiva',
    text: '"Majestade, eu sou {nome}, e canto nas feiras de {prov}. Tem uma canção nova que todo mundo pede: a do criado que prometeu casamento na porteira e, de coroa na cabeça, fingiu que não conhecia a noiva. Eu não fiz a canção. Mas eu canto, porque pagam."',
    options: [
      { label: 'Ir a {prov} e pedir desculpas em público', povo: 4, povoLabel: 'O rei pediu desculpas na feira', ...fecho('p-amor-3'), chron: 'O soberano foi à feira de {prov} e, diante de todo mundo, pediu desculpas a quem esperou por ele na porteira. A canção ganhou um verso novo, menos cruel.' },
      { label: 'Pagar para o menestrel cantar outra coisa (100)', cost: 100, ...fecho('p-amor-3') },
      nada('Deixar cantarem', { povo: -2, povoLabel: 'A canção do rei que esqueceu a noiva', ...fecho('p-amor-3') }),
    ],
  },
  {
    id: 'p-amor-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Alguém esperou você três anos na porteira, em {prov}',
    face: 'campones', papel: 'Vizinho de {prov}|Vizinha de {prov}',
    title: 'A porteira de {prov}',
    text: '"Majestade, sou {nome}, de {prov}. A porteira onde alguém esperou o senhor três anos está caindo. Os moços da aldeia agora vão lá prometer casamento, dizem que dá sorte se a pessoa voltar. A dona do pasto quer derrubar e fazer cerca nova. Antes, achou que devia perguntar ao senhor."',
    options: [
      { label: 'Mandar consertar a porteira e deixar como está (100)', cost: 100, povo: 4, povoLabel: 'A porteira das promessas, em {prov}', chron: 'Em {prov}, a porteira velha foi consertada por ordem do soberano. Os moços continuam indo lá prometer. Dizem que agora a promessa vale mais.' },
      { label: 'Ir até lá uma última vez, sozinho', povo: 2, povoLabel: 'O rei voltou à porteira', chron: 'O soberano foi sozinho até a porteira velha de {prov} e ficou ali até o sol baixar. Ninguém se aproximou.' },
      nada('Que a dona do pasto faça a cerca'),
    ],
  },
  // ===================== O HERDEIRO DO CHICOTE =====================
  {
    id: 'p-nobre-2-aliado', tom: 'bom', peso: 1, cadeia: true,
    porque: 'Você perdoou o herdeiro da {casa}',
    face: 'nobre', papel: 'Herdeiro de uma casa nobre', genero: 'm',
    title: 'O herdeiro do chicote defende você entre os nobres',
    text: '"Majestade, sou {nome}, da {casa}. Ontem, no salão das casas, falaram em mandar menos dinheiro à coroa este ano. Eu me levantei e disse que quem perdoa um chicote merece mais que isso. Ficou um silêncio. Depois, ninguém mais falou no assunto. Achei que o senhor devia saber."',
    options: [
      { label: 'Convidar o herdeiro para o Conselho de uma tarde', grupos: [['casa', 'O nosso herdeiro sentou no Conselho', 5]], ...fecho('p-nobre-3') },
      { label: 'Agradecer em público, na frente das casas', grupos: [['casa', 'O soberano agradeceu ao nosso herdeiro', 3]], povo: 1, povoLabel: 'O rei e o nobre do chicote viraram amigos', ...fecho('p-nobre-3') },
      nada('Dizer que não precisava', { ...fecho('p-nobre-3') }),
    ],
  },
  {
    id: 'p-nobre-2-vinganca', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'O herdeiro da {casa} saiu daqui humilhado',
    face: 'espiao', papel: 'Criado da {casa}|Criada da {casa}',
    title: 'Na {casa}, o herdeiro não esqueceu',
    text: '"Majestade, eu sirvo à mesa na {casa}. Sou {nome}. O herdeiro bebe todas as noites e repete a mesma coisa: que o rei fez dele criado, e que criado também sabe esperar. Ele tem escrito cartas. Muitas. Não sei ler, mas sei contar."',
    options: [
      { label: 'Mandar ao herdeiro um convite para caçar', grupos: [['casa', 'O soberano estendeu a mão ao nosso herdeiro', 4]], ...fecho('p-nobre-3') },
      { label: 'Pagar para saber o que dizem as cartas (200)', cost: 200, rival: -0.02, grupos: [['casa', 'O soberano paga os nossos criados para espiar', -2]], ...fecho('p-nobre-3') },
      nada('Que escreva quantas cartas quiser', { grupos: [['casa', 'O herdeiro conspira, e o rei nem liga', -3]], ...fecho('p-nobre-3') }),
    ],
  },
  {
    id: 'p-nobre-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'O herdeiro da {casa} mandou açoitar você nos tempos de criado',
    face: 'mercador', papel: 'Leiloeiro de Valtheris', genero: 'm',
    title: 'O chicote vai a leilão',
    text: '"Majestade, sou {nome}, leiloeiro. Veio parar na minha casa um chicote de couro velho, com o brasão da {casa} no cabo. Quem vendeu jura que é o chicote do rei. Tem três nobres querendo comprar, e não sei se para pendurar ou para queimar."',
    options: [
      { label: 'Comprar o chicote e queimar na praça (200)', cost: 200, povo: 4, povoLabel: 'O rei queimou o chicote na praça', grupos: [['casa', 'O soberano queimou o nosso brasão', -2]], chron: 'O soberano comprou o chicote da {casa} e queimou na praça. O couro velho demorou a pegar fogo. O povo esperou.' },
      { label: 'Comprar e pendurar na sala do trono (200)', cost: 200, grupos: [['casa', 'O chicote da nossa casa na sala do trono', -4]], povo: 2, povoLabel: 'O rei não esquece' },
      nada('Que o chicote fique com quem pagar mais'),
    ],
  },
  // ===================== O MENINO DO RIO =====================
  {
    id: 'p-crianca-2-guarda', tom: 'bom', peso: 1, cadeia: true,
    porque: 'O menino que você tirou do rio serve na guarda real',
    face: 'soldado', papel: 'Guarda real', genero: 'm',
    title: 'O rapaz do rio pegou um ladrão na sua porta',
    text: '"Majestade, sou {nome}, o do rio. Ontem, de madrugada, um homem tentou passar pela porta do seu quarto com uma faca na manga. Eu estava lá, porque sempre estou. Ele está no calabouço. Eu estou com um corte no braço, mas é pouco. Já me tiraram de coisa pior."',
    options: [
      { label: 'Fazer do rapaz sargento da guarda', moral: 0.02, povo: 3, povoLabel: 'O menino do rio virou sargento', ...fecho('p-crianca-3') },
      { label: 'Descobrir quem mandou o homem da faca', rival: -0.03, ...fecho('p-crianca-3'), chron: 'O homem da faca falou no calabouço: tinha sido pago numa taverna, por alguém de capa e sem rosto. O rapaz do rio pediu para ficar de guarda na cela.' },
      nada('Agradecer e mandar cuidar do braço', { ...fecho('p-crianca-3') }),
    ],
  },
  {
    id: 'p-crianca-2-escola', tom: 'bom', peso: 1, cadeia: true,
    porque: 'Você mudou a vida do menino que tirou do rio',
    face: 'intendente', papel: 'Rapaz de {prov}', genero: 'm',
    title: 'O menino do rio quer ser escrivão do rei',
    text: '"Majestade, sou {nome}, o do rio. Aprendi a ler, a escrever e a fazer conta de cabeça. O mestre diz que eu sou o melhor da escola, mas ele diz isso de todo mundo que paga. Eu queria trabalhar no castelo, perto do senhor. Escrevo bonito. Trouxe uma página."',
    options: [
      { label: 'Dar um posto de escrivão no gabinete', povo: 2, povoLabel: 'O menino do rio escreve para o rei', ...fecho('p-crianca-3') },
      { label: 'Mandar o rapaz estudar na Ordem, em Esteren', grupos: [['igreja', 'Um protegido do rei estuda com a Ordem', 2]], ...fecho('p-crianca-3') },
      nada('Dizer que volte quando tiver mais idade', { ...fecho('p-crianca-3') }),
    ],
  },
  {
    id: 'p-crianca-3', tom: 'bom', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Você tirou um menino do rio em {prov}, anos atrás',
    face: 'campones', papel: 'Mãe do menino do rio', genero: 'f',
    title: 'A mãe do menino do rio pede um padrinho',
    text: '"Majestade, sou {nome}, mãe do menino que o senhor tirou do rio. Ele vai ter um filho, imagine. Eu trouxe um queijo da nossa cabra e um pedido: que o senhor seja o padrinho. Se não puder, o queijo fica mesmo assim."',
    options: [
      { label: 'Aceitar ser padrinho e ir ao batizado', povo: 5, povoLabel: 'O rei batizou o neto do menino do rio', grupos: [['igreja', 'O soberano foi padrinho de gente simples', 2]], chron: 'O soberano foi padrinho do filho do rapaz que tirou do rio anos atrás. Segurou o menino como quem segura uma coisa que pode escorregar. O menino não chorou.' },
      { label: 'Mandar uma bolsa para o enxoval (200)', cost: 200, povo: 2, povoLabel: 'O rei mandou enxoval para o neto do menino do rio' },
      nada('Aceitar o queijo e agradecer', { povo: 1, povoLabel: 'O rei gostou do queijo' }),
    ],
  },
  // ===================== O PÃO DE MESTRE GIL =====================
  {
    id: 'p-padeiro-2-receita', tom: 'bom', peso: 1, cadeia: true, nomeFixo: 'Mestre Gil',
    porque: 'Você acertou as contas do pão com Mestre Gil',
    face: 'campones', papel: 'Padeiro de Valtheris', genero: 'm',
    title: 'Mestre Gil inventou o pão do rei',
    text: '"Majestade, Gil de novo. Inventei um pão novo: redondo, com casca dura e miolo mole, igual ao senhor quando era menino. Chamei de pão do rei. Vende tanto que contratei dois aprendizes. Vim perguntar se posso continuar usando o nome, ou se o senhor quer a parte da coroa."',
    options: [
      { label: 'Pode usar o nome, de graça', povo: 4, povoLabel: 'O pão do rei, em toda padaria', ...fecho('p-padeiro-3') },
      { label: 'Pode usar, com um tostão por pão para a coroa', gain: 400, povo: 1, povoLabel: 'O pão do rei paga imposto', ...fecho('p-padeiro-3') },
      { label: 'Pedir que o pão do rei seja vendido mais barato aos pobres', povo: 5, povoLabel: 'O pão do rei é mais barato para os pobres', ...fecho('p-padeiro-3'), chron: 'Na padaria de Mestre Gil, o pão do rei custa a metade para quem mostra as mãos de trabalho. A fila dobra a esquina.' },
    ],
  },
  {
    id: 'p-padeiro-2-placa', tom: 'misto', peso: 1, cadeia: true, nomeFixo: 'Mestre Gil',
    porque: 'Você negou para Mestre Gil que roubava o pão dele',
    face: 'campones', papel: 'Padeiro de Valtheris', genero: 'm',
    title: 'Na padaria de Gil, uma placa nova',
    text: '"Majestade, Gil. Não vim cobrar mais nada. Só vim avisar que pendurei uma placa na porta: aqui um menino roubava pão e hoje é rei. Não pus o nome. Todo mundo sabe o nome. A freguesia triplicou. Se o senhor quiser, eu tiro."',
    options: [
      { label: 'Rir e pedir para deixar a placa', povo: 4, povoLabel: 'A placa do rei ladrão de pão', ...fecho('p-padeiro-3') },
      { label: 'Pedir que tire a placa, com educação', ...fecho('p-padeiro-3') },
      nada('Mandar a guarda tirar a placa', { povo: -3, povoLabel: 'O rei mandou tirar a placa do padeiro', ...fecho('p-padeiro-3') }),
    ],
  },
  {
    id: 'p-padeiro-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Você roubava pão da padaria de Mestre Gil quando era criança',
    face: 'campones', papel: 'Aprendiz de Mestre Gil|Aprendiz de Mestre Gil',
    title: 'Mestre Gil fecha o forno',
    text: '"Majestade, sou {nome}, aprendiz do Mestre Gil. Ele está velho e as mãos não sovam mais. Vai fechar a padaria. Pediu para eu trazer o último pão que fez, e um recado: agora o senhor não precisa mais roubar, porque ele deu."',
    options: [
      { label: 'Ir à padaria comer o último pão com Gil', povo: 4, povoLabel: 'O rei comeu o último pão de Mestre Gil', chron: 'O soberano foi à padaria do pé do castelo e dividiu com Mestre Gil o último pão do forno. Comeram em pé, no balcão, como antigamente.' },
      { label: 'Pagar para o aprendiz manter a padaria aberta (300)', cost: 300, povo: 3, povoLabel: 'A padaria de Gil continua aberta' },
      nada('Guardar o pão e mandar agradecer'),
    ],
  },
  // ===================== O VELHO MESTRE DE OFÍCIO =====================
  {
    id: 'p-mestre-2-aprendizes', tom: 'bom', peso: 1, cadeia: true,
    porque: 'Você deu abrigo ao seu velho mestre de ofício',
    face: 'campones', papel: 'Velho mestre de ofício', genero: 'm',
    title: 'O seu velho mestre ensina os meninos do castelo',
    text: '"Lembra da vara? Aposentei. Sou {nome}, e agora ensino o ofício aos meninos do castelo, de graça, no pátio de trás. Uns têm jeito, outros têm vontade, que é melhor. Falta ferramenta. E um telhado, quando chove."',
    options: [
      { label: 'Mandar ferramentas e um telheiro para o pátio (300)', cost: 300, povo: 3, povoLabel: 'A oficina dos meninos no castelo', estoque: [['ferro', 0.01]], ...fecho('p-mestre-3') },
      { label: 'Ir ao pátio aprender de novo uma tarde', povo: 2, povoLabel: 'O rei voltou a ser aprendiz', ...fecho('p-mestre-3'), chron: 'O soberano passou uma tarde no pátio de trás, de avental, aprendendo de novo com o velho mestre. Errou o primeiro golpe. O mestre fingiu não ver.' },
      nada('Dizer que está ótimo assim', { ...fecho('p-mestre-3') }),
    ],
  },
  {
    id: 'p-mestre-2-rua', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Você negou abrigo ao seu velho mestre de ofício',
    face: 'clerigo', papel: 'Irmã da porta da catedral', genero: 'f',
    title: 'O seu velho mestre pede esmola na catedral',
    text: '"Majestade, sou a Irmã {nome}, da porta da catedral. Tem um velho pedindo esmola na escada há um mês. Diz que ensinou o ofício ao rei. Ninguém acredita, então ele mostra a vara. O povo começou a acreditar."',
    options: [
      { label: 'Ir buscar o velho na escada', povo: 4, povoLabel: 'O rei foi buscar o velho mestre na escada', ...fecho('p-mestre-3'), chron: 'O soberano desceu à escada da catedral e levou o velho mestre pelo braço até o castelo. O mestre reclamou do caminho inteiro.' },
      { label: 'Mandar a Ordem cuidar dele (200)', cost: 200, grupos: [['igreja', 'O soberano confiou um velho à Ordem', 2]], ...fecho('p-mestre-3') },
      nada('Deixar o velho na escada', { povo: -3, povoLabel: 'O velho mestre do rei pede esmola', ...fecho('p-mestre-3') }),
    ],
  },
  {
    id: 'p-mestre-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'O velho que ensinou o ofício a você',
    face: 'clerigo', papel: 'Padre de Valtheris', genero: 'm',
    title: 'O seu velho mestre morreu dormindo',
    text: '"Majestade, sou o padre {nome}. O velho mestre de ofício morreu esta noite, dormindo, sem dor. Deixou pouca coisa: um avental, umas ferramentas gastas e a vara, com um bilhete amarrado: Para o aluno mais teimoso que já tive."',
    options: [
      { label: 'Ir ao enterro e carregar o caixão', povo: 4, povoLabel: 'O rei carregou o caixão do velho mestre', chron: 'O soberano carregou o caixão do velho mestre até o cemitério, com outros cinco homens do ofício. Levou a vara debaixo do braço.' },
      { label: 'Pagar um enterro digno de mestre (200)', cost: 200, povo: 2, povoLabel: 'O velho mestre do rei teve enterro digno' },
      nada('Guardar a vara e mandar uma coroa de flores'),
    ],
  },
  // ===================== O SARGENTO DOS DADOS =====================
  {
    id: 'p-dados-2-torneio', tom: 'bom', peso: 1, cadeia: true,
    porque: 'Você e o capitão dos dados ficaram amigos',
    face: 'soldado', papel: 'Capitão da guarnição de {prov}', genero: 'm',
    title: 'O capitão dos dados convida para o torneio da tropa',
    text: '"Majestade, {nome}, o dos dados. A tropa de {prov} faz torneio no fim do mês: luta, corrida e, claro, dados. Os homens querem ver o rei jogar. Apostaram que o senhor não vem. Eu apostei que vem. Não me faça perder de novo."',
    options: [
      { label: 'Ir ao torneio e jogar com a tropa', moral: 0.05, grupos: [['exercito', 'O soberano jogou dados com a tropa', 4]], ...fecho('p-dados-3'), chron: 'O soberano foi ao torneio da tropa de {prov} e jogou dados até de madrugada. Perdeu mais do que ganhou. Os soldados juram que foi de propósito.' },
      { label: 'Mandar um prêmio para o torneio (300)', cost: 300, moral: 0.03, ...fecho('p-dados-3') },
      nada('Mandar dizer que não pode ir', { moral: -0.01, ...fecho('p-dados-3') }),
    ],
  },
  {
    id: 'p-dados-2-rancor', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Você cobrou do capitão a dívida dos dados',
    face: 'soldado', papel: 'Sargento de {prov}|Sargenta de {prov}',
    title: 'Na guarnição de {prov}, o rei virou piada',
    text: '"Majestade, sou {nome}, sargento em {prov}. Desde que o senhor cobrou as cinquenta coroas do capitão, os homens chamam o soberano de o Cobrador. Não por maldade. Bom, um pouco por maldade. O capitão não ri, mas também não manda parar."',
    options: [
      { label: 'Devolver as coroas ao capitão, com um bilhete', moral: 0.03, gain: -300, ...fecho('p-dados-3') },
      { label: 'Ir a {prov} e cobrar de cada soldado um sorriso', moral: 0.04, ...fecho('p-dados-3'), chron: 'O soberano foi à guarnição de {prov} e anunciou que vinha cobrar uma dívida de cada soldado: um sorriso. O capitão foi o último a pagar.' },
      nada('Que chamem como quiserem', { moral: -0.02, ...fecho('p-dados-3') }),
    ],
  },
  {
    id: 'p-dados-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Um sargento perdeu para você nos dados e jurou que foi roubado',
    face: 'soldado', papel: 'Cabo de {prov}|Cabo de {prov}',
    title: 'O capitão dos dados mandou um par de dados',
    text: '"Majestade, sou {nome}, da guarnição de {prov}. O capitão foi transferido para longe e me pediu para entregar isto: o par de dados daquela noite. Mandou dizer que mandou examinar. Estavam viciados. Os dados eram dele. Ele roubava, o senhor ganhou mesmo assim."',
    options: [
      { label: 'Mandar os dados de volta com um bilhete: "empate"', moral: 0.03, grupos: [['exercito', 'O rei e o capitão dos dados', 2]], chron: 'Os dados viciados voltaram para o capitão com um bilhete do soberano: empate. Dizem que ele riu tanto que caiu do cavalo.' },
      { label: 'Guardar os dados no tesouro real', povo: 2, povoLabel: 'Os dados do rei estão no tesouro' },
      nada('Jogar os dados fora'),
    ],
  },
  // ===================== A CANÇÃO DO BISPO CARECA =====================
  {
    id: 'p-cancao-2-verso', tom: 'bom', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'A Ordem guardou o segredo da canção do bispo careca',
    face: 'clerigo', papel: 'Mestre do coro da catedral|Mestra do coro da catedral',
    title: 'A Ordem pede um verso para a festa do santo',
    text: '"Majestade, sou {nome}, do coro da catedral. A Madre manda dizer, em segredo, que a festa do santo precisa de uma canção nova. E que, já que o soberano tem talento para canção de taverna, talvez tenha para uma de igreja. Ela não disse isso sorrindo. Mas quase."',
    options: [
      { label: 'Escrever o verso de próprio punho', risco: { pct: 55, sim: { texto: 'O verso do soberano foi cantado na festa do santo. Ninguém soube quem fez, mas a catedral inteira cantou duas vezes.', grupos: [['igreja', 'Um verso bonito para o santo', 4]], ...fecho('p-cancao-3') }, nao: { texto: 'O verso do soberano tinha a mesma rima da canção do bispo careca. O coro reconheceu na segunda linha. A Madre fingiu tossir.', grupos: [['igreja', 'O verso do santo tinha cheiro de taverna', -2]], ...fecho('p-cancao-3') } } },
      { label: 'Pagar um poeta para escrever no seu lugar (200)', cost: 200, grupos: [['igreja', 'Uma canção nova para o santo', 2]], ...fecho('p-cancao-3') },
      nada('Dizer que se aposentou da poesia', { ...fecho('p-cancao-3') }),
    ],
  },
  {
    id: 'p-cancao-2-proibida', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'A Ordem sabe quem fez a canção do bispo careca',
    face: 'campones', papel: 'Taverneiro de Valtheris|Taverneira de Valtheris',
    title: 'A Ordem proibiu a canção do bispo careca',
    text: '"Majestade, sou {nome}, da taverna da Ponte. A Ordem proibiu a canção do bispo careca, e agora todo mundo canta mais alto, para ver se a Ordem ouve. Tem até um verso novo, sobre o rei que fez a canção. O povo adora. A Ordem, nem tanto."',
    options: [
      { label: 'Cantar a canção numa taverna, com o povo', povo: 5, povoLabel: 'O rei cantou a canção proibida', grupos: [['igreja', 'O soberano cantou a canção proibida', -4]], ...fecho('p-cancao-3'), chron: 'Numa noite de chuva, o soberano entrou na taverna da Ponte e puxou a canção do bispo careca. A taverna inteira cantou junto. Na catedral, dizem, ouviram.' },
      { label: 'Pedir às tavernas que cantem baixo', grupos: [['igreja', 'O soberano pediu respeito à Ordem', 2]], ...fecho('p-cancao-3') },
      nada('Deixar o povo cantar', { povo: 2, povoLabel: 'A canção do bispo careca continua', ...fecho('p-cancao-3') }),
    ],
  },
  {
    id: 'p-cancao-3', tom: 'misto', peso: 1, cadeia: true, outraPessoa: true,
    porque: 'Foi você quem inventou a canção do bispo careca',
    face: 'clerigo', papel: 'Bispo novo de Valtheris', genero: 'm',
    title: 'Chegou um bispo novo. É careca',
    text: '"Majestade. Sou o bispo {nome}, recém-chegado a Valtheris. Ouvi dizer, na primeira noite, numa canção que vinha da rua, que esta cidade tem um certo gosto por bispos como eu. E que o autor mora neste castelo. Vim me apresentar. E conhecer o meu biógrafo."',
    options: [
      { label: 'Pedir desculpas ao bispo, com humildade', grupos: [['igreja', 'O soberano se desculpou com o bispo careca', 4]], chron: 'O soberano pediu desculpas ao bispo novo pela canção. O bispo aceitou, e pediu só uma coisa: um verso a favor dos carecas. O soberano prometeu pensar.' },
      { label: 'Oferecer ao bispo um chapéu bonito (100)', cost: 100, risco: { pct: 50, sim: { texto: 'O bispo riu, pôs o chapéu e usou na missa de domingo. A cidade adorou o bispo.', grupos: [['igreja', 'O bispo e o soberano riem juntos', 3]], povo: 2, povoLabel: 'O bispo de chapéu novo' }, nao: { texto: 'O bispo agradeceu o chapéu com a cara fechada e o mandou para os pobres. A Ordem achou a piada de mau gosto.', grupos: [['igreja', 'O soberano debochou do bispo novo', -3]] } } },
      nada('Fingir que não conhece canção nenhuma', { grupos: [['igreja', 'O soberano mentiu para o bispo', -2]] }),
    ],
  },
];
