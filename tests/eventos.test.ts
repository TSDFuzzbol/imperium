// O narrador e o baralho de acontecimentos (pedido do Tales, 02/12/2026: "randomico... dinamico, como o rimworld").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { migrate } from '../src/engine/save';
import { EVENTO, EVENTOS } from '../src/data/eventos';
import { agendar, calarNarrador, narrador, pesoPartida, pesosDeTom, preencher } from '../src/engine/systems/eventos';
import { makeDispatches } from '../src/engine/reports';
import { GESTURES } from '../src/engine/systems/elenco';
import { PROVS } from '../src/engine/types';
import { baseSkills } from '../src/engine/skills';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
/** Joga respondendo os acontecimentos com uma opção que gira. */
function play(w: World, days: number) {
  for (let i = 0; i < days; i++) {
    for (const d of w.dispatches.filter((x) => !x.answered && x.topic?.startsWith('evento:'))) {
      issue(w, { decree: d.options[(w.day + d.title.length) % d.options.length].decree, publico: true, dispatch: d.id });
    }
    stepDay(w);
  }
  return w;
}
/** Traz o cartão da antessala para a sala do trono. */
const naSala = <T extends { week?: number }>(w: World, d: T) => { d.week = w.week.index; return d; };
const ids = (w: World) => narrador(w).historia.map((h) => h.id);

test('o baralho: ids únicos, toda opção vira gesto, todo acontecimento tem uma saída de graça e continuações existem', () => {
  const seen = new Set<string>();
  for (const e of EVENTOS) {
    assert.ok(!seen.has(e.id), `id repetido: ${e.id}`); seen.add(e.id);
    e.options.forEach((_, i) => assert.ok(GESTURES[`evento:${e.id}:${i}`], `${e.id}:${i} sem gesto`));
    assert.ok(e.options.some((o) => !o.cost), `${e.id}: toda resposta custa dinheiro, com o cofre vazio não teria saída`);
    if (e.sinal) assert.ok(e.sinal.options.some((o) => !o.cost) && e.golpe, `${e.id}: sinal sem saída de graça ou sem golpe`);
    for (const o of [...e.options, ...(e.sinal?.options ?? [])]) {
      if (o.segue) assert.ok(EVENTO[o.segue.id]?.cadeia, `${e.id} continua em ${o.segue.id}, que não existe ou não é continuação`);
      if (o.risco) assert.ok(o.risco.pct > 0 && o.risco.pct < 100);
    }
  }
  assert.ok(EVENTOS.filter((e) => !e.cadeia).length >= 35, 'a base precisa ser grande');
});

test('os textos ficam prontos em qualquer província e com qualquer rival: sem marcas sobrando', () => {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const w = createWorld(seed);
    for (const e of EVENTOS) for (const p of PROVS) {
      const textos = [e.title, e.text, e.papel, ...e.options.map((o) => o.label), ...(e.sinal ? [e.sinal.title, e.sinal.text] : [])];
      for (const t of textos) assert.ok(!/[{}]/.test(preencher(w, t, p, 'Joana Cabrita')), `${e.id} em ${p}: ${t}`);
    }
  }
  const w = createWorld(3); w.sovereign.title = 'rainha';
  assert.match(preencher(w, 'Majestade, o senhor sabe.', 'veyra', 'X'), /a senhora/);
});

test('mesma semente, mesmos acontecimentos; o salvamento não muda o que vem depois', () => {
  const a = play(fresh(9), 500), b = play(fresh(9), 500);
  assert.deepEqual(ids(a), ids(b));
  const c = play(fresh(9), 250);
  const d = play(migrate(JSON.parse(JSON.stringify(c)))!, 250);
  assert.deepEqual(ids(d), ids(a));
});

test('cada partida é diferente: as sementes contam histórias diferentes', () => {
  const hist = [3, 7, 11, 19, 23, 31].map((s) => ids(play(fresh(s), 720)));
  for (const h of hist) assert.ok(h.length >= 30 && h.length <= 60, `acontecimentos em dois anos: ${h.length}`); // ~20 a 25 por ano (03/12/2026)
  // os seis primeiros acontecimentos quase nunca coincidem entre partidas
  let iguais = 0, pares = 0;
  for (let i = 0; i < hist.length; i++) for (let j = i + 1; j < hist.length; j++) {
    pares++;
    const a = new Set(hist[i].slice(0, 6)), b = hist[j].slice(0, 6);
    iguais += b.filter((x) => a.has(x)).length / 6;
  }
  assert.ok(iguais / pares < 0.35, `começos parecidos demais: ${Math.round((iguais / pares) * 100)}%`);
  // e o baralho inteiro aparece: em seis partidas, a maior parte dos acontecimentos do narrador apareceu ao menos uma vez
  const todos = new Set(hist.flat());
  assert.ok(todos.size >= EVENTOS.filter((e) => !e.cadeia).length * 0.75, `só ${todos.size} acontecimentos diferentes`);
  // cada semente favorece acontecimentos diferentes
  const w1 = createWorld(1), w2 = createWorld(2);
  assert.ok(EVENTOS.some((e) => Math.abs(pesoPartida(w1, e) - pesoPartida(w2, e)) > e.peso * 0.3));
});

test('punição dosada: nunca dois golpes colados, únicos só uma vez, e com o reino em crise não vem golpe', () => {
  for (const seed of [3, 7, 11, 19]) {
    const w = play(fresh(seed), 1080);
    const h = narrador(w).historia.filter((x) => EVENTO[x.id].tom === 'ruim' && !EVENTO[x.id].cadeia);
    // o golpe chega dias depois do sinal; o que conta é o dia em que o narrador escolheu
    const vistos = narrador(w).historia.map((x) => x.id);
    for (const e of EVENTOS.filter((x) => x.unico)) assert.ok(vistos.filter((x) => x === e.id).length <= 1, `${e.id} repetiu`);
    for (let i = 1; i < h.length; i++) assert.ok(h[i].dia - h[i - 1].dia >= 20, `semente ${seed}: golpes a ${h[i].dia - h[i - 1].dia} dias`);
  }
  const w = fresh(5);
  w.day = 200;
  for (const p of PROVS) w.provinces[p].strata.camponeses.hunger = 0.2;
  assert.equal(pesosDeTom(w).ruim, 0, 'com fome em todo lugar, o narrador não manda desastre');
  assert.ok(pesosDeTom(w).bom > pesosDeTom(w).misto, 'e prefere coisa boa');
});

test('desastre anunciado: o sinal chega antes, preparar diminui o golpe, e tudo deixa Fio', () => {
  const golpeEm = (prep: boolean) => {
    const w = fresh(4);
    for (let i = 0; i < 40; i++) stepDay(w);
    w.narrador!.fila = [];
    agendar(w, EVENTO.gafanhotos, 'veyra', 'Bento Torrão', w.day);
    makeDispatches(w);
    const s = naSala(w, w.dispatches.find((d) => d.topic?.startsWith('evento:gafanhotos:s'))!);
    assert.ok(s, 'o sinal chegou');
    assert.match(s.text, /Bento Torrão/);
    const op = prep ? s.options[0] : s.options[s.options.length - 1];
    assert.equal(issue(w, { decree: op.decree, publico: true, dispatch: s.id }), null);
    const dia = w.narrador!.fila.find((f) => f.etapa === 'golpe')!.dia;
    while (w.day < dia) stepDay(w);
    makeDispatches(w);
    const g = naSala(w, w.dispatches.find((d) => d.topic?.startsWith('evento:gafanhotos:e'))!);
    assert.ok(g, 'o golpe chegou');
    const fs = Object.values(w.facts).filter((x) => x.key === 'evento:gafanhotos:veyra');
    assert.ok(fs.some((f) => f.factors.some((x) => /Estoque de grão/.test(x.label))), 'o golpe deixa Fio');
    const fg = fs.find((f) => f.day === w.day && f.factors.some((x) => /Estoque de grão/.test(x.label)))!;
    return { perda: -fg.factors.find((x) => /Estoque de grão/.test(x.label))!.amount!, w, g };
  };
  const sem = golpeEm(false), com = golpeEm(true);
  assert.ok(sem.perda > 0);
  assert.ok(com.perda < sem.perda * 0.6, `preparado perdeu ${Math.round(com.perda)}, sem preparo ${Math.round(sem.perda)}`);
  // responder ao golpe muda o humor de Veyra
  const { w, g } = com;
  const h = w.provinces.veyra.grievances.find((x) => x.id === 'evento:gafanhotos')!.weight;
  issue(w, { decree: g.options[0].decree, publico: true, dispatch: g.id });
  assert.ok(w.provinces.veyra.grievances.find((x) => x.id === 'evento:gafanhotos')!.weight > h);
});

test('continuações: abrir a mina de prata traz os lingotes meses depois, para a mesma província', () => {
  const w = fresh(6);
  for (let i = 0; i < 70; i++) stepDay(w);
  w.narrador!.fila = [];
  agendar(w, EVENTO['veio-prata'], 'dornhelm', 'Joana Ferraz', w.day);
  makeDispatches(w);
  const d = naSala(w, w.dispatches.find((x) => x.topic?.startsWith('evento:veio-prata'))!);
  const coin = w.treasury.coin;
  issue(w, { decree: d.options[0].decree, publico: true, dispatch: d.id });
  assert.equal(Math.round(coin - w.treasury.coin), 2000);
  const seg = w.narrador!.fila.find((f) => f.id === 'prata-rende')!;
  assert.ok(seg && seg.prov === 'dornhelm' && seg.dia - w.day >= 60);
  while (w.day <= seg.dia + 7) stepDay(w);
  assert.ok(w.dispatches.some((x) => x.topic?.startsWith('evento:prata-rende')), 'os lingotes chegaram');
});

test('risco: a chance aparece na resposta, a habilidade do soberano pesa, e o resultado vai para a Crônica', () => {
  const w = fresh(8);
  for (let i = 0; i < 30; i++) stepDay(w);
  w.narrador!.fila = [];
  agendar(w, EVENTO.lobo, 'esteren', 'Crispim Sete-Dedos', w.day);
  makeDispatches(w);
  const d = w.dispatches.find((x) => x.topic?.startsWith('evento:lobo'))!;
  const label = d.options[0].label;
  assert.match(label, /\(\d+%\)$/);
  const base = Number(label.match(/(\d+)%/)![1]);
  w.sovereign.skills = { ...baseSkills(w.sovereign.oficio, w.sovereign.laco), aco: 6 };
  w.dispatches = w.dispatches.filter((x) => x !== d);
  agendar(w, EVENTO.lobo, 'esteren', 'Crispim Sete-Dedos', w.day);
  w.seq++;
  makeDispatches(w);
  const d2 = naSala(w, w.dispatches.find((x) => x.topic?.startsWith('evento:lobo') && !x.answered)!);
  assert.ok(Number(d2.options[0].label.match(/(\d+)%/)![1]) > base, 'quem tem Aço alto caça melhor');
  const n = w.chronicle.length;
  issue(w, { decree: d2.options[0].decree, publico: true, dispatch: d2.id });
  assert.ok(w.lastCheck && w.lastCheck.id.startsWith('evento:lobo'));
  assert.ok(w.chronicle.length > n && /deu (certo|errado)/.test(w.chronicle[w.chronicle.length - 1].title));
});

test('o narrador não mexe no clima: com ou sem acontecimentos, a chuva é a mesma', () => {
  const a = fresh(12), b = fresh(12);
  calarNarrador(b);
  for (let i = 0; i < 200; i++) { stepDay(a); stepDay(b); }
  for (const p of PROVS) assert.equal(a.provinces[p].rain, b.provinces[p].rain);
});

test('cadeia longa: o furto do tesouro vira pista e a pista vira o ladrão, com gente nova falando a cada passo', () => {
  const w = fresh(8);
  for (let i = 0; i < 100; i++) stepDay(w);
  w.narrador!.fila = [];
  const abre = (id: string) => {
    for (let i = 0; i < 80; i++) {
      makeDispatches(w);
      const d = w.dispatches.find((x) => !x.answered && x.topic?.startsWith(`evento:${id}`));
      if (d) return naSala(w, d);
      stepDay(w);
    }
    assert.fail(`${id} não chegou`);
  };
  agendar(w, EVENTO['furto-tesouro'], 'valtheris', 'Bento Lima', w.day);
  const d1 = abre('furto-tesouro');
  assert.match(d1.who, /Bento Lima/);
  issue(w, { decree: d1.options[0].decree, publico: true, dispatch: d1.id });
  const d2 = abre('furto-pista');
  assert.equal(d2.female, true, 'a capitã da guarda é mulher');
  assert.doesNotMatch(d2.who, /Bento Lima/, 'a pista vem de outra pessoa');
  issue(w, { decree: d2.options[0].decree, publico: true, dispatch: d2.id });
  const d3 = abre('furto-ladrao');
  assert.ok(d3.options.length >= 2);
  assert.ok(!/[{}]/.test(d1.text + d2.text + d3.text));
});

test('cada mundo tem o seu soberano: mexer num não muda o próximo', () => {
  const a = createWorld(1);
  a.sovereign.skills = { ...baseSkills(a.sovereign.oficio, a.sovereign.laco), aco: 6 };
  assert.equal(createWorld(1).sovereign.skills, undefined);
});
