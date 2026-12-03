// Disputas e a palavra do rei (PROPOSTA de 03/12/2026; Tales: "sinto que as escolhas n mudam nada").
// Medido antes: dizer sim a tudo não levava a crise nenhuma, só a um cofre vazio.
// Agora chegam pedidos que se excluem: dois lados querem a mesma coisa (src/data/disputas.ts).
// - Dar a um lado agrada esse lado e magoa o outro.
// - "Prometer aos dois" agrada os dois agora, mas a hora de cumprir chega em um mês ou mais.
//   Aí o soberano cumpre com um e quebra a palavra com o outro, ou paga caro para atender os dois.
// - Três palavras quebradas em um ano viram crise: a corte inteira deixa de acreditar no rei,
//   e ninguém aceita promessa por seis meses. O cartão avisa antes (regra do Tales: risco anunciado, com saída).
import { DISPUTA, DISPUTAS, type Disputa } from '../../data/disputas';
import { chron, fact, fmtMonth, remember, quando } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import type { Dispatch, GroupId, OptionMemory, World } from '../types';
import { AO_RESPONDER, GESTURES } from './elenco';
import { aoGrupo } from './dilemas';
import { ecos } from './ecos';
import { groupName } from './politics';

// ---------- calibração (todas PROPOSTA) ----------
const PRIMEIRA = 45; // dia mínimo da primeira disputa
const INTERVALO: [number, number] = [30, 50]; // dias entre duas disputas
const PAUSA = 400; // dias até a mesma disputa poder voltar
const GANHA = 6; // o lado que recebe a coisa
const PERDE = -5; // o lado que perde
const PROMETE = 3; // cada lado, quando o soberano promete aos dois
const PRAZO: [number, number] = [28, 45]; // dias até a hora de cumprir a promessa
const CUMPRE = 5; // o lado com quem o soberano cumpriu
const QUEBRA = -9; // o lado com quem o soberano quebrou a palavra
const DIVIDE = 4; // cada lado, quando o soberano paga para atender os dois
const DISPENSA = -2; // o outro lado, quando a disputa é dispensada ou esquecida
const ESQUECE = 0.08; // por mês
const ESQUECE_QUEBRA = 0.05; // palavra quebrada demora mais a sair da memória
const JANELA = 365; // dias em que as palavras quebradas contam juntas
const AVISO = 2; // a partir daqui o cartão avisa que a próxima vira crise
const CRISE = 3; // palavras quebradas na janela que viram crise
const CRISE_PESO = -6; // todos os grupos presentes
const CRISE_ESQUECE = 0.06;
const SEM_PROMESSA = 180; // dias em que ninguém aceita promessa depois da crise
const JURA_CUSTO = 3000; // a saída: jurar em público diante da corte
const JURA_ALIVIO = 0.5; // quanto da mágoa da crise o juramento tira

export interface Promessa { id: string; dia: number; feito: number }
export interface Palavra {
  proxima: number; // dia da próxima disputa
  vistas: Record<string, number>; // disputa -> último dia
  promessas: Promessa[];
  quebras: { dia: number; g: GroupId; id: string }[];
  crise?: number; // dia em que a corte deixou de acreditar
  semPromessaAte?: number;
}

export function palavra(w: World): Palavra {
  if (!w.palavra) w.palavra = { proxima: PRIMEIRA + Math.floor(rand(rng(w)) * 15), vistas: {}, promessas: [], quebras: [] };
  return w.palavra;
}
function rng(w: World): RngState {
  if (!w.rngPalavra) w.rngPalavra = seedRng((w.seed ^ 0x9a1a5a) >>> 0);
  return w.rngPalavra;
}
const entre = (r: RngState, [a, b]: [number, number]) => a + Math.floor(rand(r) * (b - a + 1));

/** Palavras quebradas que ainda contam (último ano). */
export function quebrasRecentes(w: World) {
  const P = palavra(w);
  return P.quebras.filter((q) => w.day - q.dia <= JANELA).length;
}
export const podePrometer = (w: World) => (palavra(w).semPromessaAte ?? -1) <= w.day;

const lembrar = (w: World, g: GroupId, id: string, label: string, weight: number, f?: string, decay = ESQUECE) => {
  if (!w.groups[g]) return;
  remember(w.groups[g].memory, { id, label, weight, decay, strata: [], fact: f });
};

type Add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void;

/** Chamado por makeDispatches: uma disputa nova de tempos em tempos, e as promessas que venceram. */
export function disputasDispatches(w: World, add: Add) {
  const P = palavra(w);
  // 1) a hora de cumprir uma promessa (uma por vez)
  const p = P.promessas.filter((x) => x.dia <= w.day).sort((a, b) => a.dia - b.dia)[0];
  if (p) cumprirDispatch(w, add, p);
  // 2) uma disputa nova
  if (w.day < P.proxima) return;
  const r = rng(w);
  const livres = DISPUTAS.filter((d) => w.day - (P.vistas[d.id] ?? -9999) >= PAUSA && w.groups[d.a.g] && w.groups[d.b.g]
    && !P.promessas.some((x) => x.id === d.id) && (!d.quando || d.quando(w)));
  if (!livres.length) { P.proxima = w.day + INTERVALO[0]; return; }
  const d = livres[Math.floor(rand(r) * livres.length)];
  const topic = `disputa:${d.id}`;
  const quebras = quebrasRecentes(w);
  // o aviso vem pela boca da corte, não como número no botão (Tales: imersão)
  const aviso = quebras >= AVISO ? '\nNo fundo da sala, alguém cochicha que sua palavra já não vale o que valia.' : '';
  add(topic, {
    who: d.who, face: d.face, prov: d.prov, group: d.a.g, urgent: false, target: d.prov,
    title: d.title,
    text: `${d.intro}\n${d.a.fala}\n${d.b.fala}${aviso}`, // uma fala por linha (a tela quebra no \n)
    options: [
      { label: d.a.da, decree: { verb: 'gesto', dispatch: '', gesture: `disputa:${d.id}:a` }, mem: { label: d.a.da, weight: GANHA } },
      { label: d.b.da, decree: { verb: 'gesto', dispatch: '', gesture: `disputa:${d.id}:b` }, mem: { label: d.b.da, weight: GANHA } },
      ...(podePrometer(w) ? [{ label: 'Prometer aos dois e decidir depois', decree: { verb: 'gesto' as const, dispatch: '', gesture: `disputa:${d.id}:p` }, mem: { label: 'Você prometeu aos dois', weight: PROMETE } }] : []),
    ],
  });
  if (w.dispatches.some((x) => x.topic === topic && x.day === w.day)) {
    P.vistas[d.id] = w.day;
    P.proxima = w.day + entre(r, INTERVALO);
  }
}

function cumprirDispatch(w: World, add: Add, p: Promessa) {
  const d = DISPUTA[p.id];
  const topic = `palavra:${d.id}`;
  const A = oGrupo(d.a.g), B = oGrupo(d.b.g);
  add(topic, {
    who: d.who, face: d.face, prov: d.prov, group: d.a.g, urgent: false, target: d.prov, amount: d.dividir,
    title: `Chegou a hora: ${d.coisa}`,
    text: `"O senhor prometeu ${d.coisa} aos dois, Majestade. Hoje viemos os dois buscar." ${capital(A)} e ${B} esperam na sala, cada um olhando para o outro. Quem sair daqui sem nada vai dizer que a palavra do rei foi quebrada.`,
    eco: { acao: `Você prometeu ${d.coisa} aos dois`, titulo: d.title, dia: p.feito, bom: false },
    options: [
      { label: d.a.da, decree: { verb: 'gesto', dispatch: '', gesture: `palavra:${d.id}:a` }, mem: { label: `Você cumpriu a palavra com ${A}`, weight: CUMPRE } },
      { label: d.b.da, decree: { verb: 'gesto', dispatch: '', gesture: `palavra:${d.id}:b` }, mem: { label: `Você cumpriu a palavra com ${B}`, weight: CUMPRE } },
      { label: `${d.dividirLabel} (${d.dividir.toLocaleString('pt-BR')})`, decree: { verb: 'gesto', dispatch: '', gesture: `palavra:${d.id}:d` }, mem: { label: `Você cumpriu com os dois`, weight: DIVIDE } },
    ],
  });
  if (w.dispatches.some((x) => x.topic === topic && !x.answered)) {
    const P = palavra(w);
    P.promessas.splice(P.promessas.indexOf(p), 1);
  }
}
/** "a Casa Vaelmont", "o Exército", "a Liga Mercantil", "o povo de Veyra", "a Ordem da Fé". */
export const oGrupo = (g: string) => {
  const n = groupName(g);
  return n.startsWith('Povo') ? 'o p' + n.slice(1) : n === 'Exército' ? 'o Exército' : 'a ' + n;
};

// ---------- respostas ----------
function dar(w: World, d: Disputa, lado: 'a' | 'b') {
  const ganha = d[lado], perde = d[lado === 'a' ? 'b' : 'a'];
  const f = fact(w, `disputa:${d.id}`, `${capital(d.coisa)} ficou com ${oGrupo(ganha.g)}`, [
    { label: `${groupName(ganha.g)} ganhou` }, { label: `${groupName(perde.g)} perdeu` },
  ], { source: 'a sala do trono' });
  lembrar(w, ganha.g, `disputa:${d.id}`, `O soberano nos deu ${d.coisa}`, GANHA, f);
  lembrar(w, perde.g, `disputa:${d.id}`, `O soberano deu ${d.coisa} ${aoGrupo(ganha.g)}`, PERDE, f);
  chron(w, { kind: 'politica', weight: 1, fact: f, title: d.title, text: `${capital(d.coisa)} ficou com ${oGrupo(ganha.g)}. ${capital(oGrupo(perde.g))} saiu da sala sem olhar para o trono.` });
}
function prometer(w: World, d: Disputa) {
  const P = palavra(w);
  const f = fact(w, `disputa:${d.id}`, `O soberano prometeu ${d.coisa} aos dois lados`, [
    { label: `${groupName(d.a.g)} saiu contente` }, { label: `${groupName(d.b.g)} saiu contente` }, { label: 'A conta chega em cerca de um mês' },
  ], { source: 'a sala do trono' });
  for (const g of [d.a.g, d.b.g]) lembrar(w, g, `disputa:${d.id}`, `O soberano nos prometeu ${d.coisa}`, PROMETE, f, 0.12);
  P.promessas.push({ id: d.id, dia: w.day + entre(rng(w), PRAZO), feito: w.day });
  chron(w, { kind: 'politica', weight: 1, fact: f, title: d.title, text: `O soberano prometeu ${d.coisa} ${aoGrupo(d.a.g)} e ${aoGrupo(d.b.g)}. Os dois saíram contentes. Os dois vão voltar.` });
}
function cumprir(w: World, d: Disputa, lado: 'a' | 'b', disp: Dispatch) {
  const ok = d[lado], nao = d[lado === 'a' ? 'b' : 'a'];
  const f = fact(w, `palavra:${d.id}`, `A palavra do rei sobre ${d.coisa}`, [
    { label: `Cumpriu com ${oGrupo(ok.g)}` }, { label: `Quebrou com ${oGrupo(nao.g)}` },
  ], { source: 'a sala do trono' });
  lembrar(w, ok.g, `palavra:${d.id}`, `O soberano cumpriu a palavra sobre ${d.coisa}`, CUMPRE, f);
  chron(w, { kind: 'politica', weight: 1, fact: f, title: disp.title, text: `${porque(disp)}, chegou a hora de cumprir. ${capital(d.coisa)} ficou com ${oGrupo(ok.g)}.` });
  quebrar(w, d, nao.g, disp, f);
}
function dividir(w: World, d: Disputa, disp: Dispatch) {
  const f = fact(w, `palavra:${d.id}`, `A palavra do rei sobre ${d.coisa}`, [{ label: d.dividirLabel, amount: -d.dividir }], { source: 'a sala do trono' });
  for (const g of [d.a.g, d.b.g]) lembrar(w, g, `palavra:${d.id}`, `O soberano pagou para cumprir com todos`, DIVIDE, f);
  chron(w, { kind: 'tesouro', weight: 1, fact: f, title: disp.title, text: `${porque(disp)}, chegou a hora de cumprir. O soberano pagou ${d.dividir.toLocaleString('pt-BR')} coroas para não quebrar a palavra com ninguém.` });
}
/** Um lado sai com a palavra do rei quebrada. Conta para a crise. */
function quebrar(w: World, d: Disputa, g: GroupId, disp: Dispatch, f?: string) {
  const P = palavra(w);
  lembrar(w, g, `palavra:${d.id}`, `O soberano prometeu ${d.coisa} e não cumpriu`, QUEBRA, f, ESQUECE_QUEBRA);
  P.quebras.push({ dia: w.day, g, id: d.id });
  ecos(w).historia.push({ id: `palavra:${d.id}`, dia: w.day, bom: false, titulo: `Você quebrou a palavra com ${oGrupo(g)}`, porque: `${porque(disp)}`, prov: d.prov });
  if (quebrasRecentes(w) >= CRISE && (P.crise === undefined || w.day - P.crise > JANELA)) criseDaPalavra(w);
}
const porque = (disp: Dispatch) => disp.eco ? `Porque você prometeu aos dois (${quando(disp.eco.dia)})` : 'Porque você prometeu aos dois';
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Três palavras quebradas em um ano: a corte inteira deixa de acreditar. Anunciado, dosado e com saída. */
function criseDaPalavra(w: World) {
  const P = palavra(w);
  P.crise = w.day;
  P.semPromessaAte = w.day + SEM_PROMESSA;
  const quem = [...new Set(P.quebras.filter((q) => w.day - q.dia <= JANELA).map((q) => oGrupo(q.g)))];
  const f = fact(w, 'palavra', 'A palavra do rei não vale mais nada', [
    ...quem.map((q) => ({ label: `Quebrou a palavra com ${q}` })),
    { label: `Ninguém aceita promessa por ${SEM_PROMESSA / 30} meses` },
  ], { source: 'a corte' });
  for (const g of Object.values(w.groups)) if (g.present) remember(g.memory, { id: 'palavra', label: 'A palavra do rei não vale nada', weight: CRISE_PESO, decay: CRISE_ESQUECE, strata: [], fact: f });
  chron(w, { kind: 'politica', weight: 2, fact: f, title: 'A palavra do rei não vale nada', text: `O soberano quebrou a palavra três vezes em um ano (${quem.join(', ')}). A corte inteira comenta, e ninguém aceita mais promessa dele.` });
  w.pauseRequest = 'A palavra do rei não vale nada';
}

/** Depois da crise, a saída: jurar em público. Chamado por makeDispatches. */
export function juramentoDispatch(w: World, add: Add) {
  const P = palavra(w);
  if (P.crise === undefined || w.day - P.crise > 30) return;
  add(`palavra:crise:${P.crise}`, {
    who: 'Mestre de cerimônias da corte', face: 'nobre', prov: 'valtheris', urgent: true,
    title: 'A corte não acredita mais na sua palavra',
    text: `"Majestade, três vezes o senhor prometeu e não cumpriu. Nenhuma casa, nenhuma guilda aceita mais promessa sua: por seis meses, ninguém vai sair da sala com uma. Há um jeito de começar a consertar: jurar em público, na catedral, diante de todos."`,
    eco: { acao: 'Você quebrou a palavra três vezes em um ano', titulo: '', dia: P.quebras[P.quebras.length - 1]?.dia ?? w.day, bom: false },
    options: [
      { label: `Jurar em público na catedral (${JURA_CUSTO.toLocaleString('pt-BR')})`, decree: { verb: 'gesto', dispatch: '', gesture: 'palavra:jurar' }, mem: { label: 'Você jurou em público', weight: 2 } },
      { label: 'Deixar o tempo apagar', decree: { verb: 'gesto', dispatch: '', gesture: 'palavra:tempo' }, mem: { label: 'Você deu de ombros', weight: -1 } },
    ],
  });
}

for (const d of DISPUTAS) {
  GESTURES[`disputa:${d.id}:a`] = { cost: 0, apply: (w) => dar(w, d, 'a') };
  GESTURES[`disputa:${d.id}:b`] = { cost: 0, apply: (w) => dar(w, d, 'b') };
  GESTURES[`disputa:${d.id}:p`] = { cost: 0, apply: (w) => prometer(w, d) };
  GESTURES[`palavra:${d.id}:a`] = { cost: 0, apply: (w, disp) => cumprir(w, d, 'a', disp) };
  GESTURES[`palavra:${d.id}:b`] = { cost: 0, apply: (w, disp) => cumprir(w, d, 'b', disp) };
  GESTURES[`palavra:${d.id}:d`] = { cost: d.dividir, apply: (w, disp) => dividir(w, d, disp) };
}
GESTURES['palavra:jurar'] = {
  cost: JURA_CUSTO,
  apply: (w) => {
    const f = fact(w, 'palavra', 'O soberano jurou em público', [{ label: 'Cerimônia na catedral', amount: -JURA_CUSTO }], { source: 'a catedral' });
    for (const g of Object.values(w.groups)) {
      const m = g.memory.find((x) => x.id === 'palavra');
      if (m) { m.weight *= 1 - JURA_ALIVIO; m.label = 'O rei quebrou a palavra, mas jurou em público'; m.fact = f; }
    }
    lembrar(w, 'igreja', 'palavra:jurou', 'O soberano jurou na catedral', 2, f);
    chron(w, { kind: 'reinado', weight: 1, fact: f, title: 'O juramento na catedral', text: 'Diante da corte inteira, o soberano jurou cumprir o que prometer. Metade da sala acreditou.' });
  },
};
GESTURES['palavra:tempo'] = { cost: 0, apply: () => {} };

/** Dispensar ou esquecer uma disputa magoa os dois lados; dispensar a hora de cumprir quebra a palavra com os dois. */
export function aoResponderDisputa(w: World, d: Dispatch, _mem: OptionMemory | null, kind: string) {
  if (kind !== 'dispensar' && kind !== 'ignorou') return;
  const [tipo, id] = (d.topic ?? '').split(':');
  const disp = DISPUTA[id];
  if (!disp) return;
  if (tipo === 'disputa') lembrar(w, disp.b.g, `disputa:${id}`, `O soberano nem quis ouvir sobre ${disp.coisa}`, DISPENSA);
  if (tipo === 'palavra') {
    const f = fact(w, `palavra:${id}`, `A palavra do rei sobre ${disp.coisa}`, [{ label: 'Não cumpriu com ninguém' }], { source: 'a sala do trono' });
    chron(w, { kind: 'politica', weight: 1, fact: f, title: d.title, text: `${porque(d)}, chegou a hora de cumprir, e o soberano não recebeu ninguém. Os dois lados saíram dizendo que a palavra do rei não vale nada.` });
    quebrar(w, disp, disp.a.g, d, f);
    quebrar(w, disp, disp.b.g, d, f);
  }
}
AO_RESPONDER.push(aoResponderDisputa);
