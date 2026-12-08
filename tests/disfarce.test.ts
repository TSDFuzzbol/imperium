// Disfarce do soberano (PROPOSTA, 30/11/2026): risco anunciado, com saída e com troco. Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { alvos, chanceReconhecer, tardesLivres, TARDES } from '../src/engine/systems/agenda';
import { lowerHunger } from '../src/engine/systems/people';
import { WEEK_DAYS } from '../src/engine/systems/triagem';
import type { AcaoId, Lugar } from '../src/engine/systems/agenda';
import type { World } from '../src/engine/types';
import { jogarCena } from './fixtures/cenas';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
const proxSemana = (w: World) => stepDays(w, WEEK_DAYS - (w.day % WEEK_DAYS) + 1);
/** Primeira semente em que reconhecem o soberano no lugar dado (o sorteio é do mundo, então é determinístico). */
function reconhecido(l: Lugar, querPego: boolean): World {
  for (let seed = 1; seed < 400; seed++) {
    const w = fresh(seed);
    agir(w, 'disfarce', l);
    jogarCena(w); // a noite é uma cena: ser reconhecido só se decide no fim
    if (!!w.agenda?.reconhecido === querPego) return w;
  }
  throw new Error('nenhuma semente serviu');
}

test('sair disfarçado gasta uma tarde, uma vez por semana, e a chance de ser reconhecido aparece antes', () => {
  const w = fresh(4);
  const op = alvos(w, 'disfarce');
  assert.equal(op.length, 3);
  for (const o of op) assert.match(o.dica, /reconhecer \d+%/);
  assert.equal(agir(w, 'disfarce', 'taverna'), null);
  assert.equal(tardesLivres(w), TARDES - 1);
  assert.match(agir(w, 'disfarce', 'quartel') ?? '', /Uma noite fora por semana/);
  assert.ok(w.chronicle.some((c) => /disfarçad/.test(c.title)));
  assert.ok(w.factIndex['disfarce:taverna'], 'sem Fio do que foi ouvido');
});

test('voltar ao mesmo lugar aumenta a chance de ser reconhecido; o ofício antigo ajuda a se misturar', () => {
  const w = fresh(4);
  w.sovereign.oficio = 'copista';
  const c0 = chanceReconhecer(w, 'quartel');
  agir(w, 'disfarce', 'quartel'); jogarCena(w); proxSemana(w); delete w.agenda!.reconhecido;
  assert.ok(chanceReconhecer(w, 'quartel') > c0 + 0.1, 'a segunda noite no mesmo lugar não ficou mais arriscada');
  const x = fresh(4);
  x.sovereign.oficio = 'cavalarico';
  assert.ok(chanceReconhecer(x, 'quartel') < c0, 'o cavalariço não se mistura melhor no quartel');
  for (const l of ['taverna', 'quartel', 'cozinhas'] as Lugar[]) {
    const c = chanceReconhecer(w, l);
    assert.ok(c >= 0.05 && c <= 0.6, `${l}: ${c}`);
  }
});

test('na taverna, o soberano ouve a fome de verdade, não a do relatório', () => {
  const w = fresh(9);
  stepDays(w, 120); // tempo para a fome aparecer em algum lugar
  agir(w, 'disfarce', 'taverna');
  const f = w.facts[w.factIndex['disfarce:taverna']];
  const pior = Math.max(...Object.values(w.provinces).filter((p) => p.id !== 'valtheris').map((p) => lowerHunger(p)));
  if (pior > 0.05) assert.equal(f.value, Math.round(pior * 100));
  else assert.match(f.label, /O que se diz/);
});

test('reconhecido, o soberano escolhe a saída: brindar agrada a capital e desagrada as casas; de fininho não mexe em nada', () => {
  const base = reconhecido('taverna', true);
  assert.equal(base.agenda!.reconhecido, 'taverna');
  const saidas = alvos(base, 'saida').map((a) => a.id);
  assert.deepEqual(saidas, ['brindar', 'fininho']);
  const ouvido = base.factIndex['disfarce:taverna'];
  assert.ok(ouvido, 'o troco: o que foi ouvido antes de reconhecerem ficou');

  const brinde = clone(base), fininho = clone(base);
  assert.equal(agir(brinde, 'saida', 'brindar'), null);
  assert.equal(agir(fininho, 'saida', 'fininho'), null);
  const mem = (w: World, g: string) => w.groups[g as 'exercito'].memory.find((m) => m.id === 'brinde')?.weight ?? 0;
  assert.ok(mem(brinde, 'povo:valtheris') > 0);
  const casa = Object.values(brinde.groups).find((g) => g.id.startsWith('casa:') && g.present)!.id;
  assert.ok(mem(brinde, casa) < 0);
  assert.equal(mem(fininho, 'povo:valtheris'), 0);
  assert.equal(mem(fininho, casa), 0);
  assert.equal(brinde.agenda!.reconhecido, undefined);
  assert.match(agir(brinde, 'saida', 'brindar') ?? '', /Ninguém reconheceu/);
  // a saída não gasta tarde
  assert.equal(tardesLivres(brinde), TARDES - 1);

  // ninguém escolhe: a semana vira e fica só o boato, sem punição
  const esquece = clone(base);
  proxSemana(esquece);
  assert.equal(alvos(esquece, 'saida').length, 0);
});

test('o pior caso do disfarce é pequeno: um brinde mexe pouco nas casas', () => {
  const w = reconhecido('quartel', true);
  agir(w, 'saida', 'brindar');
  stepDays(w, 30);
  const ref = reconhecido('quartel', true); stepDays(ref, 30);
  for (const g of Object.values(w.groups)) if (g.id.startsWith('casa:')) assert.ok(w.groups[g.id].acceptance - ref.groups[g.id].acceptance > -4, `${g.id} caiu demais`);
  assert.ok(w.groups.exercito.memory.some((m) => m.id === 'brinde' && m.weight > 0));
});

test('não ser reconhecido não deixa saída pendente', () => {
  const w = reconhecido('cozinhas', false);
  assert.equal(alvos(w, 'saida').length, 0);
  assert.ok(w.chronicle.some((c) => /disfarçad/.test(c.title)));
});
