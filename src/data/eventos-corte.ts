// A corte lembra o que você fez (PROPOSTA de 08/12/2026; o Tales aprovou "pode fazer todas" para a ideia
// "a corte lembra o que você fez: os acontecimentos nascem do que cada pessoa lembra, e os forasteiros também puxam histórias").
// Cada pessoa do elenco tem agora um acontecimento quando gosta muito do soberano e outro quando guarda mágoa:
// o motivo é a lembrança que mais pesa nela, e o cartão diz qual foi. Os forasteiros puxam histórias pelo que
// lembram também: quem é grato faz coisas em nome do rei, quem está magoado ameaça ir embora, e quem foi mandado
// embora pode voltar anos depois, com outra vida. Só dados: a regra fica em src/engine/systems/eventos.ts.
// Textos: {nome} quem fala (num acontecimento de forasteiro, é o próprio forasteiro). Textos e números: PROPOSTA.
import type { Motivo, World } from '../engine/types';
import type { Evento, Opcao, Efeito } from './eventos';
import { daPessoa, emCargo, naTerra } from './eventos-memoria';
import { OFICIOS } from './forasteiros';

const nada = (label: string, extra: Efeito = {}): Opcao => ({ label, ...extra });
const so = (...ps: string[]) => (_w: World, p: string) => ps.includes(p);
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const presente = (w: World, id: 'ysolene' | 'clemencia' | 'otaviano' | 'pardal' | 'rosalva' | 'brasia') => !w.people[id]?.known.includes('partiu');

// ---------- forasteiros ----------
type Fo = NonNullable<World['forasteiros']>[number];
const estimaFo = (f: Fo) => f.mem.reduce((a, m) => a + m.weight, 0);
/** O primeiro forasteiro que cumpre a condição fala por si: nome, ofício e rosto dele no cartão. */
function doForasteiro(filtro: (w: World, f: Fo) => boolean, texto: (f: Fo, m: Fo['mem'][number] | undefined) => string, bom: boolean) {
  return (w: World): Motivo | null => {
    const f = (w.forasteiros ?? []).find((x) => filtro(w, x));
    if (!f) return null;
    const o = OFICIOS.find((x) => x.id === f.oficio);
    const m = [...f.mem].filter((x) => (bom ? x.weight > 0 : x.weight < 0)).sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0];
    return {
      texto: texto(f, m), tipo: 'escolha', bom, dia: m?.day ?? f.chega,
      quem: { nome: f.nome, fem: f.fem, papel: o ? (f.fem ? o.f : o.m) : 'forasteiro', face: o?.face, fo: f.id },
    };
  };
}
/** "Lourenço Cardoso lembra: você acolheu na corte quando chegou" (as lembranças do forasteiro são ditas do ponto de vista dele). */
const porqueFo = (f: Fo, m: Fo['mem'][number] | undefined, sem: string) => (m && /^Você /.test(m.label) ? `${f.nome} lembra: ${lower(m.label)}` : sem);
const ultimaLembranca = (f: Fo) => f.mem.reduce((a, m) => Math.max(a, m.day), f.chega);

export const EVENTOS_CORTE: Evento[] = [
  // ===================== QUEM GOSTA DO SOBERANO =====================
  {
    id: 'm-isaura-celeiros', tom: 'bom', peso: 4, pausa: 500, onde: naTerra('isaura', 'veyra'),
    motivo: daPessoa('isaura', 6),
    face: 'intendente', papel: 'Escrivão de Veyra', genero: 'm',
    title: 'Isaura enche os celeiros de Veyra em seu nome',
    text: '"Majestade, a intendente Isaura passou o mês de aldeia em aldeia, com o livro debaixo do braço, convencendo cada lavrador a guardar um saco a mais. Sou {nome}, escrivão dela. Ela mandou dizer que fez porque o senhor ouviu quando ninguém ouvia."',
    options: [
      { label: 'Mandar carroças e sacos novos para os celeiros (500)', cost: 500, estoque: [['grao', 0.12]], pessoa: ['isaura', 'Você mandou carroças para os celeiros dela', 4], chron: 'Carroças do castelo chegaram a Veyra com sacos novos. Isaura contou cada um e assinou o recibo com uma letra maior que a de costume.' },
      { label: 'Escrever a Isaura de próprio punho', pessoa: ['isaura', 'Você escreveu a ela de próprio punho', 3], povo: 2, povoLabel: 'A intendente e o soberano se escrevem' },
      nada('Mandar agradecer pelo escrivão', { estoque: [['grao', 0.05]] }),
    ],
  },
  {
    id: 'm-teseu-navio', tom: 'bom', peso: 4, pausa: 600, onde: so('altamar'),
    motivo: daPessoa('teseu', 6),
    face: 'mercador', papel: 'Contramestre de Altamar|Contramestra de Altamar',
    title: 'Teseu batiza um navio com o seu nome',
    text: '"Majestade, o mestre Teseu lançou ao mar o maior navio que Altamar já viu, e mandou pintar o seu nome no casco, em letras de ouro falso. Sou {nome}, do estaleiro. Ele pergunta se o senhor quer quebrar a garrafa na proa, como manda o costume."',
    options: [
      { label: 'Ir a Altamar quebrar a garrafa', povo: 4, povoLabel: 'O soberano lançou o navio no porto', grupos: [['casa:avarenne', 'O soberano honrou o nosso estaleiro', 3]], pessoa: ['teseu', 'Você veio lançar o navio dele', 5], chron: 'O soberano quebrou a garrafa na proa do navio novo de Altamar. Na primeira tentativa, a garrafa não quebrou. O porto inteiro riu, e o soberano também.' },
      { label: 'Mandar uma bandeira real para o mastro (300)', cost: 300, gain: 700, grupos: [['liga', 'Um navio com bandeira real paga menos seguro', 2]], pessoa: ['teseu', 'Você mandou a bandeira real para o navio dele', 3] },
      nada('Agradecer de longe', { pessoa: ['teseu', 'Você não veio ao lançamento', -1] }),
    ],
  },
  {
    id: 'm-lisandro-conselho', tom: 'bom', peso: 3, pausa: 600, onde: so('merovan'),
    motivo: daPessoa('lisandro', 6),
    face: 'mercador', papel: 'Escriturário da Liga|Escriturária da Liga',
    title: 'Lisandro avisa da alta do sal antes de todo mundo',
    text: '"Majestade, o senhor Lisandro mandou este bilhete fechado com cera, só para os seus olhos. Sou {nome}, escriturário dele. Ele diz: o sal de Altamar vai subir na próxima lua, e quem comprar agora compra barato. Diz também que não manda bilhete assim para qualquer um."',
    options: [
      { label: 'Comprar sal para o castelo agora (800)', cost: 800, gain: 1800, grupos: [['liga', 'O soberano sabe ouvir um conselho', 2]], pessoa: ['lisandro', 'Você seguiu o conselho dele', 3] },
      { label: 'Espalhar o aviso para os mercadores da capital', povo: 3, povoLabel: 'O soberano avisou da alta do sal', pessoa: ['lisandro', 'Você espalhou o aviso que ele deu só a você', -4] },
      nada('Guardar o bilhete e não fazer nada'),
    ],
  },
  {
    id: 'm-clemencia-bencao', tom: 'bom', peso: 3, pausa: 600, onde: so('valtheris'),
    motivo: daPessoa('clemencia', 6),
    face: 'clerigo', papel: 'Noviço da catedral|Noviça da catedral',
    title: 'A Madre reza pelo soberano no púlpito',
    text: '"Majestade, no domingo a Madre Clemência subiu ao púlpito e pediu que a catedral inteira rezasse pelo soberano, pelo nome. Sou {nome}, noviço. Ninguém lembra da Madre fazer isso nem por Teodoro. Ela quer saber se o senhor vai à missa de domingo."',
    options: [
      { label: 'Ir à missa e sentar na primeira fila', grupos: [['igreja', 'O soberano veio rezar com o povo', 4]], povo: 2, povoLabel: 'O soberano foi à missa', pessoa: ['clemencia', 'Você veio à missa quando ela pediu', 4], chron: 'O soberano sentou na primeira fila da catedral. A Madre fez o sermão mais curto da vida dela, e olhou para ele no fim.' },
      { label: 'Mandar óleo e velas para a catedral (300)', cost: 300, grupos: [['igreja', 'Velas novas na catedral', 3]] },
      nada('Agradecer pelo noviço', { pessoa: ['clemencia', 'Você não veio à missa', -1] }),
    ],
  },
  {
    id: 'm-otaviano-moedas', tom: 'bom', peso: 3, pausa: 700, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'otaviano') ? daPessoa('otaviano', 6)(w) : null),
    face: 'tesoureiro', papel: 'Escrevente do tesouro|Escrevente do tesouro',
    title: 'Otaviano acha dinheiro esquecido nos livros de Teodoro',
    text: '"Majestade, o senhor Otaviano passou três noites refazendo as contas de Teodoro, à luz de vela. Sou {nome}, escrevente. Ele achou um baú de coroas registrado como sopa. Sopa, Majestade. Ele disse que fez por gratidão, e que não vai fazer de novo, porque a vista não deixa."',
    options: [
      { label: 'Guardar tudo no cofre', gain: 1600, pessoa: ['otaviano', 'Você confiou nas contas que ele refez', 2] },
      { label: 'Dar a Otaviano uma parte, como prêmio', gain: 1000, pessoa: ['otaviano', 'Você premiou o trabalho dele', 5], chron: 'Otaviano Lume recebeu um prêmio pelas contas refeitas. Comprou óculos novos e uma vela que dura a noite inteira.' },
      { label: 'Mandar o dinheiro da sopa virar sopa no portão', povo: 4, povoLabel: 'A sopa de Teodoro virou sopa de verdade', pessoa: ['otaviano', 'Você riu da sopa e fez sopa', 1] },
    ],
  },
  {
    id: 'm-pardal-meninos', tom: 'bom', peso: 3, pausa: 500, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'pardal') ? daPessoa('pardal', 6)(w) : null),
    face: 'campones', papel: 'Menino da rua do mercado|Menina da rua do mercado',
    title: 'O Pardal montou uma rede de meninos',
    text: '"O Pardal mandou eu falar, porque ele está ocupado. Sou {nome}. A gente é onze, e cada um fica numa porta da cidade: taverna, porto, quartel. O Pardal diz que é para o rei saber de tudo primeiro. A gente só quer pão. E uma insígnia, se tiver."',
    options: [
      { label: 'Pão e uma insígnia de lata para cada um (100)', cost: 100, rival: -0.02, pessoa: ['pardal', 'Você deu insígnia aos meninos dele', 5], chron: 'Onze meninos de Valtheris andam com uma insígnia de lata no peito. Os guardas reclamam. Os meninos sabem quem entra e quem sai da cidade antes dos guardas.' },
      { label: 'Mandar os onze para a escola da Ordem', povo: 2, povoLabel: 'Meninos de rua na escola', pessoa: ['pardal', 'Você mandou os meninos dele para a escola', -2], grupos: [['igreja', 'Onze meninos de rua na escola', 2]] },
      nada('Dizer que espionar é coisa perigosa', { pessoa: ['pardal', 'Você não quis a rede dele', -2] }),
    ],
  },
  {
    id: 'm-rosalva-ouviu', tom: 'bom', peso: 3, pausa: 500, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'rosalva') ? daPessoa('rosalva', 6)(w) : null),
    face: 'campones', papel: 'Ajudante da lavanderia|Ajudante da lavanderia', genero: 'f',
    title: 'A Muda ouviu um nome atrás da porta',
    text: '"Majestade, a Rosalva não fala, então eu falo por ela. Sou {nome}, da lavanderia. Ela estava dobrando os lençóis no corredor dos nobres e ouviu dois deles rindo do senhor e falando em mandar cartas para fora do reino. Ela escreveu o nome num pano. Está aqui."',
    options: [
      { label: 'Pagar o remédio da filha dela por um ano (300)', cost: 300, pessoa: ['rosalva', 'Você pagou o remédio da filha dela', 6], rival: -0.02 },
      { label: 'Chamar o nobre do pano para uma conversa', rival: -0.03, grupos: [['casa:vaelmont', 'O soberano sabe o que se fala nos corredores', -3]], pessoa: ['rosalva', 'Você usou o que ela ouviu', 2] },
      nada('Queimar o pano e esquecer', { pessoa: ['rosalva', 'Você queimou o pano dela', -2] }),
    ],
  },
  {
    id: 'm-bento-poco', tom: 'bom', peso: 3, pausa: 600, onde: naTerra('bento', 'veyra'),
    motivo: daPessoa('bento', 6),
    face: 'campones', papel: 'Vizinho de Bento Cardo|Vizinha de Bento Cardo',
    title: 'Três Moinhos dá o seu nome ao poço novo',
    text: '"Majestade, eu sou {nome}, vizinho do Bento, de Três Moinhos. A gente cavou um poço novo, e o Bento convenceu a aldeia a pôr o nome do senhor nele. Teve briga, porque metade queria o nome da vaca que achou a água. O senhor ganhou por dois votos."',
    options: [
      { label: 'Mandar uma pedra com o nome gravado (200)', cost: 200, povo: 4, povoLabel: 'O poço do rei em Três Moinhos', pessoa: ['bento', 'Você mandou a pedra para o poço da aldeia', 4] },
      { label: 'Pedir que o poço tenha o nome da vaca', povo: 5, povoLabel: 'O soberano deu o poço para a vaca', pessoa: ['bento', 'Você riu com a aldeia dele', 3], chron: 'Em Três Moinhos, o poço novo se chama Malhada, por ordem do soberano. A vaca ganhou uma fita. O Bento diz que foi a decisão mais justa do reinado.' },
      nada('Agradecer pelo vizinho', { povo: 1, povoLabel: 'O soberano agradeceu o poço' }),
    ],
  },
  {
    id: 'm-vhalmar-falcao', tom: 'bom', peso: 3, pausa: 600, onde: so('rhovan'),
    motivo: daPessoa('vhalmar', 6),
    face: 'nobre', papel: 'Falcoeiro da Casa Rhovar|Falcoeira da Casa Rhovar',
    title: 'O duque Vhalmar manda o melhor falcão dele',
    text: '"Majestade. Sou {nome}, falcoeiro da Casa Rhovar. O duque mandou este falcão, que caça lebre no escuro, e um recado de uma linha: que o soberano mostrou ser homem de palavra. Em Rhovan, Majestade, o duque nunca deu um falcão a ninguém."',
    options: [
      { label: 'Mandar em troca uma espada da armaria real', grupos: [['casa:rhovar', 'O soberano respondeu com uma espada', 4]], rival: -0.02, pessoa: ['vhalmar', 'Você respondeu ao falcão com uma espada', 4] },
      { label: 'Ir caçar com o falcão em Rhovan, ao lado do duque', grupos: [['casa:rhovar', 'O soberano caçou em Rhovan', 3]], moral: 0.03, pessoa: ['vhalmar', 'Você caçou ao lado dele em Rhovan', 6], chron: 'O soberano caçou em Rhovan com o falcão do duque. O falcão trouxe três lebres. O duque disse que nunca viu o bicho obedecer a outro.' },
      nada('Agradecer por carta', { grupos: [['casa:rhovar', 'Uma carta em troca de um falcão', -1]] }),
    ],
  },
  {
    id: 'm-ysolene-baile', tom: 'bom', peso: 3, pausa: 600, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'ysolene') ? daPessoa('ysolene', 6)(w) : null),
    face: 'nobre', papel: 'Mestre de cerimônias da Casa Vaelmont|Mestra de cerimônias da Casa Vaelmont',
    title: 'A Dama Vaelmont dá um baile em sua honra',
    text: '"Majestade, a Dama Vaelmont dá um baile no palácio dela, e o senhor é o convidado de honra. Sou {nome}, das cerimônias. Ela mandou dizer que o soberano, desta vez, entra pela porta da frente. Todas as casas vão. As que não forem, ela vai lembrar."',
    options: [
      { label: 'Ir ao baile e abrir a dança com a Dama', grupos: [['casa:vaelmont', 'O soberano abriu o nosso baile', 5]], pessoa: ['ysolene', 'Você abriu a dança no baile dela', 5], chron: 'O soberano abriu o baile da Casa Vaelmont. Dançou mal e com convicção. A Dama Vaelmont disse que foi um passo de cada vez, o que a corte entendeu como elogio.' },
      { label: 'Ir, mas levar a Tia Brásia como convidada', povo: 3, povoLabel: 'A cozinheira do castelo dançou com os nobres', grupos: [['casa:vaelmont', 'O soberano trouxe a cozinheira ao baile', -3]], pessoa: ['brasia', 'Você a levou ao baile dos nobres', 5] },
      nada('Mandar desculpas e não ir', { pessoa: ['ysolene', 'Você não veio ao baile em sua honra', -4] }),
    ],
  },
  {
    id: 'm-ulric-promessa', tom: 'misto', peso: 3, pausa: 600, onde: so('valtheris'),
    motivo: (w) => (emCargo(w, 'ulric') ? daPessoa('ulric', 6)(w) : null),
    face: 'soldado', papel: 'Guarda do castelo|Guarda do castelo',
    title: 'Os soldados de Ulric querem jurar ao rei, e não ao duque',
    text: '"Majestade, eu sou {nome}, da guarda. Desde que o Meia-Orelha veio para o castelo, chegam cartas dos homens dele de Rhovan. Querem jurar ao soberano, e não à Casa Rhovar. Ulric diz que não pediu nada a ninguém. Mas também não mandou ninguém parar."',
    options: [
      { label: 'Aceitar o juramento dos homens', moral: 0.05, soldados: 80, grupos: [['casa:rhovar', 'O soberano roubou os nossos soldados', -5]], pessoa: ['ulric', 'Você aceitou o juramento dos homens dele', 3] },
      { label: 'Mandar que jurem aos dois, ao rei e ao duque', moral: 0.02, grupos: [['casa:rhovar', 'O soberano respeitou o juramento antigo', 2]] },
      nada('Mandar que continuem servindo ao duque', { pessoa: ['ulric', 'Você recusou o juramento dos homens dele', -2] }),
    ],
  },
  // ===================== QUEM GUARDA MÁGOA =====================
  {
    id: 'm-ulric-baixa', tom: 'misto', peso: 4, pausa: 500, onde: naTerra('ulric', 'rhovan'),
    motivo: daPessoa('ulric', -6),
    face: 'soldado', papel: 'Cabo de Rhovan|Cabo de Rhovan',
    title: 'Ulric pede baixa da guarnição',
    text: '"Majestade, o capitão Ulric me mandou com esta carta. Sou {nome}. Ele não leu para ninguém, mas todo mundo sabe o que diz: vinte anos de fronteira, e ele quer ir embora antes do inverno. Os homens estão perguntando quem vai mandar neles."',
    options: [
      { label: 'Ir a Rhovan falar com Ulric em pessoa', moral: 0.03, pessoa: ['ulric', 'Você veio a Rhovan pedir que ele ficasse', 7], chron: 'O soberano foi a Rhovan e passou uma noite no quartel com Ulric. Ninguém sabe o que disseram. De manhã, a carta de baixa estava no fogo.' },
      { label: 'Pagar aos homens um mês de soldo de prêmio (900)', cost: 900, moral: 0.05, pessoa: ['ulric', 'Você pagou os homens dele', 4] },
      nada('Aceitar a baixa', { moral: -0.05, pessoa: ['ulric', 'Você deixou ele ir embora sem uma palavra', -4] }),
    ],
  },
  {
    id: 'm-teseu-portos', tom: 'ruim', peso: 4, pausa: 500, onde: so('altamar'),
    motivo: daPessoa('teseu', -6),
    face: 'mercador', papel: 'Capitão do porto de Altamar|Capitã do porto de Altamar',
    title: 'Os navios de Teseu descarregam em outro porto',
    text: '"Majestade, eu sou {nome}, capitão do porto. Faz um mês que nenhum navio do mestre Teseu descarrega em Altamar. Vão para os portos do sul, pagam lá e voltam vazios. Ele não disse por quê. Disse só que tem boa memória."',
    golpe: { estoque: [['tecido', -0.12], ['sal', -0.1]], prepText: '' },
    options: [
      { label: 'Baixar a taxa do porto para os navios dele (800)', cost: 800, grupos: [['casa:avarenne', 'O soberano cedeu no porto', 3]], pessoa: ['teseu', 'Você baixou a taxa do porto para ele', 6] },
      { label: 'Chamar Teseu ao castelo para uma conversa', pessoa: ['teseu', 'Você o chamou para conversar', 3], chron: 'Teseu Marravel subiu ao castelo com o chapéu na mão e saiu com o chapéu na cabeça. Os navios voltaram a Altamar na semana seguinte.' },
      nada('Que os navios vão para onde quiserem', { povo: -2, povoLabel: 'O porto de Altamar está vazio', grupos: [['casa:avarenne', 'O soberano deixou o porto morrer', -3]] }),
    ],
  },
  {
    id: 'm-lisandro-boato', tom: 'ruim', peso: 4, pausa: 500, onde: so('merovan'),
    motivo: daPessoa('lisandro', -6),
    face: 'mercador', papel: 'Cambista de Merova|Cambista de Merova',
    title: 'Em Merova, dizem que a coroa não paga',
    text: '"Majestade, eu troco moeda na ponte de Merova. Sou {nome}. Faz um mês que os clientes chegam dizendo a mesma frase, palavra por palavra: a coroa de Eldoria não paga o que deve. A frase tem cheiro de banco. O senhor Lisandro, quando perguntam, só sorri."',
    options: [
      { label: 'Pagar uma parcela da dívida, à vista (1.500)', cost: 1500, grupos: [['liga', 'A coroa pagou à vista', 4]], pessoa: ['lisandro', 'Você pagou o que devia sem ser cobrado', 5] },
      { label: 'Convidar Lisandro para o Conselho de uma tarde', pessoa: ['lisandro', 'Você o chamou para ouvir o Conselho', 4], grupos: [['casa:merrow', 'Banqueiro sentado no Conselho', -2]] },
      nada('Ignorar o boato', { grupos: [['liga', 'Ninguém desmentiu o boato', -3]], gain: -400 }),
    ],
  },
  {
    id: 'm-clemencia-uncao', tom: 'ruim', peso: 4, pausa: 500, onde: so('valtheris', 'esteren'),
    motivo: daPessoa('clemencia', -6),
    face: 'clerigo', papel: 'Prior da Ordem|Priora da Ordem',
    title: 'A Madre pergunta no púlpito quem ungiu o soberano',
    text: '"Majestade, sou {nome}, da Ordem. No domingo, a Madre Clemência perguntou do púlpito: quem abençoou a coroação deste soberano? Ninguém respondeu, porque a Ordem nunca abençoou. A Madre deixou o silêncio durar, para todos repararem que o senhor é rei sem a bênção da Igreja."',
    options: [
      { label: 'Pedir à Madre que abençoe a sua coroação numa cerimônia', grupos: [['igreja', 'O soberano pediu a unção da Ordem', 6], ['casa:vaelmont', 'O soberano se ajoelhou para a Ordem', -2]], pessoa: ['clemencia', 'Você pediu a unção a ela', 7], chron: 'O soberano se ajoelhou diante da Madre Clemência, e ela derramou o óleo devagar, como quem confere uma conta. A catedral encheu até a escada.' },
      { label: 'Responder no mesmo púlpito, no domingo seguinte', risco: { pct: 50, sim: { texto: 'O soberano subiu ao púlpito e falou de Teodoro, que o escolheu, e do povo, que o aceitou. A Madre ouviu até o fim e não respondeu. O povo saiu falando do discurso.', povo: 4, povoLabel: 'O soberano falou bonito na catedral' }, nao: { texto: 'O soberano gaguejou no púlpito. A Madre, com pena, terminou o sermão por ele. A corte comentou por um mês.', grupos: [['igreja', 'O soberano não sabe pregar', -3]] } } },
      nada('Deixar a Madre falar sozinha', { grupos: [['igreja', 'A Ordem duvida do soberano', -3]] }),
    ],
  },
  {
    id: 'm-otaviano-caderno', tom: 'misto', peso: 3, pausa: 500, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'otaviano') ? daPessoa('otaviano', -6)(w) : null),
    face: 'nobre', papel: 'Pajem da Casa Vaelmont|Pajem da Casa Vaelmont',
    title: 'Otaviano lê os seus gastos para as casas',
    text: '"Majestade, sou {nome}, pajem na Casa Vaelmont. Ontem, no jantar da Dama, o senhor Otaviano tirou do bolso um caderninho e leu os gastos do soberano, um por um: as velas, as botas, o vinho. Leu devagar. As casas riram em todos os lugares certos."',
    options: [
      { label: 'Chamar Otaviano e mostrar as contas do jantar dele', pessoa: ['otaviano', 'Você o encurralou com as contas dele', -3], grupos: [['casa:vaelmont', 'O soberano tem as contas de todo mundo', -2]], chron: 'O soberano chamou Otaviano e leu, sem pressa, as contas do jantar na casa Vaelmont. Otaviano guardou o caderninho e não tirou mais do bolso.' },
      { label: 'Publicar as contas da coroa na praça', povo: 4, povoLabel: 'O soberano mostrou as contas ao povo', grupos: [['casa:vaelmont', 'As contas da coroa na praça, que vulgaridade', -2]] },
      nada('Deixar o velho com o caderninho', { grupos: [['casa:vaelmont', 'Rimos do soberano no jantar', -2]] }),
    ],
  },
  {
    id: 'm-pardal-sumiu', tom: 'misto', peso: 3, pausa: 500, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'pardal') ? daPessoa('pardal', -6)(w) : null),
    face: 'campones', papel: 'Ajudante da cozinha do castelo|Ajudante da cozinha do castelo',
    title: 'O Pardal sumiu do castelo',
    text: '"Majestade, faz quatro dias que ninguém vê o Pardal. Sou {nome}, da cozinha. A Tia Brásia não dorme. Disseram que viram ele no porto, dormindo nos sacos de lã, e que diz para quem pergunta que no castelo ninguém liga para ele."',
    options: [
      { label: 'Ir buscar o Pardal no porto em pessoa', pessoa: ['pardal', 'Você foi buscar ele no porto', 8], povo: 2, povoLabel: 'O soberano foi buscar um menino no porto', chron: 'O soberano desceu ao porto de noite, de capa simples, e voltou com o Pardal pela mão. O menino fingiu que estava ali de propósito.' },
      { label: 'Mandar a guarda trazer ele de volta', pessoa: ['pardal', 'Você mandou a guarda atrás dele', -2], grupos: [['povo:valtheris', 'A guarda arrastou um menino pelo porto', -1]] },
      nada('Ele volta quando tiver fome', { pessoa: ['brasia', 'Você não foi atrás do Pardal', -3] }),
    ],
  },
  {
    id: 'm-rosalva-taverna', tom: 'ruim', peso: 3, pausa: 500, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'rosalva') ? daPessoa('rosalva', -6)(w) : null),
    face: 'espiao', papel: 'Informante nas tavernas|Informante nas tavernas',
    title: 'O que se fala no castelo chega às tavernas',
    text: '"Majestade, eu sou {nome}, e ouço nas tavernas. Faz semanas que o que se diz no seu quarto de manhã, se canta na taverna à noite. Ninguém sabe quem leva. A lavadeira muda, a Rosalva, é a única que entra em todo canto. Dizem que muda não conta nada. Será?"',
    options: [
      { label: 'Pagar o remédio da filha de Rosalva (300)', cost: 300, pessoa: ['rosalva', 'Você pagou o remédio da filha dela', 7], chron: 'O remédio da filha de Rosalva agora vem do boticário do castelo. As tavernas, de repente, ficaram sem assunto.' },
      { label: 'Trocar todos os criados do corredor real', pessoa: ['rosalva', 'Você a tirou do corredor', -4], grupos: [['povo:valtheris', 'O soberano mandou embora os criados', -2]] },
      nada('Deixar que cantem', { povo: -2, povoLabel: 'As tavernas sabem tudo do castelo' }),
    ],
  },
  {
    id: 'm-bento-fiscal', tom: 'misto', peso: 4, pausa: 500, onde: naTerra('bento', 'veyra'),
    motivo: daPessoa('bento', -6),
    face: 'tesoureiro', papel: 'Fiscal da coroa em Veyra', genero: 'm',
    title: 'Três Moinhos fecha a porteira para o fiscal',
    text: '"Majestade, sou {nome}, fiscal. Fui a Três Moinhos e encontrei a porteira amarrada com corrente, e o tal Bento Cardo sentado em cima. Ele disse que a aldeia não deve nada a um rei que esqueceu dela. A aldeia inteira estava atrás dele, de foice."',
    options: [
      { label: 'Ir a Três Moinhos sentar na porteira com Bento', povo: 4, povoLabel: 'O soberano sentou na porteira com o Bento', pessoa: ['bento', 'Você veio sentar na porteira com ele', 7], chron: 'O soberano foi a Três Moinhos e sentou na porteira ao lado do Bento. Conversaram até escurecer. A corrente foi tirada de manhã, e o fiscal ganhou um pão.' },
      { label: 'Perdoar o imposto da aldeia este ano', povo: 3, povoLabel: 'Três Moinhos não paga este ano', pessoa: ['bento', 'Você perdoou o imposto da aldeia', 4], gain: -300 },
      nada('Mandar a guarda abrir a porteira', { povo: -5, povoLabel: 'A guarda abriu a porteira de Três Moinhos', pessoa: ['bento', 'Você mandou a guarda contra a aldeia', -5] }),
    ],
  },
  {
    id: 'm-ysolene-salao', tom: 'ruim', peso: 4, pausa: 500, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'ysolene') ? daPessoa('ysolene', -6)(w) : null),
    face: 'nobre', papel: 'Fidalgo da corte|Fidalga da corte',
    title: 'No salão da Dama Vaelmont, imitam o seu sotaque',
    text: '"Majestade, eu não devia contar. Sou {nome}. No salão da Dama Vaelmont, virou moda imitar o jeito do soberano de falar, o sotaque de criado, e todos riem. A Dama não ri. Ela só serve mais vinho."',
    options: [
      { label: 'Aparecer no salão e imitar a Dama de volta', risco: { pct: 50, sim: { texto: 'O soberano entrou no salão e imitou a Dama Vaelmont tão bem que ela mesma riu. A moda acabou naquela noite.', grupos: [['casa:vaelmont', 'O soberano sabe rir de si', 3]], pessoa: ['ysolene', 'Você a imitou melhor do que ela imitava você', 3] }, nao: { texto: 'O soberano tentou imitar a Dama e ninguém riu. Ela agradeceu a homenagem com um sorriso que doeu mais que a vaia.', grupos: [['casa:vaelmont', 'O plebeu tentou ser engraçado', -3]] } } },
      { label: 'Falar diante da corte com orgulho do sotaque', povo: 4, povoLabel: 'O soberano fala como a gente, e com orgulho', grupos: [['casa:vaelmont', 'O soberano gosta de ser plebeu', -2]] },
      nada('Fingir que não sabe', { grupos: [['casa:vaelmont', 'O soberano aguenta calado', -2]] }),
    ],
  },
  {
    id: 'm-brasia-caldo-frio', tom: 'misto', peso: 3, pausa: 500, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'brasia') ? daPessoa('brasia', -6)(w) : null),
    face: 'campones', papel: 'Copeiro do castelo|Copeira do castelo',
    title: 'A Tia Brásia não cozinha mais para o soberano',
    text: '"Majestade, eu sou {nome}, copeiro. A Tia Brásia faz a comida de todo o castelo, menos a sua. A do senhor, ela manda a ajudante fazer. Está sem sal, o senhor deve ter notado. Ela diz que a mão dela só cozinha para quem lembra de onde veio."',
    options: [
      { label: 'Descer à cozinha e comer com ela, na mesa dos criados', pessoa: ['brasia', 'Você desceu à cozinha para comer com ela', 8], povo: 2, povoLabel: 'O soberano come na cozinha', chron: 'O soberano desceu à cozinha e jantou na mesa dos criados, com a Tia Brásia. Ela não disse nada a noite toda. No dia seguinte, a sopa do rei tinha sal.' },
      { label: 'Mandar um xale bonito para ela (100)', cost: 100, pessoa: ['brasia', 'Você mandou um xale em vez de vir', 2] },
      nada('Comer sem sal', { pessoa: ['brasia', 'Você nem notou o sal', -2] }),
    ],
  },
  // ===================== FORASTEIROS =====================
  {
    id: 'f-grato', tom: 'bom', peso: 4, pausa: 300, onde: so('valtheris'),
    motivo: doForasteiro((_w, f) => f.estado === 'corte' && estimaFo(f) >= 8, (f, m) => porqueFo(f, m, `Porque você acolheu ${f.nome} na corte`), true),
    face: 'campones', papel: 'Forasteiro na corte|Forasteira na corte',
    title: '{nome} brigou na taverna pelo seu nome',
    text: '"Majestade, perdão pela cara. Estava na taverna do Leão e um mercador disse que o soberano era um criado de coroa emprestada. Eu, {nome}, lembrei de tudo o que o senhor fez por mim, e quebrei uma cadeira. A cadeira era dele. A taverna quer que alguém pague."',
    options: [
      { label: 'Pagar a cadeira e a rodada da taverna (150)', cost: 150, povo: 3, povoLabel: 'Na taverna do Leão, bebeu-se pelo soberano', forasteiro: ['Você pagou a briga que comprei pelo seu nome', 4] },
      { label: 'Dar um sermão sobre brigar e um abraço', forasteiro: ['Você me deu bronca e abraço', 2], chron: 'O soberano passou um sermão em {nome} pela briga na taverna do Leão. No fim, deu um abraço. A corte viu as duas coisas.' },
      nada('Mandar pagar do próprio bolso', { forasteiro: ['Você me deixou pagar a cadeira sozinho', -3] }),
    ],
  },
  {
    id: 'f-magoado', tom: 'misto', peso: 4, pausa: 300, onde: so('valtheris'),
    motivo: doForasteiro((_w, f) => f.estado === 'corte' && estimaFo(f) <= -4, (f, m) => porqueFo(f, m, `Porque ${f.nome} se sente esquecido na corte`), false),
    face: 'campones', papel: 'Forasteiro na corte|Forasteira na corte',
    title: '{nome} arruma as malas',
    text: '"Majestade, vim devolver a chave do quarto. Sou {nome}, caso o senhor tenha esquecido, o que eu acho que esqueceu. Atravessei meio mundo para servir a este trono, e aqui sou móvel. Antes de ir, achei justo dizer na cara."',
    options: [
      { label: 'Pedir que fique, e dizer por quê', forasteiro: ['Você me pediu para ficar, olhando nos olhos', 6], chron: '{nome} já estava com a mala na porta quando o soberano pediu que ficasse. A mala voltou para o quarto, desfeita até a metade.' },
      { label: 'Oferecer um quarto melhor e um salário (300)', cost: 300, forasteiro: ['Você me pagou para ficar', 3] },
      nada('Devolver a chave e desejar boa viagem', { forasteiro: ['Você aceitou a chave sem dizer nada', -6] }),
    ],
  },
  {
    id: 'f-ciume', tom: 'misto', peso: 3, pausa: 400, onde: so('valtheris'),
    motivo: (w) => (presente(w, 'ysolene')
      ? doForasteiro((_x, f) => f.estado === 'corte' && estimaFo(f) >= 5 && f.oficio !== 'fidalgo', (f) => `Porque ${f.nome} tem a sua confiança, e a Dama Vaelmont não gosta disso`, false)(w)
      : null),
    face: 'campones', papel: 'Forasteiro na corte|Forasteira na corte',
    title: 'A Dama Vaelmont humilha {nome} na frente da corte',
    text: '"Majestade, ontem, no jantar, a Dama Vaelmont me perguntou de que estrebaria eu tinha saído, alto, para todo mundo ouvir. Sou {nome}. Riram. Não vim pedir vingança. Vim saber se o senhor também acha que eu não devia estar aqui."',
    options: [
      { label: 'Pôr {nome} sentado ao seu lado no próximo jantar', forasteiro: ['Você me pôs ao seu lado na mesa', 5], pessoa: ['ysolene', 'Você pôs gente de fora ao seu lado na mesa', -4], chron: 'No jantar seguinte, {nome} sentou à direita do soberano. A Dama Vaelmont sentou mais longe que de costume e elogiou o vinho três vezes.' },
      { label: 'Pedir à Dama que se desculpe em particular', forasteiro: ['Você pediu que ela se desculpasse', 3], pessoa: ['ysolene', 'Você pediu que ela se desculpasse com gente de fora', -2] },
      nada('Dizer que a corte é assim mesmo', { forasteiro: ['Você disse que a corte é assim mesmo', -4], pessoa: ['ysolene', 'Você não se meteu no jantar', 2] }),
    ],
  },
  {
    id: 'f-volta-recusado', tom: 'misto', peso: 4, pausa: 600, onde: so('valtheris'), desde: 200,
    motivo: doForasteiro((w, f) => f.estado === 'recusado' && w.day - ultimaLembranca(f) >= 150, (f) => `Porque você deixou ${f.nome} seguir viagem quando chegou`, false),
    face: 'campones', papel: 'Forasteiro de volta|Forasteira de volta',
    title: '{nome} volta, e agora tem outra vida',
    text: '"Lembra de mim, Majestade? Sou {nome}. Bati nesta porta faz tempo e fui mandado seguir viagem. Segui. Servi em {capital}, ganhei bem e aprendi como eles pensam. Passei por Valtheris de volta para casa e quis ver o senhor de novo. Não guardo rancor. Quase nenhum."',
    options: [
      { label: 'Oferecer de novo um lugar na corte', acolher: true, forasteiro: ['Você me chamou de volta para a corte', 6], rival: -0.02, chron: '{nome}, que um dia foi mandado seguir viagem, voltou à corte com histórias de {capital} e um sotaque novo.' },
      { label: 'Pagar pelo que viu em {capital} (300)', cost: 300, rival: -0.04, forasteiro: ['Você pagou pelo que eu sabia', 2] },
      nada('Ouvir as histórias e deixar ir', { forasteiro: ['Você ouviu e deixou ir de novo', -1] }),
    ],
  },
  {
    id: 'f-volta-partiu', tom: 'misto', peso: 4, pausa: 600, onde: so('valtheris'), desde: 200,
    motivo: doForasteiro((w, f) => f.estado === 'partiu' && w.day - ultimaLembranca(f) >= 120, (f, m) => porqueFo(f, m, `Porque ${f.nome} foi embora magoado`), false),
    face: 'campones', papel: 'Forasteiro de volta|Forasteira de volta',
    title: '{nome} está na antessala, mais magro',
    text: '"Majestade. Sou {nome}. Saí daqui de cabeça erguida e rancor no bolso. Lá fora, o rancor não paga pousada. Não vim pedir desculpas, nem cobrar. Vim ver se a porta ainda abre."',
    options: [
      { label: 'Abrir a porta e devolver o quarto', acolher: true, forasteiro: ['Você me deixou voltar sem perguntar nada', 12], chron: '{nome} voltou à corte, mais magro e mais calado. Ganhou o mesmo quarto, com a cama ainda desfeita.' },
      { label: 'Dar dinheiro para a viagem de volta (150)', cost: 150, forasteiro: ['Você pagou a minha viagem', 2] },
      nada('A porta fechou', { forasteiro: ['Você não abriu a porta', -2] }),
    ],
  },
];
