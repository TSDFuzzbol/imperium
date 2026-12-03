// Disputas e a palavra do rei (PROPOSTA de 03/12/2026; Tales: "sinto que as escolhas n mudam nada").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { palavra, podePrometer, quebrasRecentes } from '../src/engine/systems/disputas';
import { previa } from '../src/engine/systems/dilemas';
import { ecos } from '../src/engine/systems/ecos';
import { DISPUTA } from '../src/data/disputas';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const naSala = (d: Dispatch) => !d.answered && d.week !== undefined;
const aberto = (w: World, pref: string) => w.dispatches.find((d) => naSala(d) && (d.topic ?? '').startsWith(pref));
function ate(w: World, pref: string, max = 400): Dispatch {
  for (let i = 0; i < max; i++) { const d = aberto(w, pref); if (d) return d; stepDay(w); }
  throw new Error(`nenhum ${pref} em ${max} dias`);
}
const opcao = (d: Dispatch, fim: string) => d.options.find((o) => o.decree.verb === 'gesto' && o.decree.gesture.endsWith(fim))!;
const mem = (w: World, g: string, id: string) => w.groups[g as keyof World['groups']].memory.find((m) => m.id === id)?.weight ?? 0;
const responder = (w: World, d: Dispatch, fim: string) => assert.equal(issue(w, { decree: opcao(d, fim).decree, publico: true, dispatch: d.id }), null);

test('uma disputa: dar a um lado agrada esse lado e magoa o outro, e a prévia diz isso antes', () => {
  const w = fresh(7);
  const d = ate(w, 'disputa:');
  const x = DISPUTA[d.topic!.split(':')[1]];
  assert.equal(d.options.length, 3, 'dar a A, dar a B, prometer aos dois');
  assert.deepEqual(previa(w, d, opcao(d, ':a')).perde.length, 1);
  assert.deepEqual(previa(w, d, opcao(d, ':p')).perde, []);
  responder(w, d, ':b');
  assert.ok(mem(w, x.b.g, `disputa:${x.id}`) > 0, 'quem ganhou não lembrou');
  assert.ok(mem(w, x.a.g, `disputa:${x.id}`) < 0, 'quem perdeu não lembrou');
  assert.equal(palavra(w).promessas.length, 0);
});

test('prometer aos dois agrada agora, mas a hora de cumprir chega e alguém sai com a palavra quebrada', () => {
  const w = fresh(3);
  const d = ate(w, 'disputa:');
  const x = DISPUTA[d.topic!.split(':')[1]];
  const dia = w.day;
  responder(w, d, ':p');
  assert.ok(mem(w, x.a.g, `disputa:${x.id}`) > 0 && mem(w, x.b.g, `disputa:${x.id}`) > 0, 'os dois saíram contentes');
  const c = ate(w, `palavra:${x.id}`, 80);
  assert.ok(w.day - dia >= 28 && w.day - dia <= 60, `a cobrança veio em ${w.day - dia} dias`);
  assert.equal(c.options.length, 3);
  assert.equal(c.eco?.dia, dia, 'o cartão não diz de onde veio');
  responder(w, c, ':a');
  assert.ok(mem(w, x.b.g, `palavra:${x.id}`) <= -9, 'quem ficou sem nada não lembrou da palavra quebrada');
  assert.ok(mem(w, x.a.g, `palavra:${x.id}`) > 0);
  assert.equal(quebrasRecentes(w), 1);
  const h = ecos(w).historia.find((y) => y.id === `palavra:${x.id}`);
  assert.ok(h && /^Porque você prometeu aos dois/.test(h.porque ?? ''), 'a carta do mês não vai contar');
});

test('pagar para cumprir com os dois sai caro, mas ninguém quebra a palavra', () => {
  const w = fresh(11);
  const d = ate(w, 'disputa:');
  const x = DISPUTA[d.topic!.split(':')[1]];
  responder(w, d, ':p');
  const c = ate(w, `palavra:${x.id}`, 80);
  w.treasury.coin = 50000;
  responder(w, c, ':d');
  assert.equal(w.treasury.coin, 50000 - x.dividir);
  assert.equal(quebrasRecentes(w), 0);
});

test('dispensar a hora de cumprir quebra a palavra com os dois', () => {
  const w = fresh(5);
  const d = ate(w, 'disputa:');
  const x = DISPUTA[d.topic!.split(':')[1]];
  responder(w, d, ':p');
  const c = ate(w, `palavra:${x.id}`, 80);
  assert.equal(issue(w, { decree: { verb: 'dispensar', dispatch: c.id }, publico: true }), null);
  assert.equal(quebrasRecentes(w), 2);
  assert.ok(mem(w, x.a.g, `palavra:${x.id}`) < 0 && mem(w, x.b.g, `palavra:${x.id}`) < 0);
});

test('prometer sempre: três palavras quebradas em um ano viram crise anunciada, com saída', () => {
  const w = fresh(7);
  let avisou = false, crise: number | undefined;
  for (let i = 0; i < 900 && crise === undefined; i++) {
    for (const d of w.dispatches.filter((y) => naSala(y) && /^(disputa|palavra):/.test(y.topic ?? ''))) {
      if (d.options.some((o) => /corte para de acreditar/.test(o.label))) avisou = true;
      if (d.topic!.startsWith('disputa:')) responder(w, d, ':p');
      else if (!d.topic!.startsWith('palavra:crise')) responder(w, d, ':a');
    }
    stepDay(w);
    crise = palavra(w).crise;
  }
  assert.ok(crise !== undefined, 'prometer sempre não deu em nada');
  assert.ok(avisou, 'o cartão não avisou antes da crise');
  assert.ok(!podePrometer(w), 'depois da crise ainda dá para prometer');
  const presentes = Object.values(w.groups).filter((g) => g.present);
  assert.ok(presentes.every((g) => (g.memory.find((m) => m.id === 'palavra')?.weight ?? 0) < 0), 'a corte inteira não lembrou');
  const j = ate(w, 'palavra:crise', 14);
  const antes = w.groups.liga.memory.find((m) => m.id === 'palavra')!.weight;
  w.treasury.coin = 50000;
  responder(w, j, ':jurar');
  assert.ok(w.groups.liga.memory.find((m) => m.id === 'palavra')!.weight > antes, 'o juramento não aliviou');
  // a próxima disputa já não oferece promessa
  const d = ate(w, 'disputa:', 120);
  assert.equal(d.options.length, 2);
});

test('disputas são iguais nas duas partidas e sobrevivem ao salvamento', () => {
  const run = (w: World, dias: number) => {
    for (let i = 0; i < dias; i++) {
      for (const d of w.dispatches.filter((y) => naSala(y) && /^(disputa|palavra):/.test(y.topic ?? ''))) {
        // durante a crise da palavra não há opção de prometer: aí escolhe um lado (o teste antigo quebrava nesse caso)
        if (!d.topic!.startsWith('palavra:crise')) responder(w, d, w.day % 2 && opcao(d, ':p') ? ':p' : ':a');
      }
      stepDay(w);
    }
  };
  const a = fresh(11), b = fresh(11);
  run(a, 300); run(b, 150);
  const c = JSON.parse(JSON.stringify(b)) as World;
  run(c, 150);
  assert.equal(JSON.stringify(c.palavra), JSON.stringify(a.palavra));
  assert.ok(a.palavra!.promessas.length + a.palavra!.quebras.length + Object.keys(a.palavra!.vistas).length > 3);
});
