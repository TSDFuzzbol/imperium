// O aperto do cofre (PROPOSTA de 08/12/2026; regras, limiares e textos são PROPOSTA).
// Antes, o cofre secava sozinho em uns três anos e ninguém dizia nada: um dia o soldo deixava de ser
// pago e o número ficava em zero para sempre. Agora a falta de dinheiro chega pela boca das pessoas,
// com aviso antes, saídas que custam alguma coisa e, se o soberano não faz nada, uma medida dosada que
// alguém toma por ele (com preço, mas sem acabar a partida). Regra do Tales (29/11/2026): punição sim,
// bem dosada, anunciada, com saída e algo em troca. Nada aparece no botão antes de acontecer (ADR-0017).
//
// Três etapas, medidas no fim do mês, depois do tesouro (como as crises: pelo estado do mundo, nunca por prazo):
//   0 "As contas não fecham": o tesoureiro avisa quando o fôlego do cofre passa a ser de poucos meses.
//   1 "Os credores batem à porta": menos de um mês de contas no cofre. A Liga volta a oferecer crédito.
//   2 "O cofre está vazio": nem o soldo do mês foi pago. Se ficar assim, alguém resolve pelo soberano.
import { COURT_COST, CROWN_LANDS, HOUSES, PROV_DATA, ADMIN_COST, WAGE } from '../../data/eldoria';
import { chron, fact, latest, monthIndex, remember } from '../core';
import { PROVS } from '../types';
import type { Dispatch, DispatchOption, GroupId, HouseId, ProvId, World } from '../types';
import { GESTURES, SECRET_OTAVIANO, gone, knows, lembrar } from './elenco';
import { curtoDe, falaPeloTesouro, femDe } from './cargos';
import { fmt } from './economy';

// ---------- calibração (todas PROPOSTA) ----------
const FOLEGO = [6, 2]; // meses de fôlego (cofre ÷ rombo do mês) que abrem as etapas 0 e 1
const VAZIO = 0.15; // fração da conta do mês abaixo da qual o cofre está vazio (etapa 2)
const SAIDA_FOLEGO = 9; // fôlego acima do qual o aperto passou
const MESES_BONS = 2; // meses seguidos melhores que a etapa para ela baixar
const MESES_VAZIO = 2; // fins de mês com o cofre vazio e sem nenhuma saída até alguém agir pelo soberano
const CORTE_FATOR = 0.6; // a casa real cortada custa 60% do que custava
const TERRAS_LOTE = 0.25; // fração das terras da Coroa vendida de cada vez
const TERRAS_MAX = 0.75; // a Coroa nunca vende tudo
const TERRAS_PRECO = 26; // meses de renda que as casas pagam por um lote de terras
const JOIAS_MESES = 1.6; // as joias rendem esta fração da conta do mês
const HONRA_FRACAO = 0.45; // o empréstimo de honra: parte da riqueza da casa
const HONRA_TETO = 2.5; // e no máximo estas contas do mês
const HONRA_PRAZO = 240; // dias até a casa cobrar
const ENTRE_MEDIDAS = 180; // dias mínimos entre duas medidas tomadas pelo soberano (punição dosada)
const PENHOR_MESES = 12; // meses de pedágios e tarifas que a Liga leva quando toma o porto em penhor
const CREDITO = 120000; // o crédito que a Liga volta a oferecer quando o cofre aperta
const CREDITO_JUROS = 0.012; // juros ao mês desse crédito (mais caro que o de 1427: 1%)

export type SaidaId = 'casas' | 'joias' | 'terras' | 'corte' | 'imposto' | 'credito';

export interface Aperto {
  etapa: number; // -1 = sem aperto, 0..2
  desde: number;
  etapaDia: number;
  boa: number; // meses seguidos melhores que a etapa
  vazio: number; // fins de mês seguidos com o cofre vazio sem nenhuma saída tomada
  saidas: { id: SaidaId; dia: number }[];
  terras?: number; // fração das terras da Coroa já vendida
  corte?: boolean; // a casa real foi cortada
  penhorAte?: number; // índice do mês até o qual pedágios e tarifas vão para a Liga
  honra?: { casa: HouseId; valor: number; dia: number; cobra: number };
  cessao?: { casa: HouseId; prov: ProvId; ate: number }; // impostos de uma província cedidos a uma casa
  automaticas?: number; // quantas vezes alguém agiu pelo soberano
  ultimaMedida?: number; // dia da última medida tomada pelo soberano
  fact?: string;
}

export const apertoDe = (w: World): Aperto => (w.aperto ??= { etapa: -1, desde: 0, etapaDia: 0, boa: 0, vazio: 0, saidas: [] });

/** O que a Coroa deve pagar num mês normal: juros, administração, soldo e casa real. */
export function contaDoMes(w: World): number {
  const T = w.treasury;
  const soldo = PROVS.reduce((a, id) => a + w.provinces[id].garrison.soldiers * WAGE, 0);
  return T.debt * T.interest + ADMIN_COST * PROVS.length + soldo + custoDaCorte(w);
}
export const custoDaCorte = (w: World) => COURT_COST * (w.aperto?.corte ? CORTE_FATOR : 1);
export const rendaDasTerras = (w: World) => CROWN_LANDS * (1 - (w.aperto?.terras ?? 0));
export const portoPenhorado = (w: World, mi = monthIndex(w.day)) => (w.aperto?.penhorAte ?? -1) >= mi;
/** A casa que recebe os impostos desta província neste mês (empréstimo de honra pago em cessão). */
export function cessaoDe(w: World, prov: ProvId, mi = monthIndex(w.day)): HouseId | undefined {
  const c = w.aperto?.cessao;
  return c && c.prov === prov && c.ate >= mi ? c.casa : undefined;
}

/** Média do que entrou nos últimos três meses. */
function rendaMedia(w: World) {
  const h = w.treasury.history.slice(-3);
  return h.length ? h.reduce((a, x) => a + x.income, 0) / h.length : w.treasury.lastIncome;
}
/** Meses que o cofre aguenta no ritmo de agora (Infinity se o mês fecha no azul). */
export function folego(w: World): number {
  const rombo = contaDoMes(w) - rendaMedia(w);
  return rombo > 0 ? w.treasury.coin / rombo : Infinity;
}

function medir(w: World): number {
  const conta = contaDoMes(w), coin = w.treasury.coin, f = folego(w);
  if (coin < conta * VAZIO) return 2;
  if (coin < conta || f <= FOLEGO[1]) return 1;
  if (f <= FOLEGO[0]) return 0;
  return -1;
}

const POR_EXTENSO: Record<number, string> = { 2: 'duas', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'as oito' };
/** O que mais pesa nas contas agora, dito como o tesoureiro diria. */
export function causa(w: World): string {
  const revolta = PROVS.filter((p) => w.provinces[p].unrest === 'revolta');
  if (revolta.length >= 2) return `${POR_EXTENSO[revolta.length] ?? revolta.length} províncias em revolta não pagam imposto`;
  if (revolta.length === 1) return `${PROV_DATA[revolta[0]].name}, em revolta, não paga imposto`;
  const T = w.treasury;
  const soldo = PROVS.reduce((a, id) => a + w.provinces[id].garrison.soldiers * WAGE, 0);
  const juros = T.debt * T.interest;
  if (soldo >= juros && soldo >= custoDaCorte(w)) return 'o soldo das guarnições come metade do que entra';
  if (juros >= custoDaCorte(w)) return 'os juros da dívida com a Liga levam o melhor de cada mês';
  return 'a casa real gasta como no tempo de Teodoro';
}

const usou = (w: World, id: SaidaId) => apertoDe(w).saidas.some((s) => s.id === id);
const usouDesde = (w: World, dia: number) => apertoDe(w).saidas.some((s) => s.dia >= dia);
const casasNaCorte = (w: World) => (Object.keys(HOUSES) as HouseId[]).filter((h) => w.groups[`casa:${h}`].present);
const casaMem = (w: World, h: HouseId, id: string, label: string, weight: number, f?: string) =>
  remember(w.groups[`casa:${h}`].memory, { id, label, weight, decay: 0.06, strata: [], fact: f });
const tesoureiroLembra = (w: World, id: string, label: string, weight: number) => {
  const p = falaPeloTesouro(w).person;
  if (p) lembrar(w, p, { id, label, weight });
};
/** "O tesoureiro Otaviano", "A tesoureira Joana da Ponte", "O escrivão do tesouro". */
const quemTesouro = (w: World) => {
  const t = falaPeloTesouro(w);
  const nome = t.person ? curtoDe(w, t.person) : t.petitioner;
  if (!nome) return 'O escrivão do tesouro';
  return `${t.female ?? (t.person ? femDe(w, t.person) : false) ? 'A' : 'O'} ${t.who.toLowerCase()} ${nome}`;
};

const NOME = ['As contas não fecham', 'Os credores batem à porta', 'O cofre está vazio'];
/** O que se diz pelos corredores quando o aperto começa ou piora: a boca do mundo, antes do cartão. */
const BOATO = [
  'Na cozinha, dizem que o tesoureiro conta as moedas duas vezes e suspira na segunda.',
  'Nas feiras de Merovan, os cambistas já perguntam quanto a coroa ainda aguenta.',
  'No quartel, os soldados juntam o que sobrou do último soldo e fazem as contas de quanto falta.',
];

function registrar(w: World, A: Aperto, extra: { label: string; amount?: number }[] = []) {
  const f = folego(w);
  A.fact = fact(w, 'aperto', A.etapa >= 0 ? NOME[A.etapa] : 'O cofre respira', [
    { label: 'Cofre', amount: w.treasury.coin, ref: latest(w, 'tesouro') },
    { label: 'Contas de um mês (juros, administração, soldo e casa real)', amount: -contaDoMes(w) },
    { label: 'Média do que entrou nos últimos três meses', amount: rendaMedia(w) },
    { label: Number.isFinite(f) ? `Fôlego: cerca de ${Math.max(0, Math.round(f))} ${Math.round(f) === 1 ? 'mês' : 'meses'}` : 'O mês fecha no azul' },
    { label: `O que mais pesa: ${causa(w)}` },
    ...extra,
  ], { value: Number.isFinite(f) ? Math.round(f * 10) / 10 : 99, unit: 'meses de fôlego', source: quemTesouro(w) });
}

/** Mede o aperto no fim do mês, depois do tesouro. */
export function apertoMensal(w: World) {
  const A = apertoDe(w);
  const n = medir(w);
  if (n > A.etapa) {
    const antes = A.etapa;
    A.etapa = n; A.etapaDia = w.day; A.boa = 0;
    if (antes < 0) A.desde = w.day;
    registrar(w, A);
    chron(w, { kind: 'tesouro', weight: 3, fact: A.fact, title: NOME[n], text: `${BOATO[n]} ${n === 2 ? 'Neste mês, nem o soldo inteiro saiu do cofre.' : `${quemTesouro(w)} pede para ser recebido: ${causa(w)}.`}` });
    w.pauseRequest = NOME[n];
    if (n >= 1) oferecerCredito(w);
  } else if (n < A.etapa) {
    A.boa += 1;
    if (A.boa >= MESES_BONS || (n < 0 && folego(w) > SAIDA_FOLEGO)) {
      const usouAlgo = usouDesde(w, A.desde);
      A.etapa = n; A.etapaDia = w.day; A.boa = 0;
      registrar(w, A, [{ label: usouAlgo ? 'A coroa tomou providências' : 'Melhorou sem nenhuma providência da coroa' }]);
      if (n < 0) {
        if (usouAlgo) tesoureiroLembra(w, 'aperto', 'Você ouviu quando o cofre apertou', 4);
        chron(w, { kind: 'tesouro', weight: 2, fact: A.fact, title: 'O cofre respira', text: `${quemTesouro(w)} fecha o livro do mês sem franzir a testa. ${usouAlgo ? 'O que se fez no aperto ainda vai ser lembrado, para o bem e para o mal.' : 'Ninguém sabe bem por quê, mas o mês fechou melhor.'}` });
      }
    }
  } else {
    A.boa = 0;
    if (n >= 0) registrar(w, A);
  }
  // cofre vazio, mês após mês, sem nenhuma saída: alguém resolve pelo soberano (com preço)
  // (o mês em que o cofre esvaziou não conta: primeiro o aviso, depois o boato, só então a medida)
  if (A.etapa === 2 && n === 2 && A.etapaDia < w.day && !usouDesde(w, A.etapaDia)) {
    A.vazio += 1;
    if (A.vazio === MESES_VAZIO - 1) chron(w, { kind: 'tesouro', weight: 2, fact: A.fact, ...(portoPenhorado(w)
      ? { title: 'O mapa das terras da Coroa', text: 'Os criados viram o mapa das terras da Coroa aberto na mesa da tesouraria, com marcas de carvão. Dizem que, se o mês que vem fechar igual, alguém vai vender o que estiver marcado.' }
      : { title: 'Um banqueiro na tesouraria', text: 'Lisandro, da Liga Mercantil, foi visto saindo da tesouraria com um mapa do porto de Altamar debaixo do braço. Os criados dizem que ele voltará no mês que vem, e não para conversar.' }) });
    if (A.vazio >= MESES_VAZIO && w.day - (A.ultimaMedida ?? -1e9) >= ENTRE_MEDIDAS) { medidaPeloSoberano(w, A); A.vazio = 0; A.ultimaMedida = w.day; }
  } else A.vazio = 0;
}

/** A Liga volta a oferecer crédito quando o cofre aperta (mais caro que o de 1427). */
function oferecerCredito(w: World) {
  if (w.liga.offer || w.liga.privilegeUntilMonth >= monthIndex(w.day) || w.groups.liga.rung >= 2) return;
  const vezes = apertoDe(w).saidas.filter((s) => s.id === 'credito').length;
  w.liga.offer = { amount: CREDITO, rate: CREDITO_JUROS + 0.002 * vezes, expires: w.day + 60 };
}

/** Quando ninguém agiu e o cofre seguiu vazio: a Liga toma o porto, ou o tesoureiro vende terras, ou corta a casa real. */
function medidaPeloSoberano(w: World, A: Aperto) {
  A.automaticas = (A.automaticas ?? 0) + 1;
  const mi = monthIndex(w.day);
  const conta = contaDoMes(w);
  if (!portoPenhorado(w, mi)) {
    A.penhorAte = mi + PENHOR_MESES;
    w.treasury.coin += conta;
    const f = fact(w, 'aperto:penhor', 'A Liga toma o porto em penhor', [
      { label: 'O cofre ficou vazio dois meses seguidos, sem nenhuma providência', ref: A.fact },
      { label: 'A Liga paga as contas deste mês', amount: conta },
      { label: `Em troca, leva os pedágios de Merovan e as tarifas de Altamar por ${PENHOR_MESES} meses` },
    ], { source: 'Lisandro, da Liga Mercantil' });
    remember(w.groups.liga.memory, { id: 'penhor', label: 'O porto de Altamar está em nossas mãos', weight: 6, decay: 0.05, strata: [], fact: f });
    for (const h of ['merrow', 'avarenne'] as HouseId[]) casaMem(w, h, 'penhor', 'O plebeu penhorou o porto à Liga', -5, f);
    remember(w.provinces.altamar.grievances, { id: 'penhor', label: 'Os coletores agora são da Liga', weight: -3, decay: 0.08, strata: ['artesaos', 'mercadores'], fact: f });
    if (!gone(w, 'lisandro')) lembrar(w, 'lisandro', { id: 'penhor', label: 'A coroa não pagou e ele levou o porto', weight: 2 });
    tesoureiroLembra(w, 'aperto', 'Você deixou o cofre vazio até a Liga levar o porto', -4);
    chron(w, { kind: 'tesouro', weight: 3, fact: f, title: 'A Liga toma o porto em penhor', text: `Lisandro voltou com o mapa e um contrato. A Liga pagou o soldo e os credores deste mês; em troca, por um ano, os pedágios de Merovan e as tarifas de Altamar vão direto para os cofres dela. As casas Merrow e Avarenne não perdoam: "o plebeu penhorou o porto".` });
    w.pauseRequest = 'A Liga toma o porto em penhor';
    return;
  }
  if ((A.terras ?? 0) < TERRAS_MAX - 1e-6) {
    const valor = Math.round(CROWN_LANDS * TERRAS_LOTE * TERRAS_PRECO * 0.7); // vendidas às pressas, mais baratas
    A.terras = (A.terras ?? 0) + TERRAS_LOTE;
    w.treasury.coin += valor;
    const f = fact(w, 'aperto:terras', 'O tesoureiro vende terras da Coroa às pressas', [
      { label: 'O cofre ficou vazio de novo, sem nenhuma providência', ref: A.fact },
      { label: 'Venda às pressas, abaixo do preço', amount: valor },
      { label: 'A renda das terras da Coroa cai para sempre' },
    ], { source: quemTesouro(w) });
    for (const h of casasNaCorte(w)) casaMem(w, h, 'terras', 'Compramos terras da Coroa a preço de feira', 2, f);
    remember(w.provinces.valtheris.grievances, { id: 'terras', label: 'As terras do rei viraram terras de senhor', weight: -3, decay: 0.06, strata: ['camponeses'], fact: f });
    tesoureiroLembra(w, 'aperto', 'Teve de vender terras da Coroa porque você não decidiu', -3);
    chron(w, { kind: 'tesouro', weight: 3, fact: f, title: 'Terras da Coroa vendidas às pressas', text: `Sem ordem do trono e com o cofre vazio, ${quemTesouro(w).charAt(0).toLowerCase() + quemTesouro(w).slice(1)} vendeu um quarto do que restava das terras da Coroa às casas nobres, abaixo do preço. Os camponeses dessas terras agora pagam a um senhor.` });
    w.pauseRequest = 'Terras da Coroa vendidas às pressas';
    return;
  }
  if (!A.corte) {
    A.corte = true;
    const f = fact(w, 'aperto:corte', 'A casa real cortada sem ordem do trono', [{ label: 'O cofre ficou vazio de novo, sem nenhuma providência', ref: A.fact }], { source: quemTesouro(w) });
    for (const h of casasNaCorte(w)) casaMem(w, h, 'corte', 'A corte do plebeu virou uma estalagem', -2, f);
    if (!gone(w, 'brasia')) lembrar(w, 'brasia', { id: 'corte', label: 'Mandaram embora metade da cozinha', weight: -4 });
    chron(w, { kind: 'tesouro', weight: 3, fact: f, title: 'Metade da casa real vai embora', text: 'Sem dinheiro e sem ordem, o tesouro dispensou metade dos criados, apagou metade das velas e fechou a ala dos hóspedes. A cozinha chora; os nobres riem baixo.' });
    w.pauseRequest = 'Metade da casa real vai embora';
  }
}

// ---------- os cartões ----------
type Add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void;
const g = (gesture: string): DispatchOption['decree'] => ({ verb: 'gesto', dispatch: '', gesture });

/** As saídas que ainda existem, na ordem em que o tesoureiro as diria. */
function saidas(w: World): DispatchOption[] {
  const A = apertoDe(w), out: DispatchOption[] = [];
  const mediaImposto = PROVS.reduce((a, p) => a + w.provinces[p].taxRate, 0) / PROVS.length;
  if (!A.honra && casasNaCorte(w).length) out.push({ label: 'Pedir às casas um empréstimo de honra', decree: g('aperto:casas') });
  if (!A.corte) out.push({ label: 'Cortar a casa real pela metade', decree: g('aperto:corte') });
  if ((A.terras ?? 0) < TERRAS_MAX - 1e-6) out.push({ label: 'Vender terras da Coroa às casas', decree: g('aperto:terras') });
  if (!usou(w, 'joias')) out.push({ label: 'Vender as joias de Teodoro', decree: g('aperto:joias') });
  if (mediaImposto < 0.099) out.push({ label: 'Subir o imposto do reino', decree: { verb: 'taxar', prov: 'reino', rate: 0.1 }, mem: { label: 'Você seguiu o conselho do imposto', weight: 3 } });
  return out;
}

export function apertoDispatches(w: World, add: Add) {
  const A = apertoDe(w);
  const T = w.treasury;
  const wait = (label: string, weight: number): DispatchOption => ({ label: 'Mandar dizer que não pode agora', decree: { verb: 'esperar', dispatch: '' }, mem: { label, weight } });
  if (A.etapa >= 0) {
    const tes = falaPeloTesouro(w);
    const otaviano = knows(w, SECRET_OTAVIANO) && tes.person === 'otaviano';
    const textos = [
      `"Majestade, as contas não fecham. Entram uns ${fmt(T.lastIncome)} por mês e a coroa deve uns ${fmt(contaDoMes(w))}: ${causa(w)}. Do jeito que vai, o cofre aguenta poucos meses. Ainda dá tempo de escolher de onde sai o dinheiro, antes que alguém escolha pela coroa."`,
      `"Restam ${fmt(T.coin)} coroas, menos do que um mês de contas. Os banqueiros da Liga já mandaram perguntar pela saúde do cofre, e eles só perguntam isso quando querem algo. ${causa(w).charAt(0).toUpperCase() + causa(w).slice(1)}."`,
      `"O cofre está vazio, Majestade. O soldo saiu pela metade, se saiu. ${portoPenhorado(w) ? 'Se o próximo mês fechar assim, vou ter de vender terras da Coroa a quem pagar, pelo preço que pagarem.' : 'Se o próximo mês fechar assim, a Liga vai querer o porto de Altamar em penhor, e eu não terei como dizer não.'}"`,
    ];
    add('tesouro', {
      ...tes, urgent: true, fact: A.fact ?? latest(w, 'tesouro'), prov: 'valtheris',
      title: NOME[A.etapa], text: textos[A.etapa],
      options: [
        ...saidas(w),
        ...(otaviano ? [{ label: 'Cobrar dele as dívidas com a Liga', decree: g('otaviano:cobrar') }] : []),
        wait('Você deixou as contas para depois', A.etapa >= 1 ? -3 : -2),
      ],
    });
  }
  // a casa cobra o empréstimo de honra
  const H = A.honra;
  if (H && w.day >= H.cobra) {
    const casa = HOUSES[H.casa], person = H.casa === 'vaelmont' ? 'ysolene' as const : H.casa === 'rhovar' ? 'vhalmar' as const : undefined;
    add('aperto:honra', {
      ...(person ? { who: `Chefe da ${casa.name}`, person } : { who: `Enviado da ${casa.name}` }), face: 'nobre', prov: casa.prov, group: `casa:${H.casa}` as GroupId, urgent: false,
      title: `A ${casa.name} lembra o empréstimo`, amount: H.valor, target: H.casa,
      text: `"A ${casa.name} emprestou ${fmt(H.valor)} coroas quando o cofre da coroa apertou. Não viemos cobrar com pressa; viemos lembrar. Uma casa que ajuda o trono espera ser lembrada também."`,
      options: [
        { label: `Pagar a dívida (${fmt(H.valor)})`, decree: g('aperto:honra-pagar'), mem: { label: 'Você pagou o que devia à casa', weight: 4 } },
        { label: `Ceder um ano dos impostos de ${PROV_DATA[casa.prov].name}`, decree: g('aperto:honra-ceder'), mem: { label: 'Você pagou a dívida com impostos da província', weight: 3 } },
        wait('Você pediu mais prazo para a dívida de honra', -2),
      ],
    });
  }
}

/** Os boatos do mundo também param de oferecer banquete quando a casa real já foi cortada. */
export const casaRealCortada = (w: World) => !!w.aperto?.corte;

// ---------- o que cada saída faz ----------
function marcar(w: World, id: SaidaId) { apertoDe(w).saidas.push({ id, dia: w.day }); apertoDe(w).vazio = 0; }
/** Saída escolhida no cartão do tesoureiro: ele lembra (os gestos não passam pela lembrança da opção). */
const LEMBRA: Partial<Record<SaidaId, [string, number]>> = {
  casas: ['Você ouviu o aperto do cofre e foi pedir às casas', 2],
  corte: ['Você cortou a própria casa antes da do povo', 3],
  terras: ['Você vendeu terras da Coroa para fechar as contas', 1],
  joias: ['Você vendeu as joias de Teodoro para fechar as contas', 1],
};
function saida(w: World, id: SaidaId) { marcar(w, id); const l = LEMBRA[id]; if (l) tesoureiroLembra(w, `aperto:${id}`, l[0], l[1]); }

Object.assign(GESTURES, {
  'aperto:casas': {
    cost: 0,
    apply: (w: World) => {
      const A = apertoDe(w);
      const casa = casasNaCorte(w).sort((a, b) => w.groups[`casa:${b}`].wealth - w.groups[`casa:${a}`].wealth)[0];
      if (!casa) return;
      const G = w.groups[`casa:${casa}`];
      const valor = Math.round(Math.min(G.wealth * HONRA_FRACAO, contaDoMes(w) * HONRA_TETO) / 100) * 100;
      G.wealth -= valor; w.treasury.coin += valor;
      A.honra = { casa, valor, dia: w.day, cobra: w.day + HONRA_PRAZO };
      saida(w, 'casas');
      const f = fact(w, 'aperto:honra', `Empréstimo de honra da ${HOUSES[casa].name}`, [{ label: 'Emprestado à coroa', amount: valor }, { label: 'A casa vai cobrar, em dinheiro ou em favor' }], { source: quemTesouro(w) });
      casaMem(w, casa, 'honra', 'O trono nos deve', 4, f);
      for (const h of casasNaCorte(w)) if (h !== casa) casaMem(w, h, 'honra', `O plebeu foi de chapéu na mão à ${HOUSES[casa].name}`, -1, f);
      chron(w, { kind: 'tesouro', weight: 2, fact: f, title: 'Um empréstimo de honra', text: `A ${HOUSES[casa].name} emprestou ${fmt(valor)} coroas à coroa, sem juros e sem papel. Na corte, todos entendem que uma casa que empresta ao rei passa a ter a palavra dele no bolso.` });
    },
  },
  'aperto:corte': {
    cost: 0,
    apply: (w: World) => {
      apertoDe(w).corte = true;
      saida(w, 'corte');
      const f = fact(w, 'aperto:corte', 'A casa real cortada pela metade', [{ label: 'Ordem do soberano', amount: COURT_COST * (1 - CORTE_FATOR) }, { label: 'Por mês, para sempre' }], { source: 'decreto' });
      for (const h of casasNaCorte(w)) casaMem(w, h, 'corte', 'A corte do plebeu virou uma estalagem', -3, f);
      remember(w.groups['povo:valtheris'].memory, { id: 'corte', label: 'O rei apertou o próprio cinto primeiro', weight: 3, decay: 0.06, strata: [], fact: f });
      if (!gone(w, 'brasia')) lembrar(w, 'brasia', { id: 'corte', label: 'Mandaram embora metade da cozinha', weight: -3 });
      chron(w, { kind: 'tesouro', weight: 2, fact: f, title: 'O rei corta a própria casa', text: 'Metade dos criados volta para a cidade, metade das velas fica apagada e a ala dos hóspedes fecha. A cozinha chora; os nobres torcem o nariz; nas tavernas de Valtheris, brindam ao rei que apertou o próprio cinto antes do deles.' });
    },
  },
  'aperto:terras': {
    cost: 0,
    apply: (w: World) => {
      const A = apertoDe(w);
      const valor = Math.round(CROWN_LANDS * TERRAS_LOTE * TERRAS_PRECO);
      A.terras = (A.terras ?? 0) + TERRAS_LOTE;
      w.treasury.coin += valor;
      saida(w, 'terras');
      const f = fact(w, 'aperto:terras', 'Terras da Coroa vendidas às casas', [{ label: 'Venda', amount: valor }, { label: 'A renda das terras da Coroa cai para sempre' }], { source: 'decreto' });
      for (const h of casasNaCorte(w)) casaMem(w, h, 'terras', 'O rei nos vendeu terras da Coroa', 3, f);
      remember(w.provinces.valtheris.grievances, { id: 'terras', label: 'As terras do rei viraram terras de senhor', weight: -3, decay: 0.06, strata: ['camponeses'], fact: f });
      chron(w, { kind: 'tesouro', weight: 2, fact: f, title: 'Terras da Coroa vendidas', text: 'Um quarto das terras da Coroa passou às casas nobres. Os nobres compraram sorrindo. Os camponeses dessas terras, que pagavam ao rei, agora pagam a um senhor, e já sabem a diferença.' });
    },
  },
  'aperto:joias': {
    cost: 0,
    apply: (w: World) => {
      const valor = Math.round((contaDoMes(w) * JOIAS_MESES) / 100) * 100;
      w.treasury.coin += valor;
      saida(w, 'joias');
      const f = fact(w, 'aperto:joias', 'As joias de Teodoro vendidas', [{ label: 'Venda aos banqueiros da Liga', amount: valor }], { source: 'decreto' });
      for (const h of casasNaCorte(w)) casaMem(w, h, 'joias', 'O plebeu vendeu as joias da coroa', -2, f);
      remember(w.groups.igreja.memory, { id: 'joias', label: 'O cálice da unção de Teodoro foi vendido', weight: -3, decay: 0.05, strata: [], fact: f });
      remember(w.groups.liga.memory, { id: 'joias', label: 'Compramos as joias da coroa', weight: 2, decay: 0.08, strata: [], fact: f });
      chron(w, { kind: 'tesouro', weight: 2, fact: f, title: 'As joias de Teodoro', text: 'Os colares, os anéis e o cálice da unção de Teodoro foram pesados numa balança de banqueiro e vendidos à Liga. A Madre diz que um cálice não é uma joia. Os banqueiros dizem que, pesado, é.' });
    },
  },
  'aperto:honra-pagar': {
    cost: (w: World) => w.aperto?.honra?.valor ?? 0,
    apply: (w: World) => {
      const A = apertoDe(w), H = A.honra;
      if (!H) return;
      w.groups[`casa:${H.casa}`].wealth += H.valor;
      casaMem(w, H.casa, 'honra', 'O plebeu pagou o que devia, centavo por centavo', 6);
      chron(w, { kind: 'tesouro', weight: 2, title: 'A dívida de honra paga', text: `A coroa devolveu à ${HOUSES[H.casa].name} as ${fmt(H.valor)} coroas do empréstimo. Na corte, comentam que o plebeu paga o que deve.` });
      delete A.honra;
    },
  },
  'aperto:honra-ceder': {
    cost: 0,
    apply: (w: World) => {
      const A = apertoDe(w), H = A.honra;
      if (!H) return;
      const prov = HOUSES[H.casa].prov;
      A.cessao = { casa: H.casa, prov, ate: monthIndex(w.day) + 12 };
      casaMem(w, H.casa, 'honra', 'O rei nos deu um ano dos impostos da província', 5);
      remember(w.provinces[prov].grievances, { id: 'cessao', label: 'Os coletores agora são da casa, não do rei', weight: -3, decay: 0.08, strata: ['camponeses', 'artesaos'] });
      chron(w, { kind: 'tesouro', weight: 2, title: 'Um ano de impostos cedido', text: `Por um ano, os impostos de ${PROV_DATA[prov].name} vão para a ${HOUSES[H.casa].name}, e não para o cofre. Os coletores trocaram de libré; o povo de ${PROV_DATA[prov].name} reparou.` });
      delete A.honra;
    },
  },
});

/** Quem aceita o crédito da Liga no aperto também conta como saída (chamado pelo decreto). */
export function creditoNoAperto(w: World) { if ((w.aperto?.etapa ?? -1) >= 0) marcar(w, 'credito'); }
/** Imposto subido no aperto também conta como saída. */
export function impostoNoAperto(w: World) { if ((w.aperto?.etapa ?? -1) >= 0) marcar(w, 'imposto'); }
