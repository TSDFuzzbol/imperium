// Prosas: muitos assuntos de conversa a sós, sorteados por partida e ligados ao mundo (PROPOSTA, 11/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { papoAberto } from '../src/engine/systems/agenda';
import { abertura, cenaPorId, gatilhoVale, prosasAgora, prosasDaPartida, proximaCena, textoDe } from '../src/engine/systems/conversas';
import { PROSAS } from '../src/data/prosas';
import type { Gatilho } from '../src/data/prosas';
import { CONVERSAS } from '../src/data/conversas';
import { lembrar } from '../src/engine/systems/elenco';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { PersonId, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const tardesDeNovo = (w: World) => { if (!w.agenda) return; w.agenda.used = 0; w.agenda.feitos = []; delete w.agenda.papo; };
const CORTE: PersonId[] = ['otaviano', 'brasia', 'pardal', 'rosalva', 'ysolene', 'clemencia', 'lisandro', 'vhalmar'];
const GATILHOS: Gatilho[] = ['sempre', 'inverno', 'primavera', 'verao', 'outono', 'fome', 'fartura', 'rival', 'guerra', 'cofre-baixo', 'cofre-cheio', 'trama', 'crise', 'solteiro', 'casado', 'filho', 'cargo', 'grato', 'magoado', 'forasteiro', 'viagem', 'comeco', 'veterano'];
/** Um mundo onde quase toda marca tem o que trocar: casado, com filho, fome, rival, viagem, lembrança forte. */
function mundoCheio(seed: number) {
  const w = fresh(seed);
  w.karsk.stage = 2;
  w.familia = { afeto: {}, conjuge: { id: 'celene', desde: 0 }, filhos: [{ id: 'f1', nome: 'Clara', female: true, nasceu: 0, tardes: 0, ensino: {} }] };
  w.reports.veyra = { ...(w.reports.veyra ?? {}), hunger: 0.3 } as World['reports']['veyra'];
  return w;
}

test('cada prosa: id único, gatilho conhecido, três respostas curtas de tons diferentes, nenhuma marca sem troca', () => {
  const w = mundoCheio(3);
  const ids = new Set<string>();
  for (const id of CORTE) { const C = CONVERSAS[id]!; for (const c of [...C.caps, ...C.soltas, C.frio]) ids.add(c.id); }
  for (const p of PROSAS) {
    assert.ok(!ids.has(p.id), `prosa repetida ${p.id}`); ids.add(p.id);
    assert.ok(p.id.startsWith(`prosa:${p.quem}:`), p.id);
    assert.ok(CORTE.includes(p.quem), `${p.id}: não é da corte`);
    assert.ok(GATILHOS.includes(p.gatilho), `${p.id}: gatilho ${p.gatilho}`);
    assert.equal(p.respostas.length, 3, p.id);
    assert.equal(new Set(p.respostas.map((r) => r.tom)).size, 3, `${p.id}: tons repetidos`);
    assert.equal(cenaPorId(p.id)?.pessoa, p.quem, `${p.id} não se acha pelo id`);
    // as marcas de quem fala só valem na fala e nas reações (a cena e os botões não sabem quem fala)
    for (const s of [p.cena ?? '', ...p.respostas.map((r) => r.texto)]) assert.ok(!/\{(lembra|cargo|forasteiro|viagem)\}/.test(s), `${p.id}: marca de pessoa fora do lugar em "${s}"`);
    for (const r of p.respostas) assert.ok(textoDe(w, r.texto).length <= 52, `${p.id}: resposta longa para um botão: ${textoDe(w, r.texto)}`);
    const textos = [abertura(w, p), textoDe(w, p.cena ?? ''), ...p.respostas.flatMap((r) => [textoDe(w, r.texto), textoDe(w, r.reage), textoDe(w, r.teste?.falha ?? '')])];
    for (const s of textos) assert.ok(!/\{|\}|\|/.test(s), `${p.id}: marca sem troca em "${s}"`);
  }
  // muita coisa para conversar: cada um dos 8 tem pelo menos 12 prosas, e há prosa para cada jeito do mundo
  for (const id of CORTE) assert.ok(PROSAS.filter((p) => p.quem === id).length >= 12, `${id} tem poucas prosas`);
  for (const g of GATILHOS) assert.ok(PROSAS.some((p) => p.gatilho === g), `nenhuma prosa para ${g}`);
});

test('cada partida sorteia quais prosas entram, a ordem e as variantes; a mesma semente sorteia igual', () => {
  const ordem = (seed: number) => prosasDaPartida(fresh(seed), 'brasia').map((p) => p.id).join(',');
  const fala = (seed: number) => { const w = fresh(seed); return PROSAS.map((p) => abertura(w, p)).join('\n'); };
  assert.equal(ordem(5), ordem(5));
  assert.equal(fala(5), fala(5));
  const ordens = new Set([1, 2, 3, 4, 5, 6].map(ordem));
  assert.ok(ordens.size >= 5, 'a ordem das prosas quase não muda de uma partida para outra');
  const falas = new Set([1, 2, 3, 4, 5, 6].map(fala));
  assert.equal(falas.size, 6, 'as variantes não mudam de uma partida para outra');
  // uma parte das prosas do dia a dia fica de fora, e não é sempre a mesma
  const sempre = PROSAS.filter((p) => p.quem === 'brasia' && p.gatilho === 'sempre');
  const fora = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => { const ficam = prosasDaPartida(fresh(s), 'brasia'); return sempre.filter((p) => !ficam.includes(p)).map((p) => p.id).join(','); });
  assert.ok(fora.every((f) => f !== ''), 'nenhuma prosa ficou de fora');
  assert.ok(new Set(fora).size >= 3, `fica de fora sempre a mesma: ${fora}`);
});

test('as prosas seguem o mundo: o cofre vazio, a estação, o cargo e o que a pessoa lembra do soberano', () => {
  const w = fresh(9);
  assert.ok(gatilhoVale(w, 'otaviano', 'cargo'), 'Otaviano começa tesoureiro');
  assert.ok(!gatilhoVale(w, 'pardal', 'cargo'));
  w.day = 60;
  const temCofre = () => prosasAgora(w, 'otaviano').some((p) => p.id === 'prosa:otaviano:cofre-baixo');
  w.treasury.coin = w.treasury.lastExpense * 20 + 1e6;
  assert.ok(!temCofre());
  w.treasury.coin = 0;
  assert.ok(temCofre(), 'o cofre vazio não virou assunto do tesoureiro');
  assert.ok(!gatilhoVale(w, 'brasia', 'magoado'));
  lembrar(w, 'brasia', { id: 'teste', label: 'Você mandou fechar a cozinha dos pobres', weight: -5 }, true);
  assert.ok(gatilhoVale(w, 'brasia', 'magoado'));
  const p = PROSAS.find((x) => x.id === 'prosa:brasia:magoado')!;
  assert.match(abertura(w, p), /“Você mandou fechar a cozinha dos pobres”/);
  // depois da historinha, o que está acontecendo agora vem antes das cenas do dia a dia
  w.people.ysolene.papo = { cap: 3, soltas: [] };
  const c = proximaCena(w, 'ysolene')!.cena;
  const pr = PROSAS.find((x) => x.id === c.id);
  assert.ok(pr && pr.gatilho !== 'sempre', `veio ${c.id}`);
});

test('conversa a conversa, nenhuma prosa volta na mesma partida', () => {
  for (const seed of [2, 7, 11]) {
    const w = mundoCheio(seed);
    w.people.lisandro.papo = { cap: 3, soltas: [] };
    const vistas: string[] = [];
    for (let i = 0; i < 40; i++) {
      tardesDeNovo(w);
      agir(w, 'conversa', 'lisandro');
      const p = papoAberto(w);
      if (!p) break;
      vistas.push(p.cena);
      agir(w, 'responder', '0');
      w.day += 7;
    }
    const lisandro = vistas.filter((v) => v.startsWith('prosa:') || !v.endsWith(':frio'));
    assert.ok(vistas.filter((v) => v.startsWith('prosa:')).length >= 3, `semente ${seed}: poucas prosas (${vistas.join(', ')})`);
    assert.equal(new Set(lisandro).size, lisandro.length, `semente ${seed}: uma conversa voltou: ${vistas.join(', ')}`);
  }
});
