// Mede a fome e a inquietação em reinados de alguns anos, por trimestre (docs/systems/fome.md).
// Uso: npx tsx tools/medir-fome.ts [parado|crises] [anos = 3] [detalhe]
//   parado: ninguém faz nada; crises: responde uma vez a cada etapa de crise com rosto (1ª resposta que der certo);
//   atento: como crises, e volta a responder a cada 60 dias enquanto a crise estiver aberta.
// Cada célula: revoltas/motins · fome média dos camponeses (%) · humor médio do povo.
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { PROVS } from '../src/engine/types';
import { issue } from '../src/engine/decrees';
import { crisesAbertas, respostas } from '../src/engine/systems/crises';
import { lowerHumor } from '../src/engine/systems/people';

const modo = process.argv[2] ?? 'parado';
const anos = Number(process.argv[3] ?? 3);
const detalhe = process.argv[4] === 'detalhe';
const sementes = [3, 7, 11, 19, 23, 42];
let totalRev = 0;
for (const seed of sementes) {
  const w = createWorld(seed); bootstrap(w);
  const feito = new Set<string>(); const emRevolta = new Set<string>(); const row: string[] = []; let maxRev = 0;
  for (let d = 0; d < anos * 360; d++) {
    stepDay(w);
    if (modo !== 'parado') for (const c of crisesAbertas(w)) {
      const k = modo === 'atento' ? `${c.id}:${c.etapa}:${Math.floor((w.day - c.desde) / 60)}` : `${c.id}:${c.etapa}`;
      if (feito.has(k)) continue; feito.add(k);
      for (const r of respostas(w, c)) if (!issue(w, { decree: r.decree, publico: true })) break;
    }
    if (detalhe) for (const id of PROVS) if (w.provinces[id].unrest === 'revolta' && !emRevolta.has(id)) {
      const f = w.facts[w.factIndex[`humor:${id}:camponeses`]];
      const piores = f.factors.slice(1).filter((x) => (x.amount ?? 0) < -1).sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0)).slice(0, 4);
      console.log(`  ${seed} dia ${w.day}: ${id} em revolta — ${piores.map((x) => `${x.label} ${Math.round((x.amount ?? 0) / 0.4)}`).join('; ')}`);
    }
    for (const id of PROVS) if (w.provinces[id].unrest === 'revolta') emRevolta.add(id); else emRevolta.delete(id);
    const rev = PROVS.filter((id) => w.provinces[id].unrest === 'revolta').length;
    maxRev = Math.max(maxRev, rev);
    if (d % 90 === 89) {
      const mot = PROVS.filter((id) => w.provinces[id].unrest === 'motins').length;
      const fome = PROVS.reduce((a, id) => a + w.provinces[id].strata.camponeses.hunger, 0) / PROVS.length;
      const hum = PROVS.reduce((a, id) => a + lowerHumor(w.provinces[id]), 0) / PROVS.length;
      row.push(`${rev}/${mot}·${Math.round(fome * 100)}%·${Math.round(hum)}`);
      if (process.argv[5] === 'provincias') console.log(seed, d, PROVS.map((id) => { const p = w.provinces[id]; return `${id.slice(0, 4)} f${Math.round(p.strata.camponeses.hunger * 100)} h${Math.round(lowerHumor(p))} g${Math.round(p.stock.grao / 1000)}k $${p.price.grao.toFixed(1)} ${p.unrest[0]}`; }).join(' | '));
    }
  }
  totalRev += maxRev;
  console.log(`semente ${seed} (pior: ${maxRev} em revolta) | ${row.join('  ')}`);
}
console.log(`soma do pior momento de revolta nas ${sementes.length} sementes: ${totalRev}`);
