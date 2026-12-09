// Tramas da corte com rosto (PROPOSTA, 08/12/2026; a ideia é CONFIRMADA desde 30/11/2026):
// nascem de mágoa ou ambição, têm cúmplices com rosto, pistas que chegam pela rede de confiança, por cartas
// (verdadeiras ou falsas) e boatos, saídas (investigar, conversar, prender) e um estouro que se conserta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { acoesDaLista, alvos, tardesLivres } from '../src/engine/systems/agenda';
import { abrir, deCama, pista, rede, suspeitos, tramaAberta, type TramaTipo } from '../src/engine/systems/tramas';
import { disposition, lembrar } from '../src/engine/systems/elenco';
import { nomear, ocupante } from '../src/engine/systems/cargos';
import { weekDispatches } from '../src/engine/systems/triagem';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { PersonId, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
/** Faz a pessoa gostar do soberano (pelo menos `alvo` de estima), com lembranças de teste. */
const gostar = (w: World, ids: PersonId[], alvo = 14) => { for (const id of ids) for (let k = 0; disposition(w, id) < alvo && k < 20; k++) lembrar(w, id, { id: `teste:${id}:${k}`, label: 'teste', weight: 15 }, false); };
/** Um mundo com a trama recém-aberta (o reino largado de lado por alguns meses magoa a corte). */
function comTrama(seed = 1): World {
  const w = fresh(seed);
  for (let i = 0; i < 30 && !tramaAberta(w); i++) stepDays(w, 30);
  assert.ok(tramaAberta(w), 'nenhuma trama em dois anos e meio de mágoa');
  return w;
}
/** Responde a toda pista que chegar com a opção de índice `k` (0 guardar, 1 ficar de olho, 2 intriga). */
function responderPistas(w: World, k = 0) {
  for (const d of weekDispatches(w).filter((x) => x.topic?.startsWith('trama:') && !x.topic.startsWith('trama:confissao'))) {
    const o = d.options[Math.min(k, d.options.length - 1)];
    assert.equal(issue(w, { decree: o.decree, publico: true, dispatch: d.id }), null);
  }
}

test('a trama nasce de uma mágoa, com objetivo, cúmplices e o castelo avisando, sem revelar o líder', () => {
  const w = comTrama();
  const t = tramaAberta(w)!;
  assert.equal(t.etapa, 0);
  assert.ok(w.day >= 150, 'trama nos primeiros meses do reinado');
  assert.ok(disposition(w, t.lider) <= 4);
  assert.ok(t.tipo && t.cumplices!.length >= 1 && !t.cumplices!.includes(t.lider));
  assert.ok(!t.revelada);
  assert.match(pista(w) ?? '', /meia-noite/);
  assert.ok(alvos(w, 'investigar').some((x) => x.id === 'trama'));
  assert.ok(!acoesDaLista(w).includes('prender'), 'prender sem suspeito nenhum');
  assert.ok(w.chronicle.some((c) => c.title === 'Passos no corredor'));
});

test('sem fazer nada, a trama passa pelas 4 etapas, só se revela na última e estoura: revés, não fim', () => {
  const w = comTrama();
  const t = tramaAberta(w)!;
  const etapas: number[] = [];
  let reveladaEm = -1;
  for (let i = 0; i < 200 && tramaAberta(w); i++) {
    stepDays(w, 1);
    const a = tramaAberta(w);
    if (a && !etapas.includes(a.etapa)) etapas.push(a.etapa);
    if (a?.revelada && reveladaEm < 0) reveladaEm = a.etapa;
  }
  assert.deepEqual(etapas, [0, 1, 2, 3]);
  assert.equal(reveladaEm, 3, 'sem Mestre dos Segredos, ninguém sabe quem até a trama ficar pronta');
  assert.equal(w.trama!.fim!.como, 'estourou');
  assert.ok(w.day - t.desde >= 100, 'estourou rápido demais para reagir');
  assert.ok(w.groups[t.grupo].memory.some((m) => m.id === 'trama' && m.weight < 0));
  assert.deepEqual(w.tramasFeitas!.map((x) => [x.lider, x.tipo]), [[t.lider, t.tipo]]);
});

test('cada objetivo estoura de um jeito diferente, e todos se consertam', () => {
  const casos: [PersonId, TramaTipo][] = [['lisandro', 'cofre'], ['ysolene', 'cargo'], ['otaviano', 'rival'], ['clemencia', 'panfleto'], ['vhalmar', 'ceia']];
  for (const [lider, tipo] of casos) {
    const w = fresh(5);
    stepDays(w, 160);
    if (lider === 'vhalmar') w.groups['casa:rhovar'].present = true;
    if (tipo === 'cargo') { gostar(w, ['brasia']); nomear(w, 'primeiro', 'brasia'); assert.equal(ocupante(w, 'primeiro'), 'brasia'); }
    const antes = { coin: w.treasury.coin, pressao: w.karsk.pressure ?? 0.3 };
    abrir(w, lider, 'magoa', tipo);
    for (let i = 0; i < 200 && tramaAberta(w); i++) stepDays(w, 1);
    assert.equal(w.trama!.fim?.como, 'estourou', `${lider}/${tipo}`);
    const fim = w.facts[w.factIndex['trama:fim']];
    assert.ok(fim, `sem Fio do estouro (${tipo})`);
    if (tipo === 'cofre') assert.ok(fim.factors[0].amount! >= -3000 && fim.factors[0].amount! < 0);
    if (tipo === 'cargo') assert.equal(ocupante(w, 'primeiro'), undefined, 'o cargo não caiu');
    if (tipo === 'rival') assert.ok((w.karsk.pressure ?? 0) > antes.pressao - 0.05);
    if (tipo === 'panfleto') assert.ok(w.groups['povo:valtheris'].memory.some((m) => m.id === 'trama-panfleto' && m.weight < 0));
    if (tipo === 'ceia') {
      assert.ok(deCama(w) && tardesLivres(w) === 0, 'a ceia não deixou o soberano de cama');
      assert.ok(w.trama!.cama! - w.day <= 14);
      stepDays(w, 15);
      assert.ok(!deCama(w), 'a febre não passou');
    }
  }
});

test('quem gosta do soberano traz pistas com rosto; guardar uma pista faz um suspeito', () => {
  const w = comTrama(2);
  const t = tramaAberta(w)!;
  gostar(w, (['brasia', 'pardal', 'rosalva', 'bento', 'isaura'] as PersonId[]).filter((id) => id !== t.lider && !t.cumplices!.includes(id)));
  assert.ok(rede(w).length >= 3);
  let vistas = 0;
  for (let i = 0; i < 12 * 7 && tramaAberta(w); i++) {
    stepDays(w, 1);
    for (const d of w.dispatches) if (!d.answered && d.topic?.startsWith('trama:pista:') && (d.person || d.petitioner)) vistas++;
    responderPistas(w, 0);
  }
  assert.ok(vistas >= 2, `poucas pistas com rosto: ${vistas}`);
  assert.ok(tramaAberta(w) ? tramaAberta(w)!.pistas!.length >= 2 : true);
  if (tramaAberta(w)) assert.ok(suspeitos(w).length >= 1 && acoesDaLista(w).includes('prender'));
});

test('sem rede de confiança chegam menos pistas que com ela', () => {
  let com = 0, sem = 0;
  for (let s = 1; s <= 6; s++) {
    const a = comTrama(s), b = clone(a);
    const t = tramaAberta(a)!;
    gostar(a, (['brasia', 'pardal', 'rosalva', 'bento', 'isaura', 'teseu', 'ulric'] as PersonId[]).filter((id) => id !== t.lider && !t.cumplices!.includes(id)));
    for (const id of ['brasia', 'pardal', 'rosalva', 'bento', 'isaura', 'teseu', 'ulric', 'otaviano', 'lisandro', 'ysolene', 'clemencia', 'vhalmar'] as PersonId[]) for (let k = 0; disposition(b, id) >= 8 && k < 20; k++) lembrar(b, id, { id: `teste:longe:${k}`, label: 'teste', weight: -15 }, false);
    for (let i = 0; i < 80; i++) { stepDays(a, 1); stepDays(b, 1); responderPistas(a); responderPistas(b); }
    com += a.trama!.pistas!.length; sem += b.trama!.pistas!.length;
  }
  assert.ok(com > sem, `com rede ${com}, sem rede ${sem}`);
});

test('uma carta sem assinatura pode acusar um inocente; prender o inocente não acaba a trama, e ele lembra', () => {
  let feito = false;
  for (let s = 1; s < 40 && !feito; s++) {
    const w = comTrama(s);
    for (let i = 0; i < 100 && tramaAberta(w) && !feito; i++) {
      stepDays(w, 1);
      responderPistas(w, 0);
      const t = tramaAberta(w);
      const falsa = t?.pistas?.find((p) => p.como === 'carta' && !p.verdade);
      if (!t || !falsa) continue;
      const inocente = falsa.aponta!;
      assert.ok(inocente !== t.lider && !t.cumplices!.includes(inocente));
      assert.ok(alvos(w, 'prender').some((x) => x.id === inocente));
      const antes = disposition(w, inocente as PersonId);
      assert.equal(agir(w, 'prender', inocente), null);
      assert.ok(tramaAberta(w), 'prender um inocente acabou com a trama');
      assert.ok(disposition(w, inocente as PersonId) < antes - 5);
      assert.ok(w.chronicle.some((c) => c.title === 'Um inocente na cela'));
      assert.ok(!alvos(w, 'prender').some((x) => x.id === inocente), 'dá para prender o mesmo inocente de novo');
      feito = true;
    }
  }
  assert.ok(feito, 'nenhuma carta falsa em 40 sementes');
});

test('prender um cúmplice: ele conta quem lidera, a trama perde um braço e atrasa', () => {
  const w = comTrama(3);
  const t = tramaAberta(w)!;
  const c = t.cumplices![0];
  t.pistas!.push({ dia: w.day, como: 'rede', de: 'brasia', texto: 'teste', aponta: c, verdade: true });
  const prox = t.proxima;
  assert.equal(agir(w, 'prender', c), null);
  const a = tramaAberta(w)!;
  assert.ok(a.revelada && a.fraca && !a.cumplices!.includes(c));
  assert.ok(a.proxima > prox);
  assert.ok(alvos(w, 'prender').some((x) => x.id === a.lider), 'o líder revelado não virou suspeito');
});

test('o Pardal revela o líder; conversar a sós desmonta, prender acaba e o grupo guarda', () => {
  let w: World | null = null;
  for (let s = 1; s < 60 && !w; s++) {
    const x = comTrama(s);
    agir(x, 'investigar', 'trama');
    if (tramaAberta(x)?.revelada) w = x;
  }
  assert.ok(w, 'o Pardal nunca descobriu');
  const lider = tramaAberta(w!)!.lider;
  assert.ok(tramaAberta(w!)!.pistas!.some((p) => p.como === 'pardal' && p.aponta === lider));
  const conv = clone(w!), pre = clone(w!);
  stepDays(conv, 7); stepDays(pre, 7);
  assert.equal(agir(conv, 'conversa', lider), null);
  assert.equal(conv.trama!.fim?.como, 'desmontada');
  assert.ok(conv.people[lider].memory.some((m) => m.id === 'trama-poupado'));
  const outra = Object.values(conv.groups).find((g) => g.id.startsWith('casa:') && g.present && g.id !== conv.trama!.grupo)!;
  assert.ok(outra.memory.some((m) => m.id === 'trama-frustrada' && m.weight > 0), 'frustrar não deu prestígio');
  assert.equal(agir(pre, 'prender', lider), null);
  assert.equal(pre.trama!.fim?.como, 'presa');
  assert.ok(pre.groups[pre.trama!.grupo].memory.some((m) => m.id === 'trama-preso' && m.weight < 0));
  assert.ok(disposition(pre, lider) < disposition(conv, lider));
});

test('um cúmplice que gosta do soberano vem confessar; perdoar revela o líder e enfraquece a trama', () => {
  let feito = false;
  for (let s = 1; s < 40 && !feito; s++) {
    const w = comTrama(s);
    const t = tramaAberta(w)!;
    const c = t.cumplices!.find((x) => x !== 'criado' && !x.startsWith('fo') && !x.startsWith('nv')) as PersonId | undefined;
    if (!c) continue;
    gostar(w, [c]);
    for (let i = 0; i < 90 && tramaAberta(w) && !feito; i++) {
      stepDays(w, 1);
      const d = weekDispatches(w).find((x) => x.topic?.startsWith('trama:confissao'));
      if (!d) continue;
      const quemC = d.target!;
      assert.ok(t.cumplices!.includes(quemC));
      assert.equal(issue(w, { decree: d.options[0].decree, publico: true, dispatch: d.id }), null);
      const a = tramaAberta(w)!;
      assert.ok(a.revelada && a.fraca && !a.cumplices!.includes(quemC));
      assert.ok(a.pistas!.some((p) => p.como === 'confissao' && p.aponta === a.lider));
      feito = true;
    }
  }
  assert.ok(feito, 'nenhum cúmplice confessou');
});

test('na partida, o mesmo líder nunca trama o mesmo objetivo duas vezes', () => {
  for (const s of [1, 4, 9]) {
    const w = fresh(s);
    stepDays(w, 360 * 4);
    const pares = (w.tramasFeitas ?? []).map((x) => `${x.lider}:${x.tipo}`);
    assert.ok(pares.length >= 2, `semente ${s}: só ${pares.length} tramas em 4 anos de descaso`);
    assert.equal(new Set(pares).size, pares.length, `repetiu: ${pares.join(', ')}`);
  }
});

test('mesma semente e mesmas ordens, a mesma trama com as mesmas pistas', () => {
  const a = fresh(7), b = fresh(7);
  for (let i = 0; i < 400; i++) { stepDays(a, 1); stepDays(b, 1); responderPistas(a, i % 3); responderPistas(b, i % 3); }
  assert.deepEqual(JSON.stringify(a.trama), JSON.stringify(b.trama));
  assert.deepEqual(a.rngTrama, b.rngTrama);
});

test('save antigo: trama sem objetivo nem pistas continua e estoura como antes (cofre)', () => {
  const w = fresh(1);
  stepDays(w, 200);
  w.trama = { lider: 'lisandro', grupo: 'liga', etapa: 3, desde: w.day - 90, proxima: w.day + 2 };
  const coin = w.treasury.coin;
  stepDays(w, 5);
  assert.equal(w.trama.fim?.como, 'estourou');
  assert.ok(w.treasury.coin <= coin);
  stepDays(w, 30); // sem pistas, a semana não quebra
});

test('depois de uma trama, a corte dá um tempo antes da próxima', () => {
  const w = comTrama();
  const t = tramaAberta(w)!;
  t.revelada = true;
  assert.equal(agir(w, 'prender', t.lider), null);
  stepDays(w, 90);
  assert.equal(tramaAberta(w), null);
});

test('contar à corte: o líder exposto acaba a trama sem cela; um inocente acusado custa caro com todas as casas', () => {
  const w = comTrama(3);
  const t = tramaAberta(w)!;
  t.pistas!.push({ dia: w.day, como: 'rede', de: 'brasia', texto: 'teste', aponta: t.lider, verdade: true });
  const inocente = (['brasia', 'pardal', 'rosalva', 'otaviano', 'clemencia', 'lisandro', 'ysolene'] as PersonId[]).find((id) => id !== t.lider && !t.cumplices!.includes(id))!;
  t.pistas!.push({ dia: w.day, como: 'carta', texto: 'teste falso', aponta: inocente, verdade: false });
  assert.ok(acoesDaLista(w).includes('denunciar'));
  const lid = clone(w), ino = clone(w);
  assert.equal(agir(lid, 'denunciar', t.lider), null);
  assert.equal(lid.trama!.fim?.como, 'exposta');
  assert.ok(lid.people[t.lider].memory.some((m) => m.id === 'trama-exposta' && m.weight < 0));
  assert.ok(lid.tramasFeitas!.some((x) => x.como === 'exposta'));
  stepDays(ino, 7);
  const antes = disposition(ino, inocente);
  assert.equal(agir(ino, 'denunciar', inocente), null);
  assert.ok(tramaAberta(ino), 'acusar um inocente acabou com a trama');
  assert.ok(disposition(ino, inocente) < antes - 5);
  assert.ok(Object.values(ino.groups).some((g) => g.memory.some((m) => m.id === 'trama-acusou' && m.weight < 0)));
  assert.ok(!alvos(ino, 'denunciar').some((x) => x.id === inocente));
});

test('até um soberano querido sofre, de vez em quando, uma trama de inveja', () => {
  let n = 0;
  for (const s of [3, 7, 11]) {
    const w = fresh(s);
    for (let i = 0; i < 360 * 3; i++) {
      for (let k = 0; k < 20; k++) { const d = weekDispatches(w)[0]; if (!d) break; if (issue(w, { decree: d.options[0].decree, publico: true, dispatch: d.id })) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true }); }
      stepDays(w, 1);
    }
    n += (w.tramasFeitas ?? []).length + (tramaAberta(w) ? 1 : 0);
  }
  assert.ok(n >= 1, 'dizendo sim a tudo, nenhuma trama em 9 anos de jogo');
  assert.ok(n <= 9, `tramas demais para um soberano querido: ${n}`);
});
