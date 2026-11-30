// Triagem semanal (PR 2 do pedido "gente com memória", 29/11/2026). Semente e dia sempre fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { migrate } from '../src/engine/save';
import { antessala, PER_WEEK, WEEK_DAYS, weekDispatches } from '../src/engine/systems/triagem';
import { PEOPLE_DATA } from '../src/data/elenco';
import { SAVE_VERSION } from '../src/engine/types';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
/** Responde pelo cartão (como na tela): a primeira opção que não é "pedir paciência". */
const answer = (w: World, d: Dispatch) => issue(w, { decree: (d.options.find((o) => o.decree.verb !== 'esperar') ?? d.options[0]).decree, publico: true, dispatch: d.id });

test('toda semana chegam no máximo três pedidos à sala do trono, cada pessoa uma vez só', () => {
  for (const seed of [1, 4, 9]) {
    const w = fresh(seed);
    let weeksWithSomeone = 0;
    for (let i = 0; i < 360; i++) {
      stepDay(w);
      const week = weekDispatches(w);
      const urgent = week.filter((d) => d.urgent).length;
      assert.ok(week.length <= PER_WEEK + (urgent ? 1 : 0), `semente ${seed}, dia ${w.day}: ${week.length} pedidos`);
      const people = week.map((d) => d.person).filter(Boolean);
      assert.equal(new Set(people).size, people.length, 'a mesma pessoa duas vezes na semana');
      if (i % WEEK_DAYS === 1 && week.length) weeksWithSomeone++;
    }
    assert.ok(weeksWithSomeone > 30, `semente ${seed}: só ${weeksWithSomeone} semanas com alguém na sala`);
  }
});

test('o soberano pode receber todos que estão na sala; cada um recebido chama o próximo da antessala', () => {
  // Tales, 30/11/2026: sem limite de respostas por semana (antes eram cinco)
  const w = fresh(4);
  stepDays(w, WEEK_DAYS - (w.day % WEEK_DAYS) + 1); // a primeira semana é só da coroação; a segunda já enche a sala
  const espera = antessala(w).length;
  let recebidos = 0;
  for (let d = weekDispatches(w)[0]; d && recebidos < 40; d = weekDispatches(w)[0]) {
    assert.equal(answer(w, d), null, `não deixou receber a pessoa número ${recebidos + 1}`);
    recebidos++;
  }
  assert.ok(recebidos > 5, `só ${recebidos} recebidos`);
  assert.equal(weekDispatches(w).length, 0, 'sobrou gente na sala');
  if (espera) assert.ok(antessala(w).length < espera, 'ninguém da antessala entrou');
  const people = w.dispatches.filter((d) => w.week.received.includes(d.id)).map((d) => d.person).filter(Boolean);
  assert.equal(new Set(people).size, people.length, 'a mesma pessoa voltou na mesma semana');
  // quem foi recebido não fica de fora quando a semana vira
  stepDays(w, WEEK_DAYS);
  assert.ok(!w.dispatches.some((d) => w.week.received.includes(d.id) && d.passed));
});

test('quem fica de fora lembra de quem foi recebido no lugar e volta cobrando pelo nome', () => {
  let found = false;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const w = fresh(seed);
    const week = weekDispatches(w).filter((d) => d.person);
    if (week.length < 2) continue;
    const [taken, left] = week;
    assert.equal(answer(w, taken), null);
    stepDays(w, WEEK_DAYS - (w.day % WEEK_DAYS) + 1); // a semana vira no começo do dia 7
    assert.ok(left.answered && left.passed, 'ficou de fora');
    const mem = w.people[left.person!].memory.find((m) => m.id.startsWith('preterido'));
    assert.ok(mem && mem.other === taken.person && mem.label.includes(PEOPLE_DATA[taken.person!].name), JSON.stringify(mem));
    // volta em poucos dias, se o motivo ainda existe
    let back: Dispatch | undefined;
    for (let i = 0; i < 40 && !back; i++) { stepDay(w); back = w.dispatches.find((d) => !d.answered && d.person === left.person && d.id !== left.id); }
    if (!back) continue;
    found = true;
    assert.ok(back.day - left.day <= 30, `voltou ${back.day - left.day} dias depois`);
    // na primeira vez a cobrança pelo nome fica no "Lembra" do cartão; a fala só acusa se acontecer de novo
    const nome = PEOPLE_DATA[taken.person!].name;
    assert.ok((back.opener ?? '').includes(nome) || (back.memo?.label ?? '').includes(nome), `lembra pelo nome: ${back.opener} / ${back.memo?.label}`);
    break;
  }
  assert.ok(found, 'nenhuma semente mostrou alguém voltando depois de ficar de fora');
});

// regra antiga do tutorial: dispensar ofende menos do que ser ignorado
test('ficar de fora ofende mais que ser dispensado, que ofende mais que pedir paciência', () => {
  const base = fresh(4);
  const d = weekDispatches(base).find((x) => x.person === 'ulric')!;
  const run = (f: (w: World) => void) => { const w = clone(base); f(w); stepDays(w, WEEK_DAYS + 1); return w.people.ulric.memory.filter((m) => m.id.startsWith('soldo:') || m.id === 'preterido:soldo').reduce((a, m) => a + m.weight, 0); };
  const paciencia = run((w) => issue(w, { decree: d.options.find((o) => o.decree.verb === 'esperar')!.decree, publico: true, dispatch: d.id }));
  const fora = run(() => {});
  const dispensado = run((w) => issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true }));
  assert.ok(paciencia > dispensado && dispensado > fora, JSON.stringify({ paciencia, fora, dispensado }));
});

test('a antessala anda: quem espera entra nas semanas seguintes', () => {
  const w = fresh(4);
  // com 7 pedidos por semana a coroação cabe inteira na sala; espera a primeira semana com gente na antessala
  for (let i = 0; i < 90 && !antessala(w).length; i++) stepDay(w);
  const waiting = antessala(w).map((d) => d.id);
  assert.ok(waiting.length > 0, 'ninguém esperou na antessala em 90 dias');
  stepDays(w, WEEK_DAYS + 1);
  assert.ok(waiting.some((id) => w.dispatches.find((d) => d.id === id)?.week === w.week.index), 'alguém da antessala entrou na segunda semana');
});

test('triagem é determinística: mesma semente e mesmas respostas dão o mesmo ano', () => {
  const run = () => {
    const w = fresh(12);
    for (let i = 0; i < 360; i++) {
      stepDay(w);
      const d = weekDispatches(w)[0];
      if (d && i % 5 === 0) answer(w, d);
    }
    return JSON.stringify(w);
  };
  assert.equal(run(), run());
});

test('save da versão 2 ganha a semana ao carregar, com no máximo três na sala', () => {
  const w = fresh(4);
  const v2 = clone(w) as unknown as Record<string, unknown>;
  delete v2.week;
  v2.version = 2;
  for (const d of v2.dispatches as Dispatch[]) delete d.week;
  const m = migrate(v2)!;
  assert.ok(m && m.version === SAVE_VERSION);
  assert.deepEqual(m.week.received, []);
  assert.ok(weekDispatches(m).length <= PER_WEEK + 1 && weekDispatches(m).length > 0);
  stepDays(m, 60);
});
