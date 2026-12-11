// "Também na sala": os acontecimentos usam a memória da corte (pedido do Tales, 11/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { agendar, calarNarrador, narrador } from '../src/engine/systems/eventos';
import { disposition, lembrar } from '../src/engine/systems/elenco';
import { aparteDe, toque } from '../src/engine/systems/apartes';
import { APARTES } from '../src/data/apartes';
import { APARTES_MAIS } from '../src/data/apartes-mais';
const frasesDe = (id: PersonId, h: 'boa' | 'ma') => [...APARTES[id][h], ...APARTES_MAIS[id][h]];
import { EVENTO, EVENTOS } from '../src/data/eventos';
import { PEOPLE, PROVS } from '../src/engine/types';
import type { Dispatch, PersonId, ProvId, World } from '../src/engine/types';

const fresh = (seed = 5) => { const w = createWorld(seed, undefined, { inicio: false }); bootstrap(w); calarNarrador(w); return w; };
function cartao(w: World, id: string, prov: ProvId): Dispatch {
  agendar(w, EVENTO[id], prov, 'Joana Cabrita', w.day, true);
  narrador(w).ultimo = Number.MAX_SAFE_INTEGER; // o narrador continua calado depois deste
  for (let i = 0; i < 30; i++) {
    const d = w.dispatches.find((x) => !x.answered && x.topic?.startsWith(`evento:${id}:`));
    if (d) { d.week = w.week.index; return d; }
    stepDay(w);
  }
  assert.fail(`${id} não chegou`);
}
const responder = (w: World, d: Dispatch, i: number) => assert.equal(issue(w, { decree: d.options[i].decree, publico: true, dispatch: d.id }), null);

test('quem guarda mágoa e tem a ver com o assunto aparece no acontecimento, com a lembrança que pesa', () => {
  const w = fresh();
  lembrar(w, 'ulric', { id: 'soldo:dispensar', label: 'Você dispensou sem ouvir: "O soldo atrasado"', weight: -10 }, false);
  const d = cartao(w, 'cavalo-premio', 'rhovan');
  assert.ok(d.aparte, 'ninguém da corte assistiu');
  assert.equal(d.aparte!.quem, 'ulric');
  assert.equal(d.aparte!.bom, false);
  assert.match(d.aparte!.memo!.label, /soldo atrasado/);
  assert.ok(frasesDe('ulric', 'ma').some((f) => f.fala === d.aparte!.fala), 'a frase não é da voz de mágoa do Ulric');
});

test('a resposta mexe na estima de quem assistia, deixa Fio e aparece na reação', () => {
  const w = fresh();
  lembrar(w, 'ulric', { id: 'soldo:dispensar', label: 'Você dispensou sem ouvir', weight: -10 }, false);
  const d = cartao(w, 'cavalo-premio', 'rhovan');
  const antes = disposition(w, 'ulric');
  responder(w, d, 0); // comprar o potro para a guarda: bom para o exército
  assert.ok(disposition(w, 'ulric') > antes, 'Ulric não gostou de ver o potro ir para a guarda');
  assert.ok(w.people.ulric.memory.some((m) => m.id === 'aparte:cavalo-premio' && /Viu a sua resposta/.test(m.label) && m.fact));
  assert.ok(w.reacao?.outros?.some((s) => /Ulric Daskar, que assistia, gostou do que viu/.test(s)), JSON.stringify(w.reacao?.outros));
});

test('resposta que não toca o que a pessoa quer não mexe em nada', () => {
  const w = fresh();
  lembrar(w, 'ulric', { id: 'x', label: 'Você dispensou sem ouvir', weight: -10 }, false);
  const d = cartao(w, 'cavalo-premio', 'rhovan');
  const antes = disposition(w, 'ulric');
  responder(w, d, 2); // título de mestre para o criador: nada com o exército
  assert.equal(disposition(w, 'ulric'), antes);
  assert.ok(!w.reacao?.outros?.some((s) => /que assistia/.test(s)));
});

test('sem sentimento forte, ninguém da corte aparece; a mesma pessoa descansa entre um e outro', () => {
  const w = fresh();
  for (const id of PEOPLE) w.people[id].memory = [];
  assert.equal(aparteDe(w, EVENTO['cavalo-premio'], 'rhovan', w.day), undefined);
  lembrar(w, 'isaura', { id: 'x', label: 'Você ouviu o aviso da fome', weight: 9 }, false);
  const a = aparteDe(w, EVENTO['colheita-farta'], 'veyra', w.day);
  assert.equal(a?.quem, 'isaura');
  assert.equal(a?.bom, true);
  assert.equal(a?.memo?.label, 'Você ouviu o aviso da fome');
  assert.equal(aparteDe(w, EVENTO['chuva-certa'], 'veyra', w.day + 10)?.quem, undefined, 'a Isaura assistiu dois acontecimentos seguidos');
  assert.equal(aparteDe(w, EVENTO['chuva-certa'], 'veyra', w.day + 50)?.quem, 'isaura', 'depois da pausa ela volta');
});

test('nenhuma frase de quem assiste se repete na partida, e quem esgotou as frases fica calado', () => {
  const w = fresh();
  lembrar(w, 'brasia', { id: 'x', label: 'Você esqueceu a cozinha', weight: -12 }, false);
  const ditas: string[] = [];
  const valtheris = EVENTOS.filter((e) => !e.cadeia && !e.motivo && toque('brasia', e, 'valtheris') >= 2).slice(0, 8);
  assert.ok(valtheris.length >= 6);
  for (const e of valtheris) {
    (narrador(w).apartes ??= {}).brasia = -999; // sem a pausa, para esgotar as frases
    const d = cartao(w, e.id, 'valtheris');
    if (d.aparte?.quem === 'brasia') ditas.push(d.aparte.fala);
  }
  assert.ok(ditas.length > APARTES.brasia.ma.length, `só ${ditas.length} frases: antes eram 4 e ela se calava`);
  assert.equal(new Set(ditas).size, ditas.length);
  // quem já disse tudo o que tinha neste humor fica calado
  narrador(w).apartesDitos = frasesDe('brasia', 'ma').map((f) => `brasia:${f.fala}`);
  narrador(w).apartes!.brasia = -999;
  assert.notEqual(cartao(w, valtheris[0].id, 'valtheris').aparte?.quem, 'brasia');
});

test('todas as pessoas da corte têm doze frases para cada humor, e algum acontecimento as toca', () => {
  for (const id of PEOPLE) {
    for (const h of ['boa', 'ma'] as const) {
      assert.ok(frasesDe(id, h).length >= 12, `${id} ${h}`);
      assert.equal(new Set(frasesDe(id, h).map((f) => f.fala)).size, frasesDe(id, h).length, `${id} ${h}: frase repetida`);
      for (const f of frasesDe(id, h)) assert.ok(f.gesto.length > 10 && f.fala.length > 10 && !/[▲▼%{}]/.test(f.fala + f.gesto), `${id}: ${f.fala}`);
    }
    const tocados = EVENTOS.filter((e) => !e.cadeia && !e.motivo && PROVS.some((p) => (e.onde?.(createWorld(1, undefined, { inicio: false }), p) ?? true) && toque(id as PersonId, e, p) >= 2));
    assert.ok(tocados.length >= 5, `${id}: só ${tocados.length} acontecimentos tocam`);
  }
});

test('a rainha ouve "a senhora"', () => {
  const w = createWorld(5, { ...createWorld(5).sovereign, title: 'rainha' } as never, { inicio: false });
  bootstrap(w); calarNarrador(w);
  lembrar(w, 'ulric', { id: 'x', label: 'Você dispensou sem ouvir', weight: -10 }, false);
  const d = cartao(w, 'cavalo-premio', 'rhovan');
  assert.ok(d.aparte && !/\bo senhor\b/i.test(d.aparte.fala), d.aparte?.fala);
});

test('mesma semente, mesma corte na sala', () => {
  const run = () => {
    const w = createWorld(11); bootstrap(w);
    for (const id of PEOPLE) lembrar(w, id, { id: 'x', label: 'Teste', weight: id.length % 2 ? 8 : -8 }, false);
    for (let i = 0; i < 400; i++) stepDay(w);
    return w.dispatches.filter((d) => d.aparte).map((d) => `${d.day}:${d.aparte!.quem}:${d.aparte!.fala}`).join('|');
  };
  const a = run();
  assert.ok(a.length > 0, 'em 400 dias ninguém da corte assistiu nada');
  assert.equal(a, run());
});
