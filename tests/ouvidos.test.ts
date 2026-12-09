// O que se ouve a mais, disfarçado: nunca o mesmo boato duas vezes na partida (ADR-0020), sempre tirado do mundo real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap } from '../src/engine/sim';
import { chavesDosBoatos, maisUmaVerdade } from '../src/engine/systems/ouvidos';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };

test('noites seguidas de Leitor de Rostos trazem boatos diferentes, e acabam em "nada de novo"', () => {
  for (const seed of [3, 7, 11]) {
    const w = fresh(seed);
    const n = chavesDosBoatos(w).length;
    assert.ok(n >= 3, `semente ${seed}: o mundo tem só ${n} boatos`);
    const ouvidos = new Set<string>();
    for (let i = 0; i < n; i++) {
      const t = maisUmaVerdade(w);
      assert.ok(t.startsWith('E mais: '), t);
      assert.ok(!ouvidos.has(t), `semente ${seed}: repetiu "${t}"`);
      ouvidos.add(t);
    }
    assert.equal(new Set(w.agenda!.ouvidos).size, n);
    const depois = maisUmaVerdade(w);
    assert.ok(!depois.includes('homens em armas'), 'o número do rival não volta sem mudar');
    assert.ok(!depois.startsWith('E mais: '), `sem novidade, não inventa: "${depois}"`);
  }
});

test('o número do rival só volta quando o exército dele muda de verdade', () => {
  const w = fresh(5);
  const tropas = () => chavesDosBoatos(w).find((k) => k.startsWith('rival:tropas:'))!;
  const antes = tropas();
  maisUmaVerdade(w); w.agenda!.ouvidos = [antes];
  assert.ok(!chavesDosBoatos(w).filter((k) => !w.agenda!.ouvidos!.includes(k)).includes(antes));
  w.karsk.troops += 2000;
  assert.notEqual(tropas(), antes, 'com 2000 homens a mais, é notícia nova');
});

test('trama escondida: primeiro se ouve o grupo, depois o nome de um cúmplice, que vira pista', () => {
  const w = fresh(9);
  w.trama = { lider: 'otaviano', grupo: 'igreja', etapa: 1, desde: w.day, proxima: w.day + 60, cumplices: ['brasia'], pistas: [] } as unknown as NonNullable<typeof w.trama>;
  assert.ok(maisUmaVerdade(w).includes('reunindo à noite'));
  assert.ok(maisUmaVerdade(w).includes('meia-noite'));
  const p = w.trama!.pistas!.find((x) => x.aponta === 'brasia');
  assert.ok(p && p.verdade, 'o nome do cúmplice entrou nas pistas');
});
