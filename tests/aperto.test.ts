// O aperto do cofre (PROPOSTA de 08/12/2026): o cofre não seca em silêncio.
// Antes de esvaziar, o tesoureiro avisa; há saídas com preço; se ninguém faz nada, alguém age pelo soberano,
// uma vez a cada seis meses no máximo, com preço e sem acabar a partida.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { makeDispatches } from '../src/engine/reports';
import { apertoMensal, contaDoMes, custoDaCorte, folego, rendaDasTerras } from '../src/engine/systems/aperto';
import { treasury } from '../src/engine/systems/treasury';
import { newCycle } from '../src/engine/systems/economy';
import { CROWN_LANDS, COURT_COST } from '../src/data/eldoria';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed = 3) => { const w = createWorld(seed); bootstrap(w); w.liga.offer = null; return w; };
/** Renda dos últimos três meses fixada, para o fôlego ser o que o teste quer. */
const renda = (w: World, income: number) => { w.treasury.history = [0, 1, 2].map((m) => ({ month: m, coin: w.treasury.coin, income, expense: income })); w.treasury.lastIncome = income; };
const mes = (w: World) => { w.day += 30; apertoMensal(w); };
const cartao = (w: World, topic: string) => {
  w.topicRest = {};
  makeDispatches(w);
  const d = w.dispatches.find((x) => !x.answered && x.topic === topic);
  if (d) { d.week = w.week.index; w.week.received = []; }
  return d;
};
const responder = (w: World, d: Dispatch, label: RegExp) => {
  const o = d.options.find((x) => label.test(x.label));
  assert.ok(o, `opção ${label} não está no cartão: ${d.options.map((x) => x.label).join(' / ')}`);
  return issue(w, { decree: o!.decree, dispatch: d.id, publico: true });
};
const casaMem = (w: World, h: string, id: string) => w.groups[`casa:${h}`].memory.find((m) => m.id === id)?.weight ?? 0;

test('com o cofre folgado, ninguém fala de aperto', () => {
  const w = fresh();
  renda(w, contaDoMes(w) + 2000);
  apertoMensal(w);
  assert.equal(w.aperto!.etapa, -1);
  assert.equal(cartao(w, 'tesouro'), undefined);
});

test('poucos meses de fôlego: o tesoureiro avisa antes, com saídas e sem números nos botões', () => {
  const w = fresh();
  const conta = contaDoMes(w);
  w.treasury.coin = conta * 2; // com um rombo de meia conta por mês: uns quatro meses
  renda(w, conta / 2);
  assert.ok(folego(w) > 3 && folego(w) < 6);
  apertoMensal(w);
  assert.equal(w.aperto!.etapa, 0);
  assert.equal(w.pauseRequest, 'As contas não fecham');
  assert.ok(w.chronicle.some((e) => e.title === 'As contas não fecham'), 'a boca do mundo conta antes');
  assert.ok(w.facts[w.aperto!.fact!], 'o aperto deixa um Fio');
  const d = cartao(w, 'tesouro')!;
  assert.ok(d, 'o tesoureiro pede audiência');
  assert.equal(d.person, 'otaviano');
  assert.ok(d.options.length >= 5);
  for (const o of d.options) assert.doesNotMatch(o.label, /\d|▲|▼/, `botão com número ou previsão: ${o.label}`);
});

test('cortar a casa real: a corte custa menos para sempre, os nobres torcem o nariz e a capital gosta', () => {
  const w = fresh();
  w.treasury.coin = contaDoMes(w) * 2; renda(w, contaDoMes(w) / 2);
  apertoMensal(w);
  const d = cartao(w, 'tesouro')!;
  assert.equal(responder(w, d, /casa real/), null);
  assert.equal(custoDaCorte(w), COURT_COST * 0.6);
  assert.ok(casaMem(w, 'dorn', 'corte') < 0);
  assert.ok(w.groups['povo:valtheris'].memory.some((m) => m.id === 'corte' && m.weight > 0));
  // e o tesouro do mês seguinte paga a corte cortada
  const coin = w.treasury.coin;
  treasury(w, newCycle(w));
  const f = w.facts[w.factIndex.tesouro];
  assert.ok(f.factors.some((x) => /cortada/.test(x.label) && Math.abs((x.amount ?? 0) + COURT_COST * 0.6) < 1), 'a linha da corte no Fio do tesouro');
  assert.ok(Number.isFinite(coin));
});

test('vender terras: entra dinheiro agora e a renda das terras cai para sempre', () => {
  const w = fresh();
  w.treasury.coin = contaDoMes(w) * 2; renda(w, contaDoMes(w) / 2);
  apertoMensal(w);
  const coin = w.treasury.coin;
  assert.equal(responder(w, cartao(w, 'tesouro')!, /terras/), null);
  assert.ok(w.treasury.coin > coin + 20000);
  assert.equal(rendaDasTerras(w), CROWN_LANDS * 0.75);
  assert.ok(w.provinces.valtheris.grievances.some((g) => g.id === 'terras' && g.weight < 0));
});

test('empréstimo de honra: a casa empresta, cobra meses depois, e o rei paga em dinheiro ou em impostos', () => {
  const w = fresh();
  w.treasury.coin = contaDoMes(w) * 2; renda(w, contaDoMes(w) / 2);
  apertoMensal(w);
  const coin = w.treasury.coin;
  assert.equal(responder(w, cartao(w, 'tesouro')!, /honra/), null);
  const H = w.aperto!.honra!;
  assert.ok(H && H.valor > 0 && w.treasury.coin === coin + H.valor);
  assert.ok(casaMem(w, H.casa, 'honra') > 0, 'a casa gosta de ter o rei devendo');
  assert.equal(cartao(w, 'aperto:honra'), undefined, 'ainda não cobra');
  w.day = H.cobra;
  const d = cartao(w, 'aperto:honra')!;
  assert.ok(d, 'a casa vem lembrar a dívida');
  assert.equal(responder(w, d, /Ceder/), null);
  assert.equal(w.aperto!.honra, undefined);
  const prov = w.aperto!.cessao!.prov;
  // no próximo tesouro, os impostos daquela província vão para a casa
  const c = newCycle(w); c.tax[prov] = 5000;
  const riqueza = w.groups[`casa:${H.casa}`].wealth;
  treasury(w, c);
  assert.equal(w.groups[`casa:${H.casa}`].wealth, riqueza + 5000);
});

test('cofre vazio dois meses sem nenhuma saída: a Liga toma o porto em penhor, e não volta a punir antes de seis meses', () => {
  const w = fresh();
  w.treasury.coin = 0; renda(w, contaDoMes(w) / 3);
  mes(w);
  assert.equal(w.aperto!.etapa, 2);
  assert.match(cartao(w, 'tesouro')!.text, /porto/, 'o tesoureiro avisa o que vem');
  mes(w);
  assert.ok(w.chronicle.some((e) => e.title === 'Um banqueiro na tesouraria'), 'a boca do mundo avisa antes');
  assert.equal(w.aperto!.penhorAte, undefined);
  w.treasury.coin = 0; mes(w);
  assert.ok((w.aperto!.penhorAte ?? -1) > 0, 'a Liga levou o porto');
  assert.ok(w.treasury.coin > 0, 'a Liga pagou as contas do mês');
  assert.ok(casaMem(w, 'merrow', 'penhor') < 0);
  // no tesouro, pedágios e tarifas vão para a Liga
  const liga = w.groups.liga.wealth;
  const c = newCycle(w); c.tolls = 1000; c.tariffs = 2000;
  treasury(w, c);
  assert.equal(w.groups.liga.wealth, liga + 3000);
  // vazio de novo: nada de nova medida antes de 180 dias
  const n = w.aperto!.automaticas;
  for (let i = 0; i < 4; i++) { w.treasury.coin = 0; mes(w); }
  assert.equal(w.aperto!.automaticas, n, 'nenhuma medida nova em quatro meses');
  for (let i = 0; i < 3; i++) { w.treasury.coin = 0; mes(w); }
  assert.equal(w.aperto!.automaticas, (n ?? 0) + 1, 'depois de seis meses, o tesoureiro vende terras');
  assert.ok((w.aperto!.terras ?? 0) > 0);
});

test('quem toma uma saída não sofre a medida automática', () => {
  const w = fresh();
  w.treasury.coin = 0; renda(w, contaDoMes(w) / 3);
  mes(w);
  assert.equal(responder(w, cartao(w, 'tesouro')!, /casa real/), null);
  w.treasury.coin = 0; mes(w);
  w.treasury.coin = 0; mes(w);
  assert.equal(w.aperto!.penhorAte, undefined);
  assert.equal(w.aperto!.automaticas ?? 0, 0);
});

test('o aperto passa quando o cofre volta a ter fôlego', () => {
  const w = fresh();
  w.treasury.coin = contaDoMes(w) * 2; renda(w, contaDoMes(w) / 2);
  apertoMensal(w);
  assert.equal(w.aperto!.etapa, 0);
  w.treasury.coin = 500000; renda(w, contaDoMes(w) + 5000);
  mes(w);
  assert.equal(w.aperto!.etapa, -1);
  assert.ok(w.chronicle.some((e) => e.title === 'O cofre respira'));
});

test('num reinado parado, o aviso chega antes do cofre zerar, e ninguém fica em zero em silêncio', () => {
  // desde 08/12/2026 (nenhum caso volta) há sementes em que o cofre parado nunca aperta: aí não há o que avisar
  let avisos = 0;
  for (const seed of [3, 7, 11]) {
    const w = createWorld(seed); bootstrap(w);
    let aviso = -1, zero = -1, minimo = Infinity;
    for (let d = 0; d < 4 * 360; d++) {
      stepDay(w);
      if (aviso < 0 && (w.aperto?.etapa ?? -1) >= 0) aviso = w.day;
      if (zero < 0 && w.treasury.coin < 1) zero = w.day;
      minimo = Math.min(minimo, w.treasury.coin);
    }
    if (aviso >= 0) avisos++;
    assert.ok(aviso >= 0 || minimo > 20000, `semente ${seed}: o cofre desceu a ${Math.round(minimo)} e ninguém avisou`);
    if (zero >= 0) assert.ok(aviso < zero, `semente ${seed}: o aviso (${aviso}) veio depois do zero (${zero})`);
    assert.ok((w.aperto?.automaticas ?? 0) <= 4 * 2 + 1, `semente ${seed}: medidas demais (${w.aperto?.automaticas})`);
  }
  assert.ok(avisos >= 2, `só ${avisos} das 3 partidas paradas tiveram aperto`);
});
