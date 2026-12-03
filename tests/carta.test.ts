// A carta do escrivão (PR 3 do pedido do Tales, 03/12/2026: "sinto que as escolhas n mudam nada").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { ecos } from '../src/engine/systems/ecos';
import { tituloCarta } from '../src/engine/systems/carta';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
function jogar(w: World, dias: number, cartas: NonNullable<World['carta']>[] = []) {
  let ultima = w.carta?.dia;
  for (let i = 0; i < dias; i++) {
    for (let k = 0; k < 20; k++) {
      const d = weekDispatches(w)[0];
      if (!d) break;
      // metade das vezes atende, metade dispensa: escolhas fortes para os dois lados
      if ((w.day + k) % 2) { if (issue(w, { decree: d.options[0].decree, publico: true, dispatch: d.id })) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true }); }
      else issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
    }
    stepDay(w);
    if (w.carta && w.carta.dia !== ultima) { ultima = w.carta.dia; cartas.push(JSON.parse(JSON.stringify(w.carta))); }
  }
  return cartas;
}

test('no fim do mês o escrivão conta o que as escolhas causaram, cada linha com o porquê', () => {
  const w = fresh(7);
  const cartas = jogar(w, 200);
  assert.ok(cartas.length >= 5, `só ${cartas.length} cartas em 200 dias`);
  const com = cartas.filter((c) => c.linhas.length);
  assert.ok(com.length >= 4, 'quase nenhuma carta tem o que contar');
  for (const c of com) {
    assert.ok(c.linhas.length <= 6);
    assert.match(tituloCarta(c), /^O que suas escolhas fizeram em [a-zç]+ de \d{4}$/);
    for (const l of c.linhas) assert.ok(!/undefined|NaN|\{/.test(l.texto + (l.porque ?? '')), `linha quebrada: ${l.texto} | ${l.porque}`);
  }
  // os ecos do mês aparecem na carta com o "Porque você…"
  const ecosDoJogo = ecos(w).historia.filter((h) => h.id && !h.id.startsWith('cobra:'));
  assert.ok(ecosDoJogo.length, 'nenhum eco em 200 dias');
  const linhas = cartas.flatMap((c) => c.linhas);
  assert.ok(linhas.some((l) => l.porque?.startsWith('Porque você')), 'nenhum eco chegou à carta');
  assert.ok(linhas.some((l) => /gosta (mais|menos) de você/.test(l.texto) && l.porque), 'nenhum grupo mudou de opinião com porquê');
});

test('a primeira carta só tira a foto do reino; carta sem linhas já nasce lida', () => {
  const w = fresh(3);
  for (let i = 0; i < 40 && !w.carta; i++) stepDay(w);
  assert.ok(w.carta, 'não houve carta no primeiro mês');
  assert.equal(w.carta!.linhas.length, 0);
  assert.equal(w.carta!.lida, true);
});

test('a carta sobrevive ao salvamento e é igual nas duas partidas', () => {
  const a = fresh(11), b = fresh(11);
  jogar(a, 120); jogar(b, 60);
  const c = JSON.parse(JSON.stringify(b)) as World;
  jogar(c, 60);
  assert.equal(JSON.stringify(c.carta), JSON.stringify(a.carta));
});
