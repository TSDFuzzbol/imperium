// Mostra o que o narrador fez em algumas sementes: npx tsx tools/narrador.ts 3 7 11 [anos]
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { fmtDate } from '../src/engine/core';
import { EVENTO } from '../src/data/eventos';
import { resumoNarrador } from '../src/engine/systems/eventos';

const args = process.argv.slice(2).map(Number);
const anos = args.length > 1 && args[args.length - 1] < 20 ? args.pop()! : 2;
for (const seed of args.length ? args : [3, 7, 11]) {
  const w = createWorld(seed); bootstrap(w);
  let k = 0;
  for (let i = 0; i < 360 * anos; i++) {
    for (const d of w.dispatches.filter((x) => !x.answered && x.topic?.startsWith('evento:'))) {
      const o = d.options[(k++) % d.options.length];
      issue(w, { decree: o.decree, publico: true, dispatch: d.id });
    }
    stepDay(w);
  }
  const r = resumoNarrador(w);
  const toms = { bom: 0, ruim: 0, misto: 0 } as Record<string, number>;
  for (const h of r.historia) toms[EVENTO[h.id].tom]++;
  console.log(`\nsemente ${seed}: ${r.historia.length} acontecimentos em ${anos} anos (${JSON.stringify(toms)}), tensão agora ${r.tensao}`);
  for (const h of r.historia) console.log(`  ${fmtDate(h.dia)} · ${EVENTO[h.id].tom.padEnd(5)} · ${h.id} (${h.prov})`);
}
