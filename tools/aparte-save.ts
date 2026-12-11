// Gera um salvamento com um acontecimento na sala do trono e alguém da corte assistindo ("Também na sala", 11/12/2026).
// Uso: npx tsx tools/aparte-save.ts [semente] [bom|ma] > /tmp/aparte.json && node tools/shot-aparte.cjs /tmp/aparte.json
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { lembrar } from '../src/engine/systems/elenco';
import { agendar, narrador } from '../src/engine/systems/eventos';
import { weekDispatches } from '../src/engine/systems/triagem';
import { EVENTO } from '../src/data/eventos';

const seed = +(process.argv[2] ?? 4);
const bom = process.argv[3] === 'bom';
const w = createWorld(seed); bootstrap(w);
for (let i = 0; i < 40; i++) {
  stepDays(w, 1);
  for (const d of weekDispatches(w)) if (issue(w, { decree: d.options[0].decree, publico: true, dispatch: d.id })) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
}
w.people.ulric.memory = [];
lembrar(w, 'ulric', { id: 'soldo:teste', label: bom ? 'Você pagou o soldo atrasado dos homens de Rhovan' : 'Você deixou o soldo atrasado dos homens de Rhovan sem resposta', weight: bom ? 10 : -10 }, false);
(narrador(w).apartes ??= {}).ulric = -999;
agendar(w, EVENTO['cavalo-premio'], 'rhovan', 'Joana Cabrita', w.day, true);
for (let i = 0; i < 10 && !weekDispatches(w).some((d) => d.aparte); i++) stepDays(w, 1);
const d = w.dispatches.find((x) => x.aparte && !x.answered);
if (!d) throw new Error('nenhum acontecimento com alguém assistindo');
// o cartão fica sozinho na sala: os outros são respondidos
for (const x of weekDispatches(w)) if (x !== d) if (issue(w, { decree: x.options[0].decree, publico: true, dispatch: x.id })) issue(w, { decree: { verb: 'dispensar', dispatch: x.id }, publico: true });
d.week = w.week.index;
delete w.reacao;
process.stdout.write(JSON.stringify(w));
