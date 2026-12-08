// Quem ocupa o cargo cumpre as ordens do rei (PROPOSTA de 08/12/2026). Sementes fixas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { cargos } from '../src/engine/systems/cargos';
import { categoria, indole, quemLeva } from '../src/engine/systems/execucao';
import { lembrar } from '../src/engine/systems/elenco';
import type { Decree, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const nomear = (w: World, cargo: string, quem: string) => issue(w, { decree: { verb: 'nomear', cargo, quem }, publico: true });
const SOLDO: Decree = { verb: 'pagar_soldo', prov: 'rhovan', share: 1 };

/** Assina a ordem e anda os dias até ela valer (ou morrer). Retorna a ordem e a Crônica nova. */
function cumprir(w: World, d: Decree) {
  const antes = w.chronicle.length;
  assert.equal(issue(w, { decree: d, publico: true }), null);
  const o = w.orders[w.orders.length - 1];
  for (let i = 0; i < 80 && !o.done; i++) stepDay(w);
  assert.ok(o.done, 'a ordem termina, mesmo atrasada');
  return { o, novas: w.chronicle.slice(antes) };
}
const titulos = (xs: { title: string }[]) => xs.map((c) => c.title).join(' | ');

test('cada ordem tem quem a leve: o tesoureiro leva o soldo, o marechal (vago no começo) leva as tropas', () => {
  const w = fresh(3);
  w.treasury.coin = 200000;
  issue(w, { decree: SOLDO, publico: true });
  const o = w.orders[w.orders.length - 1];
  assert.deepEqual({ cargo: o.exec?.cargo, quem: o.exec?.quem }, { cargo: 'tesoureiro', quem: 'otaviano' });
  assert.equal(quemLeva(w, o), 'Levada por Otaviano Lume, tesoureiro');
  issue(w, { decree: { verb: 'enviar_tropas', from: 'valtheris', to: 'esteren', qty: 100 }, publico: true });
  const t = w.orders[w.orders.length - 1];
  assert.equal(t.exec?.quem, '');
  assert.match(quemLeva(w, t)!, /escrivão/);
  assert.equal(categoria({ verb: 'esperar', dispatch: 'x' } as Decree), null);
  // a linha mostra só o fato: sem número, sem seta, sem previsão
  assert.doesNotMatch(quemLeva(w, o)!, /\d|▲|▼|%/);
});

test('mesma semente, mesmas ordens: o mesmo destino para a ordem, sem mexer no sorteio do mundo', () => {
  const run = () => { const w = fresh(11); w.treasury.coin = 200000; const r = cumprir(w, SOLDO); return { t: titulos(r.novas), a: w.provinces.rhovan.garrison.arrears }; };
  assert.deepEqual(run(), run());
  const a = fresh(11), b = fresh(11);
  a.treasury.coin = b.treasury.coin = 200000;
  issue(a, { decree: SOLDO, publico: true });
  for (let i = 0; i < 30; i++) { stepDay(a); stepDay(b); }
  // o que muda é o sorteio próprio das ordens; o clima e o rival seguem iguais
  assert.ok(a.rngOrdens, 'a ordem usou o sorteio próprio');
  assert.equal(JSON.stringify(a.rng), JSON.stringify(b.rng));
});

test('o tesoureiro de mão leve (Otaviano) às vezes desvia o soldo; sem mestre dos segredos, ninguém sabe quem foi', () => {
  let desvios = 0;
  for (let s = 1; s <= 60; s++) {
    const w = fresh(s);
    w.treasury.coin = 200000;
    const devia = w.provinces.rhovan.garrison.arrears;
    const { o, novas } = cumprir(w, SOLDO);
    const c = novas.find((x) => x.title === 'Faltou no caminho');
    if (!c) continue;
    desvios++;
    assert.match(c.text, /coroas/);
    assert.doesNotMatch(c.text, /Otaviano/, 'sem mestre dos segredos, o culpado fica escondido');
    const f = w.facts[w.factIndex[`ordem:${o.id}`]];
    assert.ok(f.factors.some((x) => /Ninguém sabe/.test(x.label)));
    // um quinto continua devido aos soldados
    assert.ok(Math.abs(w.provinces.rhovan.garrison.arrears - devia * 0.2) < devia * 0.02 + 1, `${s}: ${w.provinces.rhovan.garrison.arrears} de ${devia}`);
  }
  assert.ok(desvios >= 6 && desvios <= 30, `desvios em 60 sementes: ${desvios}`);
});

test('com uma mestra dos segredos que leva jeito (Rosalva), o rastro do desvio leva ao tesoureiro', () => {
  let achou = 0;
  for (let s = 1; s <= 60; s++) {
    const w = fresh(s);
    w.treasury.coin = 200000;
    assert.equal(nomear(w, 'segredos', 'rosalva'), null);
    const { novas } = cumprir(w, SOLDO);
    const c = novas.find((x) => /^O rastro leva a/.test(x.title));
    if (c) { achou++; assert.match(c.text, /Rosalva seguiu o rastro, e ele leva a Otaviano Lume/); }
    assert.ok(!novas.some((x) => x.title === 'Faltou no caminho'));
  }
  assert.ok(achou >= 6, `rastros: ${achou}`);
});

test('uma tesoureira reta que nasceu para o cargo (Isaura) nunca desvia, e às vezes cumpre bem', () => {
  let bem = 0;
  for (let s = 1; s <= 60; s++) {
    const w = fresh(s);
    w.treasury.coin = 200000;
    assert.equal(nomear(w, 'tesoureiro', 'isaura'), null);
    const { novas } = cumprir(w, SOLDO);
    assert.ok(!novas.some((x) => /Faltou|rastro|engavetada/.test(x.title)), titulos(novas));
    assert.ok(w.provinces.rhovan.garrison.arrears < 1);
    if (novas.some((x) => x.title === 'Uma ordem bem cumprida')) bem++;
  }
  assert.equal(indole(fresh(1), 'isaura'), 'reto');
  assert.ok(bem >= 10, `bem cumpridas: ${bem}`);
});

test('quem guarda mágoa funda pode engavetar a ordem, e o dinheiro volta ao cofre (punição dosada)', () => {
  let gavetas = 0;
  for (let s = 1; s <= 30; s++) {
    const w = fresh(s);
    w.treasury.coin = 200000;
    lembrar(w, 'otaviano', { id: 'teste', label: 'Humilhado em público', weight: -20 }, false);
    const antes = w.treasury.coin;
    const { novas } = cumprir(w, SOLDO);
    const c = novas.find((x) => x.title === 'Uma ordem engavetada');
    if (!c) continue;
    gavetas++;
    assert.match(c.text, /voltaram ao cofre/);
    assert.ok(Math.abs(w.treasury.coin - antes) < 30000, 'o custo voltou (sobra só o mês corrido)');
    assert.ok(w.provinces.rhovan.garrison.arrears > 0, 'os soldados continuam sem receber');
  }
  assert.ok(gavetas >= 8, `engavetadas: ${gavetas}`);
});

test('com o cargo vago, um escrivão leva a ordem: às vezes atrasa, nunca desvia, e todos os soldados chegam', () => {
  let atrasos = 0;
  for (let s = 1; s <= 40; s++) {
    const w = fresh(s);
    const antes = w.provinces.esteren.garrison.soldiers;
    const { o, novas } = cumprir(w, { verb: 'enviar_tropas', from: 'valtheris', to: 'esteren', qty: 100 });
    if (novas.some((x) => x.title === 'Uma ordem atrasa')) { atrasos++; assert.ok(o.exec?.atrasou); }
    assert.ok(!novas.some((x) => /Faltou|engavetada|mão pesada/.test(x.title)));
    assert.ok(w.provinces.esteren.garrison.soldiers >= antes + 100 - 1, 'os 100 chegaram');
  }
  assert.ok(atrasos >= 4 && atrasos <= 20, `atrasos: ${atrasos}`);
});

test('um marechal duro (o duque Vhalmar) cumpre com mão pesada, e o povo guarda a raiva', () => {
  let duras = 0;
  for (let s = 1; s <= 60; s++) {
    const w = fresh(s);
    w.groups['casa:rhovar'].present = true;
    assert.equal(nomear(w, 'marechal', 'vhalmar'), null);
    const { novas } = cumprir(w, { verb: 'enviar_tropas', from: 'valtheris', to: 'esteren', qty: 100 });
    if (!novas.some((x) => x.title === 'Uma ordem cumprida com mão pesada')) continue;
    duras++;
    assert.ok(w.provinces.esteren.grievances.some((g) => g.id === 'ordem-dura:tropas' && g.weight < 0));
  }
  assert.ok(duras >= 1, `mão pesada: ${duras}`);
});

test('quem puxa para os seus (a Madre como confessora) dá gratidão à Ordem em nome próprio', () => {
  let puxou = 0;
  for (let s = 1; s <= 80; s++) {
    const w = fresh(s);
    w.treasury.coin = 200000;
    const { novas } = cumprir(w, { verb: 'doar_igreja', amount: 6000 });
    if (!novas.some((x) => x.title === 'Madre Clemência de Vey cuida dos seus')) continue;
    puxou++;
    assert.ok(w.groups.igreja.memory.some((m) => m.id === 'ordem-puxou:clemencia'));
  }
  assert.ok(puxou >= 1, `puxou: ${puxou}`);
});

test('saves antigos: ordens sem quem as leve valem como antes', () => {
  const w = fresh(5);
  w.treasury.coin = 200000;
  issue(w, { decree: SOLDO, publico: true });
  const o = w.orders[w.orders.length - 1];
  delete o.exec;
  for (let i = 0; i < 40 && !o.done; i++) stepDay(w);
  assert.ok(o.done);
  assert.ok(w.provinces.rhovan.garrison.arrears < 1);
  assert.ok(cargos(w));
});
