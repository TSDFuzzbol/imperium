import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { WORLD_VERSION } from '../src/engine/types';
import { exportSave, importSave, migrate, SaveError } from '../src/persistence/migrate';
import type { Migration } from '../src/persistence/migrate';

// Salvamento gerado pelo motor de 27/11/2026 (versão 1): semente 7, bootstrap e 60 dias.
const FIXTURE = readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8');

function codigo(fn: () => unknown): string | undefined {
  try { fn(); } catch (e) { return e instanceof SaveError ? e.code : 'outro'; }
  return undefined;
}

test('um salvamento v1 antigo abre na versão atual e o futuro é idêntico ao de antes', () => {
  const migrado = migrate(FIXTURE);
  assert.equal(migrado.version, WORLD_VERSION);
  assert.equal(JSON.stringify(migrado), FIXTURE, 'migrar v1 para v1 não pode mudar nada');
  // Futuro contínuo: mesma semente, 60 dias + 300 dias de uma vez, contra o salvamento + 300 dias.
  const contínuo = createWorld(7); bootstrap(contínuo); stepDays(contínuo, 360);
  stepDays(migrado, 300);
  assert.equal(JSON.stringify(migrado), JSON.stringify(contínuo));
});

test('salvamento sem campo de versão (o mais antigo) conta como v1', () => {
  const sem = JSON.parse(FIXTURE) as Record<string, unknown>;
  delete sem.version;
  assert.equal(migrate(sem).version, WORLD_VERSION);
});

test('migrar nunca altera o que recebeu', () => {
  const entrada = JSON.parse(FIXTURE) as Record<string, unknown>;
  const antes = JSON.stringify(entrada);
  const m1: Record<number, Migration> = { 1: (raw) => { (raw.provinces as Record<string, unknown>).lixo = 1; return { ...raw, extra: true }; } };
  migrate(entrada, m1, 2);
  assert.equal(JSON.stringify(entrada), antes);
});

test('migrações encadeiam na ordem, uma versão por vez', () => {
  const ordem: number[] = [];
  const cadeia: Record<number, Migration> = {
    1: (raw) => { ordem.push(1); return { ...raw, a: 1 }; },
    2: (raw) => { ordem.push(2); assert.equal(raw.a, 1); return { ...raw, b: 2 }; },
  };
  const w = migrate(FIXTURE, cadeia, 3) as unknown as Record<string, unknown>;
  assert.deepEqual(ordem, [1, 2]);
  assert.equal(w.version, 3);
  assert.equal(w.b, 2);
});

test('versão mais nova que a do jogo e migração que falta ou quebra viram erro explicado, sem apagar nada', () => {
  const futuro = { ...(JSON.parse(FIXTURE) as object), version: WORLD_VERSION + 1 };
  assert.equal(codigo(() => migrate(futuro)), 'versao-nova');
  assert.equal(codigo(() => migrate(FIXTURE, {}, 2)), 'migracao');
  assert.equal(codigo(() => migrate(FIXTURE, { 1: () => { throw new Error('x'); } }, 2)), 'migracao');
});

test('texto que não é salvamento vira erro, não exceção solta', () => {
  assert.equal(codigo(() => importSave('isto não é json')), 'ilegivel');
  assert.equal(codigo(() => importSave('{"a":1}')), 'sem-mundo');
  assert.equal(codigo(() => importSave('[]')), 'sem-mundo');
  assert.equal(codigo(() => importSave('null')), 'sem-mundo');
});

test('exportar e importar devolve o mesmo mundo', () => {
  const w = createWorld(3); bootstrap(w); stepDays(w, 45);
  assert.equal(JSON.stringify(importSave(exportSave(w))), JSON.stringify(w));
});
