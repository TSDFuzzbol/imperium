// Dilemas de verdade (pedido do Tales, 03/12/2026: "sinto que as escolhas n mudam nada").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { ecos } from '../src/engine/systems/ecos';
import { oOutroLado, previa, rivaisDe } from '../src/engine/systems/dilemas';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const pedidoDa = (g: Dispatch['group'], extra: Partial<Dispatch> = {}): Dispatch => ({
  id: 'd:teste', topic: 'teste', day: 0, expires: 30, who: 'Teste', face: 'mercador', group: g, title: 'Um pedido', text: '', urgent: false, answered: false,
  options: [{ label: 'Sim', decree: { verb: 'esperar', dispatch: 'd:teste' }, mem: { label: 'Você disse sim', weight: 6 } }], ...extra,
});
const mem = (w: World, g: string, id: string) => w.groups[g].memory.find((m) => m.id === id)?.weight ?? 0;

test('dizer sim a um grupo desagrada o rival dele; dizer não agrada um pouco; a mágoa tem teto', () => {
  const w = fresh(2);
  const d = pedidoDa('liga');
  oOutroLado(w, d, { label: 'Você aceitou o pedido da Liga', weight: 6 }, 'opcao0');
  assert.ok(rivaisDe('liga').some((r) => r.g === 'igreja'));
  assert.ok(mem(w, 'igreja', 'rival:liga') < 0, 'a Ordem não ligou para o sim à Liga');
  for (let i = 0; i < 20; i++) oOutroLado(w, d, { label: 'De novo', weight: 8 }, 'opcao0');
  assert.ok(mem(w, 'igreja', 'rival:liga') >= -18, 'a mágoa do rival passou do teto');
  const w2 = fresh(2);
  oOutroLado(w2, d, { label: 'Você recusou a Liga', weight: -5 }, 'opcao1');
  assert.ok(mem(w2, 'igreja', 'rival:liga') > 0, 'a Ordem não gostou do não à Liga');
  // povo e casa da mesma terra ficam em lados opostos
  assert.ok(rivaisDe('povo:veyra').some((r) => r.g === 'casa:deveyr'));
  assert.ok(rivaisDe('casa:deveyr').some((r) => r.g === 'povo:veyra'));
});

test('cada opção mostra antes quem ganha e quem perde', () => {
  const w = fresh(3);
  const d = pedidoDa('liga');
  const p = previa(w, d, d.options[0]);
  assert.ok(p.ganha.includes('Liga'), `ganha: ${p.ganha}`);
  assert.ok(p.perde.includes('Ordem') || p.perde.includes('Casa Merrow'), `perde: ${p.perde}`);
  // nos cartões de verdade da primeira semana, algum mostra os dois lados
  const cards = weekDispatches(w);
  assert.ok(cards.some((c) => c.options.some((o) => { const x = previa(w, c, o); return x.ganha.length && x.perde.length; })), 'nenhum cartão tem dilema visível');
});

test('um favor grande pode trazer o outro lado para cobrar a parte dele; pagar ou não pagar muda o grupo e o cofre', () => {
  let viu = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const w = fresh(seed);
    for (let i = 0; i < 6; i++) oOutroLado(w, pedidoDa('liga', { topic: `t${i}` }), { label: 'Você deu tudo à Liga', weight: 8 }, 'opcao0');
    const cs = ecos(w).cobrancas ?? [];
    if (!cs.length) continue;
    stepDays(w, cs[0].dia - w.day + 8);
    const d = w.dispatches.find((x) => x.topic?.startsWith('cobra:') && !x.answered);
    if (!d) continue;
    viu++;
    assert.ok(d.eco && /Liga/.test(d.text), 'a cobrança não diz o porquê');
    d.week = w.week.index;
    const antes = w.treasury.coin;
    const g = d.group!;
    const pagar = seed % 2 === 0;
    assert.equal(issue(w, { decree: d.options[pagar ? 0 : 1].decree, publico: true, dispatch: d.id }), null);
    if (pagar) {
      assert.ok(Math.abs(antes - w.treasury.coin - d.amount!) < 1, 'pagar não saiu do cofre');
      assert.ok(mem(w, g, `cobra:${g}`) > 0);
    } else assert.ok(mem(w, g, `cobra:${g}`) < 0, 'dizer não não magoou');
  }
  assert.ok(viu >= 2, `só ${viu} de 6 partidas tiveram cobrança`);
});

test('gratidão tem teto: favores demais já não impressionam (e o Fio diz isso)', () => {
  const w = fresh(5);
  for (let i = 0; i < 12; i++) w.groups.liga.memory.push({ id: `favor:${i}`, label: 'Mais um favor', weight: 8, decay: 0.01, strata: [] });
  stepDays(w, 31);
  const f = w.facts[w.factIndex['grupo:liga']];
  assert.ok(f.factors.some((x) => x.label === 'Favores demais já não impressionam'), 'o Fio não mostra o teto');
  assert.ok(w.groups.liga.acceptance < 80, `a Liga foi a ${w.groups.liga.acceptance} só com favores`);
});

test('as cobranças são determinísticas e sobrevivem ao salvamento', () => {
  const run = (w: World, dias: number) => {
    for (let i = 0; i < dias; i++) {
      for (let k = 0; k < 20; k++) { const d = weekDispatches(w)[0]; if (!d) break; if (issue(w, { decree: d.options[0].decree, publico: true, dispatch: d.id })) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true }); }
      stepDay(w);
    }
  };
  const a = fresh(8), b = fresh(8);
  run(a, 160); run(b, 80);
  const c = JSON.parse(JSON.stringify(b)) as World; run(c, 80);
  assert.deepEqual(c.ecos, a.ecos);
  assert.equal(JSON.stringify(c.groups), JSON.stringify(a.groups)); // pelo JSON: o save não guarda campos undefined
});
