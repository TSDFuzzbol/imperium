// Reação na hora nas crises e nas visitas dos forasteiros (PROPOSTA, 08/12/2026). Semente e dia sempre fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { crisesAbertas, crisesMensal, respostas } from '../src/engine/systems/crises';
import { disposition } from '../src/engine/systems/elenco';
import { estima, forasteiro } from '../src/engine/systems/forasteiros';
import { weekDispatches } from '../src/engine/systems/triagem';
import { REACAO_CRISE, REACAO_CRISE_DE_NOVO, REACAO_CRISE_TARDE } from '../src/data/crises';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
/** Fome nos de baixo (camponeses e artesãos), como a crise mede. */
const fome = (w: World, prov: 'dornhelm' | 'valtheris', h: number) => { w.provinces[prov].strata.camponeses.hunger = h; w.provinces[prov].strata.artesaos.hunger = h; };
const mes = (w: World) => { w.day += 30; crisesMensal(w); };
/** A fala dita bate com uma das falas da lista (sem o gesto entre parênteses, com a província no lugar). */
const veioDe = (xs: string[], fala: string, p: string) => xs.some((x) => x.replace(/^\([^)]*\)\s*/, '').replace(/\{p\}/g, p) === fala);
const criseEm = (w: World, prov: string) => crisesAbertas(w).find((c) => c.prov === prov)!;

test('crise: na primeira resposta, quem fala por ela reage na hora, com rosto, fala da crise e estima', () => {
  const w = fresh(3);
  w.provinces.veyra.strata.camponeses.hunger = 0.12; crisesMensal(w);
  const c = criseEm(w, 'veyra');
  const grao = respostas(w, c).find((o) => o.decree.verb === 'distribuir_grao')!;
  const antes = disposition(w, 'bento');
  assert.equal(issue(w, { decree: grao.decree, publico: true }), null);
  const r = w.reacao!;
  assert.ok(r, 'não houve reação');
  assert.equal(r.person, 'bento');
  assert.equal(r.nome, 'Bento Cardo');
  assert.ok(['grato', 'encantado'].includes(r.tom), r.tom);
  assert.ok(veioDe(REACAO_CRISE.grao, r.fala, 'Veyra'), r.fala);
  assert.equal(r.estima!.antes, antes);
  assert.ok(r.estima!.depois > antes, 'a estima não subiu');
  assert.equal(disposition(w, 'bento'), r.estima!.depois);
  assert.match(r.ordem ?? '', /chega ao destino/);
  // a segunda resposta: outra fala, sem somar estima de novo
  const isentar = respostas(w, c).find((o) => o.decree.verb === 'isentar')!;
  assert.equal(issue(w, { decree: isentar.decree, publico: true }), null);
  assert.ok(veioDe(REACAO_CRISE_DE_NOVO, w.reacao!.fala, 'Veyra'), w.reacao!.fala);
  assert.equal(w.reacao!.estima!.depois, w.reacao!.estima!.antes);
});

test('crise: a coroa só age depois de deixar piorar, e quem fala por ela estranha a demora', () => {
  const w = fresh(3);
  w.provinces.veyra.strata.camponeses.hunger = 0.04; crisesMensal(w); mes(w);
  w.provinces.veyra.strata.camponeses.hunger = 0.22; mes(w);
  const c = criseEm(w, 'veyra');
  assert.equal(c.etapa, 2);
  assert.ok(disposition(w, 'bento') < 0, 'Bento devia estar ressentido');
  assert.equal(issue(w, { decree: { verb: 'isentar', prov: 'veyra', months: 3 }, publico: true }), null);
  const r = w.reacao!;
  assert.ok(veioDe(REACAO_CRISE_TARDE, r.fala, 'Veyra'), r.fala);
  assert.ok(['contido', 'surpreso'].includes(r.tom), r.tom);
});

test('crise sem ninguém do elenco: a pessoa da província reage, sem barra de estima, e a província fica sabendo', () => {
  const w = fresh(3);
  fome(w, 'dornhelm', 0.12); crisesMensal(w);
  const c = criseEm(w, 'dornhelm');
  assert.ok(c);
  assert.equal(issue(w, { decree: { verb: 'isentar', prov: 'dornhelm', months: 3 }, publico: true }), null);
  const r = w.reacao!;
  assert.ok(r && !r.person && !r.estima);
  assert.equal(r.nome, 'Joana Ferraz');
  assert.ok(r.outros?.some((x) => x.includes('Dornhelm')));
});

test('crise: ações que não respondem a ela não fazem ninguém reagir; a praça vale para a crise da capital', () => {
  const w = fresh(3);
  w.provinces.veyra.strata.camponeses.hunger = 0.12; crisesMensal(w);
  assert.equal(issue(w, { decree: { verb: 'taxar', prov: 'veyra', rate: 0.1 }, publico: true }), null);
  assert.equal(w.reacao, undefined);
  assert.equal(issue(w, { decree: { verb: 'isentar', prov: 'caldris', months: 3 }, publico: true }), null);
  assert.equal(w.reacao, undefined);
  const v = fresh(3);
  fome(v, 'valtheris', 0.12); crisesMensal(v);
  const c = criseEm(v, 'valtheris');
  const praca = respostas(v, c).find((o) => o.decree.verb === 'agenda')!;
  assert.equal(issue(v, { decree: praca.decree, publico: true }), null);
  assert.equal(v.reacao?.person, 'brasia');
  assert.ok(veioDe(REACAO_CRISE.praca, v.reacao!.fala, 'Valtheris'), v.reacao!.fala);
});

test('crise: a reação é a mesma para as mesmas ordens e não mexe no sorteio do mundo', () => {
  const a = fresh(7), b = fresh(7);
  for (const w of [a, b]) { w.provinces.veyra.strata.camponeses.hunger = 0.12; crisesMensal(w); }
  const rngAntes = JSON.stringify(a.rng);
  for (const w of [a, b]) issue(w, { decree: { verb: 'isentar', prov: 'veyra', months: 3 }, publico: true });
  assert.deepEqual(a.reacao, b.reacao);
  assert.equal(JSON.stringify(a.rng), rngAntes);
});

function ateForasteiro(w: World, ok: (d: Dispatch) => boolean): Dispatch {
  for (let i = 0; i < 400; i++) {
    const d = weekDispatches(w).find((x) => x.topic?.startsWith('forasteiro:') && ok(x));
    if (d) return d;
    stepDay(w);
  }
  throw new Error('nenhum forasteiro chegou');
}

test('forasteiro: acolhido na chegada, reage com o próprio nome, o ofício e a estima de antes e de depois', () => {
  const w = fresh(5);
  const d = ateForasteiro(w, (x) => x.topic!.endsWith(':chegada'));
  const f = forasteiro(w, d.target!)!;
  const antes = estima(f);
  const op = d.options[0];
  assert.equal(issue(w, { decree: { ...op.decree, dispatch: d.id } as never, publico: true, dispatch: d.id }), null);
  const r = w.reacao!;
  assert.equal(r.nome, f.nome);
  assert.ok(!r.papel.includes(f.nome), `papel repete o nome: ${r.papel}`);
  assert.equal(r.female, f.fem);
  assert.deepEqual([r.estima!.antes, r.estima!.depois], [antes, estima(f)]);
  assert.ok(r.estima!.depois > antes);
  assert.ok(['grato', 'encantado'].includes(r.tom), r.tom);
  assert.ok(!/\{|\}|undefined/.test(r.fala + (r.gesto ?? '')), r.fala);
});

test('forasteiro: mandado embora na chegada, sai magoado e a tela diz que pegou a estrada', () => {
  const w = fresh(5);
  const d = ateForasteiro(w, (x) => x.topic!.endsWith(':chegada'));
  const f = forasteiro(w, d.target!)!;
  const op = d.options.find((o) => o.label.startsWith('Agradecer'))!;
  assert.equal(issue(w, { decree: { ...op.decree, dispatch: d.id } as never, publico: true, dispatch: d.id }), null);
  const r = w.reacao!;
  assert.ok(['magoado', 'contido'].includes(r.tom), r.tom);
  assert.ok(r.estima!.depois < r.estima!.antes);
  assert.ok(r.outros?.some((x) => x.includes(f.nome.split(' ')[0]) && x.includes('estrada')), JSON.stringify(r.outros));
});
