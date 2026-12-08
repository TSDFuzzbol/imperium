// Mede o cofre em vários reinados de 5 anos (aperto do cofre, docs/systems/aperto.md).
// Uso: npx tsx tools/medir-cofre.ts [parado|crises|saidas]
//   parado: ninguém faz nada; crises: responde toda crise com rosto; saidas: crises + toma as saídas do tesoureiro.
// Mostra quando o tesoureiro avisou, quando o cofre zerou, quantos meses ficou vazio, quantas medidas
// alguém tomou pelo soberano e, a cada semestre, cofre (mil coroas) / províncias em revolta.
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { PROVS } from '../src/engine/types';
import { issue } from '../src/engine/decrees';
import { crisesAbertas, respostas } from '../src/engine/systems/crises';

const modo = process.argv[2] ?? 'parado';
for (const seed of [3, 7, 11, 19, 23, 42]) {
  const w = createWorld(seed); bootstrap(w);
  issue(w, { decree: { verb: 'credito_liga', accept: false }, publico: true }); // mede sem o crédito de 1427
  let aviso = -1, zero = -1, vazio = 0; const row: string[] = []; const feito = new Set<string>();
  for (let d = 0; d < 5 * 360; d++) {
    stepDay(w);
    if (modo !== 'parado') for (const c of crisesAbertas(w)) {
      const k = `${c.id}:${c.etapa}`; if (feito.has(k)) continue; feito.add(k);
      for (const r of respostas(w, c)) if (issue(w, { decree: r.decree, publico: true })) break;
    }
    if (modo === 'saidas') for (const disp of w.dispatches) if (!disp.answered && (disp.topic === 'tesouro' || disp.topic === 'aperto:honra')) {
      disp.week = w.week.index; w.week.received = [];
      for (const o of disp.options) if (!issue(w, { decree: o.decree, dispatch: disp.id, publico: true })) break;
    }
    if (aviso < 0 && (w.aperto?.etapa ?? -1) >= 0) aviso = w.day;
    if (zero < 0 && w.treasury.coin < 1) zero = w.day;
    if (d % 30 === 29 && w.treasury.coin < 1) vazio++;
    if (d % 180 === 179) row.push(`${Math.round(w.treasury.coin / 1000)}k/${PROVS.filter((id) => w.provinces[id].unrest === 'revolta').length}`);
  }
  console.log(`semente ${seed}: aviso dia ${aviso}, zero dia ${zero}, ${vazio} meses vazio, ${w.aperto?.automaticas ?? 0} medidas pelo soberano | ${row.join(' ')}`);
}
