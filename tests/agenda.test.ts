// A agenda do rei (direção CONFIRMADA pelo Tales em 30/11/2026; ações e números PROPOSTA). Semente e dia fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { migrate } from '../src/engine/save';
import { TARDES, tardesLivres, alvos, podeAgir } from '../src/engine/systems/agenda';
import { disposition, knows, lembrar, SECRET_OTAVIANO } from '../src/engine/systems/elenco';
import { skillOf } from '../src/engine/skills';
import { WEEK_DAYS } from '../src/engine/systems/triagem';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;

test('a semana tem três tardes; visitar gasta duas e a semana nova devolve todas', () => {
  const w = fresh(3);
  assert.equal(tardesLivres(w), TARDES);
  assert.equal(agir(w, 'visitar', 'veyra'), null);
  assert.equal(tardesLivres(w), TARDES - 2);
  assert.match(agir(w, 'visitar', 'rhovan') ?? '', /tardes|viagem/);
  assert.equal(agir(w, 'conversa', 'brasia'), null);
  assert.equal(tardesLivres(w), 0);
  assert.match(agir(w, 'estudar', 'tinta') ?? '', /tardes/);
  stepDays(w, WEEK_DAYS - (w.day % WEEK_DAYS) + 1); // a semana vira quando a sala do trono vira
  assert.equal(tardesLivres(w), TARDES);
  assert.equal(agir(w, 'estudar', 'tinta'), null);
});

test('visitar uma província melhora o humor de lá no fim do mês, deixa Fio e traz o relatório visto de perto', () => {
  const base = fresh(5);
  const com = clone(base), sem = clone(base);
  assert.equal(agir(com, 'visitar', 'esteren'), null);
  assert.equal(com.reports.esteren?.certainty, 'visto');
  assert.ok(com.provinces.esteren.grievances.some((g) => g.id === 'visita' && g.fact && com.facts[g.fact]));
  assert.ok(disposition(com, 'clemencia') > disposition(sem, 'clemencia'), 'a madre, que é de Esteren, não lembrou da visita');
  stepDays(com, 30); stepDays(sem, 30);
  const h = (w: World) => w.provinces.esteren.strata.camponeses.humor;
  assert.ok(h(com) > h(sem) + 1, `humor com visita ${h(com).toFixed(1)}, sem ${h(sem).toFixed(1)}`);
  assert.ok(com.chronicle.some((c) => c.title.includes('em Esteren')));
});

test('voltar à mesma província logo depois vale menos', () => {
  const w = fresh(5);
  agir(w, 'visitar', 'altamar');
  const g1 = w.provinces.altamar.grievances.find((g) => g.id === 'visita')!.weight;
  stepDays(w, WEEK_DAYS);
  agir(w, 'visitar', 'altamar');
  const g2 = w.provinces.altamar.grievances.find((g) => g.id === 'visita')!.weight;
  assert.ok(g2 - g1 < g1 / 2, `a segunda visita somou ${g2 - g1}`);
});

test('conversa a sós aumenta a estima e conta o que a pessoa quer; a Muda conta o segredo do tesoureiro', () => {
  // sem o começo sorteado: nesta semente a Muda lembra de uma mágoa de antes, e o teste conta só as conversas
  const w = createWorld(2, undefined, { inicio: false }); bootstrap(w);
  const antes = disposition(w, 'rosalva');
  assert.equal(knows(w, SECRET_OTAVIANO), false);
  assert.equal(agir(w, 'conversa', 'rosalva'), null);
  assert.ok(disposition(w, 'rosalva') > antes);
  assert.equal(knows(w, SECRET_OTAVIANO), false, 'uma conversa só já bastou');
  stepDays(w, 35);
  // nesse meio tempo ela ficou de fora da sala do trono e esfriou; um favor antigo (como pagar o remédio) volta a esquentar
  lembrar(w, 'rosalva', { id: 'favor', label: 'Você ajudou a filha dela', weight: 10 }, false);
  assert.equal(agir(w, 'conversa', 'rosalva'), null);
  assert.ok(knows(w, SECRET_OTAVIANO), 'a Muda não contou na segunda conversa');
  assert.match(w.lastAgenda!.text, /tesoureiro deve/);
  assert.match(agir(w, 'conversa', 'rosalva') ?? '', /já conversaram/);
  // quem não está na corte não pode ser chamado
  assert.ok(!alvos(w, 'conversa').some((a) => a.id === 'bento'));
});

test('a investigação usa a Teia, e quando dá certo muda o que o soberano sabe', () => {
  let achou = 0, falhou = 0;
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const w = fresh(seed);
    assert.equal(agir(w, 'investigar', 'fronteira'), null);
    assert.equal(w.lastCheck?.skill, 'teia');
    if (w.lastCheck!.success) { achou++; assert.equal(w.karsk.estimate, w.karsk.troops); } else falhou++;
    assert.match(agir(w, 'investigar', 'inimigos') ?? '', /Pardal/, 'duas investigações na mesma semana');
  }
  assert.ok(achou > 0 && falhou > 0, `achou ${achou}, falhou ${falhou}`);
});

test('estudar à noite sobe a habilidade depois de noites suficientes', () => {
  const w = fresh(4);
  const k = 'peso';
  const n0 = skillOf(w, k);
  let semanas = 0;
  while (skillOf(w, k) === n0 && semanas < 30) {
    assert.equal(agir(w, 'estudar', k), null);
    stepDays(w, WEEK_DAYS - (w.day % WEEK_DAYS) + 1); // a semana vira quando a sala do trono vira
    semanas++;
  }
  assert.equal(skillOf(w, k), n0 + 1);
  assert.equal(semanas, n0 * 2);
  assert.ok(w.chronicle.some((c) => c.title.startsWith('Peso da Coroa:')));
});

test('a agenda é determinística e sobrevive ao salvamento', () => {
  const a = fresh(9), b = fresh(9);
  for (const w of [a, b]) { agir(w, 'praca'); agir(w, 'investigar', 'inimigos'); stepDays(w, 20); }
  assert.deepEqual(a.rng, b.rng);
  assert.equal(a.lastAgenda?.text, b.lastAgenda?.text);
  const c = migrate(JSON.parse(JSON.stringify(a)))!;
  assert.deepEqual(c.agenda, a.agenda);
  // save antigo, sem agenda, continua valendo
  const old = clone(fresh(9)) as Partial<World>;
  delete old.agenda;
  const m = migrate(old)!;
  assert.equal(tardesLivres(m), TARDES);
  assert.equal(podeAgir(m, 'praca'), null);
});
