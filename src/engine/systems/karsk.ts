// O rival da partida (sorteado entre os 5 vizinhos; antes era sempre Karsk). Age pelo que acredita ver na província
// de fronteira (informação imperfeita). O estado continua em `w.karsk` para não renomear campo do save.
import { chron, clamp, fact, latest, monthIndex, remember } from '../core';
import { chance, gauss, range } from '../rng';
import { PROVS } from '../types';
import type { World } from '../types';
import { lowerHumor } from './people';
import { fmt } from './economy';
import { HOUSES, PROV_DATA } from '../../data/eldoria';
import { deLinha, RIVAIS, type RivalId } from '../../data/rivais';
import { GESTURES } from './elenco';
import type { GroupId } from '../types';
import { temperamentoDe } from './inicio';

/** O rival desta partida. Saves antigos, sem o campo, são Karsk. */
export const rivalOf = (w: World) => RIVAIS[(w.rival as RivalId) ?? 'karsk'] ?? RIVAIS.karsk;
/** A casa nobre da província de fronteira. */
export const borderHouse = (w: World) => Object.values(HOUSES).find((h) => h.prov === rivalOf(w).border)!.id;

// ---------- a ameaça que cresce (direção CONFIRMADA pelo Tales em 29/11/2026; números PROPOSTA) ----------
export const AMEACA = ['Vigia', 'Exigência', 'Escaramuças', 'Ultimato', 'Guerra'] as const;
const LIMIAR = [0, 0.25, 0.45, 0.65, 0.85]; // pressão que leva a cada degrau
const FOLGA = 0.08; // para descer um degrau, a pressão tem que cair um pouco abaixo do limiar
const APETITE = 0.025; // quanto o rival quer mais, por mês, sem motivo nenhum
const PESO_FRAQUEZA = 0.1; // quanto a fraqueza de Eldoria empurra
const PESO_MEDO = 0.03; // quanto uma guarnição forte segura
const MEDO_ESCALA = 0.6; // fração das tropas do rival que a guarnição precisa igualar para ele hesitar
export const TRIBUTO_ALIVIO = 0.05; // por mês de tributo pago
const TROPAS_BASE = 6000, TROPAS_MAX = 22000; // tropas na fronteira com a ameaça em 0 e em 1
const PRESSAO_INICIAL = 0.15; // a ameaça começa em vigia
const TREGUA_MESES = 12; // depois de uma guerra, o rival lambe as feridas: a pressão não sobe por um ano
const RECRUTA_ALVO = 5000, RECRUTA_RITMO = 0.06; // a fronteira com soldo em dia recruta da própria gente, até esse tamanho
const GUERRA_ALIVIO_VITORIA = 0.75, GUERRA_ALIVIO_DERROTA = 0.6; // a guerra esgota o rival, ganhe ou perca

export const stageOf = (w: World) => w.karsk.stage ?? 0;

/** Mudou o degrau: Crônica, Fio e, nos degraus de conversa, um pedido de audiência (ver reports.ts). */
function onStage(w: World, from: number, to: number, kf: string) {
  const rv = rivalOf(w);
  w.karsk.stage = to;
  w.karsk.stageDay = w.day;
  const up = to > from;
  const f = fact(w, 'rival:degrau', `${rv.name}: ${AMEACA[to]}`, [{ label: `Pressão de ${rv.name}`, amount: w.karsk.pressure ?? 0, ref: kf }], { source: `comandante de ${PROV_DATA[rv.border].name}` });
  const TXT_UP = [
    '',
    `Um enviado de ${rv.capital} chegou a Valtheris com luvas brancas e uma lista de exigências.`,
    `${rv.name} parou de mandar enviados e começou a mandar ${rv.tropa}. A fronteira de ${PROV_DATA[rv.border].name} já não dorme.`,
    `${rv.name} mandou um ultimato. Dizem que em ${rv.capital} já escolheram quem vai governar ${PROV_DATA[rv.border].name}.`,
    `${rv.name} atravessou ${rv.linha} com o exército inteiro.`,
  ];
  const TXT_DOWN = [
    `Em ${rv.forte}, as fogueiras do outro lado diminuíram. ${rv.name} voltou a só olhar.`,
    `${rv.name} recolheu os ${rv.tropa}. Por ora, voltou a falar em vez de atacar.`,
    `${rv.name} parou de atravessar ${rv.linha}, mas ainda conta os nossos soldados.`,
    `O ultimato de ${rv.name} ficou sem resposta, e ninguém veio cobrar. Ainda.`,
    '',
  ];
  chron(w, { kind: 'guerra', prov: rv.border, weight: up ? 3 : 2, fact: f, title: `${rv.name}: ${AMEACA[to].toLowerCase()}`, text: up ? TXT_UP[to] : TXT_DOWN[to] });
  if (up && to >= 2) w.pauseRequest = `${rv.name}: ${AMEACA[to].toLowerCase()}`;
}

/** Degrau 4: uma batalha grande na fronteira. Depois dela, o rival fica esgotado por um tempo, ganhe quem ganhar. */
function guerra(w: World, kf: string) {
  const K = w.karsk, rv = rivalOf(w), R = w.provinces[rv.border], g = R.garrison;
  const pname = PROV_DATA[rv.border].name;
  const casa = `casa:${borderHouse(w)}` as GroupId;
  const force = K.troops * range(w.rng, 0.35, 0.5);
  const defense = g.soldiers * g.morale * range(w.rng, 0.9, 1.4) * 1.3; // quem defende tem o rio e o forte
  const won = defense > force;
  K.wars = (K.wars ?? 0) + 1;
  K.truce = TREGUA_MESES;
  if (won) {
    K.won = (K.won ?? 0) + 1;
    K.troops -= force * 0.5;
    g.soldiers = Math.max(0, g.soldiers - Math.round(force * 0.12));
    g.morale = clamp(g.morale + 0.15, 0, 1);
    K.pressure = clamp((K.pressure ?? 0) - GUERRA_ALIVIO_VITORIA, 0, 1);
    const f = fact(w, 'rival:guerra', `Vitória contra ${rv.name} em ${rv.forte}`, [
      { label: `Exército de ${rv.name}`, amount: force, ref: kf },
      { label: `Defesa de ${pname} (soldados × moral, com o forte)`, amount: defense, ref: latest(w, `guarnicao:${rv.border}`) },
    ], { source: `comandante de ${pname}` });
    remember(w.groups.exercito.memory, { id: 'guerra', label: `Vencemos ${rv.name} em ${rv.forte}`, weight: 12, decay: 0.04, strata: [], fact: f });
    remember(w.groups[casa].memory, { id: 'guerra', label: `A Coroa defendeu ${pname}`, weight: 10, decay: 0.04, strata: [], fact: f });
    chron(w, { kind: 'guerra', prov: rv.border, weight: 3, fact: f, title: `A batalha de ${rv.forte}`, text: `${fmt(force)} homens de ${rv.name} atravessaram ${rv.linha} e encontraram ${pname} de pé. Ao anoitecer, voltaram menos da metade. Em ${rv.capital}, ninguém fala mais em governar ${pname}.` });
  } else {
    const killed = R.strata.camponeses.pop * 0.03;
    R.strata.camponeses.pop -= killed;
    const loot = R.stock.grao * 0.4;
    R.stock.grao -= loot;
    const paid = Math.min(w.treasury.coin, 15000);
    w.treasury.coin -= paid;
    g.soldiers = Math.max(0, g.soldiers - Math.round(force * 0.3));
    g.morale = clamp(g.morale - 0.2, 0, 1);
    K.pressure = clamp((K.pressure ?? 0) - GUERRA_ALIVIO_DERROTA, 0, 1);
    const f = fact(w, 'rival:guerra', `Derrota para ${rv.name} em ${rv.forte}`, [
      { label: `Exército de ${rv.name}`, amount: force, ref: kf },
      { label: `Defesa de ${pname} (soldados × moral, com o forte)`, amount: defense, ref: latest(w, `guarnicao:${rv.border}`) },
      { label: 'Mortos e levados', amount: -killed },
      { label: 'Grão levado', amount: -loot },
      { label: 'Resgate pago pela coroa', amount: -paid },
    ], { source: 'sobreviventes' });
    remember(w.groups.exercito.memory, { id: 'guerra', label: `Perdemos ${rv.forte} para ${rv.name}`, weight: -10, decay: 0.04, strata: [], fact: f });
    remember(w.groups[casa].memory, { id: 'guerra', label: `A Coroa perdeu ${pname}`, weight: -15, decay: 0.04, strata: [], fact: f });
    remember(R.grievances, { id: 'guerra', label: `${rv.name} passou por aqui e a Coroa não segurou`, weight: -25, decay: 0.03, strata: ['camponeses', 'artesaos'], fact: f });
    chron(w, { kind: 'guerra', prov: rv.border, weight: 3, fact: f, title: `A queda de ${rv.forte}`, text: `${rv.name} tomou ${rv.forte}, queimou o que não levou e só voltou para casa depois de receber ${fmt(paid)} coroas de resgate. ${pname} vai lembrar por uma geração.` });
  }
  w.pauseRequest = `Guerra com ${rv.name}`;
}

export function karsk(w: World) {
  const K = w.karsk;
  const rv = rivalOf(w);
  const R = w.provinces[rv.border];
  const casa = `casa:${borderHouse(w)}` as GroupId;
  const pname = PROV_DATA[rv.border].name;
  const g = R.garrison;
  // a fronteira com soldo em dia recruta gente da terra para repor quem caiu
  if (g.monthsUnpaid < 1 && g.soldiers < RECRUTA_ALVO) {
    const novos = Math.min(Math.round((RECRUTA_ALVO - g.soldiers) * RECRUTA_RITMO), Math.floor(R.strata.camponeses.pop * 0.002));
    if (novos > 0) {
      g.soldiers += novos; R.strata.camponeses.pop -= novos;
      fact(w, `recrutas:${rv.border}`, `Recrutas na guarnição de ${pname}`, [{ label: 'Soldo em dia: rapazes da terra se alistam', amount: novos, ref: latest(w, 'tesouro') }], { source: `comandante de ${pname}` });
    }
  }
  // o que os espiões de Karsk acham que existe em Rhovan
  const perceived = Math.max(200, g.soldiers * g.morale * (1 + 0.25 * gauss(w.rng)));
  // instabilidade de Eldoria, vista de longe
  let unrest = 0;
  for (const id of PROVS) unrest += lowerHumor(w.provinces[id]) < -40 ? 1 : 0;
  const instab = unrest / PROVS.length + w.pretender * 0.5 + (w.groups[casa].rung >= 4 ? 0.3 : 0);
  // a ameaça que cresce: apetite do rival + fraqueza que ele vê − medo da guarnição − tributo pago
  const weak = instab + (g.morale < 0.5 ? 0.15 : 0) + (perceived < K.troops * 0.25 ? 0.15 : 0);
  const deter = clamp(perceived / Math.max(1, K.troops * MEDO_ESCALA), 0, 2);
  const tributo = (K.tribute ?? 0) > 0 ? TRIBUTO_ALIVIO : 0;
  if (K.tribute) K.tribute -= 1;
  const before = K.pressure ?? Math.min(K.aggression, PRESSAO_INICIAL);
  // quem governa o rival muda o apetite e o faro para fraqueza (src/data/inicio.ts; saves antigos: 1)
  const temp = temperamentoDe(w);
  const apetite = APETITE * (temp?.apetite ?? 1), fraqueza = PESO_FRAQUEZA * (temp?.fraqueza ?? 1);
  let dp = apetite + APETITE_POR_TRIBUTO * (K.paid ?? 0) + fraqueza * weak - PESO_MEDO * (deter - 1) - tributo;
  const tregua = (K.truce ?? 0) > 0;
  if (tregua) { K.truce! -= 1; dp = Math.min(dp, 0); }
  K.pressure = clamp(before + dp + 0.01 * gauss(w.rng), 0, 1);
  // tropas vão na direção do que a ameaça pede (antes cresciam sem limite)
  const target = TROPAS_BASE + (TROPAS_MAX - TROPAS_BASE) * K.pressure;
  K.troops = Math.max(3000, K.troops + (target - K.troops) * 0.15 + 200 * gauss(w.rng));
  K.aggression = K.pressure;
  K.estimate = K.troops * (1 + 0.2 * gauss(w.rng));
  const kf = fact(w, 'karsk', `Tropas de ${rv.name} na fronteira`, [
    { label: temp && w.inicio ? `Apetite de ${w.inicio.rival.nome}` : `Apetite de ${rv.name}`, amount: apetite },
    { label: `Fraqueza que ${rv.name} vê em Eldoria`, amount: fraqueza * weak, ref: latest(w, 'pretendente') },
    { label: `Medo da guarnição de ${pname}`, amount: -PESO_MEDO * (deter - 1), ref: latest(w, `guarnicao:${rv.border}`) },
    ...(tributo ? [{ label: 'Tributo pago pela coroa', amount: -tributo, ref: latest(w, 'rival:tributo') }] : []),
    ...(tregua ? [{ label: `${rv.name} ainda se refaz da guerra`, ref: latest(w, 'rival:guerra') }] : []),
  ], { value: K.estimate, unit: 'soldados (estimativa)', source: `comandante de ${pname}`, text: `Ameaça: ${AMEACA[stageOf(w)]} (${Math.round(K.pressure * 100)}%)` });
  // a escada da ameaça, com folga para não piscar entre dois degraus
  const old = K.stage ?? 0;
  let st = old;
  while (st < 4 && K.pressure >= LIMIAR[st + 1]) st++;
  while (st > 0 && K.pressure < LIMIAR[st] - FOLGA) st--;
  if (st !== old) onStage(w, old, st, kf);
  if (st === 4 && old < 4) { guerra(w, kf); return; }
  const mi = monthIndex(w.day);
  if ((K.stage ?? 0) < 2 || mi - K.lastRaidMonth < 2) return; // incursões só a partir das escaramuças
  const ratio = (K.troops * 0.35 - perceived) / perceived;
  const p = clamp(0.02 + K.aggression * 0.25 * Math.max(0, ratio) + 0.12 * Math.max(0, K.aggression - 0.5), 0, 0.45);
  if (!chance(w.rng, p)) return;
  K.lastRaidMonth = mi;
  const force = K.troops * range(w.rng, 0.06, 0.15);
  const defense = g.soldiers * g.morale * range(w.rng, 0.8, 1.3) * 0.9;
  const place = rv.places[Math.floor(range(w.rng, 0, 3))];
  if (defense > force) {
    g.soldiers = Math.max(0, g.soldiers - Math.round(force * 0.08)); // não há menos que zero soldados
    K.troops -= force * 0.3;
    g.morale = clamp(g.morale + 0.08, 0, 1);
    const rf = fact(w, 'incursao', `Incursão de ${rv.name} repelida em ${place}`, [
      { label: 'Força da incursão', amount: force },
      { label: 'Defesa da guarnição (soldados × moral)', amount: defense, ref: latest(w, `guarnicao:${rv.border}`) },
      { label: `Tropas de ${rv.name} na fronteira`, amount: K.troops, ref: kf },
    ], { source: `comandante de ${pname}` });
    remember(w.groups.exercito.memory, { id: 'vitoria', label: `Vitória em ${place}`, weight: 6, decay: 0.08, strata: [] });
    chron(w, { kind: 'guerra', prov: rv.border, weight: 3, fact: rf, title: `${rv.name} repelido em ${place}`, text: `Cerca de ${fmt(force)} ${rv.tropa} de ${rv.name} atravessaram ${rv.linha} à noite. A guarnição os esperava. O comandante de ${pname} manda dizer que os homens lutaram bem e que lutariam melhor com soldo.` });
  } else {
    const killed = R.strata.camponeses.pop * range(w.rng, 0.004, 0.012);
    R.strata.camponeses.pop -= killed;
    const loot = R.stock.grao * 0.18;
    R.stock.grao -= loot;
    g.soldiers = Math.max(0, g.soldiers - Math.round(force * 0.15)); // não há menos que zero soldados
    g.morale = clamp(g.morale - 0.1, 0, 1);
    const rf = fact(w, 'incursao', `${rv.name} saqueia ${place}`, [
      { label: 'Força da incursão', amount: force },
      { label: 'Defesa da guarnição (soldados × moral)', amount: defense, ref: latest(w, `guarnicao:${rv.border}`) },
      { label: `Tropas de ${rv.name} na fronteira`, amount: K.troops, ref: kf },
      { label: 'Mortos e levados', amount: -killed },
      { label: 'Grão saqueado', amount: -loot },
    ], { source: 'sobreviventes' });
    remember(R.grievances, { id: 'saque', label: `${rv.name} saqueou nossas aldeias e a Coroa não veio`, weight: -20, decay: 0.04, strata: ['camponeses', 'artesaos'], fact: rf });
    remember(w.groups[casa].memory, { id: 'desprotegida', label: `A Coroa não protegeu ${pname}`, weight: -8, decay: 0.05, strata: [], fact: rf });
    chron(w, { kind: 'guerra', prov: rv.border, weight: 3, fact: rf, title: `${rv.name} saqueia ${place}`, text: `${rv.tropa.charAt(0).toUpperCase()}${rv.tropa.slice(1)} de ${rv.name} queimaram aldeias perto de ${place}. Cerca de ${fmt(killed)} pessoas foram mortas ou levadas, e os celeiros foram esvaziados.` });
  }
  w.pauseRequest = `Incursão de ${rv.name}`;
}

// ---------- respostas às exigências e ao ultimato (PROPOSTA) ----------
const TRIBUTO_MESES = 4, TRIBUTO = 8000; // o que o enviado pede no degrau 1 (sobe 50% a cada tributo já pago)
const APETITE_POR_TRIBUTO = 0.004; // quem paga, paga de novo: cada tributo deixa o rival com mais fome
/** O preço do próximo tributo. */
export const tributoPreco = (w: World) => Math.round((TRIBUTO * (1 + 0.5 * (w.karsk.paid ?? 0))) / 500) * 500;
const PRESENTES = 2000; // presentes ao enviado, em vez de tributo
const RESGATE_MESES = 10, RESGATE = 25000; // o que o ultimato pede no degrau 3
const MOBILIZAR = 12000, MOBILIZADOS = 1500; // soldados que a coroa paga para mandar à fronteira
const casaMem = (w: World, label: string, weight: number, f?: string) => {
  for (const h of Object.values(HOUSES)) remember(w.groups[`casa:${h.id}`].memory, { id: 'rival', label, weight, decay: 0.06, strata: [], fact: f });
};
const exMem = (w: World, label: string, weight: number, f?: string) => remember(w.groups.exercito.memory, { id: 'rival', label, weight, decay: 0.06, strata: [], fact: f });
const press = (w: World, d: number) => { w.karsk.pressure = clamp((w.karsk.pressure ?? PRESSAO_INICIAL) + d, 0, 1); };
export const RIVAL_PRECOS = { PRESENTES, RESGATE, MOBILIZAR, MOBILIZADOS };

Object.assign(GESTURES, {
  'rival:tributo': { cost: (w: World) => tributoPreco(w), apply: (w: World) => {
    const rv = rivalOf(w), preco = tributoPreco(w);
    w.karsk.tribute = Math.max(w.karsk.tribute ?? 0, TRIBUTO_MESES);
    w.karsk.paid = (w.karsk.paid ?? 0) + 1;
    const f = fact(w, 'rival:tributo', `Tributo a ${rv.name}`, [{ label: 'Pago ao enviado', amount: -preco }, { label: `${rv.name} segura os homens por ${TRIBUTO_MESES} meses` }], { source: 'tesoureiro' });
    casaMem(w, `O plebeu paga tributo a ${rv.name}`, -2, f);
    exMem(w, `A coroa comprou a paz com ${rv.name}`, -3, f);
    chron(w, { kind: 'guerra', prov: rv.border, weight: 2, fact: f, title: `Tributo a ${rv.name}`, text: `O enviado de ${rv.capital} saiu de Valtheris com ${fmt(preco)} coroas e um sorriso. Por uns meses, ${rv.linha} fica quieto. Da próxima vez, vai pedir mais.` });
  } },
  'rival:presentes': { cost: PRESENTES, apply: (w: World) => {
    press(w, -0.1);
    const f = fact(w, 'rival:presentes', `Presentes ao enviado de ${rivalOf(w).name}`, [{ label: 'Prata, vinho e conversa', amount: -PRESENTES }], { source: 'tesoureiro' });
    chron(w, { kind: 'guerra', weight: 1, fact: f, title: 'Conversa em vez de tributo', text: `O enviado de ${rivalOf(w).capital} levou presentes e nenhuma promessa. Disse que volta.` });
  } },
  'rival:recusar': { cost: 0, apply: (w: World) => {
    const rv = rivalOf(w);
    press(w, 0.05);
    const f = fact(w, 'rival:recusa', `A coroa recusou ${rv.name}`, [{ label: 'Nem uma moeda' }], { source: 'a corte' });
    exMem(w, `O soberano não se curvou a ${rv.name}`, 4, f);
    remember(w.groups[`casa:${borderHouse(w)}`].memory, { id: 'rival', label: `O soberano não entregou ${PROV_DATA[rv.border].name}`, weight: 3, decay: 0.06, strata: [], fact: f });
    chron(w, { kind: 'guerra', prov: rv.border, weight: 2, fact: f, title: `Não a ${rv.name}`, text: `O soberano devolveu a carta de ${rv.capital} sem abrir o segundo lacre. Na corte, uns aplaudiram. Em ${PROV_DATA[rv.border].name}, afiaram as lanças.` });
  } },
  'rival:resgate': { cost: RESGATE, apply: (w: World) => {
    const rv = rivalOf(w);
    press(w, -0.2);
    w.karsk.tribute = Math.max(w.karsk.tribute ?? 0, RESGATE_MESES);
    w.karsk.paid = (w.karsk.paid ?? 0) + 1;
    const f = fact(w, 'rival:tributo', `Resgate a ${rv.name}`, [{ label: 'Pago para evitar a guerra', amount: -RESGATE }], { source: 'tesoureiro' });
    casaMem(w, `O plebeu pagou para não lutar com ${rv.name}`, -5, f);
    exMem(w, `A coroa pagou ${rv.name} em vez de nos mandar lutar`, -6, f);
    chron(w, { kind: 'guerra', prov: rv.border, weight: 3, fact: f, title: `A paz comprada`, text: `${fmt(RESGATE)} coroas atravessaram ${rv.linha} numa carroça escoltada. ${rv.name} recolheu o ultimato. As casas chamam de vergonha; as mães de ${PROV_DATA[rv.border].name}, de alívio.` });
  } },
  'rival:mobilizar': { cost: MOBILIZAR, apply: (w: World) => {
    const rv = rivalOf(w), g = w.provinces[rv.border].garrison;
    g.soldiers += MOBILIZADOS;
    g.morale = clamp(g.morale + 0.1, 0, 1);
    const f = fact(w, 'rival:mobilizar', `Mobilização em ${PROV_DATA[rv.border].name}`, [{ label: 'Soldo e armas de homens novos', amount: -MOBILIZAR }, { label: 'Soldados novos na fronteira', amount: MOBILIZADOS }], { source: `comandante de ${PROV_DATA[rv.border].name}` });
    exMem(w, `O soberano armou ${PROV_DATA[rv.border].name}`, 5, f);
    chron(w, { kind: 'guerra', prov: rv.border, weight: 3, fact: f, title: `${PROV_DATA[rv.border].name} se arma`, text: `${fmt(MOBILIZADOS)} homens novos marcharam para ${rv.forte}. Do outro lado ${deLinha(rv)}, ${rv.povo} contaram as fogueiras de novo.` });
  } },
});
