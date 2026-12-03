// Começo sorteado e acontecimentos que nascem da memória (pedido do Tales, 03/12/2026: "simulador de histórias").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { agendar, lembrancasVivas, narrador } from '../src/engine/systems/eventos';
import { disposition } from '../src/engine/systems/elenco';
import { weekDispatches } from '../src/engine/systems/triagem';
import { EVENTO, EVENTOS } from '../src/data/eventos';
import { PASSADOS, SITUACOES } from '../src/data/inicio';
import { PROVS } from '../src/engine/types';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const cartao = (w: World, id: string) => w.dispatches.find((d) => d.topic?.startsWith(`evento:${id}:`));

test('cada semente começa diferente: situação das províncias, laços, rival, passado e força da crise', () => {
  const vistos = new Set<string>();
  for (let s = 1; s <= 30; s++) {
    const i = createWorld(s * 101).inicio!;
    assert.equal(i.situacoes.length, 3);
    assert.ok(i.situacoes.some((x) => SITUACOES.find((d) => d.id === x.id)!.bom), 'sem nenhuma situação boa');
    assert.ok(i.situacoes.some((x) => !SITUACOES.find((d) => d.id === x.id)!.bom), 'sem nenhuma situação ruim');
    assert.equal(new Set(i.situacoes.map((x) => x.prov)).size, 3, 'duas situações na mesma província');
    vistos.add(JSON.stringify([i.situacoes.map((x) => x.id + x.prov), i.lacos, i.rival, i.passado.id]));
  }
  assert.equal(vistos.size, 30, 'duas sementes tiveram o mesmo começo');
  // mesma semente, mesmo começo
  assert.equal(JSON.stringify(createWorld(77).inicio), JSON.stringify(createWorld(77).inicio));
});

test('o começo sorteado não mexe no sorteio do mundo: a chuva das outras províncias é a mesma', () => {
  const a = createWorld(5), b = createWorld(5, undefined, { inicio: false });
  for (const p of PROVS) {
    if (p === 'veyra' || a.inicio!.situacoes.some((s) => s.prov === p && SITUACOES.find((d) => d.id === s.id)!.chuva)) continue;
    assert.equal(a.provinces[p].rain, b.provinces[p].rain, p);
  }
  assert.deepEqual(a.rng, b.rng, 'o começo gastou o sorteio do mundo');
});

test('a situação de uma província é estado de verdade, deixa Fio e aparece na Crônica', () => {
  for (let s = 1; s <= 20; s++) {
    const w = createWorld(s); const base = createWorld(s, undefined, { inicio: false });
    const ref = w.inicio!.situacoes.find((x) => x.id === 'celeiro-cheio' || x.id === 'colheita-fraca');
    if (!ref) continue;
    const mais = ref.id === 'celeiro-cheio';
    assert.ok(mais ? w.provinces[ref.prov].stock.grao > base.provinces[ref.prov].stock.grao * 1.3 : w.provinces[ref.prov].stock.grao < base.provinces[ref.prov].stock.grao * 0.8);
    assert.ok(w.provinces[ref.prov].grievances.some((g) => g.id === `inicio:${ref.id}` && g.fact === ref.fact), 'o povo não lembra');
    bootstrap(w);
    assert.ok(w.chronicle.some((c) => c.fact === ref.fact && c.prov === ref.prov), 'a Crônica não conta');
    return;
  }
  assert.fail('nenhuma semente de 1 a 20 teve celeiro cheio ou colheita fraca');
});

test('quem lembra do soberano de antes já chega com estima, e quem governa o rival muda a ameaça', () => {
  const w = fresh(9);
  for (const l of w.inicio!.lacos) {
    const d = disposition(w, l.pessoa);
    assert.ok(l.bom ? d > 3 : d < -3, `${l.pessoa}: ${d}`);
  }
  // o rival paciente quer menos por mês que o moço faminto
  const pressaoEm = (temp: string) => {
    const x = createWorld(9); bootstrap(x);
    x.inicio!.rival.temperamento = temp; x.karsk.pressure = 0.15;
    for (let i = 0; i < 180; i++) stepDay(x);
    return x.karsk.pressure!;
  };
  assert.ok(pressaoEm('paciente') < pressaoEm('faminto'), 'o temperamento não muda nada');
});

test('o passado do soberano volta como acontecimento, com a faixa "Do seu passado"', () => {
  for (const seed of [1, 2, 3, 4]) {
    const w = fresh(seed);
    const ps = PASSADOS.find((p) => p.id === w.inicio!.passado.id)!;
    const f = narrador(w).fila.find((x) => x.id === ps.segue.id)!;
    assert.ok(f && f.motivo?.tipo === 'passado', 'o passado não entrou na fila');
    assert.ok(f.dia >= ps.segue.dias[0] && f.dia <= ps.segue.dias[1]);
    while (w.day <= f.dia + 8 && !cartao(w, ps.segue.id)) stepDay(w); // os cartões entram no começo da semana
    const d = cartao(w, ps.segue.id)!;
    assert.ok(d, `semente ${seed}: ${ps.segue.id} não chegou`);
    assert.equal(d.motivo!.tipo, 'passado');
    assert.doesNotMatch(d.motivo!.texto + d.text + d.title, /\{[a-z]+\}/, 'texto com marcador sem trocar');
  }
});

test('subir o imposto de uma província faz nascer acontecimentos que lembram disso, com o porquê e o Fio', () => {
  const w = fresh(21);
  assert.ok(!lembrancasVivas(w).some((x) => x.id === 'm-imposto-pedras'));
  assert.equal(issue(w, { decree: { verb: 'taxar', prov: 'caldris', rate: 0.3 }, publico: true }), null);
  for (let i = 0; i < 40 && !lembrancasVivas(w).some((x) => x.id === 'm-imposto-pedras'); i++) stepDay(w); // a ordem leva dias para chegar
  const viva = lembrancasVivas(w).find((x) => x.id === 'm-imposto-pedras' && x.prov === 'caldris');
  assert.ok(viva, 'o aumento do imposto não virou memória que o narrador lê');
  assert.match(viva.motivo.texto, /^Porque você aumentou o imposto/);
  // no cartão: a faixa com o porquê, e a resposta leva o Fio até o decreto
  agendar(w, EVENTO['m-imposto-pedras'], 'caldris', 'Rufino Torrão', w.day, false, viva.motivo);
  const naSala = () => weekDispatches(w).find((x) => x.topic?.startsWith('evento:m-imposto-pedras:'));
  for (let i = 0; i < 10 && !naSala(); i++) stepDay(w); // entra na sala do trono no começo da semana
  const d = naSala()!;
  assert.ok(d.motivo && d.motivo.tipo === 'escolha' && !d.motivo.bom);
  assert.equal(issue(w, { decree: d.options[1].decree, publico: true, dispatch: d.id }), null);
  const f = w.facts[w.factIndex['evento:m-imposto-pedras:caldris']];
  assert.ok(f.factors.some((x) => /^Porque você aumentou o imposto/.test(x.label) && x.ref), 'a resposta não aponta a causa nos Fios');
  // e a carta do mês e o mapa contam como escolha que voltou
  assert.ok(narrador(w).historia.some((h) => h.id === 'm-imposto-pedras' && h.escolha));
});

test('o narrador prefere o que o mundo lembra: com o motivo vivo, ele chega bem mais vezes', () => {
  let com = 0, sem = 0;
  for (const seed of [2, 4, 6, 8, 10, 12]) {
    for (const taxa of [true, false]) {
      const w = fresh(seed);
      if (taxa) for (const p of PROVS) issue(w, { decree: { verb: 'taxar', prov: p, rate: 0.03 }, publico: true });
      for (let i = 0; i < 200; i++) stepDay(w);
      const n = narrador(w).historia.filter((h) => h.id === 'm-imposto-feira').length;
      if (taxa) com += n; else sem += n;
    }
  }
  assert.equal(sem, 0, 'chegou sem ninguém ter baixado imposto');
  assert.ok(com >= 3, `com imposto baixo em todo o reino, só ${com} vezes em 6 partidas`);
});

test('todo acontecimento da memória tem motivo ou chega pela fila, e nenhum texto fica com marcador sem trocar', () => {
  const novos = EVENTOS.filter((e) => /^(m|p|i)-/.test(e.id));
  assert.ok(novos.length >= 30, `só ${novos.length}`);
  for (const e of novos) {
    assert.ok(e.motivo || e.cadeia, `${e.id} sem motivo e fora da fila`);
    assert.ok(e.options.length >= 2, `${e.id} sem saída`);
  }
  for (const p of PASSADOS) assert.ok(EVENTO[p.segue.id], `${p.id}: falta o acontecimento ${p.segue.id}`);
  for (const s of SITUACOES) if (s.segue) assert.ok(EVENTO[s.segue.id], `${s.id}: falta ${s.segue.id}`);
});
