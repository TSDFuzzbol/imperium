// A fome do 2º ano (docs/systems/fome.md, 08/12/2026). Pedido CONFIRMADO pelo Tales: a revolta só vem do que o
// rei fez ou deixou de fazer, e dá sinais antes. Números e textos PROPOSTA. Sementes e dias fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { makeDispatches } from '../src/engine/reports';
import { abandono, crisesAbertas, crisesMensal, respostas } from '../src/engine/systems/crises';
import { demography, unrest } from '../src/engine/systems/people';
import { newCycle } from '../src/engine/systems/economy';
import { PROVS } from '../src/engine/types';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };

/** Rhovan em motins há meses, com o povo a -80 e quase tudo isso vindo da fome. */
function famintos(w: World) {
  const p = w.provinces.rhovan;
  p.unrest = 'motins'; p.unrestMonths = 4;
  p.strata.camponeses.humor = -80; p.strata.artesaos.humor = -80;
  p.miseria = -70;
  p.strata.camponeses.hunger = 0.25;
  // a crise de fome já está aberta há três meses
  w.crises = [];
  crisesMensal(w);
  w.day += 90;
  const c = crisesAbertas(w).find((x) => x.prov === 'rhovan' && x.tipo === 'fome')!;
  w.crises = [c];
  return p;
}

test('fome com a coroa respondendo dá motins, não revolta', () => {
  const w = fresh(3);
  const p = famintos(w);
  w.log.push({ day: w.day - 20, decree: { verb: 'isentar', prov: 'rhovan', months: 3 }, publico: true });
  assert.equal(abandono(w, 'rhovan'), undefined);
  unrest(w);
  assert.equal(p.unrest, 'motins');
  const f = w.facts[w.factIndex['inquietacao:rhovan']];
  assert.ok(f.factors.some((x) => /não pesam contra o rei enquanto a coroa responde/.test(x.label)), 'o Fio não diz por que não houve revolta');
});

test('fome largada há dois meses vira revolta, e o Fio diz que a coroa abandonou a província', () => {
  const w = fresh(3);
  const p = famintos(w);
  assert.ok(abandono(w, 'rhovan'));
  unrest(w);
  assert.equal(p.unrest, 'revolta');
  const f = w.facts[w.factIndex['inquietacao:rhovan']];
  assert.ok(f.factors.some((x) => /A coroa abandonou Rhovan/.test(x.label) && x.ref), 'o Fio não liga a revolta à crise sem resposta');
  assert.ok(w.chronicle.some((c) => c.title === 'Rhovan em revolta' && /deixou sozinhos/.test(c.text)));
});

test('a saída: a coroa volta a agir e a revolta de fome esfria para motins', () => {
  const w = fresh(3);
  const p = famintos(w);
  unrest(w);
  assert.equal(p.unrest, 'revolta');
  const c = crisesAbertas(w)[0];
  const r = respostas(w, c).find((x) => x.decree.verb === 'isentar')!;
  assert.equal(issue(w, { decree: r.decree, publico: true }), null);
  unrest(w);
  assert.equal(p.unrest, 'motins');
});

test('o que a própria coroa fez ainda pode levar à revolta, com ou sem fome', () => {
  const w = fresh(3);
  const p = famintos(w);
  w.log.push({ day: w.day - 20, decree: { verb: 'isentar', prov: 'rhovan', months: 3 }, publico: true });
  p.miseria = -5; // quase nada vem da fome: o povo está contra o rei por outra coisa
  unrest(w);
  assert.equal(p.unrest, 'revolta');
});

test('o luto pelos mortos de fome pesa, mas não soma sem fim', () => {
  const w = fresh(3);
  const p = w.provinces.esteren;
  for (const s of ['camponeses', 'artesaos'] as const) p.strata[s].hunger = 0.9;
  for (let i = 0; i < 6; i++) demography(w, newCycle(w));
  const luto = p.grievances.find((g) => g.id === 'mortosfome')!;
  assert.ok(luto.natural);
  assert.ok(luto.weight >= -25 && luto.weight < -10, `luto em ${luto.weight}`);
});

test('o primeiro sinal: o pão sobe antes de faltar, e alguém vem contar antes da colheita', () => {
  const w = fresh(7);
  while (w.day < 400) stepDay(w); // fevereiro de 1428, antes da colheita
  for (const id of PROVS) w.provinces[id].price.grao = 1.1;
  w.provinces.dornhelm.price.grao = 2.2;
  w.dispatches = w.dispatches.filter((d) => d.topic !== 'carestia');
  if (w.topicRest) delete w.topicRest.carestia; // nesta semente o primeiro aviso já veio em março
  w.crises = [];
  makeDispatches(w);
  const d = w.dispatches.find((x) => x.topic === 'carestia');
  assert.ok(d, 'ninguém veio avisar do pão caro');
  assert.equal(d!.prov, 'dornhelm');
  assert.match(d!.text, /não chega até a colheita/);
  // imersão (ADR-0017): as opções não contam antes o que vai acontecer
  for (const o of d!.options) assert.doesNotMatch(o.label, /[▲▼]|revolta|humor|%/);
});

test('com a colheita de hoje, um reino deixado parado não se revolta inteiro de fome no 2º ano', () => {
  // Parado, o rei não responde a nada: a fome largada pode custar províncias (é o abandono), mas nunca o reino inteiro
  // (antes: 7 e 8 de 8 nas sementes 7 e 11), e toda revolta com fome tem que vir de uma crise largada.
  for (const seed of [3, 7, 11]) {
    const w = fresh(seed);
    let pior = 0;
    for (let d = 0; d < 2 * 360; d++) {
      stepDay(w);
      if (d % 30 !== 29) continue;
      pior = Math.max(pior, PROVS.filter((id) => w.provinces[id].unrest === 'revolta').length);
      for (const id of PROVS) {
        const p = w.provinces[id];
        if (p.unrest === 'revolta' && p.strata.camponeses.hunger > 0.1) assert.ok(abandono(w, id), `semente ${seed}, ${id}: revolta de fome sem abandono`);
      }
    }
    assert.ok(pior <= 4, `semente ${seed}: ${pior} províncias em revolta no pior mês`);
  }
});

test('responder às crises de fome evita a revolta de fome (semente 7, a do ano ruim)', () => {
  const w = fresh(7);
  const feito = new Set<string>();
  let fomeRevolta = 0;
  for (let d = 0; d < 2 * 360; d++) {
    stepDay(w);
    for (const c of crisesAbertas(w)) {
      const k = `${c.id}:${c.etapa}:${Math.floor((w.day - c.desde) / 60)}`;
      if (feito.has(k)) continue; feito.add(k);
      for (const r of respostas(w, c)) if (!issue(w, { decree: r.decree, publico: true })) break;
    }
    for (const id of PROVS) if (w.provinces[id].unrest === 'revolta' && w.provinces[id].strata.camponeses.hunger > 0.1 && !abandono(w, id)) fomeRevolta++;
  }
  assert.equal(fomeRevolta, 0);
});
