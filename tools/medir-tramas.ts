// Mede quantas tramas nascem numa partida (PROPOSTA, 08/12/2026), com três jeitos de jogar.
// Uso: npx tsx tools/medir-tramas.ts [anos]
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { disposition } from '../src/engine/systems/elenco';
import type { World } from '../src/engine/types';

type Jeito = 'sim' | 'nao' | 'misto';
function jogar(seed: number, jeito: Jeito, dias: number) {
  const w = createWorld(seed); bootstrap(w);
  const tramas: string[] = [];
  let ultima: number | undefined;
  let minDisp = 0;
  for (let i = 0; i < dias; i++) {
    for (let k = 0; k < 20; k++) {
      const d = weekDispatches(w)[0];
      if (!d) break;
      const os = d.options;
      const o = jeito === 'sim' ? os[0] : jeito === 'nao' ? os[os.length - 1] : os[(k + i) % os.length];
      const err = issue(w, { decree: o.decree, publico: true, dispatch: d.id });
      if (err) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
    }
    stepDay(w);
    const t = (w as World).trama;
    if (t && t.desde !== ultima) { ultima = t.desde; tramas.push(`${t.lider}@${Math.round(t.desde / 30)}${(t as any).tipo ? ':' + (t as any).tipo : ''}`); }
    if (t?.fim && !tramas[tramas.length - 1].includes('→')) tramas[tramas.length - 1] += `→${t.fim.como}`;
  }
  const ds = ['ysolene', 'vhalmar', 'lisandro', 'otaviano', 'clemencia'].map((id) => `${id.slice(0, 4)}:${Math.round(disposition(w, id as any))}`);
  return { tramas, ds: ds.join(' ') };
}
const anos = +(process.argv[2] ?? 3);
for (const jeito of (process.argv[3] ? [process.argv[3]] : ['sim', 'nao', 'misto']) as Jeito[]) for (const seed of [3, 7, 11]) console.log(jeito.padEnd(6), seed, JSON.stringify(jogar(seed, jeito, 360 * anos)));
