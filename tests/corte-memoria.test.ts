// A corte lembra o que você fez e o passado volta mais vezes (o Tales aprovou "pode fazer todas", 08/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { agendar, calarNarrador, lembrancasVivas, narrador, preencher, sortearPessoa } from '../src/engine/systems/eventos';
import { lembrar } from '../src/engine/systems/elenco';
import { estima, forasteiros } from '../src/engine/systems/forasteiros';
import { EVENTO, EVENTOS, type Opcao } from '../src/data/eventos';
import { PASSADOS } from '../src/data/inicio';
import { PEOPLE, PROVS } from '../src/engine/types';
import type { Dispatch, Motivo, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); calarNarrador(w); return w; };
const vivo = (w: World, id: string) => lembrancasVivas(w).find((x) => x.id === id);
/** Espera o cartão do acontecimento chegar à sala do trono e traz para a semana de agora. */
function cartao(w: World, id: string, max = 500): Dispatch {
  for (let i = 0; i < max; i++) {
    const d = w.dispatches.find((x) => !x.answered && x.topic?.startsWith(`evento:${id}:`));
    if (d) { d.week = w.week.index; return d; }
    stepDay(w);
  }
  assert.fail(`${id} não chegou`);
}
const responder = (w: World, d: Dispatch, i: number) => assert.equal(issue(w, { decree: d.options[i].decree, publico: true, dispatch: d.id }), null);
const seguintes = (o: Opcao) => [o.segue?.id, o.risco?.sim.segue?.id, o.risco?.nao.segue?.id].filter(Boolean) as string[];

test('cada pessoa da corte tem uma história quando gosta muito de você e outra quando guarda mágoa', () => {
  const w = createWorld(2);
  for (const id of PEOPLE) {
    for (const peso of [12, -12]) {
      const x = createWorld(2, undefined, { inicio: false });
      lembrar(x, id, { id: 'teste', label: peso > 0 ? 'Você salvou a vida dela' : 'Você a humilhou diante da corte', weight: peso }, false);
      const vivos = lembrancasVivas(x).filter((l) => l.motivo.tipo === 'escolha' && /salvou a vida|humilhou diante/.test(l.motivo.texto));
      assert.ok(vivos.length, `${id} com estima ${peso}: nenhum acontecimento nasce disso`);
      assert.equal(vivos[0].motivo.bom, peso > 0);
    }
  }
  assert.ok(!lembrancasVivas(w).some((l) => /salvou a vida/.test(l.motivo.texto)));
});

test('o cartão diz qual lembrança puxou a história, e a resposta mexe na estima da pessoa', () => {
  const w = fresh(5);
  lembrar(w, 'brasia', { id: 'esqueceu', label: 'Você esqueceu o aniversário dela', weight: -10 }, false);
  const v = vivo(w, 'm-brasia-caldo-frio');
  assert.ok(v, 'a mágoa da Tia Brásia não virou acontecimento');
  assert.equal(v.motivo.texto, 'Porque você esqueceu o aniversário dela');
  agendar(w, EVENTO['m-brasia-caldo-frio'], 'valtheris', 'Tito Lameiro', w.day, false, v.motivo);
  const d = cartao(w, 'm-brasia-caldo-frio');
  assert.equal(d.motivo?.texto, 'Porque você esqueceu o aniversário dela');
  const antes = w.people.brasia.memory.reduce((a, m) => a + m.weight, 0);
  responder(w, d, 0);
  const depois = w.people.brasia.memory.reduce((a, m) => a + m.weight, 0);
  assert.ok(depois > antes + 5, `estima foi de ${antes} para ${depois}`);
});

test('quem foi embora da corte não puxa mais história, e quem virou conselheiro sai da terra dele', () => {
  const w = createWorld(7);
  lembrar(w, 'ysolene', { id: 'x', label: 'Você riu do vestido dela', weight: -12 }, false);
  assert.ok(vivo(w, 'm-ysolene-salao'));
  w.people.ysolene.known.push('partiu');
  assert.ok(!vivo(w, 'm-ysolene-salao'), 'a Dama foi embora e ainda puxa história');
  // Ulric no Conselho: nada de pedir baixa em Rhovan; os homens dele escrevem para o castelo
  lembrar(w, 'ulric', { id: 'y', label: 'Você pagou o soldo atrasado', weight: 12 }, false);
  assert.ok(vivo(w, 'm-ulric-voluntarios') && !vivo(w, 'm-ulric-promessa'));
  w.cargos = { ocup: { marechal: 'ulric' }, desde: {}, estreou: [], ex: {}, novos: [] } as unknown as World['cargos'];
  assert.ok(!vivo(w, 'm-ulric-voluntarios'), 'Ulric está no castelo e o acontecimento ainda é em Rhovan');
  assert.ok(vivo(w, 'm-ulric-promessa'));
});

test('forasteiros puxam histórias: quem é grato fala por si, com nome e ofício, e lembra da resposta', () => {
  const w = fresh(4);
  const f = forasteiros(w)[0];
  f.estado = 'corte';
  f.mem.push({ id: 'a', day: w.day, label: 'Você acolheu na corte quando chegou', weight: 9 });
  const v = vivo(w, 'f-grato');
  assert.ok(v, 'forasteiro grato não puxou história');
  assert.equal(v.motivo.quem?.nome, f.nome);
  // o narrador escolhe: quem fala é o próprio forasteiro
  narrador(w).ultimo = -999;
  agendar(w, EVENTO['f-grato'], 'valtheris', v.motivo.quem!.nome, w.day, v.motivo.quem!.fem, v.motivo);
  const d = cartao(w, 'f-grato');
  assert.ok(d.who.startsWith(`${f.nome}, `), d.who);
  assert.ok(d.title.includes(f.nome) && !/[{}]/.test(d.title + d.text));
  const antes = estima(f);
  responder(w, d, 0);
  assert.ok(estima(f) > antes, 'o forasteiro não lembrou');
});

test('quem foi mandado embora pode voltar anos depois, e a coroa pode acolher de novo', () => {
  const w = fresh(6);
  const f = forasteiros(w)[1];
  f.estado = 'recusado';
  f.mem.push({ id: 'b', day: 0, label: 'Você mandou seguir viagem', weight: -2 });
  w.day = 400;
  const v = vivo(w, 'f-volta-recusado');
  assert.ok(v && /seguir viagem/.test(v.motivo.texto));
  agendar(w, EVENTO['f-volta-recusado'], 'valtheris', f.nome, w.day, f.fem, v.motivo);
  const d = cartao(w, 'f-volta-recusado');
  responder(w, d, 0);
  assert.equal(f.estado, 'corte', 'acolher de novo não trouxe de volta');
  assert.ok(f.prox > w.day, 'voltou sem pedidos pela frente');
});

test('o passado tem três capítulos: toda resposta do primeiro leva a um segundo, e todo segundo leva ao fecho', () => {
  for (const ps of PASSADOS) {
    const c1 = EVENTO[ps.segue.id];
    const c2 = new Set<string>();
    for (const o of c1.options) {
      const xs = seguintes(o);
      assert.ok(xs.length && (!o.risco || (o.risco.sim.segue && o.risco.nao.segue)), `${c1.id}: "${o.label}" não continua`);
      xs.forEach((x) => c2.add(x));
    }
    assert.ok(c2.size >= 2, `${c1.id}: as respostas não mudam o caminho`);
    for (const id of c2) {
      const e = EVENTO[id];
      assert.ok(e?.cadeia && e.porque, `${id} não existe, não é continuação ou não diz o porquê`);
      for (const o of e.options) {
        const xs = seguintes(o);
        assert.ok(xs.length, `${id}: "${o.label}" não leva ao fecho`);
        for (const x of xs) assert.ok(EVENTO[x]?.cadeia && EVENTO[x].porque && EVENTO[x].options.every((y) => !seguintes(y).length), `${x} não é um fecho`);
      }
    }
  }
});

test('o passado volta três vezes num reinado, sempre com a faixa "Do seu passado"', () => {
  const w = fresh(11);
  const ps = PASSADOS.find((p) => p.id === 'padeiro')!;
  const m: Motivo = { texto: ps.porque, tipo: 'passado', bom: true, dia: 0 };
  const gil = sortearPessoa(w, EVENTO[ps.segue.id]);
  agendar(w, EVENTO[ps.segue.id], 'valtheris', gil.nome, w.day, gil.fem, m);
  const caps: Dispatch[] = [];
  let d = cartao(w, 'p-padeiro');
  caps.push(d); responder(w, d, 0);
  d = cartao(w, 'p-padeiro-2-receita'); caps.push(d); responder(w, d, 2);
  d = cartao(w, 'p-padeiro-3'); caps.push(d);
  assert.ok(caps[2].day - caps[0].day >= 300, `o passado voltou rápido demais: ${caps[2].day - caps[0].day} dias`);
  for (const c of caps) {
    assert.equal(c.motivo?.tipo, 'passado');
    assert.doesNotMatch(c.motivo!.texto + c.text + c.title + c.who, /[{}]/);
  }
  assert.equal(caps[0].who, 'Mestre Gil, padeiro de Valtheris', 'Gil não aparece com o próprio nome');
  assert.match(caps[1].motivo!.texto, /acertou as contas do pão/);
  assert.notEqual(caps[2].who.split(',')[0], 'Mestre Gil', 'no fecho, quem fala é o aprendiz');
  // e o mês conta: a carta e o mapa leem o porquê da história
  assert.ok(narrador(w).historia.filter((h) => h.porque).length >= 3);
});

test('os textos novos ficam prontos em qualquer província e com qualquer rival', () => {
  const novos = EVENTOS.filter((e) => /^(m|f|p)-/.test(e.id));
  for (const seed of [1, 2, 3, 4, 5]) {
    const w = createWorld(seed);
    for (const e of novos) for (const p of PROVS) {
      for (const t of [e.title, e.text, e.papel, e.porque ?? '', ...e.options.flatMap((o) => [o.label, o.chron ?? '', o.risco?.sim.texto ?? '', o.risco?.nao.texto ?? ''])]) {
        assert.ok(!/[{}]/.test(preencher(w, t, p, 'Joana Cabrita')), `${e.id}: ${t}`);
      }
      assert.ok(e.options.some((o) => !o.cost), `${e.id}: sem saída de graça`);
    }
  }
});
