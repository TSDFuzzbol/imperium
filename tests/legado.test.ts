// Fim do reinado e legado (PROPOSTA, 30/11/2026): envelhecer com aviso, abdicar por escolha, a Crônica julga,
// as ambições cumpridas viram legado e a partida continua com quem herda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { tardesLivres, TARDES, alvos, podeAgir } from '../src/engine/systems/agenda';
import { chanceMorte, epiteto, idadeSoberano, sucessorAtual, sucessores, MORTE_DESDE } from '../src/engine/systems/legado';
import { skillOf } from '../src/engine/skills';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const comFilho = (w: World, idade: number, ensino = 0) => {
  w.familia = { afeto: { celene: 90 }, conjuge: { id: 'celene', desde: 0 }, filhos: [{ id: 'f1', nome: 'Aurélia', female: true, nasceu: w.day - idade * 360, tardes: ensino, ensino: ensino ? { lingua: ensino } : {} }] };
  return w;
};

test('ninguém morre de velhice antes dos 70; os sinais e o aviso do médico vêm antes', () => {
  const w = fresh(5);
  w.sovereign.age = 59;
  assert.equal(chanceMorte(w), 0);
  const nome = w.sovereign.name;
  const titulos = new Set<string>();
  for (let i = 0; i < 120; i++) { stepDays(w, 30); for (const c of w.chronicle) titulos.add(c.title); } // dos 59 aos 69 (a Crônica guarda só o recente)
  assert.equal(w.sovereign.name, nome, 'morreu antes dos 70');
  assert.equal(chanceMorte(w), 0);
  assert.ok(titulos.has('60 anos'), 'sem sinal aos 60');
  assert.ok(titulos.has('O médico avisa'), 'o médico não avisou');
  w.sovereign.age = MORTE_DESDE - Math.floor(w.day / 360);
  assert.ok(chanceMorte(w) > 0 && chanceMorte(w) < 0.2, 'a chance aos 70 deve ser baixa e mostrada');
});

test('a morte chega um dia, e a partida continua com o herdeiro e um regente', () => {
  const w = comFilho(fresh(6), 8);
  w.sovereign.age = 85; // chance alta, para o teste não demorar
  const nome = w.sovereign.name;
  for (let i = 0; i < 200 && w.sovereign.name === nome; i++) { w.familia!.afeto.celene = 90; stepDays(w, 30); }
  assert.notEqual(w.sovereign.name, nome, 'não morreu em 16 anos com chance alta');
  assert.equal(w.sovereign.sucedeu?.como, 'herdeiro');
  assert.equal(w.legado!.reinados.length, 1);
  assert.equal(w.legado!.reinados[0].como, 'morreu');
  assert.ok(w.chronicle.some((c) => c.title.startsWith('Começa o reinado')));
});

test('abdicar passa a coroa: a Crônica julga, o herdeiro herda o que aprendeu, a regência toma uma tarde', () => {
  const w = comFilho(fresh(7), 10, 9); // 9 tardes de ensino de Língua: 3 pontos
  assert.equal(sucessorAtual(w).id, 'filho:f1');
  const ep = epiteto(w);
  const velho = w.sovereign.name;
  assert.equal(agir(w, 'abdicar'), null);
  assert.equal(w.sovereign.name, 'Aurélia');
  assert.equal(w.sovereign.title, 'rainha');
  assert.equal(idadeSoberano(w), 10);
  assert.equal(skillOf(w, 'lingua'), 4, 'o ensino não virou habilidade');
  assert.equal(w.legado!.reinados[0].epiteto, ep);
  assert.equal(w.legado!.reinados[0].nome, velho);
  assert.ok(w.legado!.regencia, 'menor sem regência');
  assert.equal(tardesLivres(w), TARDES - 1);
  assert.match(podeAgir(w, 'cortejar', 'tobias')!, /regência/);
  assert.ok(!alvos(w, 'cortejar').some((x) => x.id === 'celene'), 'a filha pode cortejar a mãe');
  stepDays(w, 360 * 6 + 30);
  assert.ok(!w.legado!.regencia, 'a regência não acabou aos 16');
  assert.equal(tardesLivres(w) <= TARDES, true);
});

test('cada ambição cumprida vira lembrança duradoura em todos os grupos e dá o título', () => {
  const w = fresh(8);
  w.ambition = { id: 'pao', stage: 3, streak: 0, day: 0, done: ['pao'] };
  w.day += 360 * 5;
  assert.match(epiteto(w), /Alimentou Eldoria/);
  agir(w, 'abdicar');
  for (const g of Object.values(w.groups)) assert.ok(g.memory.some((m) => m.id === 'legado:pao' && m.weight >= 2 && m.decay <= 0.01), `${g.id} esqueceu o legado`);
  assert.equal(w.legado!.creditadas, 1);
  assert.doesNotMatch(epiteto(w), /Alimentou/, 'a ambição do reinado anterior contou de novo');
});

test('sem filhos nem cônjuge, o conselho escolhe alguém do povo; o reinado curto é "o Breve"', () => {
  const w = fresh(9);
  assert.deepEqual(sucessores(w).map((x) => x.id), ['povo']);
  assert.match(epiteto(w), /Breve/);
  agir(w, 'abdicar');
  assert.equal(w.sovereign.sucedeu?.como, 'povo');
  assert.ok(w.sovereign.skills, 'sem habilidades');
  assert.ok(idadeSoberano(w) >= 24 && idadeSoberano(w) < 40);
});

test('escolher quem herda muda o sucessor; o cônjuge herda e os filhos ficam', () => {
  const w = comFilho(fresh(10), 3);
  assert.equal(agir(w, 'sucessor', 'conjuge'), null);
  assert.equal(sucessorAtual(w).id, 'conjuge');
  assert.notEqual(agir(w, 'sucessor', 'ninguem'), null);
  agir(w, 'abdicar');
  assert.equal(w.sovereign.name, 'Celene');
  assert.equal(w.familia!.filhos!.length, 1);
  assert.ok(!alvos(w, 'cortejar').some((x) => x.id === 'celene'));
});

test('determinismo: a mesma semente e as mesmas ordens dão a mesma sucessão', () => {
  const run = () => { const w = fresh(11); w.sovereign.age = 80; stepDays(w, 360 * 8); return JSON.stringify([w.sovereign, w.legado]); };
  assert.equal(run(), run());
});
