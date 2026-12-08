// Crises com rosto (direção CONFIRMADA pelo Tales em 30/11/2026; limiares e textos PROPOSTA). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { migrate } from '../src/engine/save';
import { crisesAbertas, crisesMensal, crisesRecentes, respostas } from '../src/engine/systems/crises';
import { disposition } from '../src/engine/systems/elenco';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const fome = (w: World, h: number) => { w.provinces.veyra.strata.camponeses.hunger = h; };
const mes = (w: World) => { w.day += 30; crisesMensal(w); };
const povo = (w: World) => w.groups['povo:veyra'].memory.reduce((a, m) => a + m.weight, 0);

test('a fome abre uma crise com rosto, etapa, Fio e pausa', () => {
  const w = fresh(3);
  fome(w, 0.12);
  crisesMensal(w);
  const c = crisesAbertas(w).find((x) => x.tipo === 'fome' && x.prov === 'veyra')!;
  assert.ok(c, 'a crise não abriu');
  assert.equal(c.etapa, 1);
  assert.match(c.fala, /1[0-9] de cada cem/);
  assert.ok(c.fact && w.facts[c.fact]);
  assert.equal(w.pauseRequest, 'O pão vira briga em Veyra');
  assert.ok(w.chronicle.some((e) => e.title === 'O pão vira briga em Veyra' && e.text.startsWith('Bento Cardo')));
});

test('piorar sem nenhuma ação da coroa: quem fala pela crise e o povo lembram', () => {
  const a = fresh(3), b = JSON.parse(JSON.stringify(a)) as World;
  for (const w of [a, b]) { fome(w, 0.04); crisesMensal(w); mes(w); }
  // em b, a coroa manda grão antes de piorar
  assert.equal(issue(b, { decree: { verb: 'isentar', prov: 'veyra', months: 3 }, publico: true }), null);
  for (const w of [a, b]) { fome(w, 0.22); mes(w); }
  assert.equal(crisesAbertas(a).find((x) => x.prov === 'veyra')!.etapa, 2);
  assert.ok(disposition(a, 'bento') < disposition(b, 'bento') - 3, `bento: sem ação ${disposition(a, 'bento')}, com ação ${disposition(b, 'bento')}`);
  assert.ok(povo(a) < povo(b));
});

test('a crise só acaba depois de dois meses bons, e quem foi ajudado agradece', () => {
  const w = fresh(4);
  fome(w, 0.05); crisesMensal(w); mes(w);
  const c = crisesAbertas(w)[0];
  const d = respostas(w, c).find((o) => o.decree.verb === 'isentar')!.decree;
  assert.equal(issue(w, { decree: d, publico: true }), null);
  const antes = disposition(w, 'bento');
  fome(w, 0.01); mes(w);
  assert.equal(crisesAbertas(w).length, 1, 'acabou com um mês só');
  mes(w);
  assert.equal(crisesAbertas(w).length, 0);
  assert.equal(crisesRecentes(w).length, 1);
  assert.ok(disposition(w, 'bento') > antes);
  assert.ok(w.chronicle.some((e) => e.title === 'Acabou: fome em Veyra'));
});

test('sem fazer nada, o mundo produz crises de verdade, todas com rosto e Fio', () => {
  // Até 02/12/2026 pedia 3 crises em cada uma das sementes 3 e 7. Com os forasteiros ocupando lugares na sala do trono,
  // a semente 7 passou a ter 2 e a 3 passou a ter 6: a quantidade varia com o caos de cada partida. Depois pedia pelo
  // menos 2 em cada semente e 9 somando três sementes.
  // 08/12/2026 (cofre num reino parado): boa parte dessas crises era desordem nascida de uma mágoa sem teto (a Igreja
  // e as casas iam ao último degrau só por não serem recebidas, e os sermões incendiavam as províncias). Com a mágoa
  // dosada, um reino parado tem de 0 a 3 crises em três anos. Agora pede crises em pelo menos metade de seis sementes
  // e 6 no total (registrado em PENDENCIAS.md, seção D).
  let total = 0, comCrise = 0;
  const sementes = [3, 7, 11, 19, 23, 42];
  for (const seed of sementes) {
    const w = fresh(seed);
    for (let i = 0; i < 1080; i++) stepDay(w);
    const all = [...crisesAbertas(w), ...crisesRecentes(w)];
    total += all.length;
    if (all.length) comCrise++;
    for (const c of all) { assert.ok(c.fala.length > 10); assert.ok(c.fact && w.facts[c.fact], 'crise sem Fio'); }
    assert.ok(!w.chronicle.some((e) => /undefined|NaN/.test(e.text)));
  }
  assert.ok(comCrise >= sementes.length / 2, `só ${comCrise} de ${sementes.length} partidas tiveram crise`);
  assert.ok(total >= 6, `só ${total} crises em ${sementes.length} partidas de três anos`);
});

test('as crises sobrevivem ao salvamento, e um save antigo sem elas continua', () => {
  const w = fresh(3);
  fome(w, 0.12); crisesMensal(w);
  const c = migrate(JSON.parse(JSON.stringify(w)))!;
  assert.deepEqual(c.crises, w.crises);
  const old = JSON.parse(JSON.stringify(fresh(3)));
  delete old.crises;
  const m = migrate(old)!;
  assert.equal(crisesAbertas(m).length, 0);
  for (let i = 0; i < 40; i++) stepDay(m);
});

test('a primeira etapa só vira crise se durar dois meses, e motins com fome entram na crise de fome', () => {
  const w = fresh(6);
  fome(w, 0.05); crisesMensal(w);
  assert.equal(crisesAbertas(w).length, 0, 'abriu com um mês só');
  mes(w);
  assert.equal(crisesAbertas(w).length, 1);
  w.provinces.veyra.unrest = 'revolta';
  mes(w);
  const abertas = crisesAbertas(w).filter((c) => c.prov === 'veyra');
  assert.equal(abertas.length, 1, 'a revolta abriu outra crise');
  assert.equal(abertas[0].tipo, 'fome');
  assert.ok(abertas[0].motins);
  assert.equal(abertas[0].etapa, 1, 'a revolta não fez a fome subir de etapa');
  mes(w);
  assert.equal(crisesAbertas(w).find((c) => c.prov === 'veyra')!.etapa, 1, 'a etapa voltou atrás com a revolta ainda de pé');
});
