// Petições do povo e 5 lugares por semana (pedido do Tales, 29/11/2026). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { SLOTS, weekDispatches } from '../src/engine/systems/triagem';
import { lowerHumor } from '../src/engine/systems/people';
import type { ProvId, World } from '../src/engine/types';
import { PETICOES } from '../src/data/peticoes';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
function playYear(w: World, days = 365) {
  const sizes: number[] = [];
  let k = 0;
  for (let i = 0; i < days; i++) {
    if (w.day % 7 === 1) {
      const ds = weekDispatches(w);
      if (w.day > 7) sizes.push(ds.length);
      for (const d of ds.slice(0, SLOTS)) issue(w, { decree: d.options[(k++) % Math.min(2, d.options.length)].decree, publico: true, dispatch: d.id });
    }
    stepDay(w);
  }
  return sizes;
}

test('com 5 lugares, quase toda semana tem mais gente do que cabe, inclusive no segundo ano', () => {
  for (const seed of [3, 7, 11]) {
    const sizes = playYear(fresh(seed), 730);
    const cheia = sizes.filter((n) => n > SLOTS).length / sizes.length;
    assert.ok(cheia >= 0.9, `semente ${seed}: só ${Math.round(cheia * 100)}% das semanas com escolha`);
  }
});

test('responder uma petição muda o humor da província e deixa Fio', () => {
  const w = fresh(4);
  let d;
  for (let i = 0; i < 45 && !d; i++) {
    stepDay(w);
    d = weekDispatches(w).find((x) => x.topic?.startsWith('peticao:') && x.options.length > 1);
    // abre espaço dispensando o resto, para a petição chegar à sala
    if (!d) for (const x of weekDispatches(w)) issue(w, { decree: { verb: 'dispensar', dispatch: x.id }, publico: true });
  }
  assert.ok(d, 'nenhuma petição chegou em 45 dias');
  const prov = d.target as ProvId;
  const tpl = d.topic!.split(':')[1];
  const a = structuredClone(w), b = structuredClone(w);
  const yes = a.dispatches.find((x) => x.id === d!.id)!, no = b.dispatches.find((x) => x.id === d!.id)!;
  // a opção de que o povo mais gosta contra a de que menos gosta, pelos dados
  const opts = PETICOES.find((p) => p.id === tpl)!.options;
  const best = opts.reduce((m, o, i) => (o.povo > opts[m].povo ? i : m), 0);
  const worst = opts.reduce((m, o, i) => (o.povo < opts[m].povo ? i : m), 0);
  const pickOpt = (x: typeof yes, i: number) => x.options.find((o) => o.decree.verb === 'gesto' && o.decree.gesture === `peticao:${tpl}:${i}`)!.decree;
  assert.equal(issue(a, { decree: pickOpt(yes, best), publico: true, dispatch: yes.id }), null);
  assert.equal(issue(b, { decree: pickOpt(no, worst), publico: true, dispatch: no.id }), null);
  const mem = (w: World) => w.provinces[prov].grievances.find((g) => g.id === `peticao:${tpl}`)?.weight ?? 0;
  assert.ok(mem(a) > mem(b), `generosa ${mem(a)} x dura ${mem(b)}`);
  assert.ok(lowerHumor(a.provinces[prov]) >= lowerHumor(b.provinces[prov]));
  assert.ok(a.factIndex[`peticao:${tpl}:${prov}`], 'sem Fio');
});

test('as petições não mexem no sorteio do mundo e repetem com a mesma semente', () => {
  const run = () => { const w = fresh(12); playYear(w, 120); return JSON.stringify([w.rng, w.dispatches.filter((d) => d.topic?.startsWith('peticao:')).map((d) => [d.topic, d.title])]); };
  assert.equal(run(), run());
});
