// O rival sorteado por partida (CONFIRMADO pelo Tales em 29/11/2026). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, rivalForSeed } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { rivalOf } from '../src/engine/systems/karsk';
import { RIVAIS, RIVAL_IDS } from '../src/data/rivais';
import { PROV_DATA } from '../src/data/eldoria';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const seedFor = (id: string) => { for (let s = 1; s < 500; s++) if (rivalForSeed(s) === id) return s; throw new Error(id); };

test('os cinco vizinhos com fronteira podem ser o rival, e a mesma semente dá sempre o mesmo', () => {
  const seen = new Set<string>();
  for (let s = 1; s <= 60; s++) seen.add(rivalForSeed(s));
  assert.deepEqual([...seen].sort(), [...RIVAL_IDS].sort());
  assert.equal(createWorld(77).rival, createWorld(77).rival);
  // a fronteira de cada rival bate com o mapa das províncias
  for (const id of RIVAL_IDS) assert.equal(PROV_DATA[RIVAIS[id].border].foreign, RIVAIS[id].name, id);
});

test('save antigo, sem o campo, continua com Karsk', () => {
  const w = fresh(4);
  delete (w as Partial<World>).rival;
  assert.equal(rivalOf(w).id, 'karsk');
});

test('o rival ataca a província de fronteira dele, e a Crônica diz o nome certo', () => {
  const w = fresh(seedFor('mordane'));
  assert.ok(w.chronicle.some((c) => c.title.includes('Mordane')), 'a primeira página não apresenta o rival');
  // fronteira fraca e rival agressivo: a incursão vem
  const g = w.provinces.dornhelm.garrison;
  g.soldiers = 300; g.morale = 0.3;
  w.karsk.aggression = 0.95; w.karsk.troops = 20000;
  for (let i = 0; i < 400 && !w.factIndex.incursao; i++) stepDay(w);
  const f = w.facts[w.factIndex.incursao];
  assert.ok(f, 'nenhuma incursão em 400 dias');
  assert.match(f.label, /Mordane/);
  const raid = w.chronicle.find((c) => c.kind === 'guerra' && c.fact === f.id)!;
  assert.equal(raid.prov, 'dornhelm');
  assert.ok(!w.chronicle.some((c) => /Karsk/.test(c.title)), 'Karsk apareceu numa partida contra Mordane');
});

test('as notícias da fronteira vêm do capitão da província certa; Ulric só fala quando é Rhovan', () => {
  for (const id of ['karsk', 'edria'] as const) {
    const w = fresh(seedFor(id));
    let d;
    for (let i = 0; i < 120 && !d; i++) { stepDay(w); d = w.dispatches.find((x) => x.topic === 'karsk'); }
    assert.ok(d, `${id}: sem notícias da fronteira`);
    assert.equal(d.prov, RIVAIS[id].border);
    assert.match(d.title, new RegExp(RIVAIS[id].name));
    assert.equal(d.person === 'ulric', id === 'karsk', `${id}: ${d.person}`);
  }
});
