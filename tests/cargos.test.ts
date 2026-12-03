// Cargos do Conselho Real e da casa do rei (PROPOSTA de 03/12/2026; os 8 cargos do Conselho são CONFIRMADOS). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, monthly, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { migrate } from '../src/engine/save';
import { candidatos, cargoDe, cargos, cargosMensal, desvioDaTrama, estimaDe, falaPeloTesouro, fatorMedico, nivel, ocupante, papelDe, tramaReveladaEm } from '../src/engine/systems/cargos';
import { aconselhar } from '../src/engine/systems/conselho';
import { cost } from '../src/engine/decrees';
import { lembrar } from '../src/engine/systems/elenco';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const nomear = (w: World, cargo: string, quem: string) => issue(w, { decree: { verb: 'nomear', cargo, quem }, publico: true });
const pedido = (w: World, t: string) => w.dispatches.find((d) => d.topic === t && !d.answered)!;

test('no começo: os três de Teodoro no Conselho, a Tia Brásia na cozinha, o resto vago, e gente nova pedindo para servir', () => {
  const w = fresh(3);
  assert.equal(ocupante(w, 'tesoureiro'), 'otaviano');
  assert.equal(ocupante(w, 'primeiro'), 'ysolene');
  assert.equal(ocupante(w, 'confessor'), 'clemencia');
  assert.equal(ocupante(w, 'cozinha'), 'brasia');
  for (const c of ['chanceler', 'marechal', 'leis', 'intendente', 'segredos', 'mordomo', 'guarda', 'medico'] as const) assert.equal(ocupante(w, c), undefined, c);
  assert.equal(cargos(w).novos.length, 5);
  assert.equal(new Set(cargos(w).novos.map((n) => n.nome)).size, 5);
  // a partida começa igual: quem está no cargo desde o começo não mexe em nada todo mês
  for (const c of ['tesoureiro', 'primeiro', 'confessor', 'cozinha'] as const) assert.equal(nivel(w, c), 0, c);
  assert.equal(papelDe(w, 'otaviano'), 'Tesoureiro herdado de Teodoro III');
});

test('a gente nova é a mesma para a mesma semente e não mexe no sorteio do mundo', () => {
  const a = fresh(7), b = fresh(7);
  const rngAntes = JSON.stringify(a.rng);
  cargos(a); cargos(b);
  assert.deepEqual(a.cargos!.novos, b.cargos!.novos);
  assert.equal(JSON.stringify(a.rng), rngAntes);
});

test('candidatos: elenco, forasteiros acolhidos e gente nova; o ocupante fica de fora; cada um com o que a corte diz', () => {
  const w = fresh(3);
  const xs = candidatos(w, 'tesoureiro');
  assert.ok(!xs.some((x) => x.id === 'otaviano'));
  assert.ok(xs.some((x) => x.id === 'isaura' && x.tipo === 'elenco'));
  assert.equal(xs.filter((x) => x.tipo === 'novo').length, 5);
  for (const x of xs) { assert.ok(x.dizem.length > 10, x.id); assert.doesNotMatch(x.dizem, /\d|▲|▼/); }
});

test('trocar o tesoureiro: quem entra fica grato, quem sai guarda rancor, a Crônica e os Fios contam, a reação aparece', () => {
  const w = fresh(3);
  const oAntes = estimaDe(w, 'otaviano'), iAntes = estimaDe(w, 'isaura');
  assert.equal(nomear(w, 'tesoureiro', 'isaura'), null);
  assert.equal(ocupante(w, 'tesoureiro'), 'isaura');
  assert.ok(estimaDe(w, 'isaura') > iAntes);
  assert.ok(estimaDe(w, 'otaviano') < oAntes - 8, 'o tesoureiro queria manter o cargo: dói mais');
  assert.ok(estimaDe(w, 'otaviano') > -15, 'rancor sem punição pesada: ainda não trama');
  assert.equal(papelDe(w, 'isaura'), 'Tesoureira');
  assert.equal(papelDe(w, 'otaviano'), 'Foi tesoureiro');
  assert.ok(w.chronicle.some((c) => /Isaura Penhalva, tesoureira/.test(c.title)));
  assert.ok(w.factIndex['cargo:tesoureiro']);
  assert.equal(w.reacao?.nome, 'Isaura Penhalva');
  assert.ok(w.reacao?.outros?.some((l) => /Otaviano Lume deixa o cargo/.test(l)));
  assert.equal(w.log[w.log.length - 1].decree.verb, 'nomear');
  // quem fala pelo tesouro agora é ela
  assert.equal(falaPeloTesouro(w).person, 'isaura');
  // o rancor esquece com o tempo
  const rancor = () => w.people.otaviano.memory.find((m) => m.id === 'cargo-tirado:tesoureiro')!.weight;
  const logo = rancor();
  for (let i = 0; i < 180; i++) stepDay(w);
  assert.ok(rancor() > logo);
  // os pedidos do tesouro vêm dela; os do Otaviano como tesoureiro não vêm mais
  assert.ok(!w.dispatches.some((d) => d.day > 0 && d.person === 'otaviano' && /^pedido:otaviano:(livros|retribui)/.test(d.topic ?? '')));
});

test('quem já tem cargo muda de cargo e deixa o antigo vago; ninguém ocupa dois', () => {
  const w = fresh(3);
  assert.equal(nomear(w, 'chanceler', 'ysolene'), null);
  assert.equal(ocupante(w, 'primeiro'), undefined);
  assert.equal(cargoDe(w, 'ysolene'), 'chanceler');
  assert.ok(w.reacao?.outros?.some((l) => /primeira-ministra fica vago/.test(l)));
});

test('deixar vago: quem sai lembra; tirar o cargo não custa nada e não depende do cofre', () => {
  const w = fresh(3);
  w.treasury.coin = -5000;
  const antes = estimaDe(w, 'brasia');
  assert.equal(nomear(w, 'cozinha', ''), null);
  assert.equal(ocupante(w, 'cozinha'), undefined);
  assert.ok(estimaDe(w, 'brasia') <= antes - 9, 'ela tinha medo de ser mandada embora');
  assert.equal(w.reacao?.nome, 'Tia Brásia');
  assert.ok(['magoado', 'furioso'].includes(w.reacao!.tom));
  assert.equal(nomear(w, 'cozinha', ''), 'O cargo já está vago.');
});

test('gente de baixo no Conselho: as casas torcem o nariz e o povo da capital gosta; um dos seus agrada o grupo', () => {
  const w = fresh(3);
  const mem = (g: string, id: string) => w.groups[g].memory.find((m) => m.id === id)?.weight ?? 0;
  assert.equal(nomear(w, 'segredos', 'rosalva'), null);
  assert.ok(mem('casa:vaelmont', 'cargo:plebeu') < 0);
  assert.ok(mem('povo:valtheris', 'cargo:plebeu') > 0);
  assert.equal(nomear(w, 'tesoureiro', 'lisandro'), null);
  assert.ok(mem('liga', 'cargo:tesoureiro') > 0);
});

test('o mundo não é obrigado a aceitar: quem está ressentido recusa, e o duque não serve sem a casa na corte', () => {
  const w = fresh(3);
  lembrar(w, 'ulric', { id: 'teste', label: 'Teste', weight: -12 }, false);
  assert.equal(nomear(w, 'marechal', 'ulric'), null);
  assert.equal(ocupante(w, 'marechal'), undefined);
  assert.equal(w.reacao?.tom, 'contido');
  assert.ok(w.chronicle.some((c) => /Ulric Daskar recusa/.test(c.title)));
  w.groups['casa:rhovar'].present = false;
  assert.equal(nomear(w, 'marechal', 'vhalmar'), null);
  assert.equal(ocupante(w, 'marechal'), undefined);
});

test('o Conselho que discute são os ocupantes dos cargos: troca o tesoureiro, muda quem fala', () => {
  const w = fresh(3);
  const liga = pedido(w, 'liga');
  const custos = liga.options.map((o) => cost(w, o.decree));
  assert.deepEqual(aconselhar(w, liga, custos).map((c) => c.quem), ['otaviano', 'ysolene', 'clemencia']);
  assert.equal(nomear(w, 'tesoureiro', 'nv1'), null);
  assert.equal(nomear(w, 'chanceler', 'teseu'), null);
  const cs = aconselhar(w, liga, custos);
  assert.ok(cs.some((c) => c.quem === 'nv1' && c.cargo === 'tesoureiro'));
  assert.ok(cs.some((c) => c.quem === 'teseu' && c.cargo === 'chanceler'));
  assert.ok(!cs.some((c) => c.quem === 'otaviano'));
  assert.equal(cs.length, 3);
  // cargo vago não fala
  assert.equal(nomear(w, 'primeiro', ''), null);
  assert.ok(!aconselhar(w, liga, custos).some((c) => c.quem === 'ysolene'));
});

test('quem leva jeito mexe no mundo todo mês, com Fio; quem está fora do lugar atrapalha; o primeiro mês vira Crônica', () => {
  const w = fresh(3);
  assert.equal(nomear(w, 'marechal', 'ulric'), null); // nasceu para isso
  assert.equal(nivel(w, 'marechal'), 1);
  const moral = w.provinces.dornhelm.garrison.morale;
  cargosMensal(w);
  assert.ok(w.provinces.dornhelm.garrison.morale > moral || w.provinces.dornhelm.garrison.morale === 1);
  assert.ok(w.factIndex['cargo-efeito:marechal']);
  assert.ok(w.chronicle.some((c) => /primeiro mês do marechal/.test(c.title)));
  assert.equal(nomear(w, 'tesoureiro', 'pardal'), null); // um menino no tesouro
  assert.equal(nivel(w, 'tesoureiro'), -1);
  const coin = w.treasury.coin;
  cargosMensal(w);
  assert.ok(w.treasury.coin < coin);
});

test('Mestre dos Segredos, capitão da guarda e médico agem nas tramas e na saúde', () => {
  const w = fresh(3);
  assert.equal(tramaReveladaEm(w), 2);
  assert.equal(nomear(w, 'segredos', 'rosalva'), null);
  assert.equal(tramaReveladaEm(w), 0);
  assert.equal(nomear(w, 'guarda', 'ulric'), null);
  assert.equal(desvioDaTrama(w), 0.5);
  assert.equal(nomear(w, 'medico', 'clemencia'), null);
  assert.equal(fatorMedico(w), 0.75);
  assert.equal(ocupante(w, 'confessor'), undefined, 'a Madre deixou de ser confessora');
});

test('quem vai embora da corte deixa o cargo vago', () => {
  const w = fresh(3);
  w.people.otaviano.known.push('partiu');
  monthly(w);
  assert.equal(ocupante(w, 'tesoureiro'), undefined);
  assert.equal(falaPeloTesouro(w).who, 'Escrivão do tesouro');
});

test('cargos sobrevivem ao salvamento e são determinísticos', () => {
  const run = () => {
    const w = fresh(5);
    nomear(w, 'marechal', 'ulric');
    nomear(w, 'intendente', 'nv2');
    for (let i = 0; i < 60; i++) stepDay(w);
    const m = migrate(JSON.parse(JSON.stringify(w)))!;
    for (let i = 0; i < 60; i++) stepDay(m);
    return m;
  };
  const a = run(), b = run();
  assert.deepEqual(a.cargos, b.cargos);
  assert.deepEqual(a.rng, b.rng);
  assert.equal(a.cargos!.ocup.marechal, 'ulric');
});

test('o motor recusa o que não existe', () => {
  const w = fresh(3);
  assert.equal(nomear(w, 'rei', 'ulric'), 'Esse cargo não existe.');
  assert.equal(nomear(w, 'tesoureiro', 'otaviano'), 'Essa pessoa já ocupa o cargo.');
  assert.equal(nomear(w, 'tesoureiro', 'fo1'), 'Essa pessoa não está na corte.');
});
