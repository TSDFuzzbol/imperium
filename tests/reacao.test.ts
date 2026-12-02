// Reação na hora (PROPOSTA, 02/12/2026): quem pediu reage logo depois da resposta. Semente e dia sempre fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { disposition } from '../src/engine/systems/elenco';
import { fecharReacao, reagir, rotuloEstima, tomDe } from '../src/engine/systems/reacao';
import { REACOES, REACAO_GERAL } from '../src/data/reacoes';
import { PEOPLE_DATA } from '../src/data/elenco';
import { pixelPortrait } from '../src/ui/pixelPortrait';
import { roleFace } from '../src/ui/portrait';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
/** Anda até haver na sala do trono um pedido que satisfaz `ok`. */
function until(w: World, ok: (d: Dispatch) => boolean, max = 400): Dispatch {
  for (let i = 0; i < max; i++) {
    const d = weekDispatches(w).find(ok);
    if (d) return d;
    stepDay(w);
  }
  throw new Error('nenhum pedido assim apareceu');
}
const primeira = (d: Dispatch) => d.options.find((o) => o.decree.verb !== 'esperar')!.decree;
const naoTesta = (d: Dispatch) => !d.options.some((o) => o.decree.verb === 'gesto' && /cobrar/.test(o.decree.gesture));

test('atender alguém do elenco: reage na hora, contente, na voz dela, e a estima sobe', () => {
  const w = fresh(4);
  const d = until(w, (x) => !!x.person && naoTesta(x) && !validateErr(w, x) && (x.options[0].mem?.weight ?? 4) > 0);
  const antes = disposition(w, d.person!);
  assert.equal(issue(w, { decree: primeira(d), publico: true, dispatch: d.id }), null);
  const r = w.reacao!;
  assert.ok(r, 'não houve reação');
  assert.equal(r.person, d.person);
  assert.equal(r.nome, PEOPLE_DATA[d.person!].name);
  assert.ok(['encantado', 'grato', 'surpreso'].includes(r.tom), r.tom);
  assert.equal(r.estima!.antes, antes);
  assert.ok(r.estima!.depois > antes, 'a estima não subiu');
  assert.equal(w.resposta, undefined, 'a resposta pendente ficou no mundo');
  // a fala é uma das do personagem (sem as marcas do texto)
  const falas = REACOES[d.person!].boa.map((f) => f.replace(/^\([^)]+\)\s*/, ''));
  assert.ok(falas.some((f) => r.fala === f || r.fala.startsWith(f.split('{')[0])), r.fala);
});

test('dispensar sem ouvir: sai furioso, estima cai, e quem conhece a pessoa fica sabendo', () => {
  const w = fresh(7);
  const d = until(w, (x) => !!x.person && PEOPLE_DATA[x.person].links.length > 0);
  assert.equal(issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true }), null);
  const r = w.reacao!;
  assert.equal(r.tom, 'furioso');
  assert.ok(r.estima!.depois < r.estima!.antes);
  assert.ok(r.soube && r.soube.length > 0, 'ninguém ficou sabendo');
  assert.notEqual(r.estima!.rotulo, '');
});

test('quem não tem nome também reage: fala geral, gesto e o que o grupo vai lembrar', () => {
  const w = fresh(3);
  const d = until(w, (x) => !x.person && x.options.some((o) => o.decree.verb === 'esperar'));
  const wait = d.options.find((o) => o.decree.verb === 'esperar')!.decree;
  assert.equal(issue(w, { decree: wait, publico: true, dispatch: d.id }), null);
  const r = w.reacao!;
  assert.ok(r, 'não houve reação');
  assert.equal(r.person, undefined);
  assert.equal(r.estima, undefined);
  assert.ok(r.gesto, 'sem gesto');
  assert.ok(REACAO_GERAL[r.tom].fala.some((f) => r.fala.length > 0 && (f === r.fala || f.includes('{') || f.replace(/senhor/g, 'senhora') === r.fala)), r.fala);
});

test('a reação não mexe no sorteio do mundo e é sempre a mesma para as mesmas ordens', () => {
  const a = fresh(11), b = fresh(11);
  const da = until(a, (x) => !!x.person), db = until(b, (x) => !!x.person);
  assert.equal(da.id, db.id);
  issue(a, { decree: { verb: 'dispensar', dispatch: da.id }, publico: true });
  issue(b, { decree: { verb: 'dispensar', dispatch: db.id }, publico: true });
  assert.deepEqual(a.reacao, b.reacao);
  // fechar a reação de novo não consome o RNG
  const c = clone(a);
  c.resposta = { day: c.day, dispatch: da.id, kind: 'dispensar', peso: -5, antes: 0 };
  const rng = JSON.stringify(c.rng);
  fecharReacao(c);
  assert.equal(JSON.stringify(c.rng), rng);
});

test('a próxima ação apaga a reação antiga (a tela nunca mostra a reação errada)', () => {
  const w = fresh(4);
  const d = until(w, (x) => !!x.person);
  issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
  assert.ok(w.reacao);
  issue(w, { decree: { verb: 'taxar', prov: 'veyra', rate: 0.1 }, publico: true });
  assert.equal(w.reacao, undefined);
});

test('o tom segue o peso da resposta; quem estava ressentido e foi bem tratado sai surpreso', () => {
  assert.equal(tomDe(6), 'encantado');
  assert.equal(tomDe(4), 'grato');
  assert.equal(tomDe(-1), 'contido');
  assert.equal(tomDe(-2), 'magoado');
  assert.equal(tomDe(-5), 'furioso');
  assert.equal(tomDe(4, -6), 'surpreso');
  assert.equal(rotuloEstima(7, true), 'Grata');
  assert.equal(rotuloEstima(-8), 'Ressentido');
});

test('personagem criado na partida reage pelo mesmo caminho, com as falas que trouxer', () => {
  const w = fresh(2);
  const r = reagir(w, { nome: 'Joana Ferreira', papel: 'Moleira', face: 'campones', female: true, falas: { boa: ['Deus lhe pague!'], ma: ['Que vergonha.'] } }, -4, 'teste');
  assert.equal(r.tom, 'magoado');
  assert.equal(r.fala, 'Que vergonha.');
  assert.equal(r.gesto, undefined);
});

test('os rostos de reação são diferentes do rosto neutro e entre si', () => {
  const f = roleFace('Ulric Daskar', 'soldado', 0);
  const svgs = [undefined, 'alegre', 'bravo', 'triste', 'surpreso'].map((e) => pixelPortrait({ ...f, ...(e ? { expr: e as never } : {}) }, 2, 'cabeca'));
  assert.equal(new Set(svgs).size, svgs.length);
});

function validateErr(w: World, d: Dispatch) {
  const c = clone(w);
  return issue(c, { decree: primeira(d), publico: true, dispatch: d.id });
}
