// O começo sorteado de cada partida (PROPOSTA de 03/12/2026; o Tales aprovou "sortear muito mais coisas a cada partida").
// A Memória Mestra §10.4 diz que os ganchos de 1427 "são condições iniciais do mundo, não eventos fixos":
// por isso todos continuam lá, mas com força diferente em cada partida, e por cima deles a semente sorteia
// a situação de algumas províncias, laços antigos com gente da corte, quem governa o rival e um pedaço
// do passado do soberano que vai voltar. Só dados: as regras ficam em src/engine/systems/inicio.ts.
// Textos: {prov} a província, {casa} uma casa nobre sorteada, {rival} o rival, {origem} a terra natal do soberano.
// "o senhor" vira "a senhora" sozinho quando quem reina é rainha. Todos os números são PROPOSTA.
import type { GoodId, PersonId, ProvId, StratumId } from '../engine/types';

// ---------- situação das províncias ----------
export interface Situacao {
  id: string;
  bom: boolean;
  onde: ProvId[]; // províncias em que faz sentido
  titulo: string; // vai no Fio e na Crônica
  cronica: string; // a linha da primeira página da Crônica
  lembra: string; // o que o povo da província lembra (entra no humor)
  humor?: number; // peso da lembrança no humor (com os estratos abaixo)
  estratos?: StratumId[];
  estoque?: [GoodId, number][]; // fração somada ao estoque (-0,4 = perde 40%)
  moral?: number;
  soldados?: number;
  mortos?: number; // fração dos camponeses que morreu antes da coroação
  riqueza?: [StratumId, number]; // fração somada à riqueza do estrato
  chuva?: number; // somado à chuva do ano
  segue?: { id: string; dias: [number, number] }; // um acontecimento que nasce disto, meses depois
}

const AGRI: ProvId[] = ['valtheris', 'merovan', 'rhovan', 'caldris', 'dornhelm', 'altamar'];
const TODAS: ProvId[] = ['valtheris', 'altamar', 'veyra', 'dornhelm', 'caldris', 'merovan', 'rhovan', 'esteren'];
const MENOS_VEYRA: ProvId[] = TODAS.filter((p) => p !== 'veyra');

export const SITUACOES: Situacao[] = [
  {
    id: 'celeiro-cheio', bom: true, onde: AGRI, titulo: 'Celeiros cheios em {prov}',
    cronica: 'Em {prov}, o ano passado deu trigo de sobra: os celeiros entram no reinado novo cheios até a porta.',
    lembra: 'Pão barato no começo do reinado', humor: 4, estratos: ['camponeses', 'artesaos'], estoque: [['grao', 0.5]],
  },
  {
    id: 'colheita-fraca', bom: false, onde: AGRI, titulo: 'Colheita fraca em {prov}',
    cronica: 'Em {prov}, a colheita do ano passado foi magra. Os celeiros começam o reinado pela metade.',
    lembra: 'A colheita magra do ano passado', humor: -4, estratos: ['camponeses'], estoque: [['grao', -0.4]],
  },
  {
    id: 'febre-inverno', bom: false, onde: TODAS, titulo: 'A febre do inverno em {prov}',
    cronica: 'Uma febre passou por {prov} no inverno e levou velhos e crianças. As aldeias ainda estão de luto.',
    lembra: 'A febre do inverno levou os nossos', humor: -7, estratos: ['camponeses', 'artesaos'], mortos: 0.004,
  },
  {
    id: 'festa-coroacao', bom: true, onde: TODAS, titulo: '{prov} festejou a coroação',
    cronica: 'Em {prov}, a notícia da coroação virou festa: três dias de fogueira e dança. Ninguém lá conhece o soberano novo, mas gostaram da ideia.',
    lembra: 'A festa pela coroação', humor: 8, estratos: ['camponeses', 'artesaos', 'mercadores'],
  },
  {
    id: 'rancor-antigo', bom: false, onde: MENOS_VEYRA, titulo: 'O velho rancor de {prov}',
    cronica: 'Em {prov}, ninguém esqueceu 1419, quando Teodoro mandou enforcar Sancho Lameiro, que liderou a revolta do sal. Os netos dele ainda cantam o nome.',
    lembra: 'Teodoro enforcou Sancho Lameiro em 1419', humor: -9, estratos: ['camponeses', 'artesaos'],
    segue: { id: 'i-rancor', dias: [60, 160] },
  },
  {
    id: 'minas-ricas', bom: true, onde: ['dornhelm'], titulo: 'As minas de {prov} rendem como nunca',
    cronica: 'Em {prov}, uma galeria nova abriu no outono. O ferro sai mais rápido do que as carroças conseguem levar.',
    lembra: 'O ferro novo das galerias', humor: 4, estratos: ['artesaos', 'mercadores'], estoque: [['ferro', 1]], riqueza: ['artesaos', 0.2],
  },
  {
    id: 'bandidos', bom: false, onde: ['merovan', 'caldris', 'esteren', 'dornhelm', 'rhovan'], titulo: 'Bandidos nas estradas de {prov}',
    cronica: 'Nas estradas de {prov}, um bando assalta carroças desde o outono. Os mercadores só viajam em comboio, e reclamam do preço da escolta.',
    lembra: 'Os bandidos das estradas', humor: -8, estratos: ['mercadores', 'artesaos'],
    segue: { id: 'i-bandido', dias: [30, 110] },
  },
  {
    id: 'guarnicao-velha', bom: false, onde: MENOS_VEYRA, titulo: 'A guarnição cansada de {prov}',
    cronica: 'A guarnição de {prov} tem mais barba branca que lança afiada. O capitão pede gente nova desde o tempo de Teodoro.',
    lembra: 'A guarnição velha não assusta ninguém', humor: -2, estratos: ['camponeses'], moral: -0.14,
  },
  {
    id: 'veteranos', bom: true, onde: MENOS_VEYRA, titulo: 'Veteranos voltam a {prov}',
    cronica: 'Seiscentos veteranos das guerras de Teodoro voltaram para {prov} e se apresentaram à guarnição. Querem servir ao rei novo.',
    lembra: 'Os veteranos voltaram para casa', humor: 3, estratos: ['camponeses'], moral: 0.1, soldados: 600,
  },
  {
    id: 'rebanho-doente', bom: false, onde: ['caldris', 'altamar', 'rhovan', 'merovan'], titulo: 'O gado doente de {prov}',
    cronica: 'Em {prov}, uma doença de casco matou metade das ovelhas no inverno. A lã vai faltar no ano.',
    lembra: 'As ovelhas mortas do inverno', humor: -5, estratos: ['camponeses', 'artesaos'], estoque: [['la', -0.5]],
  },
  {
    id: 'mercado-novo', bom: true, onde: ['merovan', 'altamar', 'caldris', 'valtheris'], titulo: 'Um mercado novo em {prov}',
    cronica: 'Em {prov}, mercadores de fora abriram um mercado coberto no inverno. Há dinheiro circulando como não se via fazia anos.',
    lembra: 'O mercado novo trouxe moeda', humor: 6, estratos: ['mercadores', 'artesaos'], riqueza: ['mercadores', 0.3],
  },
  {
    id: 'enchente', bom: false, onde: ['altamar', 'merovan', 'caldris', 'valtheris'], titulo: 'A enchente de {prov}',
    cronica: 'O rio subiu em {prov} no degelo e cobriu os campos baixos. A terra vai ficar encharcada até o verão.',
    lembra: 'A enchente do degelo', humor: -5, estratos: ['camponeses'], estoque: [['grao', -0.2]], chuva: 0.6,
  },
];

// ---------- laços de antes com gente da corte ----------
// O soberano já era alguém no castelo. Algumas pessoas lembram dele de antes, bem ou mal.
export const LACOS: Record<PersonId, { bom: string; mau: string }> = {
  ulric: {
    bom: 'Você deu pão e cama a ele quando veio a Valtheris cobrar o soldo de Teodoro',
    mau: 'Você riu da orelha dele no pátio, nos tempos de criado',
  },
  isaura: {
    bom: 'Você copiou as contas dela de madrugada, para ela chegar a tempo ao conselho de Teodoro',
    mau: 'Você perdeu as cartas que ela mandou a Teodoro, nos tempos de criado',
  },
  teseu: {
    bom: 'Você achou o anel de sinete que ele perdeu num banquete e devolveu sem pedir nada',
    mau: 'Você derrubou vinho no gibão dele num banquete de Teodoro',
  },
  lisandro: {
    bom: 'Você guardou segredo do que ouviu numa conversa dele com Teodoro',
    mau: 'Você contou nas cozinhas quanto ele emprestou a Teodoro',
  },
  clemencia: {
    bom: 'Você acendia as velas da capela para ela antes das matinas',
    mau: 'Ela pegou você dormindo na capela na hora da missa',
  },
  otaviano: {
    bom: 'Você o acobertou quando ele se atrasou com as contas de Teodoro',
    mau: 'Você viu ele sair escondido da casa da Liga, e ele sabe que você viu',
  },
  brasia: {
    bom: 'Você dividiu o pão com ela no inverno da fome de 1421',
    mau: 'Você deixou ela levar a culpa por um caldeirão queimado',
  },
  pardal: {
    bom: 'Você ensinou o Pardal a contar até cem e a escrever o próprio nome',
    mau: 'Você puxou a orelha do Pardal na frente dos pajens',
  },
  rosalva: {
    bom: 'Você pagou o boticário para a filha dela, com o seu soldo de criado',
    mau: 'Você contou ao mordomo que ela escutava atrás das portas',
  },
  bento: {
    bom: 'Você deixou ele dormir no estábulo quando veio pedir sementes a Teodoro',
    mau: 'Você mandou ele embora do portão sem levar o recado dele',
  },
  vhalmar: {
    bom: 'Você segurou o cavalo dele quando o animal se assustou no pátio',
    mau: 'Você riu quando ele caiu do cavalo no pátio de Teodoro',
  },
  ysolene: {
    bom: 'Você guardou o segredo da carta de amor que ela deixou cair num corredor',
    mau: 'Você entrou sem bater nos aposentos dela, e ela nunca esqueceu',
  },
};

// ---------- quem governa o rival ----------
export interface Temperamento {
  id: 'paciente' | 'faminto' | 'orgulhoso' | 'velho';
  apelido: string; // "o Paciente"
  pressao: number; // pressão inicial da ameaça (a de antes era 0,15 para todos)
  apetite: number; // multiplica quanto o rival quer mais por mês
  fraqueza: number; // multiplica quanto a fraqueza de Eldoria empurra
  texto: string; // {gov} o nome, {rival} o reino
}
export const TEMPERAMENTOS: Temperamento[] = [
  { id: 'paciente', apelido: 'o Paciente', pressao: 0.1, apetite: 0.75, fraqueza: 1.2, texto: 'Em {rival} reina {gov}. Não tem pressa: espera Eldoria errar e só então se mexe.' },
  { id: 'faminto', apelido: 'o Moço', pressao: 0.2, apetite: 1.3, fraqueza: 1, texto: 'Em {rival} reina {gov}, de vinte e dois anos, que quer uma guerra para provar que é rei.' },
  { id: 'orgulhoso', apelido: 'o Soberbo', pressao: 0.15, apetite: 1, fraqueza: 1.5, texto: 'Em {rival} reina {gov}. Despreza um soberano sem sangue e fareja cada sinal de fraqueza.' },
  { id: 'velho', apelido: 'o Velho', pressao: 0.12, apetite: 0.85, fraqueza: 0.9, texto: 'Em {rival} reina {gov}, velho e doente. Os filhos dele querem a fronteira mais do que ele.' },
];
export const GOVERNANTES = ['Ostrak', 'Valdemar', 'Ruthgar', 'Ilmo', 'Braccus', 'Teobaldo', 'Ormund', 'Casimir', 'Arvid', 'Sigeric', 'Dragan', 'Leofric'];

// ---------- o passado do soberano ----------
// Um pedaço da vida de antes que pouca gente conhece, e que volta como acontecimento.
export type OndePassado = 'origem' | 'valtheris' | 'merovan' | 'fronteira' | 'casa';
export interface Passado {
  id: string;
  cronica: string; // a linha da Crônica, no começo: o que poucos sabem
  porque: string; // a faixa do cartão quando volta: "Do seu passado: ..."
  onde: OndePassado;
  segue: { id: string; dias: [number, number] };
}
export const PASSADOS: Passado[] = [
  {
    id: 'agiota', onde: 'merovan', segue: { id: 'p-agiota', dias: [45, 120] },
    cronica: 'Poucos sabem: para enterrar a mãe, o soberano pegou quarenta coroas com um agiota de Merovan e nunca pagou.',
    porque: 'Você pegou quarenta coroas com um agiota de Merovan e nunca pagou',
  },
  {
    id: 'irmao', onde: 'fronteira', segue: { id: 'p-irmao', dias: [120, 280] },
    cronica: 'Poucos sabem: o soberano tem um irmão mais velho, Rui, que fugiu para {rival} há quinze anos depois de uma briga de taverna.',
    porque: 'Seu irmão Rui fugiu para {rival} há quinze anos',
  },
  {
    id: 'amor', onde: 'origem', segue: { id: 'p-amor', dias: [80, 240] },
    cronica: 'Poucos sabem: em {origem}, o soberano prometeu casamento a alguém e partiu para o castelo sem se despedir.',
    porque: 'Você prometeu casamento em {origem} e foi embora sem se despedir',
  },
  {
    id: 'nobre', onde: 'casa', segue: { id: 'p-nobre', dias: [60, 200] },
    cronica: 'Poucos sabem: nos tempos de criado, o herdeiro da {casa} mandou açoitar o soberano por derrubar vinho na roupa dele.',
    porque: 'O herdeiro da {casa} mandou açoitar você nos tempos de criado',
  },
  {
    id: 'crianca', onde: 'origem', segue: { id: 'p-crianca', dias: [100, 260] },
    cronica: 'Poucos sabem: num inverno, o soberano tirou um menino do rio em {origem}, e foi embora molhado antes que alguém perguntasse o nome.',
    porque: 'Você tirou um menino do rio em {origem}, anos atrás',
  },
  {
    id: 'padeiro', onde: 'valtheris', segue: { id: 'p-padeiro', dias: [30, 100] },
    cronica: 'Poucos sabem: aos dez anos, o soberano roubava pão da padaria de Mestre Gil, ao pé do castelo.',
    porque: 'Você roubava pão da padaria de Mestre Gil quando era criança',
  },
  {
    id: 'mestre', onde: 'valtheris', segue: { id: 'p-mestre', dias: [20, 80] },
    cronica: 'Poucos sabem: o velho que ensinou o ofício ao soberano, e batia nele com a vara, ainda vive num quartinho do castelo.',
    porque: 'Seu antigo mestre de ofício ainda vive no castelo',
  },
  {
    id: 'dados', onde: 'fronteira', segue: { id: 'p-dados', dias: [60, 180] },
    cronica: 'Poucos sabem: o soberano ganhou cinquenta coroas de um sargento num jogo de dados. Ele nunca pagou e jura até hoje que foi roubado.',
    porque: 'Um sargento perdeu para você nos dados e nunca pagou',
  },
  {
    id: 'cancao', onde: 'valtheris', segue: { id: 'p-cancao', dias: [60, 200] },
    cronica: 'Poucos sabem: foi o soberano, bêbado numa taverna, quem inventou a canção do bispo careca que as tavernas cantam até hoje.',
    porque: 'Foi você quem inventou a canção do bispo careca',
  },
];
