// Mede quantos acontecimentos nascem da memória (PROPOSTA de 03/12/2026).
// Uso: npx tsx tools/medir-memoria.ts [dias] [sementes...]
// Também conta quantos acontecimentos tiveram alguém da corte assistindo ("Também na sala", 11/12/2026).
// Joga respondendo cada cartão com uma opção sorteada e, a cada 2 meses, aumenta ou baixa o imposto de uma província.
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { PROVS } from '../src/engine/types';
import { rand, seedRng } from '../src/engine/rng';

const dias = Number(process.argv[2] ?? 720);
const sementes = process.argv.slice(3).map(Number);
for (const seed of sementes.length ? sementes : [3, 7, 11]) {
  const w = createWorld(seed); bootstrap(w);
  const r = seedRng(seed * 31 + 1);
  const cont = { total: 0, escolha: 0, passado: 0, inicio: 0 };
  const ids: string[] = [];
  const sala: string[] = [];
  const vistos = new Set<string>();
  for (let i = 0; i < dias; i++) {
    if (i % 60 === 30) {
      const p = PROVS[Math.floor(rand(r) * PROVS.length)];
      issue(w, { decree: { verb: 'taxar', prov: p, rate: rand(r) < 0.5 ? 0.16 : 0.03 }, publico: true });
    }
    for (let k = 0; k < 20; k++) {
      const d = weekDispatches(w)[0]; if (!d) break;
      if (d.topic?.startsWith('evento:') && !d.topic.includes(':s:') && !vistos.has(d.id)) {
        vistos.add(d.id);
        cont.total++;
        if (d.aparte) sala.push(`${d.aparte.quem}${d.aparte.bom ? '+' : '-'}`);
        if (d.motivo) { cont[d.motivo.tipo]++; ids.push(`${d.topic.split(':')[1]}(${d.motivo.tipo[0]})`); }
      }
      const o = d.options[Math.floor(rand(r) * d.options.length)];
      if (issue(w, { decree: o.decree, publico: true, dispatch: d.id })) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
    }
    stepDay(w);
  }
  const ini = w.inicio!;
  console.log(`semente ${seed}: ${cont.total} acontecimentos em ${dias} dias; da memória ${cont.escolha}, do passado ${cont.passado}, do começo ${cont.inicio}`);
  console.log(`  começo: ${ini.situacoes.map((s) => `${s.id}@${s.prov}`).join(', ')} · laços ${ini.lacos.map((l) => `${l.pessoa}${l.bom ? '+' : '-'}`).join(' ')} · ${ini.rival.nome} · passado ${ini.passado.id}`);
  console.log(`  ${ids.join(', ')}`);
  console.log(`  também na sala: ${sala.length} de ${cont.total} · ${sala.join(' ')}`);
}
