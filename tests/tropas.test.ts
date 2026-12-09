// Tropas à vista na Sala de guerra (src/ui/tropas.ts): o rei vê as guarnições e só a estimativa do rival.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { rivalOf } from '../src/engine/systems/karsk';
import { aCaminho, faixaDoRival, linhaFronteira, tropasCard } from '../src/ui/tropas';
import { PROVS } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };

test('a faixa do rival vem da estimativa do comandante, não do número verdadeiro', () => {
  const w = fresh(7);
  for (let d = 0; d < 90; d++) stepDay(w);
  const [a, b] = faixaDoRival(w);
  assert.ok(a <= w.karsk.estimate && w.karsk.estimate <= b, 'a estimativa cabe na faixa');
  w.karsk.troops = 999_999; // mexer no número verdadeiro não muda o que o rei vê
  assert.deepEqual(faixaDoRival(w), [a, b]);
  assert.ok(a % 500 === 0 && b % 500 === 0);
});

test('o cartão mostra todas as guarnições, o rival e os soldados que marcham', () => {
  const w = fresh(11);
  const rv = rivalOf(w);
  const de = PROVS.find((id) => id !== rv.border && w.provinces[id].garrison.soldiers > 400)!;
  const err = issue(w, { decree: { verb: 'enviar_tropas', from: de, to: rv.border, qty: 300 }, publico: false });
  assert.equal(err ?? null, null);
  assert.equal(aCaminho(w)[rv.border], 300);
  const html = tropasCard(w);
  for (const id of PROVS) assert.ok(html.includes(`data-v="${id}"`), id);
  assert.ok(html.includes(rv.name));
  assert.ok(html.includes('+300 a caminho'));
  assert.ok(!html.includes(String(Math.round(w.karsk.troops))), 'o número verdadeiro do rival não aparece');
  assert.ok(linhaFronteira(w, rv.border));
  assert.equal(linhaFronteira(w, de), null);
});
