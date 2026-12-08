// O Conselho discute (direção CONFIRMADA pelo Tales em 30/11/2026; pesos e textos PROPOSTA). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { migrate } from '../src/engine/save';
import { conselhoMensal, placar } from '../src/engine/systems/conselho';
import { estimaDe as disposition } from '../src/engine/systems/cargos';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const pedido = (w: World, t: string) => w.dispatches.find((d) => d.topic === t && !d.answered)!;

test('nos pedidos grandes, os três conselheiros aconselham; quem pede não aconselha sobre o próprio pedido', () => {
  const w = fresh(3);
  assert.equal(pedido(w, 'liga').conselho!.length, 3);
  for (const d of w.dispatches.filter((x) => x.conselho)) assert.ok(!d.conselho!.some((c) => c.quem === d.person));
});

test('o tesoureiro defende a Liga, a Dama a firmeza e a Madre o povo', () => {
  const w = fresh(3);
  const liga = pedido(w, 'liga');
  const by = (d: Dispatch, id: string) => d.options[d.conselho!.find((c) => c.quem === id)!.opcao].decree;
  assert.deepEqual(by(liga, 'otaviano'), { verb: 'credito_liga', accept: true });
  assert.deepEqual(by(liga, 'ysolene'), { verb: 'credito_liga', accept: false });
  const comColheita = [1, 2, 4, 5, 6, 7, 8, 9].map(fresh).find((x) => pedido(x, 'colheita'))!;
  assert.match(by(pedido(comColheita, 'colheita'), 'clemencia').verb, /grao/);
  assert.equal(by(pedido(w, 'igreja'), 'otaviano').verb, 'esperar');
  assert.equal(by(pedido(w, 'karsk'), 'ysolene').verb, 'enviar_tropas');
  assert.equal(by(pedido(w, 'soldo'), 'otaviano').verb, 'esperar');
  // pedido pequeno (pessoal) não tem Conselho
  assert.ok(w.dispatches.filter((d) => d.topic?.startsWith('pedido:')).every((d) => !d.conselho));
});

test('seguir um conselho agrada quem deu e desagrada quem disse outra coisa; dois meses depois, a Crônica diz quem tinha razão', () => {
  const w = fresh(3);
  const soldo = pedido(w, 'soldo');
  const cs = soldo.conselho!;
  const pay = soldo.options.findIndex((o) => o.decree.verb === 'pagar_soldo' && (o.decree as { share: number }).share === 1);
  const quemPagar = cs.filter((c) => c.opcao === pay).map((c) => c.quem);
  const quemNao = cs.filter((c) => c.opcao !== pay).map((c) => c.quem);
  assert.ok(quemPagar.length && quemNao.length, `o Conselho concordou: ${JSON.stringify(cs)}`);
  const antes = Object.fromEntries(cs.map((c) => [c.quem, disposition(w, c.quem)]));
  assert.equal(issue(w, { decree: soldo.options[pay].decree, publico: true, dispatch: soldo.id }), null);
  for (const id of quemPagar) assert.ok(disposition(w, id) > antes[id], `${id} ${antes[id]} -> ${disposition(w, id)}`);
  for (const id of quemNao) assert.ok(disposition(w, id) < antes[id], `${id} ${antes[id]} -> ${disposition(w, id)}`);
  assert.equal(w.conselho!.pend.length, 1);
  for (let i = 0; i < 90; i++) stepDay(w);
  const e = w.chronicle.find((c) => c.title.startsWith('Quem tinha razão'));
  assert.ok(e, 'sem veredito na Crônica');
  assert.match(e!.text, /moral da guarda de Rhovan foi de \d+ para \d+/);
  const total = [...quemPagar, ...quemNao].reduce((a, id) => a + placar(w, id)[0] + placar(w, id)[1], 0);
  assert.equal(total, cs.length);
});

test('o veredito é determinístico e sobrevive ao salvamento', () => {
  const run = () => {
    const w = fresh(5);
    const l = pedido(w, 'liga');
    issue(w, { decree: l.options[0].decree, publico: true, dispatch: l.id });
    for (let i = 0; i < 30; i++) stepDay(w);
    const m = migrate(JSON.parse(JSON.stringify(w)))!;
    for (let i = 0; i < 40; i++) stepDay(m);
    conselhoMensal(m);
    return m;
  };
  const a = run(), b = run();
  assert.deepEqual(a.conselho, b.conselho);
  assert.deepEqual(a.rng, b.rng);
});
