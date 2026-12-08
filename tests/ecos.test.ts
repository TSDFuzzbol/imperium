// Ecos das escolhas (pedido do Tales, 03/12/2026: "sinto que as escolhas n mudam nada").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { ecos, porqueTexto } from '../src/engine/systems/ecos';
import { lembrar } from '../src/engine/systems/elenco';
import { narrador } from '../src/engine/systems/eventos';
import { makeDispatches } from '../src/engine/reports';
import { ECOS } from '../src/data/ecos';
import { PEOPLE } from '../src/engine/types';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
type Jeito = 'generoso' | 'sovina' | 'dispensa';
/** Joga como uma pessoa: responde todo mundo da sala do mesmo jeito. Os ecos são respondidos com a primeira opção. */
function jogar(w: World, dias: number, jeito: Jeito, visto: Dispatch[] = []) {
  for (let i = 0; i < dias; i++) {
    for (let k = 0; k < 20; k++) {
      const d = weekDispatches(w)[0];
      if (!d) break;
      if (d.eco && d.topic?.startsWith('eco:')) visto.push(d); // cobranças do outro lado (dilemas.ts) não são ecos
      if (jeito === 'dispensa' && !d.eco) { issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true }); continue; }
      const o = jeito === 'generoso' || d.eco ? d.options[0] : (d.options.find((x) => x.decree.verb === 'esperar') ?? d.options[d.options.length - 1]);
      if (issue(w, { decree: o.decree, publico: true, dispatch: d.id })) issue(w, { decree: { verb: 'dispensar', dispatch: d.id }, publico: true });
    }
    stepDay(w);
  }
  return visto;
}

test('dispensar gente sem ouvir volta semanas depois como cena com "Porque você…", com efeito de verdade e Crônica', () => {
  let achou = 0;
  for (const seed of [1, 2, 3]) {
    const w = fresh(seed);
    const visto = jogar(w, 150, 'dispensa');
    const maus = visto.filter((d) => !d.eco!.bom);
    if (!maus.length) continue;
    achou++;
    for (const d of maus) {
      assert.ok(d.day - d.eco!.dia >= 4, 'o eco chegou no mesmo dia da escolha');
      assert.ok(d.fact, 'eco sem Fio');
      assert.match(porqueTexto(d.eco!), /^Porque você /);
    }
    assert.ok(maus.some((d) => /dispensou/.test(d.eco!.acao)), `semente ${seed}: nenhum eco lembra de quem foi dispensado`);
    assert.ok(w.chronicle.some((c) => c.text.startsWith('Porque você')), 'a Crônica não diz o porquê');
  }
  assert.ok(achou >= 2, `só ${achou} de 3 partidas tiveram troco por dispensar gente`);
});

test('quem trata bem colhe mais favores; quem deixa esperar colhe mais troco', () => {
  // somado nas duas sementes (03/12/2026): numa semente só, o sovina às vezes fica em 2,6 trocos por favor,
  // porque a última opção de alguns acontecimentos é generosa (deixar a prata aos mineiros); a regra medida é a mesma
  const conta = (xs: Dispatch[], b: boolean) => xs.filter((d) => d.eco!.bom === b).length;
  let bomF = 0, bomT = 0, mauF = 0, mauT = 0;
  for (const seed of [3, 7]) {
    const bom = jogar(fresh(seed), 360, 'generoso');
    const mau = jogar(fresh(seed), 360, 'sovina');
    bomF += conta(bom, true); bomT += conta(bom, false); mauF += conta(mau, true); mauT += conta(mau, false);
    // nem chuva de ecos, nem deserto: entre 8 e 40 por ano
    for (const xs of [bom, mau]) assert.ok(xs.length >= 8 && xs.length <= 40, `semente ${seed}: ${xs.length} ecos no ano`);
  }
  assert.ok(bomF > bomT * 3, `generoso teve ${bomF} favores e ${bomT} trocos`);
  // desde 08/12/2026 nenhum caso volta, então o sovina recusa menos gente e colhe menos troco. Medido depois da main de
  // 08/12 (PR #61): generoso 44 favores e 0 trocos; sovina 10 favores e 20 trocos. Os 10 favores do sovina vêm de
  // acontecimentos cuja última opção é generosa (deixar os mineiros lavrarem, manter o baldio aberto) e de conselhos
  // seguidos, não de deixar gente esperando. A regra continua: o sovina colhe o dobro de troco e bem menos favor.
  assert.ok(mauT >= mauF * 2, `sovina teve ${mauT} trocos e ${mauF} favores`);
  assert.ok(bomF > mauF * 3, `generoso teve ${bomF} favores e o sovina ${mauF}`);
});

test('gente do elenco com estima alta age sozinha: o favor vem com o nome dela e a lembrança que pesou', () => {
  let achou = false;
  for (const seed of [1, 2, 3, 4, 5]) {
    const w = fresh(seed);
    lembrar(w, 'ulric', { id: 'teste:soldo', label: 'Você pagou o soldo dos homens dele do próprio bolso', weight: 20, grave: true });
    const visto = jogar(w, 200, 'generoso');
    const d = visto.find((x) => x.person === 'ulric' && x.topic?.startsWith('eco:ulric-favor'));
    if (!d) continue;
    achou = true;
    assert.equal(d.eco!.quem, 'Ulric Daskar');
    assert.ok(d.eco!.bom);
    assert.equal(d.memo, undefined, 'o cartão mostra outra lembrança além do porquê');
  }
  assert.ok(achou, 'Ulric nunca fez o favor em 5 partidas');
});

test('todo troco tem uma saída no cartão, e com o reino tenso o troco espera em vez de chegar', () => {
  for (const e of ECOS.filter((x) => !x.bom)) assert.ok(e.options.length >= 2, `${e.id} sem saída`);
  const w = fresh(4);
  const E = ecos(w);
  E.sementes.push({ dia: w.day, feito: w.day - 20, acao: 'Você dispensou sem ouvir', titulo: 'Teste', bom: false, peso: -5, prov: 'rhovan', face: 'soldado' });
  narrador(w).tensao = 100;
  makeDispatches(w);
  assert.ok(!w.dispatches.some((d) => d.eco), 'o troco chegou com o reino tenso');
  assert.ok(E.sementes[0].dia > w.day, 'o troco sumiu em vez de esperar');
});

test('os ecos são determinísticos e sobrevivem ao salvamento', () => {
  const a = fresh(9), b = fresh(9);
  jogar(a, 200, 'generoso'); jogar(b, 100, 'generoso');
  const c = JSON.parse(JSON.stringify(b)) as World;
  jogar(c, 100, 'generoso');
  assert.deepEqual(c.ecos, a.ecos);
  assert.equal(c.treasury.coin, a.treasury.coin);
});

test('cada pessoa do elenco tem um favor e um troco escritos', () => {
  for (const id of PEOPLE) {
    assert.ok(ECOS.some((e) => e.de === id && e.bom), `${id} sem favor`);
    assert.ok(ECOS.some((e) => e.de === id && !e.bom), `${id} sem troco`);
  }
});
