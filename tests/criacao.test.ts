// Criação do soberano: retrato pixel, brasão no mundo e migração do save v2 → v3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, DEFAULT_SOVEREIGN } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { migrate } from '../src/engine/save';
import { SAVE_VERSION } from '../src/engine/types';
import { BRASOES } from '../src/data/brasoes';
import { pixelPortrait, portraitPixels, PW, PH } from '../src/ui/pixelPortrait';
import type { Face } from '../src/ui/portrait';

const face = (p: Partial<Face> = {}): Face => ({ skin: 1, hair: 1, hairStyle: 1, beard: 1, scar: false, build: 1, age: 34, female: false, mood: 0, wear: 'nada', mantle: 'simples', ...p });

test('retrato pixel: grade 40x48, determinístico, todas as combinações sem erro', () => {
  const a = pixelPortrait(face()), b = pixelPortrait(face());
  assert.equal(a, b);
  for (const female of [false, true]) for (let skin = 0; skin < 5; skin++) for (let hair = 0; hair < 6; hair++) for (let hairStyle = 0; hairStyle < 5; hairStyle++) for (let beard = 0; beard < 3; beard++) {
    const g = portraitPixels(face({ female, skin, hair, hairStyle, beard, scar: beard === 1, age: 20 + hair * 8, wear: skin % 2 ? 'coroa' : 'nada', mantle: skin % 2 ? 'real' : 'simples' }));
    assert.equal(g.length, PH);
    assert.ok(g.every((r) => r.length === PW));
  }
});

test('retrato pixel: as escolhas mudam o desenho', () => {
  const base = JSON.stringify(portraitPixels(face()));
  for (const p of [{ skin: 3 }, { hair: 5 }, { hairStyle: 3 }, { beard: 2 }, { scar: true }, { age: 60 }, { female: true }, { wear: 'coroa' as const }, { mantle: 'real' as const }])
    assert.notEqual(JSON.stringify(portraitPixels(face(p))), base, JSON.stringify(p));
});

test('o brasão escolhido fica no mundo e aparece na crônica da coroação', () => {
  const w = createWorld(5, { ...DEFAULT_SOVEREIGN, brasao: 'vassoura' });
  bootstrap(w);
  assert.equal(w.sovereign.brasao, 'vassoura');
  assert.ok(w.chronicle.some((c) => c.text.includes('vassoura e chave')));
  assert.equal(BRASOES.length, 12);
});

test('save v2 (sem brasão) migra para v3 com coroa e trigo e segue determinístico', () => {
  const w = createWorld(8);
  bootstrap(w);
  const raw = JSON.parse(JSON.stringify(w));
  raw.version = 2; delete raw.sovereign.brasao;
  const a = migrate(structuredClone(raw))!, b = migrate(structuredClone(raw))!;
  assert.equal(a.version, SAVE_VERSION);
  assert.equal(a.sovereign.brasao, 'trigo');
  stepDays(a, 60); stepDays(b, 60);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
});
