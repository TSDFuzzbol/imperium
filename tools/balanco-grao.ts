// Balanço do grão do reino, mês a mês: estoque total, colheita média, fome e preço médio.
// Uso: npx tsx tools/balanco-grao.ts [semente = 7] [meses = 30]
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { PROVS } from '../src/engine/types';
import { dateOf } from '../src/engine/core';
import { lowerHumor, totalPop } from '../src/engine/systems/people';

const seed = Number(process.argv[2] ?? 7);
const meses = Number(process.argv[3] ?? 30);
const w = createWorld(seed); bootstrap(w);
for (let m = 0; m < meses; m++) {
  for (let d = 0; d < 30; d++) stepDay(w);
  const P = PROVS.map((id) => w.provinces[id]);
  const stock = P.reduce((a, p) => a + p.stock.grao, 0);
  const pop = P.reduce((a, p) => a + totalPop(p), 0);
  const hf = P.map((p) => Math.round(p.lastHarvestFactor * 100)).join(',');
  const fome = P.reduce((a, p) => a + p.strata.camponeses.hunger, 0) / 8;
  const preco = P.reduce((a, p) => a + p.price.grao, 0) / 8;
  const hum = P.reduce((a, p) => a + lowerHumor(p), 0) / 8;
  const dt = dateOf(w.day);
  console.log(`${dt.year}/${String(dt.month).padStart(2)} estoque ${Math.round(stock / 1000)}k (${(stock / (pop * 0.1)).toFixed(1)} meses) colheita[${hf}] fome ${Math.round(fome * 100)}% preço ${preco.toFixed(2)} humor ${Math.round(hum)} ${P.map((p) => p.unrest[0]).join('')}`);
}
