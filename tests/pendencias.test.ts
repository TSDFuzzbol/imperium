// O tempo para sozinho quando algo pede resposta do soberano (Tales, 11/12/2026). Sementes e dias fixos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDay } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { weekDispatches } from '../src/engine/systems/triagem';
import { crisesAbertas } from '../src/engine/systems/crises';
import { avisoDePausa, novasPendencias, pendencias } from '../src/engine/systems/pendencias';
import type { Dispatch, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const answer = (w: World, d: Dispatch) => issue(w, { decree: (d.options.find((o) => o.decree.verb !== 'esperar') ?? d.options[0]).decree, publico: true, dispatch: d.id });

/** Joga como a tela: foto antes, um dia, foto depois; responde o que chegou no dia seguinte. */
function jogar(seed: number, dias: number, cada: (w: World, novas: ReturnType<typeof novasPendencias>, vistos: Set<string>) => void) {
  const w = fresh(seed);
  const vistos = new Set<string>();
  for (const d of weekDispatches(w)) vistos.add(d.id);
  for (let i = 0; i < dias; i++) {
    const antes = new Set(pendencias(w).map((p) => p.chave));
    stepDay(w);
    const novas = novasPendencias(antes, pendencias(w));
    cada(w, novas, vistos);
    for (const d of weekDispatches(w)) vistos.add(d.id);
    if (i % 3 === 2) for (const d of weekDispatches(w).slice(0, 2)) answer(w, d); // o rei responde de vez em quando
    for (const d of weekDispatches(w)) vistos.add(d.id); // quem entra da antessala ao responder aparece com o rei olhando
  }
  return w;
}

test('toda audiência e toda crise nova param o tempo no dia em que chegam', () => {
  for (const seed of [2, 7, 13]) {
    const etapas = new Map<string, number>();
    let pausas = 0;
    jogar(seed, 400, (w, novas, vistos) => {
      const chaves = new Set(novas.map((p) => p.chave));
      for (const d of weekDispatches(w)) {
        if (!vistos.has(d.id)) assert.ok(chaves.has(`aud:${d.id}`), `semente ${seed}, dia ${w.day}: "${d.title}" chegou sem parar o tempo`);
      }
      for (const c of crisesAbertas(w)) {
        if ((etapas.get(c.id) ?? -1) < c.etapa) assert.ok(chaves.has(`crise:${c.id}:${c.etapa}`), `semente ${seed}, dia ${w.day}: crise sem pausa`);
        etapas.set(c.id, c.etapa);
      }
      if (novas.length) pausas++;
    });
    assert.ok(pausas > 20, `semente ${seed}: só ${pausas} pausas em 400 dias`);
  }
});

test('um dia sem nada novo não para o tempo (as chaves não mudam sozinhas)', () => {
  for (const seed of [2, 7, 13]) {
    let quietos = 0, total = 0;
    jogar(seed, 300, (_w, novas) => { total++; if (!novas.length) quietos++; });
    assert.ok(quietos > total / 2, `semente ${seed}: o tempo parou em ${total - quietos} de ${total} dias`);
  }
});

test('olhar o que está pendente não muda o mundo', () => {
  const w = fresh(5);
  for (let i = 0; i < 90; i++) stepDay(w);
  pendencias(w);
  const a = JSON.stringify(w);
  pendencias(w);
  assert.equal(JSON.stringify(w), a);
});

test('o aviso diz o mais grave e quantas coisas mais chegaram', () => {
  const novas = novasPendencias(new Set(['aud:x']), [
    { chave: 'aud:x', titulo: 'velho', peso: 1 },
    { chave: 'aud:y', titulo: 'Um pedido', peso: 1 },
    { chave: 'crise:z:1', titulo: 'Fome em Esteren', peso: 3 },
  ]);
  assert.equal(avisoDePausa(novas), 'Fome em Esteren. E mais uma coisa espera resposta.');
  assert.equal(avisoDePausa(novas, 'Guerra com Karsk'), 'Guerra com Karsk. E mais 2 esperam resposta.');
  assert.equal(avisoDePausa(novas, 'Que rei a Crônica vai lembrar?'), 'Que rei a Crônica vai lembrar? E mais 2 esperam resposta.');
  assert.equal(avisoDePausa([]), '');
});
