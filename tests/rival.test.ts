// O rival sorteado por partida (CONFIRMADO pelo Tales em 29/11/2026). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, rivalForSeed } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { karsk, rivalOf, stageOf, tributoPreco } from '../src/engine/systems/karsk';
import { GESTURES } from '../src/engine/systems/elenco';
import { AMBICOES, ambicaoMensal } from '../src/engine/systems/ambicoes';
import { deLinha, RIVAIS, RIVAL_IDS } from '../src/data/rivais';
import { PROV_DATA } from '../src/data/eldoria';
import type { Dispatch, World } from '../src/engine/types';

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
  // fronteira fraca e rival agressivo: a incursão vem. Ela é sorteada, então vale em uma de quatro partidas contra Mordane
  // (com uma semente só, o teste quebrava quando qualquer outro sistema mudava a ordem dos sorteios; 08/12/2026)
  let w!: World;
  for (let s = 1, n = 0; s < 500 && n < 4 && !w?.factIndex.incursao; s++) {
    if (rivalForSeed(s) !== 'mordane') continue;
    n++;
    w = fresh(s);
    assert.ok(w.chronicle.some((c) => c.title.includes('Mordane')), 'a primeira página não apresenta o rival');
    const g = w.provinces.dornhelm.garrison;
    g.soldiers = 300; g.morale = 0.3;
    w.karsk.aggression = 0.95; w.karsk.troops = 20000;
    for (let i = 0; i < 400 && !w.factIndex.incursao; i++) stepDay(w);
  }
  const f = w.facts[w.factIndex.incursao];
  assert.ok(f, 'nenhuma incursão em 400 dias, em quatro partidas');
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

// ---------- a ameaça que cresce (PROPOSTA) ----------

const gesto = (w: World, id: string) => GESTURES[id].apply(w, {} as Dispatch);

test('as tropas do rival ficam dentro de um limite em dez anos (antes cresciam sem freio)', () => {
  const w = fresh(seedFor('karsk'));
  for (let m = 0; m < 120; m++) { karsk(w); w.pauseRequest = null; }
  assert.ok(w.karsk.troops <= 26000, `tropas ${Math.round(w.karsk.troops)}`);
  assert.ok(w.karsk.troops >= 3000);
  assert.ok((w.karsk.pressure ?? 0) >= 0 && (w.karsk.pressure ?? 0) <= 1);
});

test('com a fronteira fraca e sem tributo, a ameaça sobe degrau por degrau e deixa Fio e Crônica', () => {
  const w = fresh(seedFor('theryn'));
  const g = w.provinces.merovan.garrison;
  const seen = new Set<number>();
  for (let m = 0; m < 36 && !(w.karsk.wars ?? 0); m++) { g.soldiers = 800; g.morale = 0.4; karsk(w); seen.add(stageOf(w)); w.pauseRequest = null; }
  assert.ok(seen.has(1) && seen.has(2) && seen.has(3), `degraus vistos: ${[...seen]}`);
  assert.ok(w.factIndex['rival:degrau'], 'sem Fio do degrau');
  assert.ok(w.chronicle.some((c) => c.title.startsWith('Theryn: ultimato')));
  assert.equal(w.karsk.wars, 1, 'a ameaça chegou ao topo e não houve guerra');
  assert.ok(w.factIndex['rival:guerra']);
});

test('a guerra esgota o rival: depois dela a ameaça cai, ganhe ou perca', () => {
  const w = fresh(seedFor('karsk'));
  w.karsk.pressure = 0.84; w.karsk.stage = 3;
  for (let m = 0; m < 12 && !(w.karsk.wars ?? 0); m++) { w.karsk.pressure = Math.max(w.karsk.pressure ?? 0, 0.84); karsk(w); }
  assert.equal(w.karsk.wars, 1);
  assert.ok((w.karsk.pressure ?? 1) < 0.4, `pressão depois da guerra ${w.karsk.pressure}`);
  assert.match(w.pauseRequest ?? '', /Guerra com Karsk/);
});

test('o tributo acalma por uns meses, mas o próximo sai mais caro', () => {
  const pago = fresh(seedFor('edria')), nada = fresh(seedFor('edria'));
  for (const w of [pago, nada]) { w.karsk.pressure = 0.4; w.karsk.stage = 1; }
  const p1 = tributoPreco(pago);
  gesto(pago, 'rival:tributo');
  assert.ok(tributoPreco(pago) > p1, 'o preço não subiu');
  for (let m = 0; m < 4; m++) { karsk(pago); karsk(nada); }
  assert.ok((pago.karsk.pressure ?? 0) < (nada.karsk.pressure ?? 0) - 0.1, `pago ${pago.karsk.pressure} x nada ${nada.karsk.pressure}`);
});

test('recusar empurra a ameaça para cima, e mobilizar põe soldados na fronteira', () => {
  const w = fresh(seedFor('valedorn'));
  w.karsk.pressure = 0.3;
  gesto(w, 'rival:recusar');
  assert.ok((w.karsk.pressure ?? 0) > 0.3);
  const antes = w.provinces.caldris.garrison.soldiers;
  gesto(w, 'rival:mobilizar');
  assert.ok(w.provinces.caldris.garrison.soldiers > antes);
});

test('a ambição da fronteira: guarnição forte, rival na vigia, e uma vitória contada desde a promessa', () => {
  const w = fresh(seedFor('mordane'));
  w.karsk.won = 2; // vitórias de antes da promessa não contam
  gesto(w, 'ambicao:fronteira');
  assert.equal(w.ambition?.base, 2);
  const g = w.provinces.dornhelm.garrison;
  g.soldiers = 7000; g.morale = 0.8;
  for (let m = 0; m < 3; m++) ambicaoMensal(w);
  assert.equal(w.ambition?.stage, 1, 'etapa 1 não cumpriu');
  w.karsk.stage = 0;
  for (let m = 0; m < 6; m++) ambicaoMensal(w);
  assert.equal(w.ambition?.stage, 2, 'etapa 2 não cumpriu');
  ambicaoMensal(w);
  assert.equal(w.ambition?.stage, 2, 'cumpriu a vitória sem vencer');
  w.karsk.won = 3;
  ambicaoMensal(w);
  assert.equal(w.ambition?.stage, 3);
  assert.ok(w.chronicle.some((c) => c.title.startsWith(`${AMBICOES.fronteira.name} (3 de 3)`)));
});

test('o português contrai a linha da fronteira: "do Dorn", "das Montanhas de Mord"', () => {
  assert.equal(deLinha(RIVAIS.karsk), 'do Dorn');
  assert.equal(deLinha(RIVAIS.mordane), 'das Montanhas de Mord');
  const w = fresh(seedFor('mordane'));
  assert.ok(!w.chronicle.some((c) => / de (o|as) /.test(c.title + ' ' + c.text)), 'sobrou "de o" ou "de as" na Crônica');
});

// equilíbrio (30/11/2026): quem recusava tudo tinha uma guerra por ano e a fronteira chegava a zero soldados
test('depois da guerra vem um ano de trégua: a pressão não sobe nem com a fronteira fraca', () => {
  const w = fresh(seedFor('theryn'));
  w.karsk.pressure = 0.9; w.karsk.stage = 3;
  karsk(w);
  assert.equal(w.karsk.wars, 1);
  const g = w.provinces.merovan.garrison;
  let p = w.karsk.pressure!;
  for (let m = 0; m < 11; m++) { g.soldiers = 300; g.morale = 0.3; karsk(w); assert.ok(w.karsk.pressure! <= p + 0.04, `mês ${m}: ${p} → ${w.karsk.pressure}`); p = w.karsk.pressure!; }
});

test('a fronteira com soldo em dia recruta gente da terra; sem soldo, não', () => {
  const pago = fresh(seedFor('edria')), devendo = fresh(seedFor('edria'));
  for (const w of [pago, devendo]) { w.provinces.veyra.garrison.soldiers = 1000; w.karsk.pressure = 0.1; }
  devendo.provinces.veyra.garrison.monthsUnpaid = 2;
  const camp = pago.provinces.veyra.strata.camponeses.pop;
  karsk(pago); karsk(devendo);
  assert.ok(pago.provinces.veyra.garrison.soldiers > 1000);
  assert.ok(pago.provinces.veyra.strata.camponeses.pop < camp, 'recrutas não saíram da gente da terra');
  assert.ok(pago.factIndex['recrutas:veyra']);
  assert.ok(devendo.provinces.veyra.garrison.soldiers <= 1000);
});
