// Tramas da corte (PROPOSTA, 30/11/2026): 4 etapas com pistas, saídas (conversar, prender) e um estouro que se conserta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { acoesDaLista, alvos } from '../src/engine/systems/agenda';
import { pista, tramaAberta } from '../src/engine/systems/tramas';
import { disposition } from '../src/engine/systems/elenco';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
/** Um mundo com a trama recém-aberta (o reino largado de lado por alguns meses magoa a corte). */
function comTrama(seed = 1): World {
  const w = fresh(seed);
  for (let i = 0; i < 24 && !tramaAberta(w); i++) stepDays(w, 30);
  assert.ok(tramaAberta(w), 'nenhuma trama em dois anos de mágoa');
  return w;
}

test('a trama nasce de uma mágoa, tem pista desde a primeira etapa e não revela o líder de cara', () => {
  const w = comTrama();
  const t = tramaAberta(w)!;
  assert.equal(t.etapa, 0);
  assert.ok(disposition(w, t.lider) <= -15);
  assert.match(pista(w) ?? '', /Muda|Pardal/);
  assert.ok(!t.revelada);
  assert.ok(alvos(w, 'investigar').some((x) => x.id === 'trama'));
  assert.ok(!acoesDaLista(w).includes('prender'), 'prender sem saber quem');
  assert.ok(w.chronicle.some((c) => c.title === 'Passos no corredor'));
});

test('sem fazer nada, a trama passa pelas 4 etapas (revela o líder no meio) e estoura: revés, não fim', () => {
  const w = comTrama();
  const t = tramaAberta(w)!;
  const etapas: number[] = [];
  for (let i = 0; i < 200 && tramaAberta(w); i++) { stepDays(w, 1); if (tramaAberta(w) && !etapas.includes(tramaAberta(w)!.etapa)) etapas.push(tramaAberta(w)!.etapa); }
  assert.deepEqual(etapas, [0, 1, 2, 3]);
  assert.equal(w.trama!.fim!.como, 'estourou');
  assert.ok(w.day - t.desde >= 100, 'estourou rápido demais para reagir');
  assert.ok(w.groups[t.grupo].memory.some((m) => m.id === 'trama' && m.weight < 0));
  const fim = w.facts[w.factIndex['trama:fim']];
  assert.ok(fim.factors[0].amount! >= -3000, 'o cofre perdeu mais que o anunciado');
  assert.ok(w.chronicle.some((c) => c.title === 'A trama estoura'));
});

test('o Pardal revela o líder; conversar a sós desmonta a trama e o líder fica devendo', () => {
  let w: World | null = null;
  for (let s = 1; s < 60 && !w; s++) {
    const x = comTrama(s);
    agir(x, 'investigar', 'trama');
    if (tramaAberta(x)?.revelada) w = x;
  }
  assert.ok(w, 'o Pardal nunca descobriu');
  const lider = tramaAberta(w!)!.lider;
  assert.ok(acoesDaLista(w!).includes('prender'));
  const conv = clone(w!), pre = clone(w!);
  stepDays(conv, 7); stepDays(pre, 7);
  assert.equal(agir(conv, 'conversa', lider), null);
  assert.equal(conv.trama!.fim?.como, 'desmontada');
  assert.ok(conv.people[lider].memory.some((m) => m.id === 'trama-poupado'));
  const outra = Object.values(conv.groups).find((g) => g.id.startsWith('casa:') && g.present && g.id !== conv.trama!.grupo)!;
  assert.ok(outra.memory.some((m) => m.id === 'trama-frustrada' && m.weight > 0), 'frustrar não deu prestígio');
  // prender também acaba, mas o grupo do líder guarda
  assert.equal(agir(pre, 'prender', lider), null);
  assert.equal(pre.trama!.fim?.como, 'presa');
  assert.ok(pre.groups[pre.trama!.grupo].memory.some((m) => m.id === 'trama-preso' && m.weight < 0));
  assert.ok(disposition(pre, lider) < disposition(conv, lider));
});

test('depois de uma trama, a corte dá um tempo antes da próxima', () => {
  const w = comTrama();
  agir(w, 'prender', tramaAberta(w)!.lider); // sem revelar, não pode
  assert.ok(tramaAberta(w));
  tramaAberta(w)!.revelada = true;
  assert.equal(agir(w, 'prender', tramaAberta(w)!.lider), null);
  stepDays(w, 90);
  assert.equal(tramaAberta(w), null);
});
