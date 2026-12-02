// Forasteiros: gente montada de peças, diferente a cada partida (PR 2 do plano aprovado pelo Tales em 02/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { migrate } from '../src/engine/save';
import { makeDispatches } from '../src/engine/reports';
import { AMBICOES, BORDOES, MANIAS, OFICIOS, SEGREDOS } from '../src/data/forasteiros';
import { estima, forasteiros, texto, type Forasteiro } from '../src/engine/systems/forasteiros';
import { calarNarrador } from '../src/engine/systems/eventos';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); calarNarrador(w); return w; };
const naSala = (w: World, d: Dispatch) => { d.week = w.week.index; return d; };
const cartao = (w: World, f: Forasteiro, parte: string) => w.dispatches.find((d) => !d.answered && d.topic === `forasteiro:${f.id}:${parte}`);
/** Avança até a pessoa ter um cartão aberto com esse pedaço do tópico. */
function ate(w: World, f: Forasteiro, parte: string, max = 400) {
  for (let i = 0; i < max; i++) { const d = cartao(w, f, parte); if (d) return naSala(w, d); stepDay(w); }
  assert.fail(`${f.nome}: o cartão ${parte} não chegou`);
}
const responder = (w: World, d: Dispatch, i: number) => assert.equal(issue(w, { decree: d.options[i].decree, publico: true, dispatch: d.id }), null);

test('cada partida monta gente diferente, sem repetir ofício, mania nem bordão dentro da partida', () => {
  const nomes = new Set<string>();
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const fs = forasteiros(createWorld(seed));
    assert.equal(fs.length, 6);
    for (const k of ['oficio', 'mania', 'bordao', 'nome'] as const) assert.equal(new Set(fs.map((f) => f[k])).size, 6, `semente ${seed}: ${k} repetido`);
    fs.forEach((f) => nomes.add(f.nome));
    for (let i = 1; i < fs.length; i++) assert.ok(fs[i].chega > fs[i - 1].chega, 'chegam um de cada vez');
  }
  assert.ok(nomes.size >= 40, `em 8 partidas, só ${nomes.size} nomes diferentes`);
  const a = forasteiros(createWorld(1)).map((f) => `${f.oficio}/${f.ambicao}`), b = forasteiros(createWorld(2)).map((f) => `${f.oficio}/${f.ambicao}`);
  assert.notDeepEqual(a, b);
  assert.ok(OFICIOS.length >= 16 && MANIAS.length >= 24 && BORDOES.length >= 20 && AMBICOES.length >= 7 && SEGREDOS.length >= 7);
});

test('os textos ficam prontos para qualquer combinação, para homem e mulher', () => {
  const w = createWorld(3);
  const f = forasteiros(w)[0];
  for (const fem of [true, false]) for (const o of OFICIOS) for (const a of AMBICOES) for (const s of SEGREDOS) {
    const g: Forasteiro = { ...f, fem, oficio: o.id, ambicao: a.id, segredo: s.id };
    const xs = [o.chegada, o.servico.texto, a.fim, ...a.passos.flatMap((p) => [p.title, p.text, p.sim.label, p.nao.label, p.meio?.label ?? '', p.sim.chron ?? '']), s.title, s.text, ...s.options.map((x) => x.label)];
    for (const x of xs) assert.ok(!/[{}]/.test(texto(w, g, x)), `${o.id}/${a.id}/${s.id}: ${x}`);
  }
});

test('mesma semente, mesma gente; o salvamento guarda quem chegou e o que lembra', () => {
  assert.deepEqual(forasteiros(createWorld(9)), forasteiros(createWorld(9)));
  const w = fresh(9);
  const f = forasteiros(w)[0];
  responder(w, ate(w, f, 'chegada'), 0);
  const w2 = migrate(JSON.parse(JSON.stringify(w)))!;
  assert.equal(forasteiros(w2)[0].estado, 'corte');
  assert.equal(estima(forasteiros(w2)[0]), estima(f));
});

test('a história de um forasteiro: chega, trabalha todo mês, pede em três passos, o Pardal conta o segredo, e ele lembra', () => {
  const w = fresh(4);
  const f = forasteiros(w)[0];
  const c = ate(w, f, 'chegada');
  assert.match(c.who, new RegExp(f.nome));
  assert.match(c.title, /^Chega à corte (um|uma) /);
  assert.equal(c.female, f.fem);
  responder(w, c, 0);
  assert.equal(f.estado, 'corte');
  assert.ok(w.chronicle.some((x) => x.title === `Chegou à corte: ${f.nome}`));
  // o primeiro pedido, com a fala de abertura pelo humor e o bordão
  const p0 = ate(w, f, 'passo0');
  assert.ok(p0.opener, 'abre a conversa com a fala dela');
  const e0 = estima(f);
  responder(w, p0, 0);
  assert.ok(estima(f) > e0, 'atender sobe a estima');
  // depois do primeiro passo, o Pardal traz o segredo
  const s = ate(w, f, 'segredo');
  assert.equal(s.person, 'pardal');
  responder(w, s, s.options.length - 1);
  assert.ok(f.segredoVisto);
  // os outros dois passos
  if (f.estado === 'corte') {
    responder(w, ate(w, f, 'passo1'), 0);
    responder(w, ate(w, f, 'passo2'), 0);
    assert.equal(f.passo, 3);
    assert.ok(w.chronicle.some((x) => x.title === `${f.nome} conseguiu o que queria`));
  }
  // cada resposta deixa Fio
  assert.ok(Object.values(w.facts).some((x) => x.key === `forasteiro:${f.id}`));
});

test('o serviço na corte é de verdade: o alquimista rende ao cofre todo mês', () => {
  const w = fresh(5);
  const f = forasteiros(w)[0];
  f.oficio = 'alquimista'; f.estado = 'corte'; f.prox = 1e9;
  const sem = fresh(5);
  forasteiros(sem); sem.forasteiros![0].estado = 'recusado';
  for (const x of [w, sem]) for (let i = 1; i < 6; i++) x.forasteiros![i].estado = 'recusado';
  for (let i = 0; i < 95; i++) { stepDay(w); stepDay(sem); }
  assert.ok(w.treasury.coin - sem.treasury.coin >= 3 * 350 - 1, `o alquimista rendeu ${Math.round(w.treasury.coin - sem.treasury.coin)}`);
});

test('quem fica magoado demais vai embora, e quem nunca é recebido desiste', () => {
  const w = fresh(6);
  const f = forasteiros(w)[0];
  responder(w, ate(w, f, 'chegada'), 0);
  f.mem.push({ id: 'teste', day: w.day, label: 'Você o humilhou na frente da corte', weight: -20 });
  for (let i = 0; i < 31; i++) stepDay(w);
  assert.equal(f.estado, 'partiu');
  assert.ok(w.chronicle.some((x) => x.title === `${f.nome} foi embora`));
  // a segunda pessoa: ninguém recebe
  const g = forasteiros(w)[1];
  for (let i = 0; i < 400 && g.estado === 'esperando'; i++) stepDay(w);
  assert.equal(g.estado, 'recusado');
  assert.ok(estima(g) < 0, 'lembra que ficou sem resposta');
});

test('acolher com o Pardal de olho traz o segredo antes do primeiro pedido', () => {
  const w = fresh(7);
  const f = forasteiros(w)[0];
  responder(w, ate(w, f, 'chegada'), 1);
  const s = ate(w, f, 'segredo', 60);
  assert.ok(s);
  assert.equal(f.passo, 0);
  makeDispatches(w);
});
