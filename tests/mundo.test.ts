// Pedidos que nascem do estado do mundo (29/11/2026): a sala não esvazia no segundo ano. Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { mundoSpecs } from '../src/engine/systems/mundo';
import { disposition } from '../src/engine/systems/elenco';
import { weekDispatches } from '../src/engine/systems/triagem';
import { lowerHumor } from '../src/engine/systems/people';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
/** Põe o pedido do mundo na sala desta semana. */
function force(w: World, kind: string): Dispatch {
  const { severity: _s, ...spec } = mundoSpecs(w).find((x) => x.topic!.startsWith(`mundo:${kind}`))!;
  const d = { ...spec, id: `d:${spec.topic}:${w.day}`, day: w.day, expires: w.day + 25, answered: false, week: w.week.index } as Dispatch;
  for (const o of d.options) if ('dispatch' in o.decree) (o.decree as { dispatch: string }).dispatch = d.id;
  w.dispatches.push(d); w.week.received = [];
  return d;
}
const answer = (w: World, d: Dispatch, i: number) => assert.equal(issue(w, { decree: d.options[i].decree, publico: true, dispatch: d.id }), null, d.options[i].label);

test('os pedidos do mundo usam os números do momento e apontam a causa', () => {
  const w = fresh(4);
  for (const p of ['veyra', 'rhovan'] as const) w.provinces[p].strata.camponeses.humor = -40;
  w.provinces.rhovan.grievances.push({ id: 'x', label: 'O rei esqueceu os mortos de Ardan', weight: -9, decay: 0.1, strata: [] });
  w.provinces.altamar.price.grao = 1.9;
  w.provinces.rhovan.garrison.morale = 0.5;
  const specs = mundoSpecs(w);
  const humor = specs.find((s) => s.topic?.startsWith('mundo:humor'))!;
  const worst = (['veyra', 'rhovan'] as const).reduce((a, b) => (lowerHumor(w.provinces[a]) < lowerHumor(w.provinces[b]) ? a : b));
  assert.equal(humor.target, worst);
  if (worst === 'rhovan') assert.match(humor.text, /esqueceu os mortos de Ardan/);
  assert.match(specs.find((s) => s.topic === 'mundo:pao:altamar')!.text, /1,90 coroas/);
  const moral = specs.find((s) => s.topic === 'mundo:moral:rhovan')!;
  assert.equal(moral.person, 'ulric');
  assert.equal(moral.amount, Math.round((w.provinces.rhovan.garrison.soldiers * 0.4) / 100) * 100);
  for (const s of specs) assert.ok(!/undefined|NaN/.test(JSON.stringify(s)), s.topic);
});

test('cada resposta a um pedido do mundo mexe no mundo de verdade', () => {
  const base = fresh(4);
  base.provinces.rhovan.garrison.morale = 0.5;
  base.provinces.veyra.strata.camponeses.humor = -40;
  base.provinces.altamar.price.grao = 1.9;
  base.treasury.lastExpense = base.treasury.lastIncome + 5000;

  let w = clone(base); let d = force(w, 'moral');
  const coin = w.treasury.coin;
  answer(w, d, 0);
  assert.ok(w.provinces.rhovan.garrison.morale > 0.5);
  assert.equal(Math.round(w.treasury.coin), Math.round(coin - d.amount!), 'o prêmio custa o valor do cartão');

  w = clone(base); d = force(w, 'divida');
  const debt = w.treasury.debt, rate = w.treasury.interest;
  answer(w, d, 0);
  assert.ok(w.treasury.debt < debt && w.treasury.interest < rate);

  w = clone(base); d = force(w, 'pao');
  const preco = w.provinces.altamar.price.grao;
  answer(w, d, d.options.findIndex((o) => o.label.startsWith('Pedir aos mercadores')));
  assert.ok(w.provinces.altamar.price.grao < preco);

  w = clone(base); d = force(w, 'humor');
  answer(w, d, 0);
  assert.ok(w.provinces[d.target as 'veyra'].grievances.some((g) => g.id === 'arauto'));

  w = clone(base); d = force(w, 'contas');
  const c2 = w.treasury.coin;
  answer(w, d, 0);
  assert.ok(w.treasury.coin > c2 && disposition(w, 'otaviano') > disposition(base, 'otaviano'));
});

test('no segundo ano, a sala do trono quase nunca fica vazia', () => {
  for (const seed of [1, 4, 9]) {
    const w = fresh(seed);
    let empty = 0, k = 0;
    for (let i = 0; i < 728; i++) {
      if (w.day % 7 === 1) {
        const ws = weekDispatches(w);
        if (i >= 364 && !ws.length) empty++;
        for (const d of ws.slice(0, 2)) issue(w, { decree: d.options[(k++) % Math.min(2, d.options.length)].decree, publico: true, dispatch: d.id });
      }
      stepDay(w);
    }
    assert.ok(empty <= 16, `semente ${seed}: ${empty} de 52 semanas vazias no segundo ano`);
  }
});
