// Ambições do reinado (direção CONFIRMADA pelo Tales em 29/11/2026; números PROPOSTA). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { ambicaoAtual, ambicaoMensal } from '../src/engine/systems/ambicoes';
import { weekDispatches } from '../src/engine/systems/triagem';
import { disposition } from '../src/engine/systems/elenco';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
/** Joga até o escrivão aparecer na sala, dispensando o resto. */
function escrivao(w: World): Dispatch {
  for (let i = 0; i < 60; i++) {
    stepDay(w);
    const d = weekDispatches(w).find((x) => x.topic === 'ambicao');
    if (d) return d;
  }
  throw new Error('o escrivão não veio');
}
const choose = (w: World, d: Dispatch, id: string) =>
  assert.equal(issue(w, { decree: d.options.find((o) => o.decree.verb === 'gesto' && o.decree.gesture === `ambicao:${id}`)!.decree, publico: true, dispatch: d.id }), null);

test('o escrivão pergunta a ambição no começo do reinado, e a escolha entra na Crônica e na tela', () => {
  const w = fresh(4);
  const d = escrivao(w);
  assert.ok(w.day <= 30, `veio no dia ${w.day}`);
  assert.equal(d.options.length, 6, '5 ambições e "ainda não sei"');
  const bento = disposition(w, 'bento');
  choose(w, d, 'pao');
  assert.equal(w.ambition?.id, 'pao');
  assert.ok(w.chronicle.some((c) => c.title === 'A ambição do reinado: Pão em todas as mesas'));
  assert.ok(disposition(w, 'bento') > bento, 'quem gosta da escolha não reagiu');
  const a = ambicaoAtual(w)!;
  assert.equal(a.stage, 0);
  assert.match(a.goal, /25\.000 sacas/);
});

test('cumprir uma etapa no fim do mês avança, deixa Fio e agrada quem torce', () => {
  const w = fresh(4);
  choose(w, escrivao(w), 'pao');
  w.granary = 10000;
  ambicaoMensal(w);
  assert.equal(w.ambition!.stage, 0, 'avançou sem cumprir');
  w.granary = 26000;
  const isaura = disposition(w, 'isaura');
  ambicaoMensal(w);
  assert.equal(w.ambition!.stage, 1);
  assert.ok(w.factIndex['ambicao:pao:1'], 'sem Fio');
  assert.ok(w.chronicle.some((c) => c.title === 'Pão em todas as mesas (1 de 3)'));
  assert.ok(disposition(w, 'isaura') > isaura);
});

test('etapas de meses seguidos zeram a sequência quando falham', () => {
  const w = fresh(4);
  choose(w, escrivao(w), 'pao');
  w.ambition!.stage = 1; // seis meses sem pão caro
  for (const p of Object.values(w.provinces)) p.price.grao = 1;
  for (let i = 0; i < 5; i++) ambicaoMensal(w);
  assert.equal(w.ambition!.streak, 5);
  w.provinces.veyra.price.grao = 2;
  ambicaoMensal(w);
  assert.equal(w.ambition!.streak, 0, 'um mês de pão caro devia zerar');
  assert.equal(w.ambition!.stage, 1);
});

test('depois da terceira etapa, o escrivão volta com as ambições que faltam', () => {
  const w = fresh(4);
  choose(w, escrivao(w), 'divida');
  w.treasury.debt = 0;
  for (let i = 0; i < 3; i++) ambicaoMensal(w);
  assert.equal(w.ambition!.stage, 3);
  assert.deepEqual(w.ambition!.done, ['divida']);
  assert.equal(ambicaoAtual(w), null);
  const d = escrivao(w);
  assert.ok(!d.options.some((o) => o.decree.verb === 'gesto' && o.decree.gesture === 'ambicao:divida'), 'ofereceu de novo a que já cumpriu');
  assert.match(d.title, /o que vem agora/);
});

// bug achado ao revisar: com meta fixa de 900 mil, quem recusava o crédito da Liga (780 mil) cumpria a etapa 1 sem fazer nada
test('a meta da dívida é relativa à dívida do dia da escolha', () => {
  const w = fresh(4);
  w.treasury.debt = 780000;
  choose(w, escrivao(w), 'divida');
  ambicaoMensal(w);
  assert.equal(w.ambition!.stage, 0, 'cumpriu sem pagar nada');
  w.treasury.debt = 660000;
  ambicaoMensal(w);
  assert.equal(w.ambition!.stage, 1);
});
