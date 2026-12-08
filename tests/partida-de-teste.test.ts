// Bugs achados jogando uma partida inteira de 3 anos no celular (08/12/2026). Semente e dia sempre fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { makeDispatches } from '../src/engine/reports';
import { textoDe } from '../src/engine/systems/conversas';
import { peticaoSpecs } from '../src/engine/systems/peticoes';
import { nomear } from '../src/engine/systems/cargos';
import { NOMES_F, PETICOES } from '../src/data/peticoes';
import { PEDIDOS } from '../src/data/pedidos';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };

test('"de {o filho}" vira "da Brites" (antes saía "casamento de a Brites")', () => {
  const w = fresh(1);
  w.familia = { afeto: {}, filhos: [{ id: 'f1', nome: 'Brites', female: true, nasceu: w.day - 360, tardes: 0, ensino: {}, temperamento: 'espelho' }] };
  assert.equal(textoDe(w, 'o casamento de {o filho}, e {o filho} sabe'), 'o casamento da Brites, e a Brites sabe');
  w.familia.filhos![0] = { ...w.familia.filhos![0], nome: 'Afonso', female: false };
  assert.equal(textoDe(w, 'o nome de {o filho}, pensando em {o filho}'), 'o nome do Afonso, pensando no Afonso');
  delete w.familia.filhos;
  assert.equal(textoDe(w, 'o casamento de {o filho}'), 'o casamento da criança');
});

test('petição: o nome segue o papel (a viúva não se chama Gaspar) e o retrato sabe que é mulher', () => {
  const w = fresh(2);
  let vistos = 0;
  for (let wk = 0; wk < 120; wk++) {
    w.day += 7;
    for (const s of peticaoSpecs(w)) {
      const p = PETICOES.find((x) => s.topic!.startsWith(`peticao:${x.id}:`))!;
      const fem = NOMES_F.has(s.petitioner!.split(' ')[0]);
      assert.equal(s.female, fem, s.petitioner);
      if (p.fem !== undefined) { vistos++; assert.equal(fem, p.fem, `${p.who} chamado ${s.petitioner}`); }
    }
  }
  assert.ok(vistos > 20, 'quase nenhuma petição com papel de gênero');
});

test('isentar a mesma província de novo não vale: a isenção já está a caminho ou já vale', () => {
  const w = fresh(3);
  const d = { verb: 'isentar' as const, prov: 'veyra' as const, months: 3 };
  assert.equal(issue(w, { decree: d, publico: true }), null);
  assert.match(issue(w, { decree: d, publico: true }) ?? '', /a caminho/);
  for (const o of w.orders) o.done = true;
  w.provinces.veyra.exemptUntilMonth = 9999;
  assert.match(issue(w, { decree: d, publico: true }) ?? '', /já está isenta/);
  assert.equal(issue(w, { decree: { ...d, prov: 'caldris' }, publico: true }), null, 'outra província ainda pode');
});

test('festa recusada só volta na próxima festa, não em dois meses', () => {
  const w = fresh(4);
  const festa = PEDIDOS.find((p) => p.id === 'brasia:festa')!;
  const d = { id: `d:pedido:${festa.id}:${w.day}`, topic: `pedido:${festa.id}`, day: w.day, expires: w.day + 25, answered: true, granted: false, title: festa.title, text: festa.text, who: festa.who, options: [] } as unknown as Dispatch;
  w.dispatches.push(d);
  makeDispatches(w);
  assert.ok((w.topicRest![`pedido:${festa.id}`] ?? 0) >= w.day + festa.again!, 'a festa volta antes de um ano');
});

test('a lembrança do cargo fala do soberano na 3ª pessoa (a carta do escrivão a usa no "Porque você…")', () => {
  const w: World = fresh(5);
  assert.equal(nomear(w, 'tesoureiro', 'isaura'), null);
  const m = w.people.isaura.memory.find((x) => x.id === 'cargo:tesoureiro')!;
  assert.doesNotMatch(m.label, /\bme\b/);
  assert.match(m.label, /^Você a fez/);
});
