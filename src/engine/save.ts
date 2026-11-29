// Versões do salvamento. Nunca renomear campo: cada versão nova ganha uma migração testada.
import { createPeople, introducePeople } from './systems/elenco';
import { openWeek } from './systems/triagem';
import { SAVE_VERSION } from './types';
import type { World } from './types';

type Raw = { version?: unknown } & Record<string, unknown>;

/** v1 (até 28/11/2026) → v2: o elenco com memória começa vazio, como se ninguém tivesse sido recebido ainda. */
function v1to2(w: Raw): Raw {
  const out = { ...w, version: 2, people: createPeople() };
  introducePeople(out as unknown as World);
  return out;
}

/** v2 → v3: a triagem semanal. Os pedidos abertos entram na sala do trono da semana atual, até o limite. */
function v2to3(w: Raw): Raw {
  const out = { ...w, version: 3 } as unknown as World;
  openWeek(out);
  return out as unknown as Raw;
}

/** v3 → v4 (29/11/2026): o soberano ganha brasão. Partidas antigas ficam com o padrão, coroa e trigo. */
function v3to4(w: Raw): Raw {
  const sov = (w.sovereign ?? {}) as Record<string, unknown>;
  return { ...w, version: 4, sovereign: { ...sov, brasao: typeof sov.brasao === 'string' ? sov.brasao : 'trigo' } };
}

const MIGRATIONS: Record<number, (w: Raw) => Raw> = { 1: v1to2, 2: v2to3, 3: v3to4 };

/** Lê um salvamento de qualquer versão conhecida. Retorna null se não for um mundo do Imperium. */
export function migrate(raw: unknown): World | null {
  if (!raw || typeof raw !== 'object') return null;
  let w = raw as Raw;
  if (typeof w.version !== 'number' || !w.provinces || !w.rng) return null;
  while ((w.version as number) < SAVE_VERSION) {
    const step = MIGRATIONS[w.version as number];
    if (!step) return null;
    w = step(w);
  }
  return w.version === SAVE_VERSION ? (w as unknown as World) : null;
}
