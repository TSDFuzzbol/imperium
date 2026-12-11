// Conversas a sós de verdade (PROPOSTA, 30/11/2026): cena com a voz da pessoa, três respostas, historinha em capítulos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { alvos, chanceInvestigar, papoAberto, podeAgir } from '../src/engine/systems/agenda';
import { capitulos, cenaPorId, nomeErrado, textoDe, abertura, maniaDe } from '../src/engine/systems/conversas';
import { CONVERSAS, VOZES } from '../src/data/conversas';
import { PROSAS } from '../src/data/prosas';
import { disposition, knows, lembrar, SECRET_OTAVIANO } from '../src/engine/systems/elenco';
import { WEEK_DAYS } from '../src/engine/systems/triagem';
import type { AcaoId } from '../src/engine/systems/agenda';
import { PEOPLE } from '../src/engine/types';
import type { PersonId, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const proximaSemana = (w: World) => stepDays(w, WEEK_DAYS - (w.day % WEEK_DAYS) + 1);
/** A resposta sem teste e de maior peso da cena aberta (para avançar sem depender de dado). */
const melhor = (w: World) => {
  const c = cenaPorId(papoAberto(w)!.cena)!.cena;
  let i = -1;
  c.respostas.forEach((r, k) => { if (!r.teste && (i < 0 || r.peso > c.respostas[i].peso)) i = k; });
  return String(i);
};
/** As tardes livres de novo sem andar o tempo (para testar os capítulos sem as audiências da semana no meio). */
const tardesDeNovo = (w: World) => { w.agenda!.used = 0; w.agenda!.feitos = []; delete w.agenda!.papo; };
/** Uma conversa inteira com a pessoa, escolhendo a melhor resposta. */
const conversar = (w: World, id: PersonId) => {
  assert.equal(agir(w, 'conversa', id), null);
  if (papoAberto(w)) assert.equal(agir(w, 'responder', melhor(w)), null);
  tardesDeNovo(w);
};

test('conversar a sós abre uma cena com três respostas; responder muda a estima pelo gosto da pessoa', () => {
  const w = fresh(4);
  assert.equal(agir(w, 'conversa', 'otaviano'), null);
  const p = papoAberto(w)!;
  assert.ok(p, 'não abriu a cena');
  assert.equal(p.cena, 'otaviano:1');
  assert.equal(alvos(w, 'responder').length, 3);
  const antes = disposition(w, 'otaviano');
  const c = cenaPorId(p.cena)!.cena;
  const i = c.respostas.findIndex((r) => r.tom === 'brincar'); // Otaviano não gosta de piada com dinheiro
  assert.equal(agir(w, 'responder', String(i)), null);
  assert.equal(disposition(w, 'otaviano') - antes, c.respostas[i].peso);
  assert.ok(c.respostas[i].peso < 0);
  assert.equal(papoAberto(w), null);
  assert.match(agir(w, 'responder', '0') ?? '', /Não há conversa/);
  assert.match(w.lastAgenda!.text, /graça/);
});

test('enquanto a conversa espera resposta, não dá para chamar outra pessoa; a semana nova fecha a conversa sem castigo', () => {
  const w = fresh(4);
  assert.equal(agir(w, 'conversa', 'brasia'), null);
  assert.ok(papoAberto(w));
  assert.match(podeAgir(w, 'conversa', 'pardal') ?? '', /responda à Tia Brásia/);
  const d = disposition(w, 'brasia');
  proximaSemana(w);
  assert.equal(papoAberto(w), null);
  assert.ok(disposition(w, 'brasia') >= d - 1, 'deixar a conversa no ar não deve punir');
  assert.equal(agir(w, 'conversa', 'pardal'), null);
});

test('a historinha só avança com estima e volta; o terceiro capítulo dá o prêmio ao grupo', () => {
  const w = fresh(6);
  conversar(w, 'brasia');
  assert.equal(capitulos(w, 'brasia'), 1);
  // estima baixa demais para o capítulo 2: vem uma cena solta
  w.people.brasia.memory = [];
  agir(w, 'conversa', 'brasia');
  assert.ok(!cenaPorId(papoAberto(w)!.cena)!.cap, 'abriu capítulo sem estima');
  agir(w, 'responder', melhor(w));
  tardesDeNovo(w);
  for (let k = 0; k < 12 && capitulos(w, 'brasia') < 3; k++) conversar(w, 'brasia');
  assert.equal(capitulos(w, 'brasia'), 3);
  const g = w.groups['povo:valtheris'].memory.find((m) => m.id === 'historia:brasia');
  assert.ok(g && g.weight > 0 && g.fact && w.facts[g.fact], 'a cozinha não espalhou nada');
  assert.ok(w.chronicle.some((c) => c.title === 'O caldo de Teodoro'));
});

test('o Pardal que aprendeu a ler deixa as investigações mais fáceis', () => {
  const w = fresh(8);
  lembrar(w, 'pardal', { id: 'teste', label: 'teste', weight: 12 }, false);
  const antes = chanceInvestigar(w);
  for (let k = 0; k < 12 && capitulos(w, 'pardal') < 3; k++) conversar(w, 'pardal');
  assert.equal(capitulos(w, 'pardal'), 3);
  assert.ok(chanceInvestigar(w) > antes, `${chanceInvestigar(w)} <= ${antes}`);
});

test('Otaviano conta a dívida com a Liga no fim da historinha dele', () => {
  const w = fresh(9);
  lembrar(w, 'otaviano', { id: 'teste', label: 'teste', weight: 12 }, false);
  assert.equal(knows(w, SECRET_OTAVIANO), false);
  for (let k = 0; k < 12 && capitulos(w, 'otaviano') < 3; k++) conversar(w, 'otaviano');
  assert.ok(knows(w, SECRET_OTAVIANO));
  assert.ok(w.facts[w.factIndex['segredo:otaviano']]);
});

test('quem está magoado chega frio, e pedir desculpas ajuda', () => {
  const w = fresh(3);
  lembrar(w, 'clemencia', { id: 'teste', label: 'teste', weight: -10 }, false);
  agir(w, 'conversa', 'clemencia');
  const p = papoAberto(w)!;
  assert.equal(p.cena, 'clemencia:frio');
  const antes = disposition(w, 'clemencia');
  agir(w, 'responder', String(cenaPorId(p.cena)!.cena.respostas.findIndex((r) => r.tom === 'acolher')));
  assert.ok(disposition(w, 'clemencia') > antes);
});

test('respostas com teste mostram a chance e decidem pelo sorteio, sem mexer no clima', () => {
  const w = fresh(5);
  agir(w, 'conversa', 'ysolene');
  const ops = alvos(w, 'responder');
  const t = ops.find((o) => /%/.test(o.dica))!;
  assert.match(t.dica, /Língua de Prata · \d+%/);
  const rng = JSON.stringify(w.rng);
  assert.equal(agir(w, 'responder', t.id), null);
  assert.equal(JSON.stringify(w.rng), rng, 'o teste da conversa usou o sorteio do mundo');
  assert.ok(w.lastCheck?.id.startsWith('papo:'));
});

test('mesma semente e mesmas escolhas, mesmo mundo', () => {
  const run = () => { const w = fresh(11); conversar(w, 'lisandro'); conversar(w, 'vhalmar' in w.people && w.groups['casa:rhovar']?.present ? 'vhalmar' : 'rosalva'); agir(w, 'conversa', 'ysolene'); agir(w, 'responder', '0'); return JSON.stringify(w); };
  assert.equal(run(), run());
});

test('os textos: três respostas curtas por cena, ids únicos, marcas trocadas, mania de todos', () => {
  const w = fresh(1);
  const ids = new Set<string>();
  for (const id of PEOPLE) assert.ok(VOZES[id]?.mania && VOZES[id].bordao, `${id} sem voz`);
  for (const [p, C] of Object.entries(CONVERSAS)) {
    for (const c of [...C!.caps, ...C!.soltas, C!.frio]) {
      assert.ok(!ids.has(c.id), `cena repetida ${c.id}`); ids.add(c.id);
      assert.ok(c.id.startsWith(`${p}:`));
      assert.equal(c.respostas.length, 3, c.id);
      assert.equal(new Set(c.respostas.map((r) => r.tom)).size, 3, `${c.id}: tons repetidos`);
      for (const r of c.respostas) {
        assert.ok(textoDe(w, r.texto).length <= 52, `${c.id}: resposta longa para um botão: ${r.texto}`);
        for (const s of [r.texto, r.reage, r.teste?.falha ?? '', c.abre, c.cena ?? '']) assert.ok(!/\{|\}/.test(textoDe(w, s)), `${c.id}: marca sem troca`);
      }
      assert.ok(!/\{|\}/.test(abertura(w, c)));
    }
  }
  for (const id of PEOPLE) assert.ok(!/\{/.test(maniaDe(w, id)));
  assert.equal(nomeErrado('Aldric'), 'Aldirc');
});

test('para uma rainha, as falas mudam de gênero', () => {
  const w = fresh(2);
  w.sovereign.title = 'rainha';
  assert.match(textoDe(w, 'Errou, {menino}. O senhor sabe.'), /Errou, menina\. A senhora sabe\./);
});

test('as conversas falam da vida do soberano: solteiro ouve de casamento, casado ouve do cônjuge pelo nome', () => {
  const w = fresh(12);
  // a historinha já acabou e as prosas (tests/prosas.test.ts) já foram ouvidas: sobram as cenas soltas
  w.people.lisandro.papo = { cap: 3, soltas: PROSAS.filter((p) => p.quem === 'lisandro').map((p) => p.id) };
  agir(w, 'conversa', 'lisandro');
  assert.equal(papoAberto(w)!.cena, 'lisandro:solteiro');
  agir(w, 'responder', '0');
  tardesDeNovo(w);
  w.familia = { ...(w.familia ?? { afeto: {} }), conjuge: { id: 'celene', desde: w.day } } as World['familia'];
  agir(w, 'conversa', 'lisandro');
  const p = papoAberto(w)!;
  assert.equal(p.cena, 'lisandro:casado');
  assert.match(abertura(w, cenaPorId(p.cena)!.cena), /Celene foi uma surpresa/);
});

test('sem cena nova, a conversa ainda tem a voz da pessoa (o bordão)', () => {
  // sem o começo sorteado: nesta semente o Pardal lembra de uma mágoa de antes, e o teste quer ouvir o bordão dele
  const w = createWorld(12, undefined, { inicio: false }); bootstrap(w);
  const C = CONVERSAS.pardal!;
  w.people.pardal.papo = { cap: 3, soltas: [...C.soltas.map((s) => s.id), ...PROSAS.filter((p) => p.quem === 'pardal').map((p) => p.id)] };
  agir(w, 'conversa', 'pardal'); // a primeira conversa conta o que ele quer e teme
  tardesDeNovo(w);
  agir(w, 'conversa', 'pardal');
  assert.equal(papoAberto(w), null);
  assert.match(w.lastAgenda!.text, /Juro pela minha mãe/);
});

// ---------- fora da corte e assuntos do momento (PROPOSTA, 30/11/2026) ----------
import { CONVERSAS_PRET, RUA } from '../src/data/conversas-fora';
import { ASSUNTOS } from '../src/data/assuntos';
import { afetoDe } from '../src/engine/systems/familia';
import { assuntosAgora, falante } from '../src/engine/systems/conversas';
import { rivalOf } from '../src/engine/systems/karsk';
import { jogarCena } from './fixtures/cenas';
import type { Cena } from '../src/data/conversas';

test('depois de cortejar, a pessoa fala com a voz dela; a resposta mexe no afeto e o próximo encontro é outro', () => {
  const w = fresh(4);
  assert.equal(agir(w, 'cortejar', 'tobias'), null);
  const p = papoAberto(w)!;
  assert.ok(p && p.de === 'pret' && p.cena === 'tobias:1', 'o encontro não abriu');
  assert.match(podeAgir(w, 'conversa', 'brasia') ?? '', /responda ao Tobias Frade/);
  const antes = afetoDe(w, 'tobias');
  const c = cenaPorId(p.cena)!.cena, i = Number(melhor(w));
  assert.equal(agir(w, 'responder', String(i)), null);
  assert.equal(afetoDe(w, 'tobias') - antes, c.respostas[i].peso * 2);
  assert.ok(w.facts[w.factIndex['familia:tobias']], 'sem Fio do afeto');
  assert.equal(w.familia!.papos!.tobias, 1);
  proximaSemana(w);
  agir(w, 'cortejar', 'tobias');
  assert.equal(papoAberto(w)!.cena, 'tobias:2');
});

test('casados, a tarde com o cônjuge tem cenas de casal', () => {
  const w = fresh(5);
  w.familia = { afeto: { lia: 70 }, conjuge: { id: 'lia', desde: w.day } };
  agir(w, 'cortejar', 'lia');
  const p = papoAberto(w)!;
  assert.equal(p.cena, 'lia:c1');
  assert.equal(falante(w, p).sobre, 'Vida de casados');
  agir(w, 'responder', melhor(w));
  assert.equal(w.familia.paposCasados, 1);
});

test('disfarçado e sem ser reconhecido, o freguês do lugar puxa conversa, e o que você diz corre pela cidade', () => {
  let w: World | null = null;
  for (let s = 1; s < 60 && !w; s++) {
    const t = fresh(s);
    agir(t, 'disfarce', 'cozinhas');
    jogarCena(t); // o freguês só puxa conversa no fim da noite
    if (papoAberto(t)) w = t;
  }
  assert.ok(w, 'nenhuma semente deixou o soberano passar sem ser reconhecido');
  const p = papoAberto(w)!;
  assert.equal(p.de, 'rua');
  assert.equal(p.cena, 'cozinhas:1');
  assert.equal(falante(w, p).nome, RUA.cozinhas.nome);
  const c = cenaPorId(p.cena)!.cena;
  const i = c.respostas.reduce((b, r, k) => (!r.teste && r.peso > (c.respostas[b].teste ? -99 : c.respostas[b].peso) ? k : b), 0);
  agir(w, 'responder', String(i));
  const g = w.groups['povo:valtheris'].memory.find((m) => m.id === 'rua:cozinhas');
  assert.ok(g && g.weight > 0 && g.fact && w.facts[g.fact], 'a cozinha da cidade não comentou nada');
  assert.ok(w.people.brasia.memory.some((m) => m.id === 'rua:cozinhas'), 'o Joca não contou para a Tia Brásia');
  assert.equal(w.agenda!.rua!.cozinhas, 1);
});

test('quando a historinha acaba, a pessoa fala do que está acontecendo agora, e não repete o assunto toda semana', () => {
  const w = fresh(12);
  const C = CONVERSAS.otaviano!;
  w.people.otaviano.papo = { cap: 3, soltas: C.soltas.map((s) => s.id) };
  w.karsk.stage = 2;
  assert.ok(assuntosAgora(w).includes('rival'));
  agir(w, 'conversa', 'otaviano');
  agir(w, 'conversa', 'otaviano');
  tardesDeNovo(w);
  agir(w, 'conversa', 'otaviano');
  const p = papoAberto(w)!;
  assert.equal(p.cena, 'otaviano:rival');
  assert.match(abertura(w, cenaPorId(p.cena)!.cena), new RegExp(`com ${rivalOf(w).name}`));
  agir(w, 'responder', melhor(w));
  tardesDeNovo(w);
  agir(w, 'conversa', 'otaviano');
  assert.notEqual(papoAberto(w)?.cena, 'otaviano:rival', 'o mesmo assunto voltou na semana seguinte');
});

test('os textos de fora da corte e dos assuntos: três respostas curtas, tons diferentes, nenhuma marca sem troca', () => {
  const w = fresh(1);
  w.karsk.stage = 2;
  w.familia = { afeto: {}, conjuge: { id: 'celene', desde: 0 }, filhos: [{ id: 'f1', nome: 'Tomás', female: false, nasceu: 0, tardes: 0, ensino: {} }] };
  w.reports.veyra = { ...(w.reports.veyra ?? {}), hunger: 0.3 } as World['reports']['veyra'];
  const cenas: [string, Cena][] = [];
  for (const [p, C] of Object.entries(CONVERSAS_PRET)) for (const c of [...C.encontros, ...C.casados]) cenas.push([p, c]);
  for (const [l, g] of Object.entries(RUA)) for (const c of g.cenas) cenas.push([l, c]);
  for (const [p, A] of Object.entries(ASSUNTOS)) for (const c of Object.values(A!)) cenas.push([p, c]);
  assert.equal(Object.keys(ASSUNTOS).length, 8);
  const ids = new Set<string>();
  for (const [p, c] of cenas) {
    assert.ok(!ids.has(c.id), `cena repetida ${c.id}`); ids.add(c.id);
    assert.ok(c.id.startsWith(`${p}:`), c.id);
    assert.equal(c.respostas.length, 3, c.id);
    assert.equal(new Set(c.respostas.map((r) => r.tom)).size, 3, `${c.id}: tons repetidos`);
    assert.ok(cenaPorId(c.id), `${c.id} não se acha pelo id`);
    for (const r of c.respostas) {
      assert.ok(textoDe(w, r.texto).length <= 52, `${c.id}: resposta longa para um botão: ${textoDe(w, r.texto)}`);
      for (const s of [r.texto, r.reage, r.teste?.falha ?? '', c.abre, c.cena ?? '']) assert.ok(!/\{|\}/.test(textoDe(w, s)), `${c.id}: marca sem troca em "${textoDe(w, s)}"`);
    }
  }
  for (const g of Object.values(RUA)) assert.ok(!/\{/.test(textoDe(w, g.mania)));
});
