// Pedidos pessoais do elenco (29/11/2026): a sala do trono não fica vazia. Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { disposition, GESTURES } from '../src/engine/systems/elenco';
import { weekDispatches } from '../src/engine/systems/triagem';
import { PEDIDOS } from '../src/data/pedidos';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
/** Põe o pedido na sala desta semana, como se tivesse chegado agora. */
function force(w: World, id: string): Dispatch {
  const p = PEDIDOS.find((x) => x.id === id)!;
  const d: Dispatch = {
    id: `d:pedido:${p.id}:${w.day}`, topic: `pedido:${p.id}`, day: w.day, expires: w.day + 25, answered: false, week: w.week.index,
    who: p.who, person: p.person, face: 'nobre', prov: p.prov, group: p.group, urgent: false, title: p.title, text: p.text,
    options: p.options.map((o, i) => ({ label: o.label, decree: { verb: 'gesto', dispatch: '', gesture: `pedido:${p.id}:${i}` } })),
  };
  for (const o of d.options) if (o.decree.verb === 'gesto') o.decree.dispatch = d.id;
  w.dispatches.push(d); w.week.received = [];
  return d;
}

test('todo pedido tem texto, cargo e pelo menos duas respostas, cada uma com gesto registrado', () => {
  const ids = new Set<string>();
  for (const p of PEDIDOS) {
    assert.ok(!ids.has(p.id), `pedido repetido: ${p.id}`); ids.add(p.id);
    assert.ok(p.title && p.text && p.who && p.options.length >= 2, p.id);
    p.options.forEach((o, i) => assert.ok(GESTURES[`pedido:${p.id}:${i}`], `${p.id}:${i}`));
    assert.ok(!/undefined|NaN/.test(JSON.stringify(p)), p.id);
  }
});

test('cada resposta de pedido mexe em algo além da memória de quem pediu, ou na memória dela com peso', () => {
  for (const p of PEDIDOS) {
    const base = fresh(4);
    base.treasury.coin = 50000;
    p.options.forEach((o, i) => {
      const w = clone(base);
      const d = force(w, p.id);
      const before = disposition(w, p.person);
      assert.equal(issue(w, { decree: d.options[i].decree, publico: true, dispatch: d.id }), null, `${p.id}:${i}`);
      assert.notEqual(disposition(w, p.person), before, `${p.id}:${i} não mudou nada em ${p.person}`);
      if (o.cost) assert.equal(Math.round(w.treasury.coin), Math.round(50000 - o.cost + (o.gain ?? 0)), `${p.id}:${i} custo`);
    });
  }
});

test('com os pedidos pessoais, a sala do trono quase nunca fica vazia no primeiro semestre', () => {
  for (const seed of [1, 4, 9]) {
    const w = fresh(seed);
    let empty = 0, k = 0;
    for (let i = 0; i < 182; i++) {
      if (w.day % 7 === 1) {
        const ws = weekDispatches(w);
        if (!ws.length) empty++;
        for (const d of ws.slice(0, 2)) issue(w, { decree: d.options[(k++) % Math.min(2, d.options.length)].decree, publico: true, dispatch: d.id });
      }
      stepDay(w);
    }
    assert.ok(empty <= 6, `semente ${seed}: ${empty} de 26 semanas vazias`);
  }
});

test('pedido atendido não volta (o farol consertado fica consertado); recusado volta a ser pedido', () => {
  const run = (choice: number) => {
    const w = fresh(4);
    const d = force(w, 'teseu:farol');
    assert.equal(issue(w, { decree: d.options[choice].decree, publico: true, dispatch: d.id }), null);
    const back = new Set<string>(); let k = 0;
    for (let i = 0; i < 400; i++) {
      if (w.day % 7 === 1) for (const x of weekDispatches(w).slice(0, 2)) if (x.topic !== 'pedido:teseu:farol') issue(w, { decree: x.options[(k++) % Math.min(2, x.options.length)].decree, publico: true, dispatch: x.id });
      stepDay(w);
      for (const x of w.dispatches) if (x.topic === 'pedido:teseu:farol' && x.id !== d.id) back.add(x.id);
    }
    return back.size;
  };
  assert.equal(run(0), 0, 'o farol voltou depois de consertado');
  assert.ok(run(1) >= 1, 'quem ouviu "não" não pediu de novo');
});

test('visita de retribuição só vem de quem gosta muito do soberano', () => {
  const w = fresh(4);
  for (let i = 0; i < 200; i++) {
    stepDay(w);
    const v = w.dispatches.find((x) => x.topic === 'pedido:ulric:retribui' && !x.answered && w.day - x.day <= 1);
    if (v) assert.ok(disposition(w, 'ulric') >= 6, `Ulric veio retribuir com estima ${disposition(w, 'ulric')}`);
  }
  // força a estima: agora ele aparece
  const g = fresh(4);
  g.people.ulric.memory = [{ id: 'x', day: 0, label: 'Você pagou', weight: 15 }];
  for (const d of g.dispatches) if (d.person === 'ulric') d.answered = true;
  let came = false;
  for (let i = 0; i < 120 && !came; i++) { stepDay(g); came = g.dispatches.some((x) => x.topic === 'pedido:ulric:retribui'); }
  assert.ok(came, 'Ulric, com estima alta, nunca veio retribuir');
});

test('quem vai embora não pede mais nada; as cartas da Brásia passam para a Muda', () => {
  const w = fresh(4);
  const d = force(w, 'brasia:queixa');
  assert.equal(issue(w, { decree: d.options[1].decree, publico: true, dispatch: d.id }), null); // deixar que vá
  let k = 0;
  const seen = new Set<string>();
  for (let i = 0; i < 400; i++) {
    if (w.day % 7 === 1) for (const x of weekDispatches(w).slice(0, 2)) issue(w, { decree: x.options[(k++) % Math.min(2, x.options.length)].decree, publico: true, dispatch: x.id });
    stepDay(w);
    for (const x of w.dispatches) if (x.day > d.day) seen.add(`${x.topic}|${x.person ?? ''}`);
  }
  assert.ok(![...seen].some((s) => s.endsWith('|brasia')), [...seen].filter((s) => s.endsWith('|brasia')).join(', '));
  assert.ok([...seen].some((s) => s.startsWith('carta:') && s.endsWith('|rosalva')), 'a Muda não trouxe carta nenhuma');
});

test('o "Lembra" do cartão é a lembrança com que a pessoa chegou, mesmo se outra lembrança entrar depois', () => {
  const w = fresh(4);
  for (let i = 0; i < 60; i++) stepDay(w);
  const d = w.dispatches.find((x) => !x.answered && x.person && x.memo)!;
  assert.ok(d, 'nenhum cartão com lembrança');
  const before = JSON.stringify(d.memo);
  w.people[d.person!].memory.push({ id: 'nova', day: w.day, label: 'Outra coisa', weight: -15 });
  assert.equal(JSON.stringify(d.memo), before);
});
