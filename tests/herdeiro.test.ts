// O jeito dos filhos (PROPOSTA, 08/12/2026): o herdeiro forma a personalidade com o que vê o soberano fazer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { issue } from '../src/engine/decrees';
import { cenaAberta } from '../src/engine/systems/cenas';
import { exemplo, forcaDoExemplo, jeitoEmPalavras, jeitoNaCoroa, retratoDoFilho, temperamento } from '../src/engine/systems/herdeiro';
import type { AcaoId } from '../src/engine/systems/agenda';
import type { Filho } from '../src/engine/systems/familia';
import type { World } from '../src/engine/types';

const fresh = (seed: number) => { const w = createWorld(seed); bootstrap(w); return w; };
const agir = (w: World, acao: AcaoId, alvo?: string) => issue(w, { decree: { verb: 'agenda', acao, ...(alvo ? { alvo } : {}) }, publico: true });
const filho = (w: World, anos: number, extra: Partial<Filho> = {}): Filho => {
  const f: Filho = { id: 'f1', nome: 'Isolda', female: true, nasceu: w.day - anos * 360, tardes: 0, ensino: {}, temperamento: 'espelho', ...extra };
  w.familia = { afeto: {}, filhos: [f] };
  return f;
};

test('antes dos 4 anos a criança não copia nada; depois, copia o que vê', () => {
  const w = fresh(2);
  const bebe = filho(w, 2);
  exemplo(w, { mao: 2 }, 'quando você mandou prender alguém');
  assert.equal(bebe.jeito?.mao ?? 0, 0);
  const x = fresh(2);
  const f = filho(x, 7);
  exemplo(x, { mao: 2 }, 'quando você mandou prender alguém');
  assert.ok((f.jeito?.mao ?? 0) > 0);
  assert.equal(f.vistos![f.vistos!.length - 1].eixo, 'mao');
});

test('quem passa mais tardes com a criança é copiado com mais força', () => {
  const w = fresh(2);
  const longe = filho(w, 8, { tardes: 0 });
  const k0 = forcaDoExemplo(w, longe);
  longe.tardes = 10;
  assert.ok(forcaDoExemplo(w, longe) > k0);
});

test('a criança do contra, sem atenção, copia ao contrário; com atenção, copia', () => {
  const w = fresh(2);
  const f = filho(w, 8, { temperamento: 'do-contra', tardes: 0 });
  exemplo(w, { lado: 2 }, 'quando você foi à praça');
  assert.ok((f.jeito?.lado ?? 0) < 0, 'sem tardes juntos, deveria fazer o contrário');
  f.tardes = 20; f.jeito = {};
  exemplo(w, { lado: 2 }, 'quando você foi à praça');
  assert.ok((f.jeito?.lado ?? 0) > 0);
});

test('o temperamento sai do nascimento, sem sortear (não mexe no mundo)', () => {
  const w = fresh(2);
  const rng = JSON.stringify(w.rng);
  const f = filho(w, 5, { temperamento: undefined });
  const t = temperamento(f);
  assert.ok(['espelho', 'do-contra', 'calado'].includes(t));
  assert.equal(temperamento({ ...f }), t);
  assert.equal(JSON.stringify(w.rng), rng);
});

test('o jeito aparece em palavras no Quarto, sem número', () => {
  const w = fresh(2);
  const f = filho(w, 9);
  assert.match(retratoDoFilho(w, f), /Ainda não tem jeito/);
  for (let i = 0; i < 3; i++) exemplo(w, { lado: 1 }, 'quando você foi à praça');
  assert.ok(jeitoEmPalavras(f).length >= 1);
  assert.doesNotMatch(retratoDoFilho(w, f), /\d/);
});

test('o que o soberano faz no castelo vira exemplo: a praça, prender, mandar espiar', () => {
  const w = fresh(5);
  const f = filho(w, 8);
  agir(w, 'praca');
  assert.ok((f.jeito?.lado ?? 0) > 0, 'ir à praça não ensinou nada');
  assert.match(f.vistos![f.vistos!.length - 1].texto, /praça/);
});

test('o herdeiro pergunta sobre o que viu, e a resposta muda o jeito', () => {
  const base = fresh(5);
  const f0 = filho(base, 8, { crescer: { marcos: ['batizado', 'palavra', 'febre', 'preceptor', 'corte'] } }); // os marcos da idade já passaram (systems/linhagem.ts)
  exemplo(base, { mao: 2 }, 'quando você mandou prender o ferreiro');
  const mao0 = f0.jeito!.mao!;
  stepDays(base, 30 - (base.day % 30) + 1); // vira o mês
  const v = cenaAberta(base);
  assert.ok(v && v.id === 'filho:pergunta', 'a pergunta não abriu');
  assert.match(v!.texto, /prender o ferreiro/);
  const resp = (op: string) => { const w = JSON.parse(JSON.stringify(base)) as World; assert.equal(issue(w, { decree: { verb: 'agenda', acao: 'cena', alvo: op }, publico: true }), null); return w.familia!.filhos![0]; };
  assert.ok(resp('explicar').jeito!.mao! > mao0, 'explicar não reforçou');
  assert.ok(resp('corrigir').jeito!.mao! < mao0, 'corrigir não puxou de volta');
  assert.ok((resp('calar').jeito!.palavra ?? 0) < 0, 'calar não ensinou segredo');
  // não pergunta de novo logo em seguida
  const w = JSON.parse(JSON.stringify(base)) as World;
  issue(w, { decree: { verb: 'agenda', acao: 'cena', alvo: 'explicar' }, publico: true });
  issue(w, { decree: { verb: 'agenda', acao: 'cena', alvo: 'continuar' }, publico: true });
  exemplo(w, { lado: 2 }, 'quando você foi à praça');
  stepDays(w, 31);
  assert.equal(cenaAberta(w), null, 'perguntou de novo um mês depois');
});

test('quando o herdeiro sobe ao trono, a corte reage ao jeito dele e uma habilidade sobe', () => {
  const w = fresh(5);
  const f = filho(w, 20);
  f.jeito = { lado: 6 };
  const r = jeitoNaCoroa(w, f);
  assert.equal(r.skill, 'encanto');
  assert.ok(w.groups['povo:valtheris'].memory.some((m) => m.id === 'herdeiro:jeito' && m.weight > 0));
  assert.ok(Object.values(w.groups).some((g) => g.id.startsWith('casa:') && g.memory.some((m) => m.id === 'herdeiro:jeito' && m.weight < 0)));
  const x = fresh(5);
  const sem = filho(x, 20);
  assert.equal(jeitoNaCoroa(x, sem).skill, undefined);
});
