// Guarda o salvamento no aparelho (IndexedDB). Só a interface usa; o motor nunca importa daqui (ADR-0010).
import type { World } from '../engine/types';
import { migrate, readVersion, SaveError } from './migrate';

const DB = 'imperium', STORE = 'saves';
const ATUAL = 'atual';
/** Cópias do texto bruto, guardadas à parte: nunca são sobrescritas pelo salvamento automático. */
const RECUPERACAO = 'recuperacao';
const ANTES_DA_MIGRACAO = 'antes-da-migracao';

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
}
async function put(key: string, value: string): Promise<boolean> {
  try {
    const db = await idb();
    return await new Promise<boolean>((res) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
      tx.onabort = () => res(false);
    });
  } catch { return false; }
}
async function get(key: string): Promise<string | null> {
  try {
    const db = await idb();
    return await new Promise<string | null>((res) => {
      const r = db.transaction(STORE).objectStore(STORE).get(key);
      r.onsuccess = () => res(typeof r.result === 'string' ? r.result : null);
      r.onerror = () => res(null);
    });
  } catch { return null; }
}

/** Grava o mundo. Devolve false se o aparelho não deixou (o jogo continua). */
export function saveWorld(w: World): Promise<boolean> {
  return put(ATUAL, JSON.stringify(w));
}

export type LoadResult =
  | { kind: 'vazio' }
  | { kind: 'ok'; world: World; migrado: boolean }
  | { kind: 'erro'; erro: SaveError };

/** Abre o salvamento do aparelho. Se ele precisa de migração, guarda antes uma cópia do original;
 *  se não abre, guarda o texto bruto em `recuperacao` e avisa, sem apagar nada. */
export async function loadWorld(): Promise<LoadResult> {
  const txt = await get(ATUAL);
  if (!txt) return { kind: 'vazio' };
  try {
    const world = migrate(txt);
    let before = 1;
    try { before = readVersion(JSON.parse(txt) as Record<string, unknown>); } catch { /* já passou pelo migrate */ }
    const migrado = before !== world.version;
    if (migrado) await put(ANTES_DA_MIGRACAO, txt);
    return { kind: 'ok', world, migrado };
  } catch (e) {
    await put(RECUPERACAO, txt);
    return { kind: 'erro', erro: e instanceof SaveError ? e : new SaveError('ilegivel', 'O salvamento deste aparelho não abriu.') };
  }
}

/** O texto bruto do último salvamento que não abriu (ou null). */
export function loadRecovered(): Promise<string | null> {
  return get(RECUPERACAO);
}
