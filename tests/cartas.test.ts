// As cartas do rei antigo em doses (PR 5 do pedido "gente com memória", 29/11/2026). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { cartasLidas } from '../src/engine/systems/cartas';
import { knows, SECRET_OTAVIANO } from '../src/engine/systems/elenco';
import { SLOTS, weekDispatches } from '../src/engine/systems/triagem';
import { CARTAS } from '../src/data/cartas';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
/** Joga respondendo: a carta sempre é aberta; o resto, a primeira opção. */
function play(w: World, days: number, openLetters = true) {
  const seen: { n: number; day: number }[] = [];
  for (let i = 0; i < days; i++) {
    if (w.day % 7 === 1) {
      // a carta entra primeiro (quem joga abre a carta); o resto, até encher os lugares da semana
      const week = weekDispatches(w);
      for (const d of [...week.filter((x) => x.topic?.startsWith('carta:')), ...week.filter((x) => !x.topic?.startsWith('carta:'))].slice(0, SLOTS)) {
        const isCarta = d.topic?.startsWith('carta:');
        if (isCarta) seen.push({ n: Number(d.topic!.split(':')[1]), day: w.day });
        const o = isCarta && !openLetters ? d.options[1] : d.options[0];
        issue(w, { decree: o.decree, publico: true, dispatch: d.id });
      }
    }
    stepDay(w);
  }
  return seen;
}

test('as quatro cartas chegam uma por vez, em ordem, só depois da anterior lida e do tempo certo', () => {
  for (const seed of [1, 4, 9]) {
    const w = fresh(seed);
    const seen = play(w, 360);
    assert.equal(cartasLidas(w), 4, `semente ${seed}: leu ${cartasLidas(w)}`);
    assert.deepEqual(seen.map((s) => s.n), [1, 2, 3, 4], JSON.stringify(seen));
    for (const s of seen) assert.ok(s.day >= CARTAS[s.n - 1].minDay, `carta ${s.n} no dia ${s.day}`);
    assert.equal(w.chronicle.filter((c) => c.title.startsWith('Carta de Teodoro III')).length, 4);
  }
});

test('quem guarda a carta sem abrir não recebe a próxima', () => {
  const w = fresh(4);
  play(w, 360, false);
  assert.equal(cartasLidas(w), 0);
  assert.ok(!w.dispatches.some((d) => d.topic === 'carta:2'));
});

test('a terceira carta conta o segredo do tesoureiro e libera a cobrança', () => {
  const w = fresh(9);
  for (let i = 0; i < 400 && cartasLidas(w) < 3; i++) play(w, 1);
  assert.equal(cartasLidas(w), 3);
  assert.ok(knows(w, SECRET_OTAVIANO));
});

test('as cartas são determinísticas', () => {
  const run = () => { const w = fresh(12); play(w, 300); return JSON.stringify(w.chronicle.filter((c) => c.title.startsWith('Carta'))); };
  assert.equal(run(), run());
});

// CONFIRMADO pelo Tales (29/11/2026): não há segredo; Teodoro escolheu o soberano porque gostava dele
test('a última carta dá o motivo verdadeiro: ele gostava de você, com a lembrança do laço escolhido', () => {
  const w = fresh(9);
  w.sovereign.laco = 'cuidado';
  for (let i = 0; i < 500 && cartasLidas(w) < 4; i++) play(w, 1);
  const ultima = w.chronicle.find((c) => c.title.startsWith('Carta de Teodoro III (4'))!;
  assert.match(ultima.text, /era de você que eu gostava/);
  assert.match(ultima.text, /trazia a água/);
  assert.doesNotMatch(ultima.text, /\{laco\}/);
  for (const c of CARTAS) assert.doesNotMatch(c.text, /veneno|envenen|vinho|minha morte/i, `carta ${c.n} ainda fala de conspiração`);
});
