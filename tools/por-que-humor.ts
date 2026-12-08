// Mostra o que compõe o humor dos camponeses de cada província num dia (para achar a causa da inquietação).
// Uso: npx tsx tools/por-que-humor.ts [semente = 7] [dia = 450]
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { PROVS } from '../src/engine/types';

const seed = Number(process.argv[2] ?? 7);
const dia = Number(process.argv[3] ?? 450);
const w = createWorld(seed); bootstrap(w);
for (let d = 0; d < dia; d++) stepDay(w);
for (const id of PROVS) {
  const f = w.facts[w.factIndex[`humor:${id}:camponeses`]];
  const p = w.provinces[id];
  console.log(`\n${id} humor ${Math.round(f.value ?? 0)} (${p.unrest}) imposto ${Math.round(p.taxRate * 100)}% grão ${p.price.grao.toFixed(2)} lack ${p.strata.camponeses.lack.toFixed(2)}`);
  for (const x of f.factors.slice(1)) console.log(`   ${((x.amount ?? 0) / 0.4).toFixed(1).padStart(7)}  ${x.label}`);
}
