// Mostra os forasteiros de algumas sementes e o que aconteceu com eles: npx tsx tools/forasteiros.ts 3 7 [anos]
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { fmtDate } from '../src/engine/core';
import { estima, forasteiros, maniaDeForasteiro, oficioNome, bordaoDe } from '../src/engine/systems/forasteiros';

const args = process.argv.slice(2).map(Number);
const anos = args.length > 1 && args[args.length - 1] < 20 ? args.pop()! : 2;
for (const seed of args.length ? args : [3, 7]) {
  const w = createWorld(seed); bootstrap(w);
  for (let i = 0; i < 360 * anos; i++) {
    for (const d of w.dispatches.filter((x) => !x.answered && x.topic?.startsWith('forasteiro:') && x.week === w.week.index)) {
      issue(w, { decree: d.options[(w.day + d.title.length) % d.options.length].decree, publico: true, dispatch: d.id });
    }
    stepDay(w);
  }
  console.log(`\nsemente ${seed}:`);
  for (const f of forasteiros(w)) console.log(`  ${f.nome}, ${oficioNome(f)} ${f.de} · chega ${fmtDate(f.chega, false)} · ${f.ambicao}/${f.segredo} · ${f.estado} passo ${f.passo} estima ${estima(f)}\n     ${maniaDeForasteiro(f)} "${bordaoDe(f)}"`);
  console.log('  crônica:', w.chronicle.filter((c) => /forasteir|Chegou à corte|conseguiu o que|foi embora|cansou/.test(c.title + c.text)).map((c) => c.title).join(' | '));
}
