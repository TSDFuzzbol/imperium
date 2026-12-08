// Como o soberano será lembrado (PROPOSTA, 08/12/2026): a despedida sai da memória da corte, da Crônica, do povo e do
// herdeiro; nada é decidido antes; nomes não se repetem entre reinados; a corte vira a página com quem herda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { lembrar, disposition } from '../src/engine/systems/elenco';
import { epiteto } from '../src/engine/systems/legado';
import { lembrancaDoReinado } from '../src/engine/systems/lembranca';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const abdicar = (w: World) => issue(w, { decree: { verb: 'agenda', acao: 'abdicar' }, publico: true });

test('a despedida conta o reinado com a voz de quem lembra', () => {
  const w = fresh(11);
  stepDays(w, 40);
  lembrar(w, 'brasia', { id: 'teste:caldo', label: 'Você desceu à cozinha no dia do incêndio', weight: 20 });
  lembrar(w, 'vhalmar', { id: 'teste:casa', label: 'Você tirou a estrada de Rhovan da Casa Rhovar', weight: -20 });
  const nome = w.sovereign.name;
  assert.equal(abdicar(w), null);
  const r = w.legado!.reinados[0];
  const l = r.lembranca!;
  assert.ok(l, 'sem lembrança do reinado');
  assert.equal(l.cena, 'trono');
  assert.ok(l.momento.includes(nome), 'o momento não diz quem sai');
  const brasia = l.vozes.find((v) => v.quem === 'brasia');
  const vhalmar = l.vozes.find((v) => v.quem === 'vhalmar');
  assert.ok(brasia && vhalmar, 'quem mais sente, de cada roda, devia falar');
  assert.equal(brasia!.lembra, 'Você desceu à cozinha no dia do incêndio');
  assert.ok(brasia!.humor > 0 && vhalmar!.humor < 0, 'os dois lados deviam aparecer');
  assert.ok(l.povo.length >= 1 && l.povo.every((p) => p.fala.length > 10));
  assert.ok(l.sentenca.startsWith('Reinou'));
  assert.equal(l.herdeiro?.nome.endsWith(w.sovereign.name), true, 'a última página não diz quem herdou');
  assert.ok(!l.vista, 'a despedida já nasceu vista');
  assert.ok(w.pauseRequest, 'o tempo devia parar para a despedida');
});

test('a corte vira a página: guarda só parte do que sentia, e se apresenta de novo', () => {
  const w = fresh(12);
  lembrar(w, 'ulric', { id: 'teste:soldo', label: 'Você pagou o soldo atrasado', weight: 10 });
  const antes = disposition(w, 'ulric');
  const velho = w.sovereign.name;
  abdicar(w);
  const m = w.people.ulric.memory;
  assert.equal(m.length, 1);
  assert.equal(m[0].id, 'reinado:anterior');
  assert.ok(m[0].label.includes(velho));
  assert.ok(m[0].weight > 0 && m[0].weight < antes, 'a herança devia ser só uma parte');
  assert.equal(w.people.ulric.met, 0);
});

test('a morte também abre a despedida, no leito, e nada se repete no nome', () => {
  const w = fresh(13);
  w.sovereign.age = 90;
  const nome = w.sovereign.name;
  for (let i = 0; i < 120 && w.sovereign.name === nome; i++) stepDays(w, 30);
  assert.notEqual(w.sovereign.name, nome, 'não morreu com chance alta');
  const l = w.legado!.reinados[0].lembranca!;
  assert.equal(l.cena, 'leito');
  // um segundo reinado com o mesmo tipo de fim não leva o mesmo nome
  const ep1 = w.legado!.reinados[0].epiteto;
  w.legado!.inicio = w.day; // reinado curto: mesmo critério do primeiro, se o primeiro também foi breve
  const ep2 = epiteto(w);
  if (ep1.endsWith('Breve')) assert.notEqual(ep2, ep1);
});

test('a despedida não usa o sorteio do mundo', () => {
  const w = fresh(14);
  stepDays(w, 200);
  const antes = JSON.stringify(w.rng);
  lembrancaDoReinado(w, { como: 'abdicou', idade: 40, anos: 1, epiteto: epiteto(w), feitos: [], herdeiro: 'alguém', inicio: 0 });
  assert.equal(JSON.stringify(w.rng), antes);
});
