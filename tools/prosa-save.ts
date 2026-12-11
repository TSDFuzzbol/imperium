// Gera um salvamento com uma conversa a sós aberta numa prosa (PROPOSTA, 11/12/2026), para captura no celular.
// Uso: npx tsx tools/prosa-save.ts [semente] [pessoa] > /tmp/prosa.json && node tools/shot-aparte.cjs ... (ou tools/shot-prosa.cjs)
import { createWorld } from '../src/engine/world';
import { bootstrap } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { CONVERSAS } from '../src/data/conversas';
import type { PersonId } from '../src/engine/types';

const seed = +(process.argv[2] ?? 4);
const id = (process.argv[3] ?? 'brasia') as PersonId;
const w = createWorld(seed); bootstrap(w);
w.people[id].papo = { cap: 3, soltas: CONVERSAS[id]!.soltas.map((s) => s.id) };
issue(w, { decree: { verb: 'agenda', acao: 'conversa', alvo: id }, publico: true });
process.stdout.write(JSON.stringify(w));
