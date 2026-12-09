// Casamento com peso e herdeiro que cresce (PROPOSTA, 08/12/2026): systems/linhagem.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { cenaAberta } from '../src/engine/systems/cenas';
import { aoCasar, crescerDe, decisaoDoHerdeiro, DOTE, linhagemDoFilho, linhagemMensal, linhagemNaCoroa, _MARCOS } from '../src/engine/systems/linhagem';
import type { PretId } from '../src/data/pretendentes';
import type { Filho } from '../src/engine/systems/familia';
import type { GroupId, World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const cena = (w: World, alvo: string) => issue(w, { decree: { verb: 'agenda', acao: 'cena', alvo }, publico: true });
const escolher = (w: World, alvo: string) => { assert.equal(cena(w, alvo), null, `a escolha ${alvo} não foi aceita`); assert.equal(cena(w, 'continuar'), null); };
const memoria = (w: World, g: GroupId) => w.groups[g].memory.reduce((s, m) => s + m.weight, 0);
const clone = (w: World) => JSON.parse(JSON.stringify(w)) as World;
/** Pula até a próxima virada de mês com a cena fechada (a cena aberta pausa o mundo pela tela, não pelo motor). */
const proximoMes = (w: World) => stepDays(w, 30 - (w.day % 30) + 1);
function casar(w: World, id: PretId, afetos: Partial<Record<PretId, number>> = {}) {
  w.familia = { afeto: { [id]: 80, ...afetos }, conjuge: { id, desde: w.day } };
  return aoCasar(w);
}
function filho(w: World, anos: number, extra: Partial<Filho> = {}): Filho {
  const f: Filho = { id: 'f1', nome: 'Isolda', female: true, nasceu: w.day - anos * 360 - 5, tardes: 0, ensino: {}, temperamento: 'espelho', ...extra };
  w.familia ??= { afeto: {} };
  w.familia.filhos = [f];
  return f;
}

test('casar com uma aliança: a casa paga o dote, e quem foi cortejado e ficou para trás guarda rancor', () => {
  const w = fresh(3);
  const cofre = w.treasury.coin, avr = memoria(w, 'casa:avarenne');
  const txt = casar(w, 'mirela', { celene: 50 });
  assert.equal(w.treasury.coin, cofre + DOTE.mirela!);
  assert.match(txt, /dote/);
  assert.ok(memoria(w, 'casa:avarenne') < avr, 'a casa de quem ficou para trás deveria lembrar');
  assert.equal(w.familia!.casas!.preterida!.id, 'celene');
  // quem nunca foi cortejado não vira preterida
  const x = fresh(3);
  casar(x, 'mirela');
  assert.equal(x.familia!.casas!.preterida, undefined);
});

test('meses depois, quem ficou para trás casa em outra casa, e ir ao casamento faz as pazes', () => {
  const w = fresh(4);
  casar(w, 'dario', { celene: 60 });
  stepDays(w, 160);
  let v = cenaAberta(w);
  for (let i = 0; i < 4 && v?.id !== 'casa:preterida'; i++) { if (v) escolher(w, v.opcoes[0].id); proximoMes(w); v = cenaAberta(w); }
  assert.equal(v?.id, 'casa:preterida', 'o convite não chegou');
  assert.match(v!.texto, /Celene/);
  const com = w.familia!.casas!.preterida!.com!;
  assert.ok(w.familia!.casas!.unioes!.some(([a, b]) => a === 'casa:avarenne' && b === com), 'as duas casas deveriam virar uma família só');
  const ir = clone(w), nada = clone(w);
  escolher(ir, 'ir'); escolher(nada, 'nada');
  assert.ok(memoria(ir, 'casa:avarenne') > memoria(nada, 'casa:avarenne'));
  assert.ok(ir.treasury.coin < nada.treasury.coin, 'o presente custa');
});

test('o cônjuge traz pedidos da família: atender agrada a casa e desagrada a rival; cada pedido vem uma vez só', () => {
  const w = fresh(5);
  casar(w, 'mirela');
  stepDays(w, 125);
  proximoMes(w);
  const v = cenaAberta(w);
  assert.ok(v?.id.startsWith('casa:pedido:dor:'), `esperava um pedido da Casa Dorn, veio ${v?.id}`);
  assert.ok(v!.opcoes.every((o) => !/[▲▼]/.test(o.nome)), 'o botão não pode prever o resultado');
  const sim = clone(w), nao = clone(w);
  escolher(sim, 'atender');
  escolher(nao, 'deixar');
  assert.ok(memoria(sim, 'casa:dorn') > memoria(w, 'casa:dorn'));
  assert.ok(sim.familia!.afeto.mirela! > w.familia!.afeto.mirela!);
  // o próximo pedido é outro
  stepDays(sim, 185); proximoMes(sim);
  const v2 = cenaAberta(sim);
  if (v2?.id.startsWith('casa:pedido:')) assert.notEqual(v2.id, v!.id);
});

test('deixar o cônjuge decidir: quem ama a coroa escolhe a coroa; quem não ama, a casa', () => {
  const w = fresh(5);
  casar(w, 'dario');
  stepDays(w, 125); proximoMes(w);
  assert.ok(cenaAberta(w)?.id.startsWith('casa:pedido:vey:'));
  const ama = clone(w), frio = clone(w);
  ama.familia!.afeto.dario = 90; frio.familia!.afeto.dario = 35;
  escolher(ama, 'deixar'); escolher(frio, 'deixar');
  assert.ok(memoria(frio, 'casa:deveyr') > memoria(ama, 'casa:deveyr'));
  assert.ok(memoria(frio, 'casa:dorn') < memoria(ama, 'casa:dorn'), 'as outras casas notam quem decidiu');
});

test('casar com alguém do povo: as casas esnobam o cônjuge, e defender custa com as casas e ganha o cônjuge', () => {
  const w = fresh(6);
  casar(w, 'lia');
  stepDays(w, 95); proximoMes(w);
  const v = cenaAberta(w);
  assert.ok(v?.id.startsWith('casa:desfeita:'), `esperava a desfeita, veio ${v?.id}`);
  const def = clone(w), deixa = clone(w);
  escolher(def, 'defender'); escolher(deixa, 'deixar');
  assert.ok(def.familia!.afeto.lia! > deixa.familia!.afeto.lia!);
  const casa = v!.id.endsWith('baile') ? 'casa:vaelmont' : v!.id.endsWith('missa') ? 'casa:merrow' : 'casa:caldran';
  assert.ok(memoria(def, casa) < memoria(deixa, casa));
});

test('o herdeiro cresce: cada marco abre uma vez, na idade dele, e o que passou não volta', () => {
  const w = fresh(7);
  const f = filho(w, 0);
  proximoMes(w);
  assert.equal(cenaAberta(w)?.id, 'marco:batizado');
  escolher(w, 'igreja');
  assert.equal(crescerDe(f).padrinho, 'igreja');
  proximoMes(w);
  assert.notEqual(cenaAberta(w)?.id, 'marco:batizado', 'o batizado voltou');
  // um herdeiro que já tem 8 anos pula o que ficou para trás e vive a corte
  const x = fresh(7);
  const g = filho(x, 8);
  proximoMes(x);
  assert.equal(cenaAberta(x)?.id, 'marco:corte');
  assert.ok(['batizado', 'febre', 'preceptor'].every((m) => crescerDe(g).marcos!.includes(m)));
  assert.deepEqual(_MARCOS, ['batizado', 'febre', 'preceptor', 'corte', 'noivado', 'noivado2', 'treze', 'maioridade', 'casamento']);
});

test('o padrinho escolhido lembra por muito tempo, e a família do cônjuge cobra se não for ela', () => {
  const w = fresh(8);
  casar(w, 'celene');
  filho(w, 0);
  proximoMes(w);
  assert.equal(cenaAberta(w)?.id, 'marco:batizado');
  const nomes = cenaAberta(w)!.opcoes.map((o) => o.id);
  assert.ok(nomes.includes('sogra'), 'a família do cônjuge deveria ser convidável');
  const povo = clone(w), sogra = clone(w);
  escolher(povo, 'povo'); escolher(sogra, 'sogra');
  assert.ok(memoria(sogra, 'casa:avarenne') > memoria(povo, 'casa:avarenne'));
  assert.ok(memoria(povo, 'povo:valtheris') > memoria(sogra, 'povo:valtheris'));
});

test('o preceptor ensina todo mês: puxa o jeito e conta lições que viram habilidade na sucessão', () => {
  const w = fresh(9);
  const f = filho(w, 4, { crescer: { marcos: ['batizado', 'palavra', 'febre'] } });
  proximoMes(w);
  assert.equal(cenaAberta(w)?.id, 'marco:preceptor');
  escolher(w, 'capitao');
  for (let i = 0; i < 12; i++) proximoMes(w);
  assert.ok((f.jeito?.animo ?? 0) > 1, 'o capitão deveria deixar a criança ousada');
  assert.ok((f.ensino.aco ?? 0) >= 2, 'o capitão deveria ensinar o aço');
  assert.ok(linhagemDoFilho(w, f).some((l) => /capitão/.test(l)));
});

test('aos 13: quem ficou sozinho foge à noite; quem teve tardes pede para ver o Conselho', () => {
  const marcos = ['batizado', 'palavra', 'febre', 'preceptor', 'corte', 'noivado', 'noivado2'];
  const a = fresh(10);
  filho(a, 13, { tardes: 2, crescer: { marcos: [...marcos], noivo: 'livre' } });
  proximoMes(a);
  assert.equal(cenaAberta(a)?.id, 'marco:fuga');
  const b = fresh(10);
  filho(b, 13, { tardes: 30, crescer: { marcos: [...marcos], noivo: 'livre' } });
  proximoMes(b);
  assert.equal(cenaAberta(b)?.id, 'marco:conselho');
});

test('o noivado: prometer a uma casa agrada essa casa e ofende as outras; adiar traz a pergunta de novo aos 12', () => {
  const w = fresh(11);
  casar(w, 'dario');
  const f = filho(w, 9, { crescer: { marcos: ['batizado', 'palavra', 'febre', 'preceptor', 'corte'] } });
  proximoMes(w);
  const v = cenaAberta(w);
  assert.equal(v?.id, 'marco:noivado');
  const prometido = clone(w), cedo = clone(w);
  escolher(prometido, 'casa0');
  assert.equal(crescerDe(prometido.familia!.filhos![0]).noivo, 'casa:deveyr');
  escolher(cedo, 'cedo');
  assert.equal(crescerDe(cedo.familia!.filhos![0]).noivo, undefined);
  // aos 12, a pergunta volta, e "cedo" não é mais uma opção
  cedo.familia!.filhos![0].nasceu -= 3 * 360;
  cedo.familia!.casas!.proximoPedido = undefined;
  proximoMes(cedo);
  const v2 = cenaAberta(cedo);
  assert.equal(v2?.id, 'marco:noivado');
  assert.ok(!v2!.opcoes.some((o) => o.id === 'cedo'));
  void f;
});

test('na coroação, a vida do herdeiro pesa: padrinho, noivado e a província que governou', () => {
  const w = fresh(12);
  const f = filho(w, 17, { crescer: { padrinho: 'igreja', noivo: 'casa:dorn', tarefa: 'provincia', tarefaProv: 'dornhelm' } });
  const ig = memoria(w, 'igreja'), dorn = memoria(w, 'casa:dorn'), povo = memoria(w, 'povo:dornhelm');
  const frase = linhagemNaCoroa(w, f);
  assert.ok(memoria(w, 'igreja') > ig && memoria(w, 'casa:dorn') > dorn && memoria(w, 'povo:dornhelm') > povo);
  assert.match(frase, /Dornhelm/);
});

test('a primeira palavra conta o tempo junto: com tardes, chama o soberano', () => {
  const w = fresh(13);
  filho(w, 1, { tardes: 3, crescer: { marcos: ['batizado'] } });
  linhagemMensal(w);
  assert.ok(w.chronicle.some((c) => /primeira palavra/.test(c.title) && /"(pai|mãe)"/.test(c.text)));
  const x = fresh(13);
  filho(x, 1, { tardes: 0, crescer: { marcos: ['batizado'] } });
  linhagemMensal(x);
  assert.ok(x.chronicle.some((c) => /primeira palavra/.test(c.title) && /"ama"/.test(c.text)));
});

test('determinismo: mesma semente e mesmas escolhas, mesmo reino', () => {
  const run = () => {
    const w = fresh(14);
    casar(w, 'celene', { mirela: 40 });
    filho(w, 0);
    for (let i = 0; i < 30; i++) { const v = cenaAberta(w); if (v) escolher(w, v.opcoes[v.opcoes.length - 1].id); proximoMes(w); }
    return JSON.stringify({ f: w.familia, c: w.treasury.coin, g: w.groups });
  };
  assert.equal(run(), run());
});

test('aos 18, quem decide o casamento é o herdeiro: cumpre o noivado ou não, pelo jeito e pela criação', () => {
  const marcos = ['batizado', 'palavra', 'febre', 'preceptor', 'corte', 'noivado', 'noivado2', 'treze', 'maioridade'];
  const w = fresh(15);
  const nobre = filho(w, 18, { tardes: 20, jeito: { lado: -2 }, crescer: { marcos: [...marcos], noivo: 'casa:dorn' } });
  assert.deepEqual(decisaoDoHerdeiro(w, nobre), { com: 'casa:dorn', cumpriu: true });
  const x = fresh(15);
  const povo = filho(x, 18, { tardes: 20, jeito: { lado: 5 }, crescer: { marcos: [...marcos], noivo: 'casa:dorn' } });
  assert.deepEqual(decisaoDoHerdeiro(x, povo), { com: 'povo:valtheris', cumpriu: false });
  const y = fresh(15);
  const sozinho = filho(y, 18, { tardes: 1, temperamento: 'do-contra', jeito: { lado: -1 }, crescer: { marcos: [...marcos], noivo: 'casa:dorn' } });
  assert.equal(decisaoDoHerdeiro(y, sozinho).cumpriu, false, 'do contra e sozinho, não cumpre');
  // a cena: o jogador só reage; quebrar o noivado ofende a casa prometida, compensar ofende menos
  proximoMes(x);
  const v = cenaAberta(x);
  assert.equal(v?.id, 'marco:casamento');
  assert.match(v!.texto, /Não vai casar com quem foi prometid/);
  assert.ok(!v!.opcoes.some((o) => /cumprir|não cumprir|recusar/i.test(o.nome) && !/convencer/i.test(o.nome)), 'o jogador não decide pelo herdeiro');
  const abencoa = clone(x), compensa = clone(x);
  escolher(abencoa, 'abencoar'); escolher(compensa, 'compensar');
  assert.ok(memoria(compensa, 'casa:dorn') > memoria(abencoa, 'casa:dorn'));
  assert.deepEqual(crescerDe(abencoa.familia!.filhos![0]).casou, { com: 'povo:valtheris', cumpriu: false });
  assert.ok(linhagemDoFilho(abencoa, abencoa.familia!.filhos![0]).some((l) => /contra o prometido/.test(l)));
  // na coroação, a casa do noivado desfeito não comemora; o povo do par sim
  const f = abencoa.familia!.filhos![0];
  const dorn = memoria(abencoa, 'casa:dorn'), pv = memoria(abencoa, 'povo:valtheris');
  linhagemNaCoroa(abencoa, f);
  assert.equal(memoria(abencoa, 'casa:dorn'), dorn);
  assert.ok(memoria(abencoa, 'povo:valtheris') > pv);
});
