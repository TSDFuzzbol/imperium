// Gera um salvamento com uma trama aberta e várias pistas, para capturas da tela (PROPOSTA, 08/12/2026).
// Uso: npx tsx tools/trama-save.ts [semente] > /tmp/trama.json
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { disposition, lembrar } from '../src/engine/systems/elenco';
import { weekDispatches } from '../src/engine/systems/triagem';
import { tramaAberta } from '../src/engine/systems/tramas';
import type { PersonId, World } from '../src/engine/types';

const seed = +(process.argv[2] ?? 4);
const pendente = process.argv[3] ?? ''; // 'pista', 'carta' ou 'confissao': para quando esse cartão estiver na sala do trono
let best: World | null = null;
for (let s = seed; s < seed + 30 && !best; s++) {
  const w = createWorld(s); bootstrap(w);
  for (let i = 0; i < 30 && !tramaAberta(w); i++) stepDays(w, 30);
  const t = tramaAberta(w);
  if (!t) continue;
  for (const id of ['brasia', 'pardal', 'rosalva', 'isaura', 'teseu'] as PersonId[]) if (id !== t.lider && !t.cumplices!.includes(id)) for (let k = 0; disposition(w, id) < 12 && k < 20; k++) lembrar(w, id, { id: `cena:${k}`, label: 'Você foi bom comigo', weight: 15 }, false);
  for (let i = 0; i < 75 && tramaAberta(w); i++) {
    stepDays(w, 1);
    if (pendente && w.trama!.pistas!.length >= 2 && weekDispatches(w).some((x) => x.topic?.startsWith(`trama:${pendente}`))) { best = w; break; }
    // responde a tudo (quem é ignorado deixa de gostar); nas pistas, de vez em quando diz que é intriga
    for (const d of weekDispatches(w).filter((x) => !x.topic?.startsWith('trama:confissao'))) {
      const o = d.topic?.startsWith('trama:') ? d.options[i % 5 === 0 ? d.options.length - 1 : 0] : d.options[0];
      if (issue(w, { decree: o.decree, publico: true, dispatch: d.id })) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
    }
    const a = tramaAberta(w);
    if (!pendente && a && a.etapa >= 2 && a.pistas!.length >= 4 && !a.revelada && a.pistas!.some((p) => p.aponta)) { best = w; break; }
  }
}
if (!best) throw new Error('nenhuma trama boa para a captura');
process.stdout.write(JSON.stringify(best));
