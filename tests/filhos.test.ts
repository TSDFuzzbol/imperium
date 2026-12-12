// Filhos (PROPOSTA, 30/11/2026): anunciados meses antes, parto com risco mostrado e nunca mortal, berço no quarto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { acoesDaLista, alvos, tardesLivres, TARDES } from '../src/engine/systems/agenda';
import { herdeiro, temBebe, PARTO } from '../src/engine/systems/familia';
import { tardeExtra } from '../src/engine/systems/castelo';
import { WEEK_DAYS } from '../src/engine/systems/triagem';
import { calarNarrador } from '../src/engine/systems/eventos';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { PretId } from '../src/data/pretendentes';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
// sem acontecimentos sorteados: aqui se testa a família, e um granizo no ano 1 mudava quando o bebê vinha (e o cofre de um reino parado já estava vazio)
const casado = (seed: number, com: PretId) => { const w = fresh(seed); calarNarrador(w); w.familia = { afeto: { [com]: 90 }, conjuge: { id: com, desde: w.day } }; return w; };
/** Avança mês a mês, mantendo o casal bem, até o bebê ser anunciado. */
function ateEspera(w: World, meses = 60) {
  for (let i = 0; i < meses && !w.familia!.espera; i++) { w.familia!.afeto[w.familia!.conjuge!.id] = 90; stepDays(w, 30); }
  return w.familia!.espera;
}

test('casados e bem, um bebê é anunciado meses antes; a escolha do parto mostra o risco', () => {
  const w = casado(3, 'celene'); // rei e Celene: gravidez
  const e = ateEspera(w);
  assert.ok(e, 'nenhum bebê em 5 anos');
  assert.equal(e!.adocao, false);
  assert.ok(e!.ate - w.day > 200, 'o bebê não foi anunciado com meses de antecedência');
  const ops = alvos(w, 'parto');
  assert.deepEqual(ops.map((o) => o.id), ['casa', 'corte']);
  for (const o of ops) assert.match(o.dica, /\d+% de parto difícil \(nunca mortal\)/);
  w.treasury.coin = Math.max(w.treasury.coin, 5000); // o cofre da semente muda com o reino; o teste é sobre o preço do parto
  const coin = w.treasury.coin;
  assert.equal(agir(w, 'parto', 'corte'), null);
  assert.equal(w.treasury.coin, coin - PARTO.corte.custo);
  assert.equal(alvos(w, 'parto').length, 0);
});

test('o bebê nasce, o berço aparece, o nome se confirma, o reino ganha herdeiro', () => {
  const w = casado(3, 'celene');
  ateEspera(w);
  assert.ok(!temBebe(w));
  assert.ok(!acoesDaLista(w).includes('filho'));
  stepDays(w, w.familia!.espera!.ate - w.day + 1);
  assert.ok(temBebe(w), 'sem berço');
  assert.ok(herdeiro(w));
  assert.equal(alvos(w, 'nome').length, 3);
  const nome = alvos(w, 'nome')[2].id;
  assert.equal(agir(w, 'nome', nome), null);
  assert.equal(herdeiro(w)!.nome, nome);
  assert.ok(w.groups['povo:valtheris'].memory.some((m) => m.id === 'herdeiro' && m.weight > 0));
  assert.ok(acoesDaLista(w).includes('filho'));
  stepDays(w, 2 * 360 + 5);
  assert.ok(!temBebe(w), 'o berço não saiu depois de dois anos');
});

test('casal do mesmo sexo adota: três meses, sem parto', () => {
  const w = casado(5, 'dario'); // rei e Dário
  const e = ateEspera(w);
  assert.ok(e);
  assert.equal(e!.adocao, true);
  assert.ok(e!.ate - w.day <= 90);
  assert.equal(alvos(w, 'parto').length, 0);
  stepDays(w, e!.ate - w.day + 1);
  assert.equal(w.familia!.filhos!.length, 1);
  assert.equal(w.familia!.convalesce, undefined);
});

test('parto difícil nunca mata; se for a rainha, custa uma tarde por semana durante seis semanas', () => {
  let achou = false;
  for (let s = 1; s < 120 && !achou; s++) {
    const w = casado(s, 'dario');
    w.sovereign.title = 'rainha';
    const e = ateEspera(w, 24);
    if (!e) continue;
    stepDays(w, e.ate - w.day + 1);
    if (w.familia!.convalesce) {
      achou = true;
      const extra = (x: typeof w) => (tardeExtra(x) ? 1 : 0); // semanas com uma tarde a mais (castelo.ts, 12/12/2026)
      assert.equal(tardesLivres(w), TARDES + extra(w) - 1);
      assert.equal(w.familia!.filhos!.length, 1);
      stepDays(w, 45);
      assert.equal(tardesLivres(w), TARDES + extra(w));
    }
  }
  assert.ok(achou, 'nenhum parto difícil em 120 sementes (risco de 12%)');
});

test('uma tarde com o filho: tempo junto e, depois dos 3 anos, ele aprende o que você sabe', () => {
  const w = casado(3, 'celene');
  ateEspera(w);
  stepDays(w, w.familia!.espera!.ate - w.day + 1);
  const f = herdeiro(w)!;
  assert.equal(agir(w, 'filho', f.id), null);
  assert.equal(f.tardes, 1);
  assert.equal(Object.keys(f.ensino).length, 0, 'bebê não aprende habilidade');
  stepDays(w, 3 * 360);
  stepDays(w, WEEK_DAYS);
  assert.equal(agir(w, 'filho', f.id), null);
  assert.equal(Object.values(f.ensino).reduce((a, b) => a + b!, 0), 1);
  assert.match(agir(w, 'filho', f.id) ?? '', /por semana/);
});

test('briga ou distância: sem afeto, nada de bebê', () => {
  const w = casado(3, 'celene');
  w.familia!.afeto.celene = 20;
  for (let i = 0; i < 24; i++) { w.familia!.afeto.celene = 20; stepDays(w, 30); }
  assert.equal(w.familia!.espera, undefined);
  assert.equal(w.familia!.filhos, undefined);
});
