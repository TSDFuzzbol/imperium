// Raio-x do cofre: de onde entra e para onde sai o dinheiro, ano a ano, num reino parado.
// Uso: npx tsx tools/raio-x-cofre.ts [parado|sala] [sementes...]
//   parado: ninguém faz nada; sala: recebe todo mundo na sala do trono (alterna as opções) e responde às crises.
// Por ano (média mensal, mil coroas): impostos, pedágios+tarifas, terras | juros, administração, soldo, corte | outros (eventos, decretos, cenas) | dívida e soldados no fim do ano.
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { latest } from '../src/engine/core';
import { PROVS } from '../src/engine/types';
import { inWeek } from '../src/engine/systems/triagem';
import { crisesAbertas, respostas } from '../src/engine/systems/crises';

const modo = process.argv[2] ?? 'parado';
const seeds = process.argv.slice(3).map(Number); if (!seeds.length) seeds.push(3, 7, 11, 19, 23, 42);
const k = (n: number) => (n / 1000).toFixed(1).padStart(5);
for (const seed of seeds) {
  const w = createWorld(seed); bootstrap(w);
  issue(w, { decree: { verb: 'credito_liga', accept: false }, publico: true });
  console.log(`\nsemente ${seed}: cofre inicial ${k(w.treasury.coin)} dívida ${k(w.treasury.debt)}`);
  console.log('ano  imposto ped+tar terras | juros  admin  soldo  corte | outros | cofre  dívida soldados revoltas');
  let acc: Record<string, number> = {}; let outros = 0; let prev = w.treasury.coin; let lastTes = latest(w, 'tesouro'); const feito = new Set<string>(); let vez = 0;
  for (let d = 0; d < 5 * 360; d++) {
    stepDay(w);
    if (modo === 'sala') {
      for (const c of crisesAbertas(w)) {
        const kk = `${c.id}:${c.etapa}`; if (feito.has(kk)) continue; feito.add(kk);
        for (const r of respostas(w, c)) if (!issue(w, { decree: r.decree, publico: true })) break;
      }
      for (const disp of w.dispatches.filter((x) => inWeek(w, x))) {
        const ops = disp.options.filter((o) => o.decree.verb !== 'esperar');
        for (let i = 0; i < ops.length; i++) if (!issue(w, { decree: ops[(i + vez) % ops.length].decree, dispatch: disp.id, publico: true })) break;
        vez++;
      }
    }
    const id = latest(w, 'tesouro');
    let mensal = 0;
    if (id && id !== lastTes) {
      lastTes = id;
      for (const f of w.facts[id].factors ?? []) {
        const l = f.label; const a = f.amount ?? 0;
        const key = l.startsWith('Saldo') ? null : l.startsWith('Impostos') ? 'imp' : l.startsWith('Pedágios') || l.startsWith('Tarifas') ? 'pt' : l.startsWith('Terras') ? 'ter'
          : l.startsWith('Juros') ? 'jur' : l.startsWith('Administração') ? 'adm' : l.startsWith('Soldo') ? 'sol' : l.startsWith('Corte') ? 'cor' : 'x:' + l;
        if (key) { acc[key] = (acc[key] ?? 0) + a; mensal += a; }
      }
    }
    outros += w.treasury.coin - prev - mensal; prev = w.treasury.coin;
    if (d % 360 === 359) {
      const m = (x: string) => k((acc[x] ?? 0) / 12);
      const sold = PROVS.reduce((a, p) => a + w.provinces[p].garrison.soldiers, 0);
      console.log(`${1 + Math.floor(d / 360)}   ${m('imp')}  ${m('pt')}  ${m('ter')} | ${m('jur')} ${m('adm')} ${m('sol')} ${m('cor')} | ${k(outros / 12)} | ${k(w.treasury.coin)} ${k(w.treasury.debt)} ${sold} ${PROVS.filter((p) => w.provinces[p].unrest === 'revolta').length} | grupos ${Object.values(w.groups).filter((g) => !g.id.startsWith('povo')).map((g) => g.rung).join('')}`);
      acc = {}; outros = 0;
    }
  }
}
