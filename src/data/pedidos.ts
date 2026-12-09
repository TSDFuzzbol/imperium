// Pedidos pessoais do elenco (PROPOSTA de 29/11/2026).
// Cada pessoa traz à sala do trono coisas do mundo dela, ligadas ao que ela quer.
// Eles entram quando a antessala está vazia, para a semana não ficar sem ninguém.
// Só dados: as regras ficam em src/engine/systems/elenco.ts (gestos) e src/engine/reports.ts (quando entram).
import type { GroupId, PersonId, ProvId, World } from '../engine/types';

export interface PedidoOption {
  label: string;
  cost?: number; // coroas que saem do tesouro
  gain?: number; // coroas que entram
  /** O que a pessoa que pediu guarda desta resposta. */
  mem: { label: string; weight: number; grave?: boolean };
  groups?: [GroupId, string, number][]; // lembrança do grupo: [grupo, texto, peso]
  people?: [PersonId, string, number][]; // outras pessoas que lembram direto (sem "soube por")
  morale?: [ProvId, number]; // moral da guarnição
  grain?: number; // sacas que entram no celeiro real
  grievance?: [ProvId, string, number]; // lembrança do povo da província (entra no humor)
  chron?: { title: string; text: string };
  leaves?: true; // a pessoa vai embora da corte e não volta a pedir
}

export interface Pedido {
  id: string;
  person: PersonId;
  who: string; // cargo mostrado no cartão
  prov: ProvId;
  group?: GroupId;
  title: string;
  text: string;
  when?: (w: World) => boolean;
  /** Visita que nasce do que a pessoa sente: 'good' só vem com estima alta, 'bad' só com mágoa funda. */
  mood?: 'good' | 'bad';
  options: PedidoOption[]; // o cartão acrescenta "Mandar dizer que não pode agora"
  /** Dias até voltar depois de atendido (a primeira opção). Sem isto, atendido não volta: o farol consertado fica consertado. */
  again?: number;
  /** Outros textos para a mesma visita, com as mesmas opções: cada texto vem uma vez só na partida (Tales, 08/12/2026). */
  mais?: { title: string; text: string }[];
  /** O que a pessoa guarda se ouvir "não pode agora". */
  wait: { label: string; weight: number };
}

const present = (house: string) => (w: World) => !!w.groups[`casa:${house}` as GroupId]?.present;

export const PEDIDOS: Pedido[] = [
  {
    id: 'ulric:viuvas', person: 'ulric', who: 'Capitão da guarnição de Rhovan', prov: 'rhovan', group: 'exercito',
    title: 'As viúvas do Passo de Ardan',
    text: '"Três homens meus morreram no inverno. As viúvas ficaram com os filhos e nenhuma moeda. Rei que paga as viúvas ganha os filhos delas para o exército."',
    options: [
      { label: 'Pagar uma pensão às viúvas (1.500)', cost: 1500, mem: { label: 'Você pagou as viúvas dos homens dele', weight: 6 }, groups: [['exercito', 'O soberano cuida das viúvas', 3]], grievance: ['rhovan', 'O rei pagou as viúvas', 3] },
      { label: 'Dizer que a coroa não tem para isso', mem: { label: 'Você deixou as viúvas sem nada', weight: -4 }, groups: [['exercito', 'Morrer pela coroa não vale nada', -2]] },
    ],
    wait: { label: 'Você não respondeu sobre as viúvas', weight: -2 },
  },
  {
    id: 'ulric:lancas', person: 'ulric', who: 'Capitão da guarnição de Rhovan', prov: 'rhovan', group: 'exercito',
    title: 'Lanças sem ponta em Rhovan',
    text: '"Metade das lanças do Forte de Vhal está sem ponta de ferro. Com 4 mil coroas o ferreiro de Vhal dá conta antes da neve."',
    options: [
      { label: 'Mandar o ferro (4.000)', cost: 4000, mem: { label: 'Você armou os homens dele', weight: 5 }, morale: ['rhovan', 0.05] },
      { label: 'Mandar que se virem com o que têm', mem: { label: 'Você mandou os homens lutarem com pau', weight: -3 }, morale: ['rhovan', -0.03] },
    ],
    wait: { label: 'Você deixou as lanças para depois', weight: -2 },
  },
  {
    id: 'isaura:sementes', person: 'isaura', who: 'Intendente de Veyra', prov: 'veyra', group: 'povo:veyra',
    title: 'Veyra comeu a semente',
    text: '"No inverno, as famílias comeram parte da semente guardada. Se a coroa adiantar 3 mil coroas em semente, a próxima safra não começa manca."',
    options: [
      { label: 'Adiantar a semente (3.000)', cost: 3000, mem: { label: 'Você adiantou a semente de Veyra', weight: 6 }, groups: [['povo:veyra', 'O rei deu semente', 3]], grievance: ['veyra', 'O rei deu semente quando faltou', 3] },
      { label: 'Dizer que semente é com os camponeses', mem: { label: 'Você negou a semente', weight: -4 }, grievance: ['veyra', 'O rei negou a semente', -3] },
    ],
    wait: { label: 'Você deixou a semente sem resposta', weight: -2 },
  },
  {
    id: 'isaura:estrada', person: 'isaura', who: 'Intendente de Veyra', prov: 'veyra', group: 'povo:veyra',
    title: 'A estrada de Veyra atola',
    text: '"As carroças de grão atolam na estrada para Valtheris. Grão parado é grão que apodrece. Com 5 mil coroas, pedra e braço, a estrada aguenta a chuva."',
    options: [
      { label: 'Calçar a estrada (5.000)', cost: 5000, mem: { label: 'Você calçou a estrada de Veyra', weight: 5 }, groups: [['povo:veyra', 'A estrada nova', 2], ['liga', 'Estrada boa é negócio bom', 2]] },
      { label: 'Deixar a estrada como está', mem: { label: 'Você deixou a estrada no barro', weight: -3 } },
    ],
    wait: { label: 'Você não respondeu sobre a estrada', weight: -2 },
  },
  {
    id: 'teseu:farol', person: 'teseu', who: 'Mestre dos armadores de Altamar', prov: 'altamar', group: 'povo:altamar',
    title: 'O farol de Altamar apagou',
    text: '"O farol da Ponta Cinza está apagado desde a tempestade. Dois barcos já bateram nas pedras. O conserto custa 2.500 coroas, e cada mês sem ele custa mais."',
    options: [
      { label: 'Consertar o farol (2.500)', cost: 2500, mem: { label: 'Você acendeu o farol de novo', weight: 6 }, groups: [['povo:altamar', 'O farol voltou', 3]] },
      { label: 'Dizer que o porto paga o farol', mem: { label: 'Você deixou o farol apagado', weight: -4 }, grievance: ['altamar', 'O farol continua apagado', -3] },
    ],
    wait: { label: 'Você deixou o farol para depois', weight: -2 },
  },
  {
    id: 'teseu:piratas', person: 'teseu', who: 'Mestre dos armadores de Altamar', prov: 'altamar', group: 'povo:altamar',
    title: 'Velas estranhas na costa',
    text: '"Velas sem bandeira rondam a costa de Altamar. Os armadores pagam guarda do próprio bolso. Se a coroa mandar arqueiros para o porto, o porto lembra."',
    options: [
      { label: 'Pagar arqueiros para o porto (2.000)', cost: 2000, mem: { label: 'Você protegeu os navios dele', weight: 6 }, groups: [['povo:altamar', 'A coroa guarda o porto', 2]] },
      { label: 'Dizer que a costa é dos armadores', mem: { label: 'Você deixou o porto sozinho', weight: -5 } },
    ],
    wait: { label: 'Você não respondeu sobre as velas', weight: -2 },
  },
  {
    id: 'lisandro:jantar', again: 200, person: 'lisandro', who: 'Banqueiro da Liga Mercantil', prov: 'merovan', group: 'liga',
    title: 'Um jantar na casa da Liga',
    text: '"A Liga oferece um jantar em sua honra, Majestade. Só conversa, vinho de Aurel e uns amigos que gostariam de conhecer o novo trono."',
    options: [
      { label: 'Ir ao jantar', mem: { label: 'Você jantou na casa da Liga', weight: 5 }, groups: [['liga', 'O soberano senta à nossa mesa', 4], ['povo:valtheris', 'O rei janta com banqueiros', -2]] },
      { label: 'Recusar com cortesia', mem: { label: 'Você recusou o jantar da Liga', weight: -3 }, groups: [['liga', 'O soberano desdenha da Liga', -2]] },
    ],
    wait: { label: 'Você não respondeu ao convite', weight: -2 },
  },
  {
    id: 'lisandro:moeda', person: 'lisandro', who: 'Banqueiro da Liga Mercantil', prov: 'merovan', group: 'liga',
    title: 'As moedas de Eldoria estão cortadas',
    text: '"Os cambistas de Aurel raspam as bordas das suas coroas. Uma moeda com serrilha custa 6 mil para cunhar, e a Liga volta a confiar no seu dinheiro."',
    options: [
      { label: 'Cunhar moeda nova (6.000)', cost: 6000, mem: { label: 'Você cunhou moeda nova', weight: 6 }, groups: [['liga', 'A moeda do reino é boa', 5]] },
      { label: 'Dizer que a moeda está boa', mem: { label: 'Você ignorou a moeda cortada', weight: -2 }, groups: [['liga', 'A moeda do reino vale menos', -2]] },
    ],
    wait: { label: 'Você não respondeu sobre a moeda', weight: -1 },
  },
  {
    id: 'clemencia:orfaos', person: 'clemencia', who: 'Voz da Ordem da Fé na corte', prov: 'esteren', group: 'igreja',
    title: 'O orfanato de Vey',
    text: '"O orfanato do mosteiro tem quarenta crianças e telhado para vinte. Com 2 mil coroas, as irmãs cobrem o resto antes do inverno."',
    options: [
      { label: 'Pagar o telhado (2.000)', cost: 2000, mem: { label: 'Você cobriu o orfanato de Vey', weight: 6 }, groups: [['igreja', 'O soberano cuida dos órfãos', 4], ['povo:esteren', 'O rei ajudou os órfãos', 2]] },
      { label: 'Dizer que a Ordem tem dinheiro', mem: { label: 'Você negou o telhado dos órfãos', weight: -4 }, groups: [['igreja', 'O soberano nega aos órfãos', -2]] },
    ],
    wait: { label: 'Você não respondeu sobre o orfanato', weight: -2 },
  },
  {
    id: 'clemencia:missa', again: 300, person: 'clemencia', who: 'Voz da Ordem da Fé na corte', prov: 'esteren', group: 'igreja',
    title: 'Uma missa por Teodoro III',
    text: '"A Ordem ainda reza por Teodoro no domingo. Seria bom que o povo visse o senhor de joelhos ao lado do altar."',
    options: [
      { label: 'Ajoelhar em público na missa', mem: { label: 'Você ajoelhou na missa por Teodoro', weight: 4 }, groups: [['igreja', 'O soberano reza conosco', 4], ['casa:vaelmont', 'O plebeu de joelhos diante dos padres', -2]] },
      { label: 'Mandar um representante', mem: { label: 'Você mandou outro rezar no seu lugar', weight: -2 }, groups: [['igreja', 'O soberano não veio rezar', -2]] },
    ],
    wait: { label: 'Você não respondeu sobre a missa', weight: -1 },
  },
  {
    id: 'otaviano:livros', person: 'otaviano', who: 'Tesoureiro', prov: 'valtheris',
    title: 'O tesoureiro quer os livros só para ele',
    text: '"Os livros de Teodoro estão em ordem, Majestade, a minha ordem. Escrivão novo só atrapalha. Peço que ninguém mexa neles além de mim."',
    options: [
      { label: 'Confiar nele', mem: { label: 'Você deixou os livros só com ele', weight: 6 }, people: [['lisandro', 'O rei confia no amigo dele, o tesoureiro', 2]] },
      { label: 'Mandar um escrivão acompanhar', gain: 2000, mem: { label: 'Você pôs um escrivão de olho nele', weight: -5 }, chron: { title: 'Um escrivão no tesouro', text: 'O escrivão mandado ao tesouro achou 2.000 coroas que não batiam com os livros. Otaviano disse que era erro de conta e devolveu tudo no mesmo dia.' } },
    ],
    wait: { label: 'Você não respondeu sobre os livros', weight: -1 },
  },
  {
    id: 'brasia:joca', person: 'brasia', who: 'Cozinheira do castelo', prov: 'valtheris', group: 'povo:valtheris',
    title: 'O sobrinho da Tia Brásia',
    text: '"O Joca é bom de braço e ruim de juízo. Se ficar na rua, vai parar na forca. Arruma um lugar pra ele na guarda? Eu respondo por ele."',
    options: [
      { label: 'Pôr o Joca na guarda', mem: { label: 'Você deu um lugar ao sobrinho dela', weight: 6 }, groups: [['exercito', 'O rei põe gente da cozinha na guarda', -2]] },
      { label: 'Dizer que a guarda não é lugar dele', mem: { label: 'Você recusou o sobrinho dela', weight: -3 } },
    ],
    wait: { label: 'Você não respondeu sobre o Joca', weight: -2 },
  },
  {
    id: 'brasia:festa', again: 300, person: 'brasia', who: 'Cozinheira do castelo', prov: 'valtheris', group: 'povo:valtheris',
    title: 'A festa da cozinha',
    text: '"No dia de São Brás a cozinha faz festa. Teodoro mandava um barril e descia para provar o assado. Com 800 coroas dá pra fazer bonito."',
    options: [
      { label: 'Mandar o barril e descer (800)', cost: 800, mem: { label: 'Você desceu para a festa da cozinha', weight: 6 }, groups: [['povo:valtheris', 'O rei comeu com os criados', 3]], people: [['pardal', 'O rei veio à festa da cozinha', 2], ['rosalva', 'O rei veio à festa da cozinha', 2]] },
      { label: 'Mandar só o barril (300)', cost: 300, mem: { label: 'Você mandou o barril, mas não desceu', weight: 1 } },
    ],
    wait: { label: 'Você esqueceu a festa da cozinha', weight: -3 },
  },
  {
    id: 'pardal:ler', person: 'pardal', who: 'Menino de recados do castelo', prov: 'valtheris',
    title: 'O Pardal quer aprender a ler',
    text: '"Eu levo carta pra todo mundo e não sei o que está escrito. O escrivão velho ensina por 400 coroas. Eu pago depois, quando for gente."',
    options: [
      { label: 'Pagar o escrivão (400)', cost: 400, mem: { label: 'Você pagou para ele aprender a ler', weight: 8, grave: true } },
      { label: 'Dizer que menino de recado não precisa ler', mem: { label: 'Você disse que ele não precisa ler', weight: -4 } },
    ],
    wait: { label: 'Você não respondeu sobre as letras', weight: -2 },
  },
  {
    id: 'rosalva:filha', person: 'rosalva', who: 'Lavadeira do castelo', prov: 'valtheris',
    when: (w) => w.people.rosalva.memory.some((m) => m.weight > 0),
    title: 'A filha da Muda sarou',
    text: '"A menina sarou e quer trabalhar. Tem doze anos e mão boa para costura. Se a rouparia do castelo aceitar, ela fica perto de mim."',
    options: [
      { label: 'Aceitar a menina na rouparia', mem: { label: 'Você deu trabalho à filha dela', weight: 6 } },
      { label: 'Dizer que a rouparia está cheia', mem: { label: 'Você recusou a filha dela', weight: -3 } },
    ],
    wait: { label: 'Você não respondeu sobre a filha', weight: -2 },
  },
  {
    id: 'bento:moinho', person: 'bento', who: 'Camponês de Três Moinhos, em Veyra', prov: 'veyra', group: 'povo:veyra',
    title: 'O moinho do meio quebrou',
    text: '"A roda do moinho do meio rachou. Três aldeias moem lá. Sem ele, o grão espera e a farinha sobe. A roda nova custa 1.800 coroas."',
    options: [
      { label: 'Pagar a roda nova (1.800)', cost: 1800, mem: { label: 'Você pagou a roda do moinho', weight: 7 }, groups: [['povo:veyra', 'O rei consertou o moinho', 3]], grievance: ['veyra', 'O moinho voltou a girar', 2] },
      { label: 'Dizer que a aldeia conserte', mem: { label: 'Você deixou o moinho parado', weight: -4 }, grievance: ['veyra', 'O moinho continua parado', -2] },
    ],
    wait: { label: 'Você não respondeu sobre o moinho', weight: -2 },
  },
  {
    id: 'vhalmar:cacada', again: 300, person: 'vhalmar', who: 'Duque de Rhovan', prov: 'rhovan', group: 'casa:rhovar',
    when: present('rhovar'),
    title: 'Uma caçada em Rhovan',
    text: '"Os Rhovar caçam javali na primeira neve, Majestade. Teodoro nunca foi. Venha, e os meus homens vão ver que o novo trono monta a cavalo."',
    options: [
      { label: 'Ir à caçada (1.500 de viagem)', cost: 1500, mem: { label: 'Você foi caçar com ele em Rhovan', weight: 6 }, groups: [['casa:rhovar', 'O soberano caçou conosco', 4]], morale: ['rhovan', 0.03] },
      { label: 'Recusar o convite', mem: { label: 'Você recusou a caçada', weight: -3 }, groups: [['casa:rhovar', 'O soberano não monta com os Rhovar', -2]] },
    ],
    wait: { label: 'Você não respondeu ao convite da caçada', weight: -2 },
  },
  {
    id: 'ysolene:baile', again: 200, person: 'ysolene', who: 'Chefe da Casa Vaelmont', prov: 'valtheris', group: 'casa:vaelmont',
    title: 'O baile dos Vaelmont',
    text: '"Minha casa dá um baile na lua cheia. Todas as casas estarão lá, e todas vão reparar se o soberano não estiver."',
    options: [
      { label: 'Ir ao baile', mem: { label: 'Você foi ao baile dela', weight: 5 }, groups: [['casa:vaelmont', 'O soberano dançou em nossa casa', 4], ['povo:valtheris', 'O rei dança com os nobres', -1]] },
      { label: 'Mandar presentes e não ir (1.000)', cost: 1000, mem: { label: 'Você mandou presentes, mas não foi', weight: -1 }, groups: [['casa:vaelmont', 'Presentes no lugar do soberano', 1]] },
    ],
    wait: { label: 'Você não respondeu ao baile', weight: -3 },
  },

  // ---------- visitas: quem gosta muito vem retribuir, quem guarda mágoa funda vem cobrar ----------
  {
    id: 'ulric:retribui', mood: 'good', again: 90, person: 'ulric', who: 'Capitão da guarnição de Rhovan', prov: 'rhovan', group: 'exercito',
    title: 'Ulric traz os homens para a revista',
    text: '"Os homens pediram para desfilar diante do senhor. Eles sabem quem pagou e quem lembrou deles. Deixe que vejam o rosto de quem servem."',
    options: [
      { label: 'Passar a guarnição em revista', mem: { label: 'Você passou os homens dele em revista', weight: 3 }, morale: ['rhovan', 0.06], groups: [['exercito', 'O soberano olhou os soldados nos olhos', 3]] },
      { label: 'Agradecer e mandar que voltem ao forte', mem: { label: 'Você mandou os homens de volta sem desfile', weight: -1 } },
    ],
    mais: [
      { title: 'Os recrutas querem ver o rei', text: '"Os rapazes novos nunca viram o rosto de quem paga o soldo. Eu disse que o senhor não é de pedestal. Venha ver a fila, nem que seja da muralha."' },
      { title: 'A guarnição ganhou a bandeira', text: '"Ganhamos o tiro ao alvo contra os cavaleiros do duque. Os homens querem mostrar ao senhor a bandeira que tomaram. Eu também quero, para ser franco."' },
    ],
    wait: { label: 'Você deixou o desfile para outro dia', weight: -1 },
  },
  {
    id: 'isaura:retribui', mood: 'good', again: 90, person: 'isaura', who: 'Intendente de Veyra', prov: 'veyra', group: 'povo:veyra',
    title: 'Isaura achou grão escondido',
    text: '"Um senhor de terras de Veyra guardava grão num celeiro que não estava nos livros. Encontrei. Posso mandar para o celeiro real ou vender aqui mesmo."',
    options: [
      { label: 'Mandar para o celeiro real', mem: { label: 'Você confiou nela com o grão escondido', weight: 3 }, grain: 2500 },
      { label: 'Vender em Veyra e mandar a prata', gain: 2500, mem: { label: 'Você preferiu a prata ao grão', weight: 1 } },
    ],
    mais: [
      { title: 'Isaura acertou a balança do moinho', text: '"Um moleiro da beira do rio pesava a saca com pedra no fundo. Acertei a balança, e sobrou grão que era da coroa. Mando para o celeiro real ou vendo aqui?"' },
      { title: 'Isaura errou para menos', text: '"A colheita da encosta veio melhor do que eu escrevi nos livros. Errei para menos, de propósito: intendente que promete muito morre de vergonha. O que sobrou é da coroa. Grão ou prata?"' },
    ],
    wait: { label: 'Você não respondeu sobre o grão escondido', weight: -1 },
  },
  {
    id: 'teseu:retribui', mood: 'good', again: 90, person: 'teseu', who: 'Mestre dos armadores de Altamar', prov: 'altamar', group: 'povo:altamar',
    title: 'Os armadores mandam um presente',
    text: '"Os armadores de Altamar juntaram uma bolsa para o trono. Dizem que é presente. Eu digo que é para o senhor lembrar deles quando a tarifa voltar à mesa."',
    options: [
      { label: 'Aceitar a bolsa (+2.000)', gain: 2000, mem: { label: 'Você aceitou o presente dos armadores', weight: 2 }, groups: [['liga', 'Os armadores compram o rei', -1]] },
      { label: 'Recusar e agradecer', mem: { label: 'Você recusou o presente com elegância', weight: 3 } },
    ],
    mais: [
      { title: 'Um capitão pagou a tarifa duas vezes', text: '"Um navio de Aurel pagou a tarifa em dobro e zarpou antes de alguém perceber. Os armadores acham que o dinheiro deve ir para o trono. E querem que o senhor saiba que eles acharam."' },
      { title: 'A coleta do cais', text: '"Fizemos festa no cais pelo santo dos marinheiros, e sobrou dinheiro da coleta. Os armadores mandam para o trono, com um recado: o porto não esquece quem lembra dele."' },
    ],
    wait: { label: 'Você deixou o presente na antessala', weight: -1 },
  },
  {
    id: 'lisandro:retribui', mood: 'good', again: 90, person: 'lisandro', who: 'Banqueiro da Liga Mercantil', prov: 'merovan', group: 'liga',
    title: 'O banqueiro perdoa uns juros',
    text: '"Entre amigos, Majestade, a Liga pode perdoar os juros deste mês. Ninguém precisa saber. Só peço que o senhor lembre disso quando a Liga precisar de um favor."',
    options: [
      { label: 'Aceitar o favor (+3.000)', gain: 3000, mem: { label: 'Você aceitou um favor da Liga', weight: 3 }, groups: [['liga', 'O soberano nos deve um favor', 2]] },
      { label: 'Recusar: a coroa paga o que deve', mem: { label: 'Você recusou o favor dele', weight: -1 }, groups: [['casa:merrow', 'O soberano não se vende aos banqueiros', 1]] },
    ],
    mais: [
      { title: 'O banqueiro rasgou uma letra', text: '"Um sócio da Liga perdeu uma aposta comigo e me pagou com uma letra da coroa. Rasguei a letra, Majestade, e a coroa não deve mais esse dinheiro. Considere um presente. Um dia a Liga vai lembrar o senhor dele."' },
      { title: 'Juros cobrados duas vezes', text: '"Revendo as contas da coroa, a Liga achou juros cobrados duas vezes. Um erro, claro. Posso devolver sem barulho, se o senhor também não fizer barulho."' },
    ],
    wait: { label: 'Você deixou o favor sem resposta', weight: -1 },
  },
  {
    id: 'clemencia:retribui', mood: 'good', again: 90, person: 'clemencia', who: 'Voz da Ordem da Fé na corte', prov: 'esteren', group: 'igreja',
    title: 'A Madre quer pregar pelo senhor',
    text: '"No domingo, os púlpitos de Esteren podem falar bem do trono novo. A Ordem não costuma fazer isso por ninguém, Majestade."',
    options: [
      { label: 'Aceitar o sermão', mem: { label: 'Você deixou a Ordem pregar por você', weight: 3 }, groups: [['povo:esteren', 'Os padres falam bem do rei', 3], ['igreja', 'A Ordem e o trono andam juntos', 2]] },
      { label: 'Pedir que preguem só pelo reino', mem: { label: 'Você pediu sermão pelo reino, não por você', weight: 1 }, groups: [['povo:esteren', 'O rei não quis sermão para si', 1]] },
    ],
    mais: [
      { title: 'Uma missa com o seu nome', text: '"Os padres de Esteren querem rezar uma missa pelo soberano, com o nome dito em voz alta, do púlpito. A Ordem não faz isso por qualquer um, Majestade. Nem por todo rei."' },
      { title: 'O sermão do padre da aldeia', text: '"Um padre de aldeia escreveu um sermão sobre o soberano que ouve os pobres. Anda de paróquia em paróquia, copiado à mão. Posso mandar que leiam em todas as igrejas de Esteren."' },
    ],
    wait: { label: 'Você não respondeu sobre o sermão', weight: -1 },
  },
  {
    id: 'otaviano:retribui', mood: 'good', again: 90, person: 'otaviano', who: 'Tesoureiro', prov: 'valtheris',
    title: 'O tesoureiro achou uma sobra',
    text: '"Revendo os livros com calma, achei uma sobra de 1.500 coroas que estava parada numa conta de Teodoro. Ponho no cofre?"',
    options: [
      { label: 'Pôr no cofre (+1.500)', gain: 1500, mem: { label: 'Você aceitou a sobra sem perguntar de onde veio', weight: 2 } },
      { label: 'Perguntar de que conta era', mem: { label: 'Você quis saber de onde veio a sobra', weight: -3 }, gain: 1500, chron: { title: 'A conta de Teodoro', text: 'O tesoureiro explicou a sobra com uma história comprida. Ninguém entendeu. O dinheiro foi para o cofre do mesmo jeito.' } },
    ],
    mais: [
      { title: 'Moedas esquecidas numa caixa', text: '"Uma caixa velha da guarda tinha moedas de Teodoro esquecidas no fundo. Contei duas vezes: 1.500 coroas. Ponho no cofre?"' },
      { title: 'Uma dívida antiga foi paga', text: '"Um mercador que devia à coroa desde o tempo de Teodoro apareceu e pagou. Ninguém lembrava da dívida, só eu. São 1.500 coroas. Ponho no cofre?"' },
    ],
    wait: { label: 'Você não respondeu sobre a sobra', weight: -1 },
  },
  {
    id: 'brasia:retribui', mood: 'good', again: 90, person: 'brasia', who: 'Cozinheira do castelo', prov: 'valtheris', group: 'povo:valtheris',
    title: 'A Tia Brásia ouviu a cidade',
    text: '"Fui à feira. A cidade fala de você, e eu deixei que falassem bem. Uns ainda torcem o nariz. Quer que eu diga quem?"',
    options: [
      { label: 'Ouvir o que a feira diz', mem: { label: 'Você ouviu as notícias da feira', weight: 2 }, groups: [['povo:valtheris', 'A cozinheira do rei fala bem dele', 3]] },
      { label: 'Dizer que não quer saber de fofoca', mem: { label: 'Você não quis ouvir a feira', weight: -1 } },
    ],
    mais: [
      { title: 'A Tia Brásia ouviu os padeiros', text: '"Os padeiros vieram buscar farinha e ficaram uma hora falando de você. A maioria, bem. Dois, não. Quer saber quem?"' },
      { title: 'A Tia Brásia foi ao mercado do peixe', text: '"Fui ao mercado do peixe. Lá a língua é mais solta que aqui em cima. Ouvi de tudo sobre você. Quer o bom e o ruim?"' },
    ],
    wait: { label: 'Você não teve tempo para as notícias dela', weight: -1 },
  },
  {
    id: 'bento:retribui', mood: 'good', again: 90, person: 'bento', who: 'Camponês de Três Moinhos, em Veyra', prov: 'veyra', group: 'povo:veyra',
    title: 'Três Moinhos manda o primeiro pão',
    text: '"A aldeia assou o primeiro pão da safra para o rei. É costume velho, de antes de Teodoro. Ninguém sabia se o rei novo ia aceitar."',
    options: [
      { label: 'Comer o pão na frente dele', mem: { label: 'Você comeu o pão da aldeia na frente dele', weight: 3 }, groups: [['povo:veyra', 'O rei comeu do nosso pão', 3]], grievance: ['veyra', 'O rei aceitou o pão da aldeia', 2] },
      { label: 'Mandar guardar o pão', mem: { label: 'Você mandou guardar o pão da aldeia', weight: -2 } },
    ],
    mais: [
      { title: 'Três Moinhos manda pão de mel', text: '"As mulheres da aldeia fizeram pão com mel, do jeito das festas de casamento, e mandaram para o rei. Disseram que é para dar sorte ao reino. E ao rei, se sobrar."' },
      { title: 'O pão do trigo novo', text: '"O moleiro de Três Moinhos moeu o primeiro trigo do ano, e a aldeia assou para o rei. Eu trouxe ainda quente, embrulhado na manta da minha mãe."' },
    ],
    wait: { label: 'O pão da aldeia endureceu na antessala', weight: -2 },
  },
  {
    id: 'ulric:queixa', mood: 'bad', again: 120, person: 'ulric', who: 'Capitão da guarnição de Rhovan', prov: 'rhovan', group: 'exercito',
    title: 'Ulric pede para ser dispensado',
    text: '"Servi a dois reis. Este não me ouve. Peço licença para voltar a Rhovan como homem comum. Os meus homens vão entender o recado."',
    options: [
      { label: 'Pedir que fique, com aumento (2.000)', cost: 2000, mem: { label: 'Você pediu que ele ficasse e pagou para isso', weight: 7 } },
      { label: 'Aceitar a dispensa', leaves: true, mem: { label: 'Você aceitou que ele fosse embora', weight: -6, grave: true }, morale: ['rhovan', -0.08], groups: [['exercito', 'O soberano deixou o Meia-Orelha ir', -4]] },
    ],
    wait: { label: 'Você fingiu não ouvir o pedido de dispensa', weight: -3 },
  },
  {
    id: 'isaura:queixa', mood: 'bad', again: 120, person: 'isaura', who: 'Intendente de Veyra', prov: 'veyra', group: 'povo:veyra',
    title: 'Isaura ameaça largar o cargo',
    text: '"Mando números e o senhor manda silêncio. Se a coroa não precisa de intendente em Veyra, a Liga paga bem quem sabe contar."',
    options: [
      { label: 'Dar a ela a palavra no Conselho', mem: { label: 'Você deu voz a ela no Conselho', weight: 7 }, groups: [['povo:veyra', 'Veyra tem voz na corte', 2]] },
      { label: 'Deixar que vá', leaves: true, mem: { label: 'Você deixou que ela fosse', weight: -6, grave: true }, grievance: ['veyra', 'A intendente foi embora brigada com o rei', -4] },
    ],
    wait: { label: 'Você deixou a ameaça dela sem resposta', weight: -3 },
  },
  {
    id: 'brasia:queixa', mood: 'bad', again: 120, person: 'brasia', who: 'Cozinheira do castelo', prov: 'valtheris', group: 'povo:valtheris',
    title: 'A Tia Brásia quer ir embora',
    text: '"Arrumei minha trouxa. Trinta anos nesta cozinha e agora não reconheço quem senta no trono. Vim só me despedir."',
    options: [
      { label: 'Pedir desculpas e pedir que fique', mem: { label: 'Você pediu desculpas e pediu que ela ficasse', weight: 8 } },
      { label: 'Deixar que vá', leaves: true, mem: { label: 'Você deixou a Tia Brásia ir embora', weight: -6, grave: true }, groups: [['povo:valtheris', 'Nem a cozinheira aguentou o rei novo', -4]], people: [['pardal', 'O rei deixou a Tia Brásia ir embora', -4], ['rosalva', 'O rei deixou a Tia Brásia ir embora', -3]] },
    ],
    wait: { label: 'Você nem saiu para se despedir', weight: -4 },
  },
  {
    id: 'clemencia:queixa', mood: 'bad', again: 120, person: 'clemencia', who: 'Voz da Ordem da Fé na corte', prov: 'esteren', group: 'igreja',
    title: 'A Madre ameaça pregar contra',
    text: '"Os púlpitos de Esteren estão inquietos, Majestade. Eu seguro a língua dos padres. Até quando, depende do senhor."',
    options: [
      { label: 'Doar ao mosteiro de Vey (3.000)', cost: 3000, mem: { label: 'Você acalmou a Madre com uma doação', weight: 6 }, groups: [['igreja', 'O soberano voltou a lembrar da Ordem', 3]] },
      { label: 'Dizer que padre não manda no trono', mem: { label: 'Você disse que padre não manda no trono', weight: -5 }, groups: [['igreja', 'O soberano desafia a Ordem', -4], ['povo:esteren', 'Os padres pregam contra o rei', -3]] },
    ],
    wait: { label: 'Você deixou a ameaça da Madre sem resposta', weight: -3 },
  },
];

