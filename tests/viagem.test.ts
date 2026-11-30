// Viagem pelas províncias (PROPOSTA, 30/11/2026): duas semanas fora, um regente, risco anunciado com saída e troco.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { alvos, chanceApronta, tardesLivres, viajando, TARDES } from '../src/engine/systems/agenda';
import { disposition } from '../src/engine/systems/elenco';
import { WEEK_DAYS } from '../src/engine/systems/triagem';
import type { AcaoId, Regente } from '../src/engine/systems/agenda';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
const viajar = (w: World, p: string, r: Regente) => { assert.equal(agir(w, 'viagem', p), null); return agir(w, 'regente', r); };
const voltar = (w: World) => stepDays(w, w.viagem!.ate - w.day + 1);
/** Primeira semente em que o regente apronta (ou não): o sorteio é do mundo, então é determinístico. */
function comRegente(r: Regente, apronta: boolean): World {
  for (let seed = 1; seed < 300; seed++) {
    const w = fresh(seed);
    viajar(w, 'veyra', r);
    if (w.viagem?.apronta === apronta) return w;
  }
  throw new Error('nenhuma semente serviu');
}

test('escolher o destino não gasta nada; o regente mostra a chance antes; a viagem toma duas semanas', () => {
  const w = fresh(3);
  assert.equal(agir(w, 'viagem', 'esteren'), null);
  assert.equal(tardesLivres(w), TARDES, 'escolher o destino gastou tardes');
  const ops = alvos(w, 'regente');
  assert.ok(ops.some((o) => o.id === 'desistir'));
  assert.ok(ops.filter((o) => o.id !== 'brasia' && o.id !== 'desistir').every((o) => /\d+% de puxar/.test(o.dica)));
  assert.equal(agir(w, 'regente', 'otaviano'), null);
  assert.ok(viajando(w));
  assert.equal(tardesLivres(w), 0);
  assert.match(agir(w, 'conversa', 'brasia') ?? '', /Você está em Esteren/);
  stepDays(w, WEEK_DAYS);
  assert.ok(viajando(w), 'voltou antes da segunda semana');
  assert.equal(tardesLivres(w), 0);
  voltar(w);
  assert.ok(!viajando(w));
  assert.equal(tardesLivres(w), TARDES);
  assert.match(agir(w, 'viagem', 'veyra') ?? '', /última viagem/);
});

test('desistir não gasta nada e não sai da capital', () => {
  const w = fresh(3);
  agir(w, 'viagem', 'esteren');
  assert.equal(agir(w, 'regente', 'desistir'), null);
  assert.ok(!viajando(w));
  assert.equal(tardesLivres(w), TARDES);
});

test('a viagem rende mais que uma visita na província e na casa de lá', () => {
  const base = fresh(5);
  const vis = clone(base), via = clone(base);
  agir(vis, 'visitar', 'esteren');
  viajar(via, 'esteren', 'brasia');
  const g = (w: World) => w.provinces.esteren.grievances.filter((x) => x.id === 'visita' || x.id === 'viagem').reduce((s, x) => s + x.weight, 0);
  assert.ok(g(via) > g(vis) * 1.5, `viagem ${g(via)} x visita ${g(vis)}`);
  stepDays(vis, 30); stepDays(via, 30);
  const h = (w: World) => w.provinces.esteren.strata.camponeses.humor;
  assert.ok(h(via) > h(vis), `humor viagem ${h(via).toFixed(1)}, visita ${h(vis).toFixed(1)}`);
  assert.equal(via.chronicle.filter((c) => c.title.includes('em Esteren')).length, 0, 'crônica da visita duplicada');
  assert.ok(via.chronicle.some((c) => c.title.includes('parte para Esteren')));
});

test('a Tia Brásia nunca apronta, mas as casas torcem o nariz ao escolhê-la', () => {
  const w = fresh(4);
  assert.equal(chanceApronta(w, 'brasia'), 0);
  viajar(w, 'veyra', 'brasia');
  assert.equal(w.viagem!.apronta, false);
  assert.ok(Object.values(w.groups).some((g) => g.id.startsWith('casa:') && g.memory.some((m) => m.label.includes('cozinheira') && m.weight < 0)));
  voltar(w);
  assert.equal(alvos(w, 'volta').length, 0);
});

test('quem gosta mais de você apronta menos', () => {
  const w = fresh(4);
  const antes = chanceApronta(w, 'clemencia');
  for (let i = 0; i < 4; i++) w.people.clemencia.memory.push({ id: `t${i}`, label: 'teste', weight: 5, day: w.day } as never);
  assert.ok(disposition(w, 'clemencia') > 0);
  assert.ok(chanceApronta(w, 'clemencia') < antes);
});

test('o regente que apronta: a volta mostra, e dá para desfazer (com mágoa) ou deixar (com gratidão)', () => {
  const base = comRegente('ysolene', true);
  voltar(base);
  assert.ok(base.groups['casa:vaelmont'].memory.some((m) => m.id === 'regente:casa:vaelmont' && m.weight > 0));
  assert.deepEqual(alvos(base, 'volta').map((x) => x.id), ['desfazer', 'deixar']);
  assert.match(agir(base, 'viagem', 'rhovan') ?? '', /última viagem|regente/);
  const des = clone(base), dei = clone(base);
  const d0 = disposition(base, 'ysolene');
  assert.equal(agir(des, 'volta', 'desfazer'), null);
  assert.equal(agir(dei, 'volta', 'deixar'), null);
  const soma = (w: World, g: string) => w.groups[g as 'liga'].memory.filter((m) => m.id.includes('regente:')).reduce((s, m) => s + m.weight, 0);
  assert.equal(soma(des, 'casa:vaelmont'), 0, 'desfazer não voltou a casa ao que era');
  assert.ok(disposition(des, 'ysolene') < d0);
  assert.ok(disposition(dei, 'ysolene') > d0);
  assert.equal(alvos(des, 'volta').length, 0);
});

test('o regente fiel ganha estima na volta e não deixa nada pendente', () => {
  const w = comRegente('otaviano', false);
  voltar(w);
  assert.ok(w.people.otaviano.memory.some((m) => m.id === 'regencia' && m.weight > 0), 'o regente fiel não ganhou a lembrança boa');
  assert.equal(alvos(w, 'volta').length, 0);
  assert.ok(w.chronicle.some((c) => c.title.includes('A volta de Veyra')));
});

test('com o rival em ultimato, não se viaja', () => {
  const w = fresh(4);
  w.karsk.stage = 3;
  assert.match(agir(w, 'viagem', 'veyra') ?? '', /ultimato/);
});
