// Namoro e casamento (PROPOSTA, 30/11/2026): risco anunciado, com saída e troco. Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { alvos, tardesLivres, TARDES } from '../src/engine/systems/agenda';
import { afetoDe, BRIGA, CASAR_MIN, NAMORO_MIN } from '../src/engine/systems/familia';
import { WEEK_DAYS } from '../src/engine/systems/triagem';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { PretId } from '../src/data/pretendentes';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
const proxSemana = (w: World) => stepDays(w, WEEK_DAYS - (w.day % WEEK_DAYS) + 1);
const afeto = (w: World, id: PretId, v: number) => { w.familia ??= { afeto: {} }; w.familia.afeto[id] = v; };

test('cortejar gasta uma tarde, mostra a chance, sobe o afeto mesmo quando não brilha', () => {
  const w = fresh(2);
  const ops = alvos(w, 'cortejar');
  assert.equal(ops.length, 6);
  for (const o of ops) assert.match(o.dica, /\d+%/);
  const antes = afetoDe(w, 'celene');
  assert.equal(agir(w, 'cortejar', 'celene'), null);
  assert.equal(tardesLivres(w), TARDES - 1);
  assert.ok(afetoDe(w, 'celene') > antes, 'o afeto não subiu');
  assert.match(agir(w, 'cortejar', 'dario') ?? '', /por semana/);
  assert.ok(w.factIndex['familia:celene']);
});

test('passar do limite vira namoro: assumir alegra o grupo da pessoa; segredo não mexe em nada', () => {
  const base = fresh(3);
  afeto(base, 'tobias', NAMORO_MIN - 1);
  agir(base, 'cortejar', 'tobias');
  assert.equal(base.familia!.pendente, 'tobias');
  assert.deepEqual(alvos(base, 'namoro').map((x) => x.id), ['assumir', 'segredo']);
  const as = clone(base), se = clone(base);
  agir(as, 'namoro', 'assumir'); agir(se, 'namoro', 'segredo');
  const mem = (w: World) => w.groups['povo:valtheris'].memory.find((m) => m.id === 'namoro')?.weight ?? 0;
  assert.ok(mem(as) > 0);
  assert.equal(mem(se), 0);
  assert.equal(se.familia!.namoro!.segredo, true);
  assert.equal(alvos(as, 'namoro').length, 0);
});

test('cortejar outra pessoa durante o namoro dá ciúme, e a dica avisa antes', () => {
  const w = fresh(3);
  afeto(w, 'tobias', 50);
  w.familia!.namoro = { id: 'tobias', segredo: false, desde: w.day };
  assert.match(alvos(w, 'cortejar').find((x) => x.id === 'lia')!.dica, /Tobias vai ter ciúme/);
  agir(w, 'cortejar', 'lia');
  assert.ok(afetoDe(w, 'tobias') < 50);
});

test('o pedido só aparece com afeto alto; um não esfria por um mês, sem fechar a porta', () => {
  const w = fresh(4);
  assert.match(agir(w, 'casar') ?? '', /Ninguém gosta/);
  // acha uma semente em que a pessoa diz "ainda não"
  let nao: World | null = null;
  for (let s = 1; s < 200 && !nao; s++) { const x = fresh(s); afeto(x, 'mirela', CASAR_MIN); agir(x, 'casar', 'mirela'); if (!x.familia!.conjuge) nao = x; }
  assert.ok(nao);
  assert.ok(afetoDe(nao!, 'mirela') < CASAR_MIN);
  assert.equal(alvos(nao!, 'casar').length, 0);
  afeto(nao!, 'mirela', CASAR_MIN);
  assert.equal(alvos(nao!, 'casar').length, 0, 'a recusa não esperou');
  stepDays(nao!, 31);
  assert.equal(alvos(nao!, 'casar').length, 1, 'a porta fechou de vez');
});

test('casar com aliança: a casa da noiva comemora, as outras torcem o nariz, o cofre paga a festa', () => {
  let w: World | null = null;
  for (let s = 1; s < 200 && !w; s++) { const x = fresh(s); afeto(x, 'celene', 95); agir(x, 'casar', 'celene'); if (x.familia!.conjuge) w = x; }
  assert.ok(w);
  const mem = (g: string) => w!.groups[g as 'liga'].memory.find((m) => m.id === 'casamento')?.weight ?? 0;
  assert.ok(mem('casa:avarenne') > 0);
  assert.ok(mem('casa:dorn') < 0);
  assert.ok(w!.chronicle.some((c) => c.title === 'O casamento do soberano'));
  assert.match(agir(w!, 'casar', 'dario') ?? '', /já é casad/);
  assert.deepEqual(alvos(w!, 'cortejar').map((x) => x.id), ['celene']);
});

test('o cônjuge sem atenção briga; uma tarde juntos resolve', () => {
  const w = fresh(5);
  afeto(w, 'gaspar', BRIGA + 2);
  w.familia!.conjuge = { id: 'gaspar', desde: w.day };
  stepDays(w, 65);
  assert.equal(w.familia!.brigados, true);
  assert.ok(w.chronicle.some((c) => c.title.includes('bateu a porta')));
  proxSemana(w);
  assert.equal(agir(w, 'cortejar', 'gaspar'), null);
  assert.equal(w.familia!.brigados, false);
  assert.ok(afetoDe(w, 'gaspar') > BRIGA - 10);
});

test('um namoro escondido pode vazar, mas vazar não ofende ninguém', () => {
  let vazou = false;
  for (let s = 1; s < 40 && !vazou; s++) {
    const w = fresh(s);
    afeto(w, 'lia', 50);
    w.familia!.namoro = { id: 'lia', segredo: true, desde: w.day };
    stepDays(w, 200);
    if (!w.familia!.namoro!.segredo) {
      vazou = true;
      assert.ok((w.groups['povo:esteren'].memory.find((m) => m.id === 'namoro')?.weight ?? 0) >= 0);
    }
  }
  assert.ok(vazou, 'em 40 sementes e 200 dias nenhum namoro escondido vazou');
});
