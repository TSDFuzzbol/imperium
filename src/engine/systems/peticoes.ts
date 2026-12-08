// Petições do povo (PROPOSTA de 29/11/2026). Com 5 lugares por semana, o elenco e os pedidos do mundo
// não enchiam a sala. As petições são casos pequenos de gente comum, com nome e província.
// Sem sorteio do mundo: a escolha vem de um hash da semente e da semana, para não mexer no clima nem em Karsk.
import { CONTEXTO, NOMES, NOMES_F, PETICOES, SOBRENOMES, type Peticao, type Situacao } from '../../data/peticoes';
import { deLinha } from '../../data/rivais';
import { PROV_DATA } from '../../data/eldoria';
import { chron, fact, remember } from '../core';
import { PROVS } from '../types';
import type { GroupId, ProvId, World } from '../types';
import { GESTURES, forSovereign } from './elenco';
import { rivalOf, stageOf } from './karsk';
import { lowerHumor } from './people';
import type { Spec } from './mundo';

// ---------- calibração (todas PROPOSTA) ----------
const POVO_DECAY = 0.1; // quanto a lembrança do povo enfraquece por mês
const MESMA_FAMILIA = 28; // dias entre dois casos parecidos (duas obras caídas, dois julgamentos de lei dura)
const TEMA_DE_ACONTECIMENTO = 365; // se o narrador já trouxe esse assunto (ponte, lobos, febre...), a petição igual espera
const SITUACAO_POR_SEMANA = 2; // casos de situação (pão caro, saque...) que passam na frente por semana
const FOME = 0.05, PRECO_CARO = 1.35, IRADO = -30, FARTO_HUMOR = 15, FARTO_COBERTURA = 6; // limiares das situações
const SAQUE_PESO = -5; // mágoa de saque ainda viva na província

/** Hash inteiro simples e estável (não usa o RNG do mundo). */
function hash(...xs: number[]) {
  let h = 0x9e3779b9;
  for (const x of xs) {
    h = Math.imul(h ^ (x | 0), 0x85ebca6b);
    h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  }
  return h >>> 0;
}
const fill = (w: World, s: string, nome: string, prov: ProvId) => {
  const rv = rivalOf(w);
  return s.replace(/\{nome\}/g, nome).replace(/\{prov\}/g, PROV_DATA[prov].name)
    .replace(/\{rival\}/g, rv.name).replace(/\{linha\}/g, deLinha(rv)).replace(/\{tropa\}/g, rv.tropa);
};

/** As situações em que a província está agora, da mais forte para a mais fraca. */
export function situacoes(w: World, prov: ProvId): Situacao[] {
  const p = w.provinces[prov];
  const out: Situacao[] = [];
  if (p.grievances.some((g) => g.id === 'saque' && g.weight <= SAQUE_PESO)) out.push('saque');
  if (p.strata.camponeses.hunger >= FOME) out.push('fome');
  if (p.price.grao >= PRECO_CARO) out.push('caro');
  if (p.garrison.monthsUnpaid >= 1 && p.garrison.soldiers > 0) out.push('soldo');
  if (prov === rivalOf(w).border && stageOf(w) >= 1) out.push('fronteira');
  if (lowerHumor(p) <= IRADO) out.push('irado');
  if (!out.length && lowerHumor(p) >= FARTO_HUMOR && p.stock.grao >= p.demandAvg.grao * FARTO_COBERTURA) out.push('farto');
  return out;
}

/** As petições que poderiam chegar nesta semana, na ordem (mais do que cabem: as que descansam ficam de fora).
 *  Primeiro, até 2 casos que só existem por causa da situação de uma província (pão caro, saque...). */
/** Dias entre dois casos do mesmo tipo (PROPOSTA). */
const MESMO_TIPO = 70;
/** A chave do caso n de uma petição (0 é o caso original, 1 em diante são os de `mais`). */
export const casoPeticao = (p: Peticao, n: number) => `peticao:${p.id}#${n}`;
/** O primeiro caso desta petição que ainda não chegou nesta partida, ou -1. */
function proximo(w: World, p: Peticao) {
  for (let n = 0; n <= (p.mais?.length ?? 0); n++) if (w.casos?.[casoPeticao(p, n)] === undefined) return n;
  return -1;
}
/** O caso n de uma petição: título, texto e o que cada opção diz. */
function caso(p: Peticao, n: number) {
  const v = n > 0 ? p.mais![n - 1] : undefined;
  return { title: v?.title ?? p.title, text: v?.text ?? p.text, ops: p.options.map((o, i) => ({ label: v?.ops[i].label ?? o.label, povoLabel: v?.ops[i].povoLabel ?? o.povoLabel, chron: v ? v.ops[i].chron : o.chron })) };
}
/** Qual caso de qual petição é este cartão (o tópico é peticao:id:prov:n). */
export function peticaoDoCartao(topic: string): { p: Peticao; n: number } | null {
  const [, id, , n] = topic.split(':');
  const p = PETICOES.find((x) => x.id === id);
  return p ? { p, n: Number(n ?? 0) || 0 } : null;
}

export function peticaoSpecs(w: World): Spec[] {
  const week = Math.floor(w.day / 7);
  const sit = Object.fromEntries(PROVS.map((id) => [id, situacoes(w, id)])) as Record<ProvId, Situacao[]>;
  const vistas = w.peticoesVistas ?? {};
  const historia = w.narrador?.historia ?? [];
  const descansa = (p: Peticao) => {
    // o mesmo caso não volta na partida, nem em outra província (Tales, 08/12/2026: "não faz sentido ficar voltando");
    // o tipo de caso volta com outro caso (outra história, outras opções), e não colado no anterior
    if (proximo(w, p) < 0) return true;
    if (vistas[p.id] !== undefined && w.day - vistas[p.id] < MESMO_TIPO) return true;
    if (p.familia && PETICOES.some((x) => x.id !== p.id && x.familia === p.familia && vistas[x.id] !== undefined && w.day - vistas[x.id] < MESMA_FAMILIA)) return true;
    // a padeira fala de pão caro: não vem colada no cartão do pão caro do mundo
    if (p.quando === 'caro' && w.dispatches.some((d) => d.topic?.startsWith('mundo:pao:') && w.day - d.day < MESMA_FAMILIA)) return true;
    return historia.some((h) => h.id === (p.tema ?? p.id) && w.day - h.dia < TEMA_DE_ACONTECIMENTO);
  };
  // o prenome segue o papel: a viúva não se chama Gaspar
  const nomeK = (k: number, fem?: boolean) => {
    const lista = fem === undefined ? NOMES : NOMES.filter((n) => NOMES_F.has(n) === fem);
    return `${lista[hash(w.seed, week, k, 3) % lista.length]} ${SOBRENOMES[hash(w.seed, week, k, 4) % SOBRENOMES.length]}`;
  };
  const out: Spec[] = [];
  const used = new Set<string>();
  // 1) casos de situação
  for (let k = 0; k < PETICOES.length && out.length < SITUACAO_POR_SEMANA; k++) {
    const p = PETICOES[hash(w.seed, week, k, 5) % PETICOES.length];
    if (!p.quando || used.has(p.id) || descansa(p)) continue;
    const start = hash(w.seed, week, k, 6) % PROVS.length;
    const prov = [...PROVS.slice(start), ...PROVS.slice(0, start)].find((id) => sit[id].includes(p.quando!));
    if (!prov) continue;
    used.add(p.id);
    out.push(spec(w, p, prov, nomeK(100 + k, p.fem), null));
  }
  // 2) casos de sempre, com uma frase sobre a província quando ela está numa situação
  for (let k = 0; k < PETICOES.length * 4; k++) {
    const p = PETICOES[hash(w.seed, week, k, 1) % PETICOES.length];
    if (p.quando || used.has(p.id) || descansa(p)) continue;
    const prov = PROVS[hash(w.seed, week, k, 2) % PROVS.length];
    if (p.nao?.some((s) => sit[prov].includes(s))) continue;
    used.add(p.id);
    const s0 = sit[prov][0];
    const h = hash(w.seed, week, k, 7); // metade das vezes a pessoa fala só do caso dela
    out.push(spec(w, p, prov, nomeK(k, p.fem), s0 && h % 2 ? CONTEXTO[s0][(h >>> 1) % CONTEXTO[s0].length] : null));
  }
  return out;
}

function spec(w: World, p: Peticao, prov: ProvId, nome: string, extra: string | null): Spec {
  const n = Math.max(0, proximo(w, p)), c = caso(p, n);
  let text = fill(w, c.text, nome, prov);
  if (extra) text = text.replace(/"$/, ` ${fill(w, extra, nome, prov)}"`);
  return {
    severity: 0, topic: `peticao:${p.id}:${prov}:${n}`, target: prov, petitioner: nome, female: NOMES_F.has(nome.split(' ')[0]),
    who: p.who, face: p.face, prov, group: `povo:${prov}` as GroupId, urgent: false,
    title: fill(w, c.title, nome, prov), text,
    options: [
      ...c.ops.map((o, i) => ({ label: fill(w, o.label, nome, prov), decree: { verb: 'gesto' as const, dispatch: '', gesture: `peticao:${p.id}:${i}` } })),
      { label: 'Mandar dizer que não pode agora', decree: { verb: 'esperar' as const, dispatch: '' } },
    ],
  };
}

// cada resposta é um gesto: o efeito vem dos dados (src/data/peticoes.ts) e deixa um Fio
for (const p of PETICOES) p.options.forEach((o, i) => {
  GESTURES[`peticao:${p.id}:${i}`] = {
    cost: o.cost ?? 0,
    apply: (w, d) => {
      const prov = d.target as ProvId;
      const nome = d.petitioner ?? 'Alguém';
      const c = caso(p, peticaoDoCartao(d.topic ?? '')?.n ?? 0), oc = c.ops[i];
      const f = fact(w, `peticao:${p.id}:${prov}`, d.title || fill(w, c.title, nome, prov), [
        { label: fill(w, oc.label, nome, prov) },
        ...(o.cost ? [{ label: 'Saiu do cofre', amount: -o.cost }] : []),
        { label: `O povo de ${PROV_DATA[prov].name} lembra: ${oc.povoLabel.charAt(0).toLowerCase()}${oc.povoLabel.slice(1)}`, amount: o.povo },
      ], { source: 'a sala do trono' });
      if (o.gain) w.treasury.coin += o.gain;
      if (o.grain) w.granary = Math.max(0, w.granary + o.grain);
      remember(w.provinces[prov].grievances, { id: `peticao:${p.id}`, label: oc.povoLabel, weight: o.povo, decay: POVO_DECAY, strata: ['camponeses', 'artesaos'], fact: f });
      for (const [g, label, weight] of o.groups ?? []) if (w.groups[g]) remember(w.groups[g].memory, { id: `peticao:${p.id}`, label, weight, decay: POVO_DECAY, strata: [], fact: f });
      if (oc.chron) chron(w, { kind: 'reinado', weight: 1, fact: f, prov, title: d.title || fill(w, c.title, nome, prov), text: forSovereign(w, fill(w, oc.chron, nome, prov)) });
    },
  };
});
