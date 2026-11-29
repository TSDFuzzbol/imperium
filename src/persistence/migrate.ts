// Migração de salvamentos. Código puro: sem tela, sem armazenamento, sem relógio (ADR-0010).
import { WORLD_VERSION } from '../engine/types';
import type { World } from '../engine/types';

/** Por que um salvamento não pôde ser aberto. A mensagem já vem pronta para o jogador. */
export type SaveErrorCode = 'ilegivel' | 'sem-mundo' | 'versao-nova' | 'migracao';
export class SaveError extends Error {
  constructor(public code: SaveErrorCode, message: string) { super(message); this.name = 'SaveError'; }
}

/** Leva o mundo da versão N para a N+1. A chave da tabela é a versão de ORIGEM. */
export type Migration = (raw: Record<string, unknown>) => Record<string, unknown>;
export const MIGRATIONS: Record<number, Migration> = {
  // Quando o formato do mundo mudar: suba WORLD_VERSION e acrescente aqui `1: (raw) => ({ ...raw, campoNovo: valorPadrão })`,
  // com um teste em tests/persistence.test.ts que abre um salvamento antigo (tests/fixtures/).
};

export function readVersion(raw: Record<string, unknown>): number {
  return typeof raw.version === 'number' && Number.isInteger(raw.version) && raw.version >= 1 ? raw.version : 1;
}

/** Aceita o texto ou o objeto de um salvamento, aplica as migrações em cadeia e devolve o mundo na versão atual.
 *  Nunca altera o que recebeu. Em caso de erro lança SaveError e quem chamou decide guardar o original. */
export function migrate(input: unknown, migrations: Record<number, Migration> = MIGRATIONS, target: number = WORLD_VERSION): World {
  let data: unknown = input;
  if (typeof input === 'string') {
    try { data = JSON.parse(input); } catch { throw new SaveError('ilegivel', 'O texto não é um salvamento legível do Imperium.'); }
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new SaveError('sem-mundo', 'Isso não é um salvamento do Imperium.');
  let raw = structuredClone(data) as Record<string, unknown>;
  if (!raw.provinces || !raw.rng) throw new SaveError('sem-mundo', 'Isso não é um salvamento do Imperium.');
  let v = readVersion(raw);
  if (v > target) throw new SaveError('versao-nova', 'Esse salvamento foi feito por uma versão mais nova do jogo. Atualize o jogo para abri-lo.');
  while (v < target) {
    const step = migrations[v];
    if (!step) throw new SaveError('migracao', `Não sei converter um salvamento da versão ${v}.`);
    try { raw = step(raw); } catch { throw new SaveError('migracao', `A conversão do salvamento da versão ${v} para a ${v + 1} falhou.`); }
    v += 1;
    raw.version = v;
  }
  raw.version = v;
  return raw as unknown as World;
}

/** O salvamento como texto, para guardar fora do aparelho. */
export function exportSave(w: World): string {
  return JSON.stringify(w);
}
/** O inverso de exportSave. Aceita também salvamentos antigos (migra). */
export function importSave(text: string): World {
  return migrate(text);
}
