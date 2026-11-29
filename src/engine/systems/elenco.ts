// O elenco: gente com nome que lembra o que o soberano fez com ela (PROPOSTA de 29/11/2026).
// Cada resposta a uma audiência vira uma lembrança da pessoa que pediu. A lembrança muda:
//   1. a primeira frase dela da próxima vez (gratidão ou ressentimento);
//   2. a chance dos testes de habilidade com ela (disposição de quem ouve);
//   3. a aceitação do grupo que a escuta (uma causa a mais, visível nos Fios).
// Quem a conhece também fica sabendo, mais fraco.
import { PEOPLE_DATA } from '../../data/elenco';
import { HOUSES } from '../../data/eldoria';
import { chron, clamp, fact, fmtMonth, latest, remember, sum } from '../core';
import { PEOPLE } from '../types';
import type { Dispatch, FactFactor, GroupId, OptionMemory, Person, PersonId, PersonMemory, World } from '../types';

// ---------- calibração (todas PROPOSTA) ----------
const DECAY = 0.1; // fração esquecida por mês
const DECAY_GRAVE = 0.03; // lembranças graves esquecem bem mais devagar
const KEEP = 10; // lembranças guardadas por pessoa
const CAP = 20; // teto do peso de uma lembrança repetida
const LINK_SHARE = 0.35; // quanto chega a quem conhece a pessoa
const GROUP_SHARE = 0.5; // quanto da disposição entra na aceitação do grupo (antes da suavização mensal)
const MOOD_STEP = 2; // a partir de quanto a pessoa volta grata ou ressentida
const CHECK_STEP = 6; // cada tantos pontos de disposição valem +1 nos testes, até ±2

/** Respostas sem lembrança própria escrita no pedido. PROPOSTA. */
export const DEFAULT_MEM: Record<'atendeu' | 'esperar' | 'adiar' | 'dispensar' | 'ignorou' | 'convenceu' | 'falhou', OptionMemory> = {
  atendeu: { label: 'Você atendeu o pedido', weight: 4 },
  esperar: { label: 'Você pediu paciência', weight: -2 },
  adiar: { label: 'Você adiou a audiência', weight: -1 },
  dispensar: { label: 'Você dispensou sem ouvir', weight: -5 },
  ignorou: { label: 'Você nunca recebeu o pedido', weight: -6 },
  convenceu: { label: 'Você convenceu com palavras', weight: 2 },
  falhou: { label: 'Você tentou enrolar e não conseguiu', weight: -3 },
};

const TITLED: Record<string, (t: string) => string> = {
  ignorou: (t) => `Você deixou sem resposta: "${t}"`,
  dispensar: (t) => `Você dispensou sem ouvir: "${t}"`,
  adiar: (t) => `Você adiou: "${t}"`,
};

export function createPeople(): Record<PersonId, Person> {
  const out = {} as Record<PersonId, Person>;
  for (const id of PEOPLE) out[id] = { id, memory: [], met: 0, known: [] };
  return out;
}

export function disposition(w: World, id: PersonId): number {
  return sum((w.people[id]?.memory ?? []).map((m) => m.weight));
}

/** Grava uma lembrança na pessoa (e, mais fraco, em quem a conhece). Retorna o id do fato. */
export function lembrar(w: World, id: PersonId, m: OptionMemory & { id: string }, spread = true): string {
  const P = w.people[id];
  const D = PEOPLE_DATA[id];
  const same = P.memory.find((x) => x.id === m.id);
  if (same) {
    same.weight = clamp(same.weight + m.weight, -CAP, CAP);
    same.day = w.day; same.label = m.label; same.grave = same.grave || m.grave;
    if (m.other) same.other = m.other;
    P.memory.splice(P.memory.indexOf(same), 1);
    P.memory.push(same);
  } else P.memory.push({ id: m.id, day: w.day, label: m.label, weight: m.weight, grave: m.grave, ...(m.other ? { other: m.other } : {}) });
  if (P.memory.length > KEEP) P.memory.splice(0, P.memory.length - KEEP);
  const f = personFact(w, id);
  P.memory[P.memory.length - 1].fact = f;
  if (spread) for (const l of D.links) {
    lembrar(w, l, { id: `soube:${id}:${m.id}`, label: `Soube por ${D.short}: ${lower(m.label)}`, weight: m.weight * LINK_SHARE, grave: false }, false);
  }
  return f;
}
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** "de Ulric Daskar", "da Tia Brásia", "do Pardal", conforme o nome. */
function de(id: PersonId) {
  const n = PEOPLE_DATA[id].name;
  if (/^(Tia|Madre|Dama)\b/.test(n)) return `da ${n}`;
  if (/^(Duque|Pardal)\b/.test(n)) return `do ${n}`;
  return `de ${n}`;
}

function personFact(w: World, id: PersonId): string {
  const D = PEOPLE_DATA[id];
  const mem = w.people[id].memory;
  return fact(w, `pessoa:${id}`, `O que ${D.name} pensa de você`,
    [{ label: `${D.role}. Quer: ${lower(D.wants)}` },
      ...(mem.length ? mem.map((x) => ({ label: `${x.label} (${fmtMonth(x.day)})`, amount: x.weight })) : [{ label: 'Ainda não guarda nada de você' }])],
    { value: disposition(w, id), unit: 'de estima', source: D.rede ? 'você mesmo' : 'o que se diz na corte' });
}

/** Abre os Fios de cada pessoa, para o nome no cartão já levar a algum lugar. */
export function introducePeople(w: World) {
  for (const id of PEOPLE) if (!w.factIndex[`pessoa:${id}`]) personFact(w, id);
}

/** Esquecimento mensal. */
export function forget(w: World) {
  for (const id of PEOPLE) {
    const P = w.people[id];
    const before = P.memory.length;
    for (const m of P.memory) m.weight *= 1 - (m.grave ? DECAY_GRAVE : DECAY);
    P.memory = P.memory.filter((m) => Math.abs(m.weight) >= 0.5);
    if (P.memory.length || before) personFact(w, id);
  }
}

/** A pessoa respondeu: conta a visita e grava a lembrança da resposta. */
export function onAnswer(w: World, d: Dispatch, mem: OptionMemory | null, kind: string) {
  if (!d.person) return;
  if (kind !== 'ignorou') w.people[d.person].met += 1;
  if (!mem) return;
  // respostas genéricas dizem a qual pedido se referem, para duas lembranças não parecerem iguais
  const named = TITLED[kind]?.(d.title);
  lembrar(w, d.person, { ...mem, label: named ?? mem.label, id: `${(d.topic ?? 'pedido').split(':')[0]}:${kind}` });
}

export function moodOf(w: World, id: PersonId): 'first' | 'good' | 'bad' {
  const P = w.people[id];
  const disp = disposition(w, id);
  if (disp <= -MOOD_STEP) return 'bad';
  if (P.met === 0 && P.memory.every((m) => m.id.startsWith('soube:'))) return 'first';
  return disp >= MOOD_STEP ? 'good' : 'first';
}

/** A primeira frase da pessoa, escolhida pela memória (sem sorteio, para não mexer no RNG). */
export function opener(w: World, id: PersonId): string {
  // quem ficou de fora da última vez cobra pelo nome de quem foi recebido no lugar
  const own = w.people[id].memory.filter((m) => !m.id.startsWith('soube:'));
  const last = own[own.length - 1];
  if (last?.id.startsWith('preterido') && last.other && last.weight < 0) return forSovereign(w, `Da última vez o senhor ficou do lado ${de(last.other)}. Eu esperei na antessala.`);
  const L = PEOPLE_DATA[id].lines[moodOf(w, id)];
  return forSovereign(w, L[(w.people[id].met + w.people[id].memory.length) % L.length]);
}

/** A lembrança que mais pesa agora, para o cartão: "Lembra: você pagou só metade (março de 1427)". */
export function memoLine(w: World, id: PersonId): PersonMemory | null {
  const own = w.people[id].memory;
  if (!own.length) return null;
  let best = own[own.length - 1];
  for (const m of own) if (Math.abs(m.weight) > Math.abs(best.weight) + 1) best = m;
  return best;
}

/** Disposição de quem ouve, em pontos de teste (-2..+2). */
export function checkMod(w: World, id: PersonId | undefined): number {
  return id ? clamp(Math.trunc(disposition(w, id) / CHECK_STEP), -2, 2) : 0;
}

/** O que as pessoas do grupo dizem do soberano, como causas da aceitação. */
export function personFactors(w: World, g: GroupId | string): FactFactor[] {
  const out: FactFactor[] = [];
  for (const id of PEOPLE) {
    const D = PEOPLE_DATA[id];
    if (D.group !== g) continue;
    const disp = disposition(w, id);
    if (Math.abs(disp) < 0.5) continue;
    out.push({ label: `${D.name} ${disp > 0 ? 'fala bem' : 'fala mal'} de você`, amount: disp * GROUP_SHARE, ref: latest(w, `pessoa:${id}`) });
  }
  return out;
}

/** "o senhor" vira "a senhora" quando quem reina é uma rainha. */
export function forSovereign(w: World, s: string): string {
  if (w.sovereign.title !== 'rainha') return s;
  return s.replace(/\bao senhor\b/g, 'à senhora').replace(/\b([oO]) senhor\b/g, (_, o) => (o === 'O' ? 'A' : 'a') + ' senhora')
    .replace(/\bdo senhor\b/g, 'da senhora').replace(/\bdo rei novo\b/g, 'da rainha nova').replace(/\brei novo\b/g, 'rainha nova');
}

// ---------- gestos: respostas que não são decretos de governo ----------
interface Gesture { cost: number; apply: (w: World, d: Dispatch) => void }
const casaMem = (w: World, h: keyof typeof HOUSES, id: string, label: string, weight: number, f?: string) =>
  remember(w.groups[`casa:${h}`].memory, { id, label, weight, decay: 0.08, strata: [], fact: f });
const groupMem = (w: World, g: string, id: string, label: string, weight: number, f?: string) =>
  remember(w.groups[g].memory, { id, label, weight, decay: 0.08, strata: [], fact: f });

/** Segredo que a rede dos de baixo pode contar. */
export const SECRET_OTAVIANO = 'otaviano:dividas';
export function knows(w: World, secret: string) {
  return PEOPLE.some((id) => w.people[id].known.includes(secret));
}

export const GESTURES: Record<string, Gesture> = {
  'brasia:receber': {
    cost: 0,
    apply: (w) => {
      const f = lembrar(w, 'brasia', { id: 'cozinha', label: 'Você sentou com ela na cozinha, como antes', weight: 6 });
      groupMem(w, 'povo:valtheris', 'cozinha', 'O soberano não esqueceu a cozinha', 2, f);
      chron(w, { kind: 'reinado', weight: 1, fact: f, title: 'Caldo na cozinha', text: forSovereign(w, 'O soberano desceu às cozinhas e tomou o caldo da Tia Brásia de pé, como fazia antes. Os criados contaram isso pela cidade inteira.') });
    },
  },
  'pardal:proteger': {
    cost: 0,
    apply: (w) => {
      const f = lembrar(w, 'pardal', { id: 'protegido', label: 'Você o defendeu de um nobre', weight: 8, grave: true });
      lembrar(w, 'ysolene', { id: 'pardal', label: 'Você repreendeu um Vaelmont por causa de um criado', weight: -6, grave: true });
      casaMem(w, 'vaelmont', 'pardal', 'Humilhados por causa de um criado', -4, f);
      groupMem(w, 'povo:valtheris', 'pardal', 'O soberano defendeu um menino do castelo', 3, f);
      chron(w, { kind: 'politica', weight: 2, fact: f, title: 'Um menino e um Vaelmont', text: 'Diante da corte, o soberano mandou o jovem Vaelmont pedir desculpas ao Pardal. Ninguém riu. A Dama Vaelmont saiu antes do fim da audiência.' });
    },
  },
  'pardal:deixar': {
    cost: 0,
    apply: (w) => {
      const f = lembrar(w, 'pardal', { id: 'abandonado', label: 'Você deixou o nobre bater nele', weight: -6, grave: true });
      lembrar(w, 'ysolene', { id: 'pardal', label: 'Você respeitou a precedência dos Vaelmont', weight: 3 });
      casaMem(w, 'vaelmont', 'pardal', 'O soberano sabe o lugar de cada um', 2, f);
    },
  },
  'rosalva:ajudar': {
    cost: 300,
    apply: (w) => {
      const f = lembrar(w, 'rosalva', { id: 'remedio', label: 'Você pagou o remédio da filha dela', weight: 8, grave: true });
      w.people.rosalva.known.push(SECRET_OTAVIANO);
      const s = fact(w, 'segredo:otaviano', 'O tesoureiro deve à Liga', [
        { label: 'Rosalva ouviu Otaviano Lume e Lisandro Quell atrás da porta da lavanderia', ref: f },
        { label: 'Boato de criada: ninguém mais confirmou' },
      ], { source: 'Rosalva, lavadeira', text: 'Otaviano Lume deve dinheiro à Liga Mercantil. É por isso que defende o crédito.' });
      chron(w, { kind: 'politica', weight: 2, fact: s, title: 'O que a Muda ouviu', text: 'Rosalva contou, quase sem voz, que o tesoureiro Otaviano Lume deve dinheiro à Liga Mercantil. Na próxima vez que ele pedir audiência, você pode cobrar.' });
    },
  },
  'otaviano:cobrar': {
    cost: 0,
    apply: (w) => {
      const f = lembrar(w, 'otaviano', { id: 'cobrado', label: 'Você o acusou das dívidas com a Liga', weight: -12, grave: true });
      w.treasury.coin += 6000;
      groupMem(w, 'liga', 'otaviano', 'O soberano expôs um amigo da Liga', -3, f);
      const ff = fact(w, 'cobranca:otaviano', 'O tesoureiro devolveu 6.000 coroas', [{ label: 'Acusado das dívidas com a Liga', ref: latest(w, 'segredo:otaviano') }], { value: 6000, unit: 'coroas', source: 'tesoureiro' });
      chron(w, { kind: 'tesouro', weight: 2, fact: ff, title: 'O tesoureiro paga', text: 'Diante do que Rosalva ouviu, Otaviano Lume ficou branco e devolveu 6.000 coroas "esquecidas" em contas antigas. Ele continua no cargo. Agora tem medo.' });
    },
  },
};
