// Forasteiros: gente nova a cada partida (PROPOSTA de 02/12/2026, PR 2 do plano "partidas imprevisíveis").
// Cada partida monta seis pessoas de peças (ofício, mania, bordão, origem, ambição, segredo) e elas chegam ao
// longo do reinado. Quem é acolhido trabalha para a coroa todo mês, pede coisas em três passos (a ambição),
// tem um segredo que o Pardal descobre no meio do caminho, e lembra de tudo: estima baixa demais, vai embora.
// Sorteio em fluxo próprio (w.rngGente): não mexe no clima, no rival nem no narrador.
import { AMBICOES, BORDOES, FALAS, MANIAS, OBRAS, OFICIOS, ORIGENS, PRODUTOS, SEGREDOS, type Grupo, type PassoAmbicao } from '../../data/forasteiros';
import { PRENOMES_F, PRENOMES_M, APELIDOS } from '../../data/eventos';
import { HOUSES, PROV_DATA } from '../../data/eldoria';
import { chron, clamp, fact, remember } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import type { Dispatch, DispatchOption, HouseId, World } from '../types';
import { GESTURES, forSovereign } from './elenco';
import { rivalOf } from './karsk';

// ---------- calibração (todas PROPOSTA) ----------
const QUANTOS = 6; // forasteiros por partida
const PRIMEIRA_CHEGADA = 45; // dia em que o primeiro pode chegar
const ENTRE_CHEGADAS: [number, number] = [55, 95]; // dias entre uma chegada e outra
const ENTRE_PASSOS: [number, number] = [60, 120]; // dias entre um pedido e o próximo
const VAI_EMBORA = -10; // estima em que a pessoa desiste da corte
const LEMBRA_DECAY = 0.08; // quanto as lembranças dos grupos enfraquecem por mês

export type EstadoForasteiro = 'esperando' | 'corte' | 'partiu' | 'recusado';
export interface Forasteiro {
  id: string;
  nome: string;
  fem: boolean;
  oficio: string;
  mania: number;
  bordao: number;
  de: string;
  ambicao: string;
  segredo: string;
  casa: HouseId;
  obra: number;
  produto: number;
  chega: number;
  estado: EstadoForasteiro;
  passo: number; // pedidos da ambição já respondidos (0..3)
  segredoVisto: boolean;
  segredoAntes?: boolean; // acolhido com o Pardal de olho: o segredo vem antes do primeiro pedido
  prox: number; // dia do próximo pedido
  mem: { id: string; day: number; label: string; weight: number }[];
  vistas?: string[]; // audiências desta pessoa já contadas (respondidas ou lembradas como falta)
}

export function rngGente(w: World): RngState {
  if (!w.rngGente) w.rngGente = seedRng((w.seed ^ 0x6e7e9a11) >>> 0);
  return w.rngGente;
}
const entre = (r: RngState, [a, b]: [number, number]) => a + Math.floor(rand(r) * (b - a + 1));
const pick = <T>(r: RngState, xs: readonly T[]) => xs[Math.floor(rand(r) * xs.length)];

/** Os forasteiros da partida, montados na primeira vez que alguém pergunta. */
export function forasteiros(w: World): Forasteiro[] {
  if (w.forasteiros) return w.forasteiros;
  const r = rngGente(w);
  const usados = { oficio: new Set<string>(), mania: new Set<number>(), bordao: new Set<number>(), ambicao: new Map<string, number>(), segredo: new Map<string, number>(), nome: new Set<string>() };
  const unico = <T>(set: Set<T>, gen: () => T) => { for (let i = 0; i < 50; i++) { const x = gen(); if (!set.has(x)) { set.add(x); return x; } } return gen(); };
  const out: Forasteiro[] = [];
  let dia = PRIMEIRA_CHEGADA + Math.floor(rand(r) * 20);
  for (let i = 0; i < QUANTOS; i++) {
    const fem = rand(r) < 0.5;
    const nome = unico(usados.nome, () => `${pick(r, fem ? PRENOMES_F : PRENOMES_M)} ${pick(r, APELIDOS)}`);
    // ambição e segredo podem repetir entre pessoas, mas no máximo duas vezes
    const ambs = AMBICOES.filter((a) => (usados.ambicao.get(a.id) ?? 0) < 1 || AMBICOES.length < QUANTOS && (usados.ambicao.get(a.id) ?? 0) < 2);
    const amb = pick(r, ambs.length ? ambs : AMBICOES).id;
    usados.ambicao.set(amb, (usados.ambicao.get(amb) ?? 0) + 1);
    const segs = SEGREDOS.filter((s) => (usados.segredo.get(s.id) ?? 0) < 1);
    const seg = pick(r, segs.length ? segs : SEGREDOS).id;
    usados.segredo.set(seg, (usados.segredo.get(seg) ?? 0) + 1);
    out.push({
      id: `fo${i + 1}`, nome, fem,
      oficio: unico(usados.oficio, () => pick(r, OFICIOS).id),
      mania: unico(usados.mania, () => Math.floor(rand(r) * MANIAS.length)),
      bordao: unico(usados.bordao, () => Math.floor(rand(r) * BORDOES.length)),
      de: pick(r, ORIGENS), ambicao: amb, segredo: seg,
      casa: pick(r, Object.keys(HOUSES) as HouseId[]),
      obra: Math.floor(rand(r) * OBRAS.length), produto: Math.floor(rand(r) * PRODUTOS.length),
      chega: dia, estado: 'esperando', passo: 0, segredoVisto: false, prox: 0, mem: [],
    });
    dia += entre(r, ENTRE_CHEGADAS);
  }
  w.forasteiros = out;
  return out;
}
export const forasteiro = (w: World, id: string) => forasteiros(w).find((f) => f.id === id);
export const oficioDe = (f: Forasteiro) => OFICIOS.find((o) => o.id === f.oficio)!;
export const oficioNome = (f: Forasteiro) => (f.fem ? oficioDe(f).f : oficioDe(f).m);
export const maniaDeForasteiro = (f: Forasteiro) => MANIAS[f.mania];
export const bordaoDe = (f: Forasteiro) => BORDOES[f.bordao];
export const estima = (f: Forasteiro) => f.mem.reduce((a, m) => a + m.weight, 0);
export const naCorte = (w: World) => forasteiros(w).filter((f) => f.estado === 'corte');

/** Troca as marcas do texto pelo que vale para esta pessoa. */
export function texto(w: World, f: Forasteiro, s: string) {
  const rv = rivalOf(w);
  const curto = f.nome.split(' ')[0];
  return forSovereign(w, s.replace(/\{nome\}/g, f.nome).replace(/\{curto\}/g, curto).replace(/\{oficio\}/g, oficioNome(f))
    .replace(/\{de\}/g, f.de).replace(/\{rival\}/g, rv.name).replace(/\{capital\}/g, rv.capital)
    .replace(/\{casa\}/g, HOUSES[f.casa].name).replace(/\{obra\}/g, OBRAS[f.obra]).replace(/\{produto\}/g, PRODUTOS[f.produto])
    .replace(/\{bordao\}/g, bordaoDe(f)).replace(/\{(\p{L}*)\/(\p{L}*)\}/gu, (_m, a: string, b: string) => (f.fem ? b : a)));
}
const grupoDe = (f: Forasteiro, g: Grupo) => (g === 'casa' ? `casa:${f.casa}` : g);

function lembrar(w: World, f: Forasteiro, id: string, label: string, weight: number) {
  f.mem.push({ id, day: w.day, label, weight });
  if (f.mem.length > 12) f.mem.splice(0, f.mem.length - 12);
}
/** Para os acontecimentos que nascem da memória (src/data/eventos-corte.ts): o forasteiro lembra. */
export const lembrarForasteiro = lembrar;
/** Quem tinha ido embora (ou nem ficou) volta para a corte por um acontecimento: recomeça os pedidos de onde parou. */
export function naCortePor(w: World, f: Forasteiro) {
  f.estado = 'corte';
  f.prox = w.day + entre(rngGente(w), ENTRE_PASSOS);
}

// ---------- o mês ----------
/** O que quem está na corte faz pela coroa, e quem desiste de ficar. */
export function forasteirosMensal(w: World) {
  if (!w.forasteiros) return;
  for (const f of naCorte(w)) {
    const s = oficioDe(f).servico;
    const label = texto(w, f, s.texto);
    const fs = [];
    if (s.coin) { w.treasury.coin += s.coin; fs.push({ label: s.coin > 0 ? 'Rendeu para a coroa' : 'Custa à coroa', amount: s.coin }); }
    if (s.moral) { const g = w.provinces[rivalOf(w).border].garrison; g.morale = clamp(g.morale + s.moral, 0, 1); fs.push({ label: `Moral em ${PROV_DATA[rivalOf(w).border].name}`, amount: s.moral }); }
    if (s.rival) { w.karsk.pressure = clamp((w.karsk.pressure ?? 0.3) + s.rival, 0, 1); fs.push({ label: `Pressão de ${rivalOf(w).name}`, amount: s.rival }); }
    if (s.estoque) { const P = w.provinces.valtheris; const d = P.stock[s.estoque[0]] * s.estoque[1]; P.stock[s.estoque[0]] += d; fs.push({ label: `Estoque em Valtheris`, amount: Math.round(d) }); }
    const fid = fact(w, `forasteiro:${f.id}`, `${f.nome}, ${oficioNome(f)}`, fs.length ? fs : [{ label }], { source: 'a corte', text: label });
    if (s.povo) remember(w.provinces.valtheris.grievances, { id: `forasteiro:${f.id}`, label: s.povo[0], weight: s.povo[1], decay: 0.3, strata: ['camponeses', 'artesaos'], fact: fid });
    if (s.grupo && w.groups[s.grupo[0]]) remember(w.groups[s.grupo[0]].memory, { id: `forasteiro:${f.id}`, label: s.grupo[1], weight: s.grupo[2], decay: 0.3, strata: [], fact: fid });
    if (estima(f) <= VAI_EMBORA) {
      f.estado = 'partiu';
      chron(w, { kind: 'reinado', weight: 2, fact: fid, title: `${f.nome} foi embora`, text: texto(w, f, `{nome} juntou as coisas e saiu de Valtheris sem se despedir. "{bordao}", disse no portão, e não explicou.`) });
    }
  }
}

// ---------- as audiências ----------
type Add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void;
const g = (gesture: string): DispatchOption['decree'] => ({ verb: 'gesto', dispatch: '', gesture });

function abertura(w: World, f: Forasteiro) {
  const e = estima(f);
  const xs = e >= 6 ? FALAS.boa : e <= -3 ? FALAS.ma : FALAS.neutra;
  return texto(w, f, xs[(w.day + f.mania) % xs.length]);
}
function base(w: World, f: Forasteiro) {
  const o = oficioDe(f);
  return { who: `${f.nome}, ${oficioNome(f)}`, female: f.fem, face: o.face, prov: 'valtheris' as const, urgent: false, petitioner: f.nome, target: f.id };
}

/** Chamado por makeDispatches: quem chega, quem pede, e o Pardal com o segredo. */
export function forasteirosDispatches(w: World, add: Add) {
  for (const f of forasteiros(w)) {
    // quem ficou sem resposta (de fora da semana ou vencido) lembra; quem chegou e nunca foi recebido desiste na segunda vez
    for (const d of w.dispatches) {
      if (!d.answered || d.target !== f.id || !d.topic?.startsWith(`forasteiro:${f.id}:`) || visto(f, d.id)) continue;
      marcar(f, d.id);
      lembrar(w, f, `falta:${d.id}`, 'Você deixou sem resposta', -2);
      if (d.topic.endsWith(':chegada') && f.estado === 'esperando' && w.dispatches.filter((x) => x.topic === d.topic && x.answered).length >= 2) {
        f.estado = 'recusado';
        chron(w, { kind: 'reinado', weight: 1, title: `${f.nome} cansou de esperar`, text: texto(w, f, '{nome}, {oficio} que veio {de}, esperou duas semanas na antessala e foi tentar a sorte em outro reino.') });
      }
    }
    if (f.estado === 'esperando' && w.day >= f.chega) {
      const o = oficioDe(f);
      add(`forasteiro:${f.id}:chegada`, {
        ...base(w, f),
        title: texto(w, f, 'Chega à corte {um/uma} {oficio}'),
        text: texto(w, f, `"{bordao} Sou {nome}, {de}. ${o.chegada}"`),
        opener: undefined,
        options: [
          { label: 'Acolher na corte', decree: g(`forasteiro:chegada:0`), mem: { label: 'Acolheu na corte', weight: 4 } },
          { label: 'Acolher, mas mandar o Pardal ficar de olho', decree: g(`forasteiro:chegada:1`), mem: { label: 'Acolheu, desconfiado', weight: 1 } },
          { label: 'Agradecer e deixar seguir viagem', decree: g(`forasteiro:chegada:2`), mem: { label: 'Mandou seguir viagem', weight: -2 } },
        ],
      });
      continue;
    }
    if (f.estado !== 'corte' || w.day < f.prox || f.passo >= 3) continue;
    if (!f.segredoVisto && (f.passo === 1 || f.segredoAntes)) {
      const s = SEGREDOS.find((x) => x.id === f.segredo)!;
      add(`forasteiro:${f.id}:segredo`, {
        who: 'Menino de recados do castelo', person: 'pardal', face: 'campones', prov: 'valtheris', urgent: false, target: f.id,
        title: texto(w, f, s.title), text: texto(w, f, s.text),
        options: s.options.map((o, i) => ({ label: texto(w, f, o.label), decree: g(`forasteiro:segredo:${i}`) })),
      });
      continue;
    }
    const p = passoDe(f);
    const ops: DispatchOption[] = [
      { label: texto(w, f, p.sim.label), decree: g('forasteiro:passo:sim'), mem: { label: p.sim.label, weight: clamp(p.sim.estima, -6, 6) } },
      ...(p.meio ? [{ label: texto(w, f, p.meio.label), decree: g('forasteiro:passo:meio'), mem: { label: p.meio.label, weight: clamp(p.meio.estima, -6, 6) } }] : []),
      { label: texto(w, f, p.nao.label), decree: g('forasteiro:passo:nao'), mem: { label: p.nao.label, weight: clamp(p.nao.estima, -6, 6) } },
    ];
    add(`forasteiro:${f.id}:passo${f.passo}`, { ...base(w, f), title: texto(w, f, p.title), text: texto(w, f, p.text), opener: abertura(w, f), options: ops });
  }
}
const passoDe = (f: Forasteiro): PassoAmbicao => AMBICOES.find((a) => a.id === f.ambicao)!.passos[f.passo];

// ---------- as respostas (gestos) ----------
function efeito(w: World, f: Forasteiro, titulo: string, e: { cost?: number; gain?: number; grupo?: [Grupo, string, number]; povo?: number; rival?: number; chron?: string }, estimaD: number, label: string) {
  const fs = [];
  if (e.gain) { w.treasury.coin += e.gain; fs.push({ label: 'Entrou no cofre', amount: e.gain }); }
  if (e.cost) fs.push({ label: 'Saiu do cofre', amount: -e.cost });
  if (e.rival) { w.karsk.pressure = clamp((w.karsk.pressure ?? 0.3) + e.rival, 0, 1); fs.push({ label: `Pressão de ${rivalOf(w).name}`, amount: e.rival }); }
  fs.push({ label: `Estima de ${f.nome}`, amount: estimaD });
  const fid = fact(w, `forasteiro:${f.id}`, titulo, fs, { source: 'a sala do trono', text: texto(w, f, label) });
  lembrar(w, f, `${f.id}:${w.day}`, texto(w, f, label), estimaD);
  if (e.povo) remember(w.provinces.valtheris.grievances, { id: `forasteiro:${f.id}:${titulo}`, label: titulo, weight: e.povo, decay: LEMBRA_DECAY, strata: ['camponeses', 'artesaos'], fact: fid });
  if (e.grupo) { const gid = grupoDe(f, e.grupo[0]); if (w.groups[gid]) remember(w.groups[gid].memory, { id: `forasteiro:${f.id}`, label: texto(w, f, e.grupo[1]), weight: e.grupo[2], decay: LEMBRA_DECAY, strata: [], fact: fid }); }
  if (e.chron) chron(w, { kind: 'reinado', weight: 2, fact: fid, title: titulo, text: texto(w, f, e.chron) });
  return fid;
}
const visto = (f: Forasteiro, id: string) => (f.vistas ?? []).includes(id);
function marcar(f: Forasteiro, id: string) { (f.vistas ??= []).push(id); if (f.vistas.length > 10) f.vistas.shift(); }
/** A pessoa do cartão, já marcando a audiência como respondida. */
const deDisp = (w: World, d: Dispatch) => { const f = forasteiro(w, d.target ?? '')!; if (f && d.answered) marcar(f, d.id); return f; };
const proximo = (w: World, f: Forasteiro) => { f.prox = w.day + entre(rngGente(w), ENTRE_PASSOS); };

GESTURES['forasteiro:chegada:0'] = { cost: 0, apply: (w, d) => {
  const f = deDisp(w, d); f.estado = 'corte'; proximo(w, f);
  const fid = efeito(w, f, `${f.nome} fica na corte`, {}, 4, 'Você acolheu na corte quando chegou');
  chron(w, { kind: 'reinado', weight: 1, fact: fid, title: `Chegou à corte: ${f.nome}`, text: texto(w, f, `{nome}, {oficio} que veio {de}, ganhou um quarto no castelo. ${maniaDeForasteiro(f)}`) });
} };
GESTURES['forasteiro:chegada:1'] = { cost: 0, apply: (w, d) => {
  const f = deDisp(w, d); f.estado = 'corte'; f.segredoAntes = true; f.prox = w.day + 20; // o Pardal descobre logo
  efeito(w, f, `${f.nome} fica na corte, vigiado`, {}, 1, 'Você acolheu, mas mandou vigiar');
  chron(w, { kind: 'reinado', weight: 1, title: `Chegou à corte: ${f.nome}`, text: texto(w, f, `{nome}, {oficio} que veio {de}, ganhou um quarto no castelo, e o Pardal ganhou uma tarefa. ${maniaDeForasteiro(f)}`) });
} };
GESTURES['forasteiro:chegada:2'] = { cost: 0, apply: (w, d) => {
  const f = deDisp(w, d); f.estado = 'recusado';
  efeito(w, f, `${f.nome} seguiu viagem`, {}, -2, 'Você mandou seguir viagem');
} };
for (const k of ['sim', 'meio', 'nao'] as const) {
  GESTURES[`forasteiro:passo:${k}`] = {
    cost: (w, d) => { const f = deDisp(w, d); const p = f && passoDe(f); return (p && (k === 'nao' ? 0 : p[k]?.cost)) ?? 0; },
    apply: (w, d) => {
      const f = deDisp(w, d); const p = passoDe(f); const o = p[k]!;
      efeito(w, f, texto(w, f, p.title), o, o.estima, `Você respondeu "${o.label}"`);
      f.passo += 1;
      proximo(w, f);
      if (f.passo === 3) {
        const a = AMBICOES.find((x) => x.id === f.ambicao)!;
        if (k !== 'nao') chron(w, { kind: 'reinado', weight: 2, title: `${f.nome} conseguiu o que queria`, text: texto(w, f, a.fim) });
      }
    },
  };
}
// um gesto por posição serve a todos os segredos: o segredo certo vem da pessoa
const MAX_OPCOES_SEGREDO = Math.max(...SEGREDOS.map((s) => s.options.length));
for (let i = 0; i < MAX_OPCOES_SEGREDO; i++) {
  GESTURES[`forasteiro:segredo:${i}`] = {
    cost: (w, d) => { const f = deDisp(w, d); const so = f && SEGREDOS.find((x) => x.id === f.segredo)?.options[i]; return so?.cost ?? 0; },
    apply: (w, d) => {
      const f = deDisp(w, d); const so = SEGREDOS.find((x) => x.id === f.segredo)!.options[i];
      f.segredoVisto = true;
      efeito(w, f, texto(w, f, SEGREDOS.find((x) => x.id === f.segredo)!.title), so, so.estima, `O segredo: você escolheu "${so.label}"`);
      if (so.sai) f.estado = 'partiu';
      f.segredoAntes = undefined;
      proximo(w, f);
    },
  };
}
