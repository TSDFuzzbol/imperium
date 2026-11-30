// Duques com voz própria e falas que variam (PR 3 do pedido "gente com memória", 29/11/2026). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { attachVoices } from '../src/engine/skills';
import { disposition, memoLine, opener } from '../src/engine/systems/elenco';
import { PEOPLE_DATA } from '../src/data/elenco';
import { inWeek } from '../src/engine/systems/triagem';
import { PEOPLE } from '../src/engine/types';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
const open = (w: World, topic: string) => w.dispatches.find((d) => inWeek(w, d) && d.topic === topic);
function until(w: World, topic: string, max = 300) {
  for (let i = 0; i < max && !open(w, topic); i++) stepDay(w);
  return open(w, topic);
}
const pick = (w: World, d: Dispatch, gesture: string) => {
  const o = d.options.find((x) => x.decree.verb === 'gesto' && x.decree.gesture === gesture);
  assert.ok(o, `opção ${gesture}`);
  assert.equal(issue(w, { decree: o!.decree, publico: true, dispatch: d.id }), null);
};

test('o Duque Vhalmar, ausente, escreve uma carta em vez de mandar o mestre de cerimônias', () => {
  const w = fresh(4);
  const d = w.dispatches.find((x) => x.topic === 'casa:rhovar');
  assert.ok(d, 'a Casa Rhovar começa fora da corte');
  assert.equal(d!.person, 'vhalmar');
  assert.ok(d!.letter && !d!.opener, 'carta não tem primeira frase falada');
  assert.match(d!.text, /carta/i);
});

test('a Dama Vaelmont pede o sobrinho no Conselho: dar agrada a casa dela e irrita as outras', () => {
  let done = false;
  for (const seed of [1, 2, 4, 7]) {
    const w = fresh(seed);
    const d = until(w, 'ysolene');
    if (!d) continue;
    done = true;
    const yes = clone(w), no = clone(w);
    pick(yes, yes.dispatches.find((x) => x.id === d.id)!, 'ysolene:sobrinho');
    pick(no, no.dispatches.find((x) => x.id === d.id)!, 'ysolene:recusar');
    assert.ok(disposition(yes, 'ysolene') > disposition(no, 'ysolene'));
    stepDays(yes, 30); stepDays(no, 30);
    assert.ok(yes.groups['casa:vaelmont'].acceptance > no.groups['casa:vaelmont'].acceptance, 'Vaelmont');
    assert.ok(yes.groups['casa:avarenne'].acceptance < no.groups['casa:avarenne'].acceptance, 'as outras casas contam as cadeiras');
    assert.ok(yes.chronicle.some((c) => c.title === 'Aldric Vaelmont no Conselho'), 'entra na crônica');
    break;
  }
  assert.ok(done, 'a Dama Vaelmont nunca pediu audiência');
});

test('o Duque Vhalmar, na corte, pede o comando de Rhovan: o Exército e Ulric não gostam', () => {
  const w = fresh(4);
  const c = w.dispatches.find((x) => x.topic === 'casa:rhovar')!;
  w.week.received = []; c.week = w.week.index;
  // convoca até a casa vir (a convocação pode falhar; repete em mundos copiados até dar certo)
  assert.equal(issue(w, { decree: c.options[0].decree, publico: true, dispatch: c.id }), null);
  let d: Dispatch | undefined;
  for (let i = 0; i < 400 && !d; i++) {
    stepDay(w);
    if (!w.groups['casa:rhovar'].present) {
      const again = open(w, 'casa:rhovar');
      if (again && !w.week.received.length) issue(w, { decree: again.options[0].decree, publico: true, dispatch: again.id });
      continue;
    }
    d = open(w, 'vhalmar');
  }
  assert.ok(d, 'a Casa Rhovar veio à corte e o duque pediu audiência');
  const yes = clone(w), no = clone(w);
  pick(yes, yes.dispatches.find((x) => x.id === d!.id)!, 'vhalmar:comando');
  pick(no, no.dispatches.find((x) => x.id === d!.id)!, 'vhalmar:recusar');
  assert.ok(disposition(yes, 'vhalmar') > disposition(no, 'vhalmar'));
  assert.ok(disposition(yes, 'ulric') < disposition(no, 'ulric'), 'o capitão perde o posto para o duque');
  assert.ok(yes.provinces.rhovan.garrison.morale > no.provinces.rhovan.garrison.morale);
  stepDays(yes, 30); stepDays(no, 30);
  assert.ok(yes.groups.exercito.acceptance < no.groups.exercito.acceptance);
});

test('cada pessoa tem pelo menos quatro falas por humor, e as falas não se repetem em seguida', () => {
  for (const id of PEOPLE) {
    const L = PEOPLE_DATA[id].lines;
    assert.ok(L.good.length >= 4 && L.bad.length >= 4, `${id}: ${L.good.length} boas, ${L.bad.length} ruins`);
    assert.equal(new Set([...L.good, ...L.bad, ...L.first]).size, L.good.length + L.bad.length + L.first.length, `${id} repete fala`);
  }
  const w = fresh(4);
  w.people.ulric.memory = [{ id: 'x', day: 0, label: 'Você pagou', weight: 9 }];
  const seen = Array.from({ length: 4 }, () => opener(w, 'ulric'));
  assert.equal(new Set(seen).size, 4, JSON.stringify(seen));
});

test('o que aparece na sala não muda o clima: vozes e estimativas usam um sorteio à parte', () => {
  const a = fresh(9), b = fresh(9);
  for (let i = 0; i < 20; i++) for (const d of b.dispatches) attachVoices(b, d); // b sorteia muito mais vozes
  stepDays(a, 90); stepDays(b, 90);
  assert.deepEqual(Object.values(a.provinces).map((p) => p.rain), Object.values(b.provinces).map((p) => p.rain));
  assert.equal(Math.round(a.granary), Math.round(b.granary));
});

test('quem fica de fora cobra com frases diferentes, e a rede dos de baixo fala do seu jeito', () => {
  const w = fresh(4);
  const said = new Set<string>();
  for (const id of ['ulric', 'teseu', 'lisandro'] as const) {
    w.people[id].memory = [{ id: 'preterido:x', day: 0, label: 'x', weight: -14, other: 'ysolene' }];
    w.people[id].met = 0; // mesma posição de partida: só a rotação muda
    for (let k = 0; k < 3; k++) { w.people[id].memory.push({ ...w.people[id].memory[0], id: `preterido:${k}` }); delete w.people[id].cobrou; said.add(opener(w, id)); }
  }
  assert.ok(said.size >= 3, JSON.stringify([...said]));
  for (const s of said) assert.match(s, /Dama Ysolène Vaelmont/);
  w.people.brasia.memory = [{ id: 'preterido:brasia', day: 0, label: 'x', weight: -14, other: 'vhalmar' }];
  w.people.brasia.met = 3; // começa a rotação pela frase própria dela
  assert.equal(opener(w, 'brasia'), 'Você recebeu o Duque Vhalmar Rhovar e eu fiquei na porta com o caldo esfriando.');
});

// bug achado jogando: a fala cobrava a semana em que viu o duque, e o "Lembra" do cartão mostrava outra coisa
test('quem abre cobrando a semana de fora tem no cartão a mesma lembrança', () => {
  const w = fresh(4);
  w.people.brasia.memory = [
    { id: 'preterido:brasia', day: 10, label: 'Você recebeu o Pardal e deixou "A Tia Brásia quer ver você" de fora', weight: -14, other: 'pardal' },
    { id: 'soube:pardal:x', day: 20, label: 'Soube pelo Pardal: algo', weight: -2 },
    { id: 'preterido:carta', day: 30, label: 'Você recebeu o Duque Vhalmar Rhovar e deixou "A segunda carta" de fora', weight: -14, other: 'vhalmar' },
  ];
  const o = opener(w, 'brasia');
  assert.match(o, /Duque Vhalmar Rhovar/);
  assert.match(memoLine(w, 'brasia')!.label, /Duque Vhalmar Rhovar/);
});

// achado jogando um ano: metade das falas era "da última vez o senhor ficou do lado de…", mesmo meses depois,
// e quem já tinha se apresentado repetia a apresentação
test('a cobrança da semana de fora só vale por 3 semanas, e ninguém se apresenta duas vezes', () => {
  const w = fresh(4);
  w.people.teseu.memory = [{ id: 'preterido:tarifa', day: w.day, label: 'x', weight: -14, other: 'ulric' }];
  assert.match(opener(w, 'teseu'), /Ulric Daskar/);
  w.day += 30;
  w.people.teseu.said = []; delete w.people.teseu.cobrou;
  assert.doesNotMatch(opener(w, 'teseu'), /Ulric Daskar/, 'cobrou uma semana de um mês atrás');
  w.people.isaura.memory = []; w.people.isaura.met = 2; w.people.isaura.said = [];
  assert.equal(opener(w, 'isaura'), '', 'repetiu a apresentação');
});

// pedido do Tales: cerca de 40% das falas de abertura eram cobrança de quem ficou de fora
test('ficar de fora uma vez não vira cobrança pelo nome; a segunda vez vira, e quem cobrou dá um tempo', () => {
  const w = fresh(4);
  const P = w.people.teseu;
  P.memory = [{ id: 'preterido:tarifa', day: w.day, label: 'x', weight: -7, other: 'ulric' }]; P.said = []; P.met = 2;
  assert.doesNotMatch(opener(w, 'teseu'), /Ulric Daskar/, 'cobrou pelo nome na primeira semana de fora');
  assert.ok(memoLine(w, 'teseu')!.other === 'ulric', 'o "Lembra" do cartão esqueceu a semana de fora');
  P.memory[0].weight = -14; P.said = [];
  assert.match(opener(w, 'teseu'), /Ulric Daskar/, 'não cobrou na segunda vez no mesmo assunto');
  assert.equal(P.cobrou, w.day);
  w.day += 7; P.memory[0].day = w.day; P.said = [];
  assert.doesNotMatch(opener(w, 'teseu'), /Ulric Daskar/, 'cobrou de novo uma semana depois');
  w.day += 42; P.memory[0].day = w.day; P.said = [];
  assert.match(opener(w, 'teseu'), /Ulric Daskar/, 'a pausa não acabou');
});

// pedido do Tales (30/11/2026): as frases de volta de quem ficou de fora uma vez repetiam entre pessoas
test('quem volta depois de ficar de fora uma vez fala com a própria voz, e cada um diferente', () => {
  const w = fresh(4);
  const first = new Set<string>();
  for (const id of PEOPLE) {
    w.people[id].memory = [{ id: `preterido:${id}`, day: w.day, label: 'x', weight: -4, other: id === 'ysolene' ? 'vhalmar' : 'ysolene' }];
    w.people[id].met = 1; // a volta neutra vem uma visita sim, outra não
    const o = opener(w, id);
    assert.equal(o, PEOPLE_DATA[id].back, `${id}: ${o}`);
    first.add(o);
    w.people[id].met = 3; // na próxima volta, uma frase geral (a própria já foi dita)
    const o2 = opener(w, id);
    assert.ok(o2 && o2 !== o, `${id} repetiu: ${o2}`);
    assert.doesNotMatch(o2, /\{quem\}/);
  }
  assert.equal(first.size, PEOPLE.length);
});
