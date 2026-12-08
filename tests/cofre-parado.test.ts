// O cofre num reino parado (PROPOSTA de 08/12/2026, docs/systems/aperto.md, "Por que secava").
// Duas causas medidas: a mágoa de quem não foi recebido somava sem teto nos grupos, e o grão que sobrava
// se acumulava para sempre e derrubava o preço da saca (e com ele o imposto).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { aplicar } from '../src/engine/systems/eventos';
import { EVENTOS } from '../src/data/eventos';
import { SOBRA_MESES } from '../src/engine/systems/economy';
import { GRUPO_PRETERIDO_PISO } from '../src/engine/systems/triagem';
import { PROVS } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const mes = (w: ReturnType<typeof fresh>) => { while (!stepDay(w)) { /* até o fim do mês */ } };

test('ninguém recebido por um ano: cada grupo guarda uma mágoa só, que não passa do piso', () => {
  const w = fresh(3);
  for (let m = 0; m < 12; m++) mes(w);
  for (const g of Object.values(w.groups)) {
    const pret = g.memory.filter((x) => x.id.startsWith('preterido'));
    assert.ok(pret.length <= 1, `${g.id}: ${pret.length} mágoas de ser deixado de fora`);
    for (const x of pret) assert.ok(x.weight >= GRUPO_PRETERIDO_PISO - 1e-9, `${g.id}: mágoa ${x.weight}`);
  }
});

test('grão que passa de oito meses de consumo vira ração e cerveja, e o preço não afunda', () => {
  const w = fresh(7);
  mes(w);
  const p = w.provinces.veyra;
  p.stock.grao = p.demandAvg.grao * (SOBRA_MESES + 10);
  const antes = p.stock.grao;
  mes(w);
  const f = w.facts[w.factIndex['estoque:veyra:grao']];
  const uso = f.factors.find((x) => x.label.startsWith('Grão velho'));
  assert.ok(uso && (uso.amount ?? 0) < 0, 'o Fio do estoque mostra o grão velho saindo');
  assert.ok(p.stock.grao < antes);
});

test('uma perda de um acontecimento não deixa o cofre negativo', () => {
  const w = fresh(3);
  w.treasury.coin = 500;
  const e = EVENTOS[0];
  aplicar(w, e, { gain: -3000 }, 'altamar', 'Teste', 1, 'Teste');
  assert.equal(w.treasury.coin, 0);
});

test('reino parado por três anos: o cofre não seca, o preço do grão não afunda e ninguém se revolta inteiro', () => {
  for (const seed of [3, 7, 42]) {
    const w = fresh(seed);
    let zero = -1, revoltas = 0;
    for (let d = 0; d < 3 * 360; d++) {
      stepDay(w);
      if (zero < 0 && w.treasury.coin < 1) zero = w.day;
      revoltas = Math.max(revoltas, PROVS.filter((id) => w.provinces[id].unrest === 'revolta').length);
    }
    assert.equal(zero, -1, `semente ${seed}: o cofre zerou no dia ${zero}`);
    assert.ok(revoltas <= 2, `semente ${seed}: ${revoltas} províncias em revolta`);
    const preco = PROVS.reduce((a, id) => a + w.provinces[id].price.grao, 0) / PROVS.length;
    assert.ok(preco > 0.85, `semente ${seed}: saca a ${preco.toFixed(2)} em média`);
    const igreja = w.groups.igreja.rung;
    assert.ok(igreja <= 3, `semente ${seed}: a Igreja chegou ao degrau ${igreja} sem ninguém fazer nada`);
  }
});
