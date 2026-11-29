// "Enquanto você estava fora" (PR 4 do pedido "gente com memória", 29/11/2026). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { markSession, recap } from '../src/engine/systems/recap';
import { weekDispatches } from '../src/engine/systems/triagem';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
/** Joga n dias respondendo os dois primeiros da semana, sempre a primeira opção. */
function play(w: World, days: number) {
  for (let i = 0; i < days; i++) {
    if (w.day % 7 === 1) for (const d of weekDispatches(w).slice(0, 2)) issue(w, { decree: d.options[0].decree, publico: true, dispatch: d.id });
    stepDay(w);
  }
}

test('ao voltar, até 3 pessoas com rosto, cada uma ligada à decisão que mudou o que sentem', () => {
  for (const seed of [1, 4, 9]) {
    const w = fresh(seed);
    play(w, 60);
    const r = recap(w);
    assert.ok(r.length >= 1 && r.length <= 3, `semente ${seed}: ${r.length} itens`);
    for (const it of r) {
      assert.ok(it.person && it.text && it.cause, JSON.stringify(it));
      assert.ok(w.people[it.person].memory.some((m) => m.label === it.cause), 'a causa é uma lembrança real da pessoa');
      assert.ok(!/undefined|NaN|\{/.test(it.text), it.text);
    }
    const deltas = r.map((x) => Math.abs(x.delta));
    assert.deepEqual(deltas, [...deltas].sort((a, b) => b - a), 'mais forte primeiro');
  }
});

test('o resumo só conta o que mudou depois da última abertura', () => {
  const w = fresh(4);
  play(w, 60);
  markSession(w);
  assert.deepEqual(recap(w), [], 'acabou de abrir: nada a contar');
  play(w, 3);
  assert.deepEqual(recap(w), [], 'menos de uma semana: nada a contar');
  const mark = w.recapMark!.day;
  play(w, 40);
  for (const it of recap(w)) assert.ok(it.causeDay >= mark, `causa antiga demais: ${it.cause} (dia ${it.causeDay})`);
});

test('o resumo só lê o mundo e é determinístico', () => {
  const w = fresh(9);
  play(w, 50);
  const before = JSON.stringify(w);
  const a = JSON.stringify(recap(w));
  assert.equal(JSON.stringify(w), before, 'recap mudou o mundo');
  assert.equal(JSON.stringify(recap(w)), a);
});

test('rainha: o resumo trata por "a senhora"', () => {
  const w = createWorld(4, { ...createWorld(4).sovereign, title: 'rainha' }); bootstrap(w);
  play(w, 60);
  for (const it of recap(w)) assert.ok(!/\bo senhor\b/.test(it.text), it.text);
});

test('save sem a marca (anterior a este PR) mostra o resumo desde a coroação, sem quebrar', () => {
  const w = fresh(1);
  play(w, 30);
  delete w.recapMark;
  assert.ok(Array.isArray(recap(w)));
  stepDays(w, 10);
});
