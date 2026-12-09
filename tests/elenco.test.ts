// O elenco com memória (PR "gente com memória", 29/11/2026). Semente e dia sempre fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { makeDispatches } from '../src/engine/reports';
import { migrate } from '../src/engine/save';
import { disposition, forSovereign, knows, memoLine, moodOf, SECRET_OTAVIANO } from '../src/engine/systems/elenco';
import { PEOPLE_DATA } from '../src/data/elenco';
import { inWeek, weekDispatches } from '../src/engine/systems/triagem';
import { PEOPLE, PROVS, SAVE_VERSION } from '../src/engine/types';
import type { Decree, Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
// só o que está na sala do trono desta semana pode ser respondido (triagem semanal)
const open = (w: World, topic: string) => w.dispatches.find((d) => inWeek(w, d) && d.topic === topic);
function until(w: World, topic: string, max = 400) {
  for (let i = 0; i < max && !open(w, topic); i++) stepDay(w);
  return open(w, topic);
}
const act = (w: World, decree: Decree) => assert.equal(issue(w, { decree, publico: true }), null);

test('o elenco tem 12 pessoas com nome, objetivo, medo e três jeitos de abrir a fala', () => {
  assert.equal(PEOPLE.length, 12);
  const names = new Set<string>();
  for (const id of PEOPLE) {
    const P = PEOPLE_DATA[id];
    assert.ok(P.name && P.wants && P.fears && P.role, id);
    assert.ok(P.lines.first.length && P.lines.good.length && P.lines.bad.length, id);
    for (const l of P.links) assert.ok(PEOPLE_DATA[l].links.includes(id), `${id} conhece ${l}, mas não o contrário`);
    names.add(P.name);
  }
  assert.equal(names.size, 12, 'nomes repetidos');
  assert.ok(PEOPLE.filter((id) => PEOPLE_DATA[id].rede).length >= 4, 'rede dos de baixo');
});

test('Ulric lembra de ter recebido metade, depois de ter sido ignorado, e volta ressentido', () => {
  const w = fresh(4);
  const d1 = open(w, 'soldo')!;
  assert.equal(d1.person, 'ulric');
  act(w, d1.options[1].decree); // metade
  assert.ok(w.people.ulric.memory.some((m) => m.label === 'Você pagou só metade do soldo'));
  assert.equal(w.people.ulric.met, 1);
  // quem conhece Ulric também fica sabendo, mais fraco
  assert.ok(w.people.vhalmar.memory.some((m) => m.label.startsWith('Soube pelo Meia-Orelha')));

  const d2 = until(w, 'soldo')!;
  assert.ok(d2 && d2.id !== d1.id, 'o soldo volta a ser pedido');
  assert.ok(memoLine(w, 'ulric'), 'o cartão tem uma lembrança para mostrar');
  stepDays(w, 26); // deixa vencer sem resposta: fica de fora quando a semana vira
  assert.ok(d2.answered);
  assert.ok(w.people.ulric.memory.some((m) => m.label.includes('"Os soldados de Rhovan pedem o salário atrasado"') && m.weight < 0), JSON.stringify(w.people.ulric.memory));
  assert.ok(disposition(w, 'ulric') < -1, `disposição ${disposition(w, 'ulric')}`);
  assert.equal(moodOf(w, 'ulric'), 'bad');

  const d3 = until(w, 'soldo') ?? until(w, 'karsk');
  assert.ok(d3?.opener, 'volta com uma primeira frase');
  assert.ok(PEOPLE_DATA.ulric.lines.bad.includes(d3!.opener!) || /antessala|portas|antes de mim/.test(d3!.opener!), `abriu com: ${d3!.opener}`);
});

test('o que Ulric diz de você entra na aceitação do Exército, com causa nos Fios', () => {
  const pay = fresh(4), ignore = fresh(4);
  act(pay, open(pay, 'soldo')!.options[0].decree);
  act(ignore, { verb: 'dispensar', dispatch: open(ignore, 'soldo')!.id });
  stepDays(pay, 31); stepDays(ignore, 31);
  const f = (w: World) => w.facts[w.factIndex['grupo:exercito']];
  // com 5 lugares e 7 pedidos por semana, Ulric também pode ficar de fora em outro assunto: compara o que ele diz nos dois mundos
  const said = (w: World) => f(w).factors.find((x) => x.label.startsWith('Ulric Daskar fala'))?.amount ?? 0;
  assert.ok(f(ignore).factors.some((x) => x.label === 'Ulric Daskar fala mal de você' && (x.amount ?? 0) < 0));
  assert.ok(said(pay) > said(ignore), `pagar: ${said(pay)}, dispensar: ${said(ignore)}`);
  assert.ok(pay.groups.exercito.acceptance > ignore.groups.exercito.acceptance);
});

test('esperar é escolha: atender, pedir paciência, adiar, dispensar e ignorar deixam memórias diferentes', () => {
  const base = fresh(9);
  const d = open(base, 'soldo')!;
  const wait = d.options.find((o) => o.decree.verb === 'esperar')!.decree;
  const branches: Record<string, Decree | null> = {
    atender: d.options[0].decree, paciencia: wait,
    adiar: { verb: 'adiar', dispatch: d.id }, dispensar: { verb: 'dispensar', dispatch: d.id }, ignorar: null,
  };
  const out: Record<string, number> = {};
  for (const [k, dec] of Object.entries(branches)) {
    const w = clone(base);
    if (dec) act(w, dec);
    stepDays(w, 30);
    out[k] = Math.round(disposition(w, 'ulric') * 100) / 100;
  }
  console.log('# disposição de Ulric após 30 dias: ' + JSON.stringify(out));
  assert.equal(new Set(Object.values(out)).size, 5, JSON.stringify(out));
  assert.ok(out.atender > out.paciencia && out.paciencia > out.ignorar, JSON.stringify(out));
});

test('a disposição de quem ouve muda a chance dos testes de habilidade', () => {
  const a = fresh(4), b = fresh(4);
  for (const w of [a, b]) w.people.ulric.memory = [];
  a.people.ulric.memory.push({ id: 'x', day: 0, label: 'Você pagou todo o soldo atrasado', weight: 13 });
  b.people.ulric.memory.push({ id: 'x', day: 0, label: 'Você nunca recebeu o pedido', weight: -13 });
  // importa aqui para não criar dependência circular nos outros testes
  return import('../src/engine/skills').then(({ dispatchChecks }) => {
    const ca = dispatchChecks(a, open(a, 'soldo')!)[0].chance;
    const cb = dispatchChecks(b, open(b, 'soldo')!)[0].chance;
    assert.ok(ca > cb, `${ca} deveria ser maior que ${cb}`);
  });
});

test('a rede dos de baixo aparece com pedidos e o segredo da Muda vira uma opção nova', () => {
  const w = fresh(6);
  const b = until(w, 'brasia', 40)!;
  assert.ok(b, 'a Tia Brásia aparece no primeiro mês');
  act(w, b.options[0].decree);
  assert.ok(disposition(w, 'brasia') > 0);
  assert.ok(w.groups['povo:valtheris'].memory.some((m) => m.id === 'cozinha'));

  const r = until(w, 'rosalva', 120)!;
  assert.ok(r, 'a Muda aparece');
  assert.equal(issue({ ...clone(w) }, { decree: { verb: 'gesto', dispatch: 'nada', gesture: 'otaviano:cobrar' }, publico: true }) !== null, true);
  act(w, r.options[0].decree);
  assert.ok(knows(w, SECRET_OTAVIANO));

  // com o segredo, o tesoureiro pode ser cobrado quando pedir audiência
  // o cartão do tesoureiro agora vem do aperto do cofre (src/engine/systems/aperto.ts), medido no fim do mês
  w.treasury.lastExpense = 100000; w.treasury.coin = 20000;
  w.aperto = { etapa: 1, desde: w.day, etapaDia: w.day, boa: 0, vazio: 0, saidas: [] };
  w.topicRest = { ...w.topicRest, tesouro: -1 };
  makeDispatches(w);
  const t = w.dispatches.find((d) => !d.answered && d.topic === 'tesouro')!;
  t.week = w.week.index; w.week.received = []; // o tesoureiro entra na sala do trono numa semana livre
  const cobrar = t.options.find((o) => o.decree.verb === 'gesto' && o.decree.gesture === 'otaviano:cobrar')!;
  assert.ok(cobrar, 'opção de cobrar o tesoureiro');
  const coin = w.treasury.coin;
  act(w, cobrar.decree);
  assert.equal(w.treasury.coin, coin + 6000);
  assert.ok(disposition(w, 'otaviano') < -5);
  assert.ok(disposition(w, 'lisandro') < 0, 'o banqueiro, amigo dele, fica sabendo');
});

test('o Pardal: defender o menino custa a Dama Vaelmont, e o contrário também tem preço', () => {
  const w = fresh(2);
  const d = until(w, 'pardal', 120)!;
  assert.ok(d);
  const a = clone(w), b = clone(w);
  // a Dama pode já guardar mágoas de semanas em que ficou de fora; o que se mede é o efeito desta escolha
  const before = { pardal: disposition(w, 'pardal'), ysolene: disposition(w, 'ysolene') };
  act(a, d.options[0].decree); act(b, d.options[1].decree);
  assert.ok(disposition(a, 'pardal') > before.pardal && disposition(a, 'ysolene') < before.ysolene, 'defender o menino');
  assert.ok(disposition(b, 'pardal') < before.pardal && disposition(b, 'ysolene') > before.ysolene, 'entregar o menino');
  stepDays(a, 30); stepDays(b, 30);
  assert.ok(a.groups['casa:vaelmont'].acceptance < b.groups['casa:vaelmont'].acceptance);
});

/** O que o jogador vê, arredondado como na tela. */
function visible(w: World) {
  return JSON.stringify({
    coin: Math.round(w.treasury.coin), debt: Math.round(w.treasury.debt), granary: Math.round(w.granary), tariff: w.port.tariff,
    groups: Object.values(w.groups).map((g) => [Math.round(g.acceptance), g.rung, g.present]),
    prov: PROVS.map((id) => [w.provinces[id].taxRate, w.provinces[id].garrison.soldiers, Math.round(w.provinces[id].garrison.morale * 100), w.provinces[id].unrest]),
    people: PEOPLE.map((id) => Math.round(disposition(w, id))),
    anointed: w.anointed,
    salao: weekDispatches(w).map((d) => d.topic),
  });
}
function options(d: Dispatch): Decree[] {
  const o: Decree[] = d.options.map((x) => x.decree);
  if (!d.postponed) o.push({ verb: 'adiar', dispatch: d.id });
  o.push({ verb: 'dispensar', dispatch: d.id });
  return o;
}

test('toda resposta de audiência tem efeito visível em até 30 dias (medido)', () => {
  let total = 0, visibleCount = 0;
  const silent: string[] = [];
  for (const seed of [1, 2, 3]) {
    const w = fresh(seed);
    for (const day of [0, 65, 130]) {
      stepDays(w, day - w.day);
      const ignore = clone(w); stepDays(ignore, 30);
      const base = visible(ignore);
      for (const d of weekDispatches(w)) {
        for (const dec of options(d)) {
          const t = clone(w);
          t.week.received = []; // cada resposta medida como se fosse a primeira da semana
          if (issue(t, { decree: dec, publico: true, dispatch: d.id })) continue; // sem dinheiro: o botão aparece desativado
          stepDays(t, 30);
          total++;
          if (visible(t) !== base) visibleCount++;
          else silent.push(`semente ${seed}, dia ${day}, ${d.topic}: ${dec.verb}`);
        }
      }
    }
  }
  console.log(`# respostas com efeito visível em 30 dias: ${visibleCount} de ${total}`);
  assert.ok(total > 40, `poucas respostas testadas: ${total}`);
  assert.deepEqual(silent, []);
});

test('rainha: "o senhor" vira "a senhora" nas falas', () => {
  const w = createWorld(1, { ...createWorld(1).sovereign, title: 'rainha' });
  assert.equal(forSovereign(w, 'O senhor ouviu. Os homens falam do senhor e do rei novo.'), 'A senhora ouviu. Os homens falam da senhora e da rainha nova.');
});

test('salvamento da versão 1 (main de 28/11/2026) carrega, ganha o elenco e segue determinístico', () => {
  const raw = JSON.parse(readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8'));
  assert.equal(raw.version, 1);
  const a = migrate(structuredClone(raw))!, b = migrate(structuredClone(raw))!;
  assert.ok(a && a.version === SAVE_VERSION && a.people.ulric, 'migrou');
  assert.equal(a.sovereign.brasao, 'trigo', 'v3→v4: brasão padrão');
  assert.equal(a.seed, raw.seed); assert.equal(a.day, raw.day);
  stepDays(a, 90); stepDays(b, 90);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
});

test('migrate recusa o que não é salvamento e versões futuras', () => {
  assert.equal(migrate(null), null);
  assert.equal(migrate({ a: 1 }), null);
  assert.equal(migrate('texto'), null);
  const w = fresh(1);
  assert.equal(migrate({ ...clone(w), version: 99 }), null);
  assert.ok(migrate(clone(w)));
});

test('tamanho do save com o elenco: um ano de jogo', () => {
  const w = fresh(3);
  for (let i = 0; i < 360; i++) {
    stepDay(w);
    const d = w.dispatches.find((x) => !x.answered && x.person);
    if (d && i % 7 === 0) issue(w, { decree: d.options[d.options.length - 1].decree, publico: true });
  }
  const people = JSON.stringify(w.people).length, all = JSON.stringify(w).length;
  console.log(`# save após 1 ano: ${(all / 1024).toFixed(0)} KB, elenco: ${(people / 1024).toFixed(1)} KB`);
  assert.ok(people < 20000, `elenco ocupa ${people} bytes`);
});
