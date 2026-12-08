// Cenas de fora do palácio (PROPOSTA, 08/12/2026): a noite disfarçada e a viagem viram cenas jogáveis.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { cenaAberta } from '../src/engine/systems/cenas';
import { alvos, tardesLivres, TARDES } from '../src/engine/systems/agenda';
import type { AcaoId, Regente } from '../src/engine/systems/agenda';
import type { Filho } from '../src/engine/systems/familia';
import type { World } from '../src/engine/types';
import { jogarCena } from './fixtures/cenas';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const naCena = (w: World, alvo: string) => agir(w, 'cena', alvo);
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
const filho = (w: World, anos: number, extra: Partial<Filho> = {}): Filho => {
  const f: Filho = { id: 'f1', nome: 'Isolda', female: true, nasceu: w.day - anos * 360, tardes: 0, ensino: {}, temperamento: 'espelho', ...extra };
  w.familia = { afeto: {}, filhos: [f] };
  return f;
};
const mem = (list: { id: string; weight: number }[], id: string) => list.find((m) => m.id === id)?.weight ?? 0;

test('a noite disfarçada é uma cena de três batidas: chegar, ouvir e um acontecimento', () => {
  const w = fresh(4);
  assert.equal(agir(w, 'disfarce', 'taverna'), null);
  const v = cenaAberta(w)!;
  assert.equal(v.id, 'taverna:chegada');
  assert.equal(v.ambiente, 'taverna');
  assert.match(v.eyebrow, /Disfarçad/);
  assert.equal(w.cenaFora!.batidas.length, 3);
  assert.equal(w.cenaFora!.batidas[1], 'ouvir');
  assert.match(w.cenaFora!.batidas[2], /^tav:/, 'o acontecimento não é do lugar escolhido');
  assert.equal(tardesLivres(w), TARDES - 1);
  // durante a noite, o resto espera
  assert.match(agir(w, 'conversa', 'brasia') ?? '', /A noite ainda não acabou/);
  // escolher, ver a reação, continuar
  assert.equal(naCena(w, 'longe'), null);
  assert.ok(cenaAberta(w)!.feito, 'a reação não apareceu');
  assert.match(naCena(w, 'perto') ?? '', /Toque em Continuar/);
  assert.equal(naCena(w, 'continuar'), null);
  assert.equal(cenaAberta(w)!.id, 'ouvir');
  assert.ok(cenaAberta(w)!.texto.length > 40, 'a segunda batida não mostra o que se ouviu');
});

test('o ofício antigo abre uma opção a mais na chegada', () => {
  const w = fresh(4);
  w.sovereign.oficio = 'cozinheiro';
  agir(w, 'disfarce', 'cozinhas');
  assert.ok(cenaAberta(w)!.opcoes.some((o) => o.id === 'oficio'));
  const x = fresh(4);
  x.sovereign.oficio = 'carrasco';
  agir(x, 'disfarce', 'cozinhas');
  assert.ok(!cenaAberta(x)!.opcoes.some((o) => o.id === 'oficio'));
});

test('o que se faz na noite muda a chance de ser reconhecido; só se decide no fim, e é determinístico', () => {
  const base = fresh(7);
  agir(base, 'disfarce', 'quartel');
  const discreto = clone(base), ousado = clone(base);
  naCena(discreto, 'longe'); naCena(ousado, 'perto');
  assert.ok(discreto.cenaFora!.risco! < ousado.cenaFora!.risco!, 'sentar no escuro não diminuiu o risco');
  assert.equal(base.agenda!.reconhecido, undefined, 'reconheceram antes do fim da noite');
  // mesma semente, mesmas escolhas, mesmo fim
  const a = clone(base), b = clone(base);
  jogarCena(a); jogarCena(b);
  assert.equal(!!a.agenda!.reconhecido, !!b.agenda!.reconhecido);
  assert.equal(JSON.stringify(a.cenaFora), JSON.stringify(b.cenaFora));
});

test('reconhecido no fim da noite, a saída acontece dentro da cena e a fecha', () => {
  for (let s = 1; s < 300; s++) {
    const w = fresh(s);
    agir(w, 'disfarce', 'taverna');
    jogarCena(w, { 'taverna:chegada': 'perto', ouvir: 'perguntar' });
    const v = cenaAberta(w);
    if (!v || v.id !== 'reconhecido') continue;
    assert.deepEqual(v.opcoes.map((o) => o.id), ['brindar', 'fininho']);
    assert.equal(naCena(w, 'brindar'), null);
    assert.ok(mem(w.groups['povo:valtheris'].memory, 'brinde') > 0);
    assert.equal(w.agenda!.reconhecido, undefined);
    assert.equal(naCena(w, 'continuar'), null);
    assert.equal(cenaAberta(w), null, 'a noite não fechou');
    return;
  }
  assert.fail('nenhuma semente reconheceu o soberano');
});

test('a noite que ninguém termina acaba sozinha quando a semana vira, sem punição', () => {
  const w = fresh(4);
  agir(w, 'disfarce', 'cozinhas');
  stepDays(w, 8);
  assert.equal(cenaAberta(w), null);
  assert.equal(w.agenda?.reconhecido, undefined);
});

test('imersão: nenhum botão das cenas conta antes o que vai acontecer', () => {
  const ruins = /▲|▼|ganha|perde|vai gostar|risco|reconhec|chance|\+\d|−\d|-\d/i;
  for (let s = 1; s <= 40; s++) {
    const w = fresh(s);
    const l = (['taverna', 'quartel', 'cozinhas'] as const)[s % 3];
    agir(w, 'disfarce', l);
    for (let i = 0; i < 8; i++) {
      const v = cenaAberta(w);
      if (!v) break;
      for (const o of v.opcoes) assert.doesNotMatch(o.nome, ruins, `${v.id}/${o.id}: ${o.nome}`);
      if (v.feito) naCena(w, 'continuar'); else naCena(w, v.opcoes[(s + i) % v.opcoes.length].id);
    }
  }
});

const viajar = (w: World, p: string, r: Regente = 'brasia') => { assert.equal(agir(w, 'viagem', p), null); assert.equal(agir(w, 'regente', r), null); };

test('a viagem vira cena: a estrada na partida, o banquete e a praça nos dias seguintes', () => {
  const w = fresh(3);
  viajar(w, 'esteren');
  const v = cenaAberta(w)!;
  assert.equal(v.ambiente, 'estrada');
  assert.match(v.eyebrow, /Esteren/);
  assert.match(cenaAberta(w)!.titulo, /Esteren|Salteadores|papel|romaria/);
  jogarCena(w, {}, 2); // escolhe e continua a estrada
  assert.equal(cenaAberta(w), null, 'o banquete abriu antes da hora');
  stepDays(w, 4);
  assert.equal(cenaAberta(w)?.id, 'salao');
  assert.equal(naCena(w, 'chamar'), null);
  assert.ok(mem(w.provinces.esteren.grievances, 'cena:banquete') > 0, 'o povo não lembrou da mesa');
  assert.ok(mem(w.groups['casa:esteren'].memory, 'cena:banquete') < 0, 'a casa não se ofendeu');
  naCena(w, 'continuar');
  stepDays(w, 5);
  assert.ok(cenaAberta(w), 'a praça não abriu');
});

test('a batida que ficou sem resposta some quando a viagem acaba', () => {
  const w = fresh(3);
  viajar(w, 'veyra');
  stepDays(w, w.viagem!.ate - w.day + 1);
  assert.equal(cenaAberta(w), null);
});

test('o jogador escolhe se o herdeiro vai na comitiva; quem vai é o único que vê o que acontece na estrada', () => {
  const w = fresh(3);
  const f = filho(w, 9);
  const irmao: Filho = { id: 'f2', nome: 'Bento', female: false, nasceu: w.day - 7 * 360, tardes: 0, ensino: {}, temperamento: 'espelho' };
  w.familia!.filhos!.push(irmao);
  assert.equal(agir(w, 'viagem', 'esteren'), null);
  // o jogador escolhe se o herdeiro vai (pedido do Tales, 08/12/2026); antes disso, não dá para escolher o regente
  assert.deepEqual(alvos(w, 'comitiva').map((o) => o.id), ['levar', 'ficar']);
  assert.equal(alvos(w, 'regente').length, 0);
  assert.match(agir(w, 'regente', 'brasia') ?? '', /Antes, decida se Isolda vai junto/);
  const fica = clone(w);
  assert.equal(agir(w, 'comitiva', 'levar'), null);
  assert.equal(agir(w, 'regente', 'brasia'), null);
  assert.equal(w.cenaFora!.herdeiro, 'f1');
  jogarCena(w, {}, 2);
  assert.ok(Object.keys(f.jeito ?? {}).length > 0, 'o herdeiro não viu nada');
  // o irmão só viu a partida da comitiva, não a estrada
  assert.ok((f.vistos ?? []).length > (irmao.vistos ?? []).length, 'o irmão viu a estrada também');
  // deixado no castelo, não vê a estrada
  agir(fica, 'comitiva', 'ficar'); agir(fica, 'regente', 'brasia');
  assert.equal(fica.cenaFora!.herdeiro, undefined);
  const antes = fica.familia!.filhos![0].vistos?.length ?? 0;
  jogarCena(fica, {}, 2);
  assert.equal(fica.familia!.filhos![0].vistos?.length ?? 0, antes, 'quem ficou viu a estrada');
  const pequeno = fresh(3); filho(pequeno, 3);
  viajar(pequeno, 'esteren');
  assert.equal(pequeno.cenaFora!.herdeiro, undefined, 'criança de 3 anos foi na comitiva');
  assert.equal(alvos(pequeno, 'comitiva').length, 0, 'perguntou de levar uma criança de 3 anos');
});
