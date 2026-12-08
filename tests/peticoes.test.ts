// Petições do povo e 5 lugares por semana (pedido do Tales, 29/11/2026). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { lowerHumor } from '../src/engine/systems/people';
import type { ProvId, World } from '../src/engine/types';
import { CONTEXTO, PETICOES } from '../src/data/peticoes';
import { PROV_DATA } from '../src/data/eldoria';
import { peticaoSpecs, situacoes } from '../src/engine/systems/peticoes';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
function playYear(w: World, days = 365) {
  const sizes: number[] = [];
  let k = 0;
  for (let i = 0; i < days; i++) {
    if (w.day % 7 === 1) {
      const ds = weekDispatches(w);
      if (w.day > 7) sizes.push(ds.length);
      for (const d of ds.slice(0, 5)) issue(w, { decree: d.options[(k++) % Math.min(2, d.options.length)].decree, publico: true, dispatch: d.id });
    }
    stepDay(w);
  }
  return sizes;
}

// Mudou em 03/12/2026: o Tales achou tudo repetido. Antes eram 6 petições por semana (2 de cada 3 audiências) e cada
// uma voltava umas 14 vezes por ano; agora são até 3, cada caso descansa 70 dias, e as audiências não têm mais limite
// por semana (30/11/2026). A sala continua com escolha, mas sem encher de caso repetido. Números PROPOSTA.
test('a sala do trono não fica vazia: em média três pedidos por semana, inclusive no segundo ano', () => {
  // desde 08/12/2026 nenhum caso volta (Tales: "não faz sentido ficar voltando"): a sala tem menos gente
  // (antes eram 4 a 6 por semana, com repetição), e as petições são espalhadas pelos 3 anos
  for (const seed of [3, 7, 11]) {
    const sizes = playYear(fresh(seed), 730);
    const cheia = sizes.filter((n) => n >= 3).length / sizes.length;
    assert.ok(cheia >= 0.5, `semente ${seed}: só ${Math.round(cheia * 100)}% das semanas com três pedidos`);
    assert.ok(sizes.reduce((a, b) => a + b, 0) / sizes.length >= 3, `semente ${seed}: sala vazia demais`);
    assert.ok(sizes.slice(-26).reduce((a, b) => a + b, 0) / 26 >= 2.5, `semente ${seed}: sala vazia no fim do segundo ano`);
  }
});

test('nenhum caso volta: cada petição, pedido, acontecimento e eco chega uma vez só na partida, nem em outra província', () => {
  const w = fresh(7);
  const vistos = new Set<string>(), casos = new Map<string, string>();
  // o caso de cada cartão: a petição e qual das versões dela, o pedido e o título, o acontecimento e o eco pelo id
  const casoDe = (t: string, title: string) => {
    const [fam, id, , n] = t.split(':');
    return fam === 'peticao' ? `${fam}:${id}#${n}` : fam === 'pedido' ? `${t}|${title}` : `${fam}:${id}${fam === 'evento' ? ':' + t.split(':')[2] : ''}`;
  };
  for (let i = 0; i < 1080; i++) {
    for (const d of w.dispatches) {
      if (vistos.has(d.id) || !/^(peticao|pedido|evento|eco):/.test(d.topic ?? '')) continue;
      vistos.add(d.id);
      const k = casoDe(d.topic!, d.title);
      assert.ok(!casos.has(k), `voltou: ${k} (${casos.get(k)} e ${d.id})`);
      casos.set(k, d.id);
    }
    stepDay(w);
  }
  assert.ok(vistos.size > 150, `só ${vistos.size} casos em 3 anos`);
});

test('nenhuma petição se repete demais: em dois anos, cada caso chega no máximo 12 vezes', () => {
  const w = fresh(7);
  const vezes = new Map<string, number>();
  const vistos = new Set<string>();
  for (let i = 0; i < 730; i++) {
    for (const d of w.dispatches) if (d.topic?.startsWith('peticao:') && !vistos.has(d.id)) { vistos.add(d.id); const id = d.topic.split(':')[1]; vezes.set(id, (vezes.get(id) ?? 0) + 1); }
    stepDay(w);
  }
  for (const [id, n] of vezes) assert.ok(n <= 12, `${id} chegou ${n} vezes`);
});

test('responder uma petição muda o humor da província e deixa Fio', () => {
  const w = fresh(4);
  let d;
  for (let i = 0; i < 45 && !d; i++) {
    stepDay(w);
    d = weekDispatches(w).find((x) => x.topic?.startsWith('peticao:') && x.options.length > 1);
    // abre espaço dispensando o resto, para a petição chegar à sala
    if (!d) for (const x of weekDispatches(w)) issue(w, { decree: { verb: 'dispensar', dispatch: x.id }, publico: true });
  }
  assert.ok(d, 'nenhuma petição chegou em 45 dias');
  const prov = d.target as ProvId;
  const tpl = d.topic!.split(':')[1];
  const a = structuredClone(w), b = structuredClone(w);
  const yes = a.dispatches.find((x) => x.id === d!.id)!, no = b.dispatches.find((x) => x.id === d!.id)!;
  // a opção de que o povo mais gosta contra a de que menos gosta, pelos dados
  const opts = PETICOES.find((p) => p.id === tpl)!.options;
  const best = opts.reduce((m, o, i) => (o.povo > opts[m].povo ? i : m), 0);
  const worst = opts.reduce((m, o, i) => (o.povo < opts[m].povo ? i : m), 0);
  const pickOpt = (x: typeof yes, i: number) => x.options.find((o) => o.decree.verb === 'gesto' && o.decree.gesture === `peticao:${tpl}:${i}`)!.decree;
  assert.equal(issue(a, { decree: pickOpt(yes, best), publico: true, dispatch: yes.id }), null);
  assert.equal(issue(b, { decree: pickOpt(no, worst), publico: true, dispatch: no.id }), null);
  const mem = (w: World) => w.provinces[prov].grievances.find((g) => g.id === `peticao:${tpl}`)?.weight ?? 0;
  assert.ok(mem(a) > mem(b), `generosa ${mem(a)} x dura ${mem(b)}`);
  assert.ok(lowerHumor(a.provinces[prov]) >= lowerHumor(b.provinces[prov]));
  assert.ok(a.factIndex[`peticao:${tpl}:${prov}`], 'sem Fio');
});

test('as petições não mexem no sorteio do mundo e repetem com a mesma semente', () => {
  const run = () => { const w = fresh(12); playYear(w, 120); return JSON.stringify([w.rng, w.dispatches.filter((d) => d.topic?.startsWith('peticao:')).map((d) => [d.topic, d.title])]); };
  assert.equal(run(), run());
});

// pedido do Tales (30/11/2026): o texto das petições muda com a situação da província
test('fome numa província traz a mãe pedindo pão de lá, e o romeiro "o pão não faltou" não vem de lá', () => {
  const w = fresh(7);
  for (let i = 0; i < 20; i++) stepDay(w);
  for (const id of Object.keys(w.provinces) as ProvId[]) w.provinces[id].strata.camponeses.hunger = 0;
  w.provinces.esteren.strata.camponeses.hunger = 0.2;
  assert.deepEqual(situacoes(w, 'esteren').includes('fome'), true);
  let mae = false;
  for (let wk = 0; wk < 12; wk++) {
    w.day += 7;
    const specs = peticaoSpecs(w);
    const m = specs.find((s) => s.topic!.startsWith('peticao:maefome:'));
    if (m) { mae = true; assert.equal(m.target, 'esteren'); assert.ok(specs.indexOf(m) < 2, 'caso de situação não veio na frente'); }
    assert.ok(!specs.some((s) => s.topic === 'peticao:promessa:esteren'), 'romeiro agradecendo o pão numa província com fome');
  }
  assert.ok(mae, 'a mãe nunca veio em 12 semanas');
});

test('metade das petições de uma província em situação traz uma frase sobre ela, com o nome certo', () => {
  const w = fresh(3);
  for (let i = 0; i < 20; i++) stepDay(w);
  for (const id of Object.keys(w.provinces) as ProvId[]) w.provinces[id].price.grao = 2; // pão caro em todo lugar
  let com = 0, total = 0;
  for (let wk = 0; wk < 20; wk++) {
    w.day += 7;
    for (const s of peticaoSpecs(w)) {
      if (PETICOES.find((p) => s.topic!.startsWith(`peticao:${p.id}:`))?.quando) continue;
      total++;
      if (CONTEXTO.caro.some((c) => s.text!.includes(c.replace('{prov}', PROV_DATA[s.target as ProvId].name)))) com++;
      assert.doesNotMatch(s.text!, /\{(prov|rival|linha|tropa|nome)\}/);
    }
  }
  assert.ok(com / total > 0.3 && com / total < 0.7, `${com} de ${total}`);
});

test('com o cofre baixo, a opção cara continua no cartão (apagada) e volta a valer quando o dinheiro entra', async () => {
  const { cost, validate } = await import('../src/engine/decrees');
  const cara = (w: World) => w.dispatches.flatMap((d) => d.topic?.startsWith('peticao:') && !d.answered ? d.options : []).find((o) => o.decree.verb === 'gesto' && cost(w, o.decree) > 10);
  // acha o dia em que chega uma petição com opção paga; depois repete a partida com o cofre quase vazio nesse dia
  const a = fresh(3);
  while (!cara(a) && a.day < 300) stepDay(a);
  const dia = a.day;
  const w = fresh(3);
  while (w.day < dia - 1) stepDay(w);
  w.treasury.coin = 10;
  stepDay(w);
  const paga = cara(w);
  assert.ok(paga, 'a opção paga sumiu do cartão');
  w.treasury.coin = 10;
  assert.ok(validate(w, paga.decree), 'sem dinheiro, a opção fica apagada');
  w.treasury.coin = 50000;
  assert.equal(validate(w, paga.decree), null, 'com dinheiro, a mesma opção vale');
});
