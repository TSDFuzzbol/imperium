// Mede o que acontece com cada jeito de jogar (PROPOSTA de 03/12/2026): sim a tudo, prometer sempre, escolher lados.
// Uso: npx tsx tools/medir-disputas.ts [anos]
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { palavra, quebrasRecentes } from '../src/engine/systems/disputas';
import type { World } from '../src/engine/types';

type Jeito = 'sim' | 'promete' | 'lados';
function escolher(w: World, d: World['dispatches'][number], jeito: Jeito, k: number) {
  const os = d.options;
  if (jeito === 'promete') {
    const p = os.find((o) => o.decree.verb === 'gesto' && /:p$/.test(o.decree.gesture));
    if (p) return p;
  }
  if (jeito === 'lados' && os.length > 1 && /^(disputa|palavra):/.test(d.topic ?? '')) return os[k % 2];
  return os[0];
}
function jogar(seed: number, jeito: Jeito, dias: number) {
  const w = createWorld(seed); bootstrap(w);
  let disputas = 0, crises = 0, ultimaCrise: number | undefined;
  for (let i = 0; i < dias; i++) {
    for (let k = 0; k < 20; k++) {
      const d = weekDispatches(w)[0];
      if (!d) break;
      if ((d.topic ?? '').startsWith('disputa:')) disputas++;
      const o = escolher(w, d, jeito, k + i);
      const err = issue(w, { decree: o.decree, publico: true, dispatch: d.id });
      if (err) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
    }
    stepDay(w);
    const P = palavra(w);
    if (P.crise !== undefined && P.crise !== ultimaCrise) { crises++; ultimaCrise = P.crise; }
  }
  const g = Object.values(w.groups).filter((x) => x.present).map((x) => x.acceptance);
  const media = g.reduce((a, b) => a + b, 0) / g.length;
  return { disputas, quebras: palavra(w).quebras.length, recentes: quebrasRecentes(w), crises, media: Math.round(media), min: Math.round(Math.min(...g)), cofre: Math.round(w.treasury.coin), revolta: Object.values(w.provinces).filter((p) => p.unrest === 'revolta').length };
}
const anos = +(process.argv[2] ?? 3);
for (const jeito of ['sim', 'promete', 'lados'] as Jeito[]) {
  for (const seed of [3, 7, 11]) console.log(jeito.padEnd(8), seed, JSON.stringify(jogar(seed, jeito, 360 * anos)));
}
