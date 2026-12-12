// O castelo (12/12/2026): a corte circula pelas salas, ouvir da porta é de graça, às vezes sobra uma tarde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { deOndeVem, ondeEsta, ouvirDaPorta, quemNaSala, SALAS_CASTELO, tardeExtra } from '../src/engine/systems/castelo';
import { naCorte, tardesLivres, TARDES } from '../src/engine/systems/agenda';

const novo = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };

test('cada pessoa da corte está em exatamente uma sala; quem está fora da corte não aparece', () => {
  const w = novo(7);
  const total = SALAS_CASTELO.reduce((n, s) => n + quemNaSala(w, s).length, 0);
  assert.equal(total, naCorte(w).length);
  assert.equal(ondeEsta(w, 'ulric'), null);
});

test('a corte circula com os dias, igual na mesma semente', () => {
  const a = novo(3), b = novo(3);
  const salas = new Set<string>();
  for (let i = 0; i < 20; i++) {
    stepDays(a, 1); stepDays(b, 1);
    assert.equal(ondeEsta(a, 'ysolene'), ondeEsta(b, 'ysolene'));
    salas.add(String(ondeEsta(a, 'ysolene')));
  }
  assert.ok(salas.size >= 2, 'a Dama Ysolène ficou sempre na mesma sala');
});

test('ouvir da porta não muda o mundo e nunca fica vazio', () => {
  const w = novo(11);
  const antes = JSON.stringify(w);
  for (const s of SALAS_CASTELO) assert.ok(ouvirDaPorta(w, s).length > 10);
  assert.equal(JSON.stringify(w), antes);
});

test('às vezes sobra uma tarde na semana, com motivo, e ela conta nas tardes livres', () => {
  const w = novo(5);
  let extras = 0;
  for (let semana = 0; semana < 40; semana++) {
    stepDays(w, 7);
    if (tardeExtra(w)) { extras++; assert.ok(tardesLivres(w) <= TARDES + 1); }
  }
  assert.ok(extras >= 3 && extras <= 16, `tardes a mais em 40 semanas: ${extras}`);
});

test('a corte vem andando da sala de ontem para a de hoje, sem mudar o mundo', () => {
  const w = novo(5);
  stepDays(w, 3);
  const antes = JSON.stringify(w);
  for (const id of naCorte(w)) {
    assert.equal(deOndeVem(w, id), ondeEsta(w, id, w.day - 1));
    assert.ok(ondeEsta(w, id));
  }
  assert.equal(JSON.stringify(w), antes);
});
