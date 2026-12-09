// O elenco: gente com nome que lembra o que o soberano fez com ela (PROPOSTA de 29/11/2026).
// Cada resposta a uma audiência vira uma lembrança da pessoa que pediu. A lembrança muda:
//   1. a primeira frase dela da próxima vez (gratidão ou ressentimento);
//   2. a chance dos testes de habilidade com ela (disposição de quem ouve);
//   3. a aceitação do grupo que a escuta (uma causa a mais, visível nos Fios).
// Quem a conhece também fica sabendo, mais fraco.
import { PEOPLE_DATA } from '../../data/elenco';
import { PEDIDOS } from '../../data/pedidos';
import { HOUSES } from '../../data/eldoria';
import { chron, clamp, fact, fmtMonth, latest, remember, sum, quando } from '../core';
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
const SAID_KEEP = 4; // falas recentes que a pessoa não repete
/** O save guarda só uma marca curta de cada fala dita (saves antigos têm a frase inteira, e as duas formas valem). */
const saidKey = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return `#${h.toString(36)}`; };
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
    lembrar(w, l, { id: `soube:${id}:${m.id}`, label: `Soube ${pelo(D.short)}: ${lower(m.label)}`, weight: m.weight * LINK_SHARE, grave: false }, false);
  }
  return f;
}
/** "o Pardal" vira "pelo Pardal"; "a Muda", "pela Muda". */
const pelo = (short: string) => short.replace(/^o /, 'pelo ').replace(/^a /, 'pela ');
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** "Ulric Daskar", "a Tia Brásia", "o Pardal", "o Duque Vhalmar Rhovar": o nome como se diz numa frase. */
export function quem(id: PersonId) {
  const n = PEOPLE_DATA[id].name;
  if (/^(Tia|Madre|Dama)\b/.test(n)) return `a ${n}`;
  if (/^(Duque|Pardal)\b/.test(n)) return `o ${n}`;
  return n;
}
/** Ficar de fora só vira cobrança na fala se foi há pouco (PROPOSTA): depois disso, a mágoa fica no humor. */
const COBRA_DIAS = 21;
/** Uma semana de fora não basta para cobrar pelo nome: precisa ser a segunda vez no mesmo assunto ou a pessoa já estar magoada (PROPOSTA). */
const COBRA_PESO = -10;
/** Quem cobrou não cobra de novo tão cedo (PROPOSTA): a mágoa continua no humor e no "Lembra". */
const COBRA_PAUSA = 42;
const MOOD_BAD_BEFORE = 6; // mágoa anterior que já basta para cobrar na primeira vez (PROPOSTA)
function recentPass(w: World, m: PersonMemory | undefined): m is PersonMemory & { other: PersonId } {
  return !!m && m.id.startsWith('preterido') && !!m.other && m.weight < 0 && w.day - m.day <= COBRA_DIAS;
}
function cobraSemana(w: World, id: PersonId, m: PersonMemory | undefined): m is PersonMemory & { other: PersonId } {
  if (!recentPass(w, m)) return false;
  const P = w.people[id];
  if (P.cobrou !== undefined && w.day - P.cobrou < COBRA_PAUSA) return false;
  // magoada já antes desta semana de fora (sem contar a própria espera)
  return m.weight <= COBRA_PESO || disposition(w, id) - m.weight <= -MOOD_BAD_BEFORE;
}
/** Quem ficou de fora uma vez e volta sem acusar ninguém (PROPOSTA). */
const BACK_LINES = [
  'Voltei, Majestade. O assunto não mudou.',
  'Semana passada não deu. Hoje eu trouxe o mesmo pedido.',
  'Esperei a minha vez, Majestade. Ainda bem que ela chegou.',
  'Não vim reclamar da espera. Vim porque o problema continua.',
  'Disseram que o senhor estava ocupado. Eu também estou, então serei breve.',
  'Vi {quem} entrar na minha frente. Sem rancor, Majestade, mas hoje é a minha vez.',
  'Semana passada a sala estava cheia. Hoje eu cheguei cedo.',
  'Não sei se o senhor lembra de mim. Eu vim semana passada e não deu tempo.',
  'Dormi na estalagem para não perder o lugar. O assunto é o mesmo, só mais urgente.',
  'Trouxe o mesmo pedido, Majestade. Ele não foi embora porque eu fui.',
];
/** Quem ficou de fora e cobra, nas pessoas sem frase própria (PROPOSTA). */
const PASSED_LINES = [
  'Da última vez o senhor ficou do lado {de}. Eu esperei na antessala.',
  'Eu estive aqui na semana em que o senhor recebeu {quem}. Esperei até fecharem as portas.',
  '{quem} entrou antes de mim. Hoje eu entro, Majestade.',
];
/** As falas de volta: a da própria pessoa primeiro, depois as gerais, giradas para cada pessoa começar num ponto diferente. */
function backLines(w: World, id: PersonId, other?: PersonId) {
  const geral = BACK_LINES.filter((t) => other || !t.includes('{quem}'));
  const r = (PEOPLE.indexOf(id) + w.people[id].met) % geral.length;
  const own = PEOPLE_DATA[id].back;
  return [...(own ? [own] : []), ...geral.slice(r), ...geral.slice(0, r)].map((t) => (other ? t.replace('{quem}', quem(other)) : t).replace(/^./, (c) => c.toUpperCase()));
}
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
      ...(mem.length ? mem.map((x) => ({ label: `${x.label} (${quando(x.day)})`, amount: x.weight })) : [{ label: 'Ainda não guarda nada de você' }])],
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

/** Quem mais quer saber de cada resposta (os ecos das escolhas, src/engine/systems/ecos.ts). Lista, para não criar import circular. */
export const AO_RESPONDER: ((w: World, d: Dispatch, mem: OptionMemory | null, kind: string) => void)[] = [];

/** A pessoa respondeu: conta a visita e grava a lembrança da resposta. `gesto` é a lembrança da opção num gesto (só para os ecos). */
export function onAnswer(w: World, d: Dispatch, mem: OptionMemory | null, kind: string, gesto?: OptionMemory | null) {
  for (const h of AO_RESPONDER) h(w, d, mem ?? gesto ?? null, kind);
  // guarda a resposta para a reação na hora (src/engine/systems/reacao.ts fecha no fim do decreto)
  if (kind !== 'ignorou') w.resposta = { day: w.day, dispatch: d.id, kind, peso: mem ? mem.weight : null, antes: d.person && w.people?.[d.person] ? disposition(w, d.person) : 0 };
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
  const mood = moodOf(w, id);
  const cobra = cobraSemana(w, id, last);
  // ficou de fora uma vez só: volta sem acusar ninguém, uma visita sim e outra não (para não virar bordão)
  const back = !cobra && recentPass(w, last) && (w.people[id].met + w.people[id].memory.length) % 2 === 0;
  // quem já se apresentou e não tem sentimento forte não repete a apresentação: entra direto no assunto
  if (!cobra && !back && mood === 'first' && w.people[id].met > 0) return '';
  const L = cobra
    ? [...(PEOPLE_DATA[id].passed ? [PEOPLE_DATA[id].passed!] : []), ...PASSED_LINES].map((t) => t.replace('{de}', de(last.other!)).replace('{quem}', quem(last.other!)).replace(/^./, (c) => c.toUpperCase()))
    : back ? backLines(w, id, last.other)
    : PEOPLE_DATA[id].lines[mood];
  // gira pelas falas do humor e não repete as últimas que a pessoa já disse
  const said = (w.people[id].said ??= []);
  const start = back ? 0 : (w.people[id].met + w.people[id].memory.length) % L.length; // na volta, a frase própria vem primeiro
  let pick = '';
  for (let k = 0; k < L.length; k++) { const c = L[(start + k) % L.length]; if (!said.includes(saidKey(c)) && !said.includes(c)) { pick = c; break; } }
  if (!pick) return ''; // já disse tudo o que tinha para este humor: melhor calar do que repetir
  said.push(saidKey(pick));
  if (cobra) w.people[id].cobrou = w.day;
  if (said.length > SAID_KEEP) said.splice(0, said.length - SAID_KEEP);
  return forSovereign(w, pick);
}

/** A lembrança que mais pesa agora, para o cartão: "Lembra: você pagou só metade (março de 1427)". */
export function memoLine(w: World, id: PersonId): PersonMemory | null {
  const own = w.people[id].memory;
  if (!own.length) return null;
  // se a pessoa abre cobrando a semana em que ficou de fora, o cartão lembra a mesma coisa
  const lastOwn = own.filter((m) => !m.id.startsWith('soube:')).pop();
  if (lastOwn && recentPass(w, lastOwn) && w.people[id].cobrou === w.day) return lastOwn;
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
/** Gesto: resposta que não é decreto de governo. O custo pode depender do pedido (valor guardado no cartão). */
export interface Gesture { cost: number | ((w: World, d: Dispatch) => number); apply: (w: World, d: Dispatch) => void }
const casaMem = (w: World, h: keyof typeof HOUSES, id: string, label: string, weight: number, f?: string) =>
  remember(w.groups[`casa:${h}`].memory, { id, label, weight, decay: 0.08, strata: [], fact: f });
const groupMem = (w: World, g: string, id: string, label: string, weight: number, f?: string) =>
  remember(w.groups[g].memory, { id, label, weight, decay: 0.08, strata: [], fact: f });

/** A pessoa foi embora da corte (aceitou-se a dispensa dela). Não pede mais nada. */
export const PARTIU = 'partiu';
export function gone(w: World, id: PersonId) {
  return w.people[id]?.known.includes(PARTIU) ?? false;
}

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
  'vhalmar:comando': {
    cost: 0,
    apply: (w) => {
      // o capitão não "fica sabendo" com simpatia pelo duque: ele perde o posto (lembranças diretas, sem repasse)
      const f = lembrar(w, 'vhalmar', { id: 'comando', label: 'Você entregou a ele o comando de Rhovan', weight: 10, grave: true }, false);
      casaMem(w, 'rhovar', 'comando', 'O soberano confia Rhovan aos Rhovar', 8, f);
      groupMem(w, 'exercito', 'comando', 'Soldados da coroa entregues a um duque', -4, f);
      lembrar(w, 'ulric', { id: 'duque-acima', label: 'Você pôs o duque acima dele em Rhovan', weight: -6 });
      const g = w.provinces.rhovan.garrison; g.morale = clamp(g.morale + 0.06, 0, 1);
      chron(w, { kind: 'politica', weight: 3, fact: f, title: 'Rhovan para os Rhovar', text: 'O Duque Vhalmar recebeu o comando da guarnição de Rhovan. Os soldados comemoraram. Em Valtheris, os oficiais da coroa ficaram em silêncio.' });
    },
  },
  'vhalmar:recusar': {
    cost: 0,
    apply: (w) => {
      const f = lembrar(w, 'vhalmar', { id: 'comando', label: 'Você disse que os soldados de Rhovan são da coroa', weight: -8, grave: true }, false);
      lembrar(w, 'ulric', { id: 'duque-acima', label: 'Você manteve a guarnição de Rhovan com a coroa', weight: 4 });
      casaMem(w, 'rhovar', 'comando', 'O plebeu quer mandar nos nossos soldados', -6, f);
      groupMem(w, 'exercito', 'comando', 'O soberano não entregou o exército aos duques', 4, f);
      chron(w, { kind: 'politica', weight: 2, fact: f, title: 'Os soldados são da coroa', text: forSovereign(w, 'O Duque Vhalmar ouviu a recusa sem mudar o rosto. Saiu do salão sem se curvar, e os oficiais da coroa respiraram aliviados.') });
    },
  },
  'ysolene:sobrinho': {
    cost: 0,
    apply: (w) => {
      const f = lembrar(w, 'ysolene', { id: 'sobrinho', label: 'Você deu ao sobrinho dela um lugar no Conselho', weight: 10, grave: true });
      casaMem(w, 'vaelmont', 'sobrinho', 'Um Vaelmont no Conselho', 6, f);
      for (const h of ['avarenne', 'deveyr', 'dorn', 'caldran', 'merrow', 'rhovar', 'esteren'] as const) casaMem(w, h, 'vaelmont', 'O rei dá ouvidos demais à Casa Vaelmont', -2, f);
      groupMem(w, 'povo:valtheris', 'vaelmont', 'Mais um Vaelmont no poder', -2, f);
      if (w.people.pardal.memory.some((m) => m.id === 'protegido' || m.id === 'abandonado')) lembrar(w, 'pardal', { id: 'aldric', label: 'Você deu poder ao Vaelmont que bateu nele', weight: -5 });
      chron(w, { kind: 'politica', weight: 2, fact: f, title: 'Aldric Vaelmont no Conselho', text: 'O sobrinho da Dama Vaelmont tomou assento no Conselho. As outras casas contaram as cadeiras e não gostaram da conta.' });
    },
  },
  'ysolene:recusar': {
    cost: 0,
    apply: (w) => {
      const f = lembrar(w, 'ysolene', { id: 'sobrinho', label: 'Você recusou o sobrinho dela no Conselho', weight: -6 });
      casaMem(w, 'vaelmont', 'sobrinho', 'O soberano nos recusou um assento', -4, f);
      groupMem(w, 'povo:valtheris', 'vaelmont', 'O soberano não se dobrou aos Vaelmont', 1, f);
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

// pedidos pessoais do elenco viram gestos: o efeito de cada resposta vem dos dados (src/data/pedidos.ts)
for (const p of PEDIDOS) p.options.forEach((o, i) => {
  GESTURES[`pedido:${p.id}:${i}`] = {
    cost: o.cost ?? 0,
    apply: (w, d) => {
      if (i === 0) d.granted = true;
      const f = lembrar(w, p.person, { id: p.id, ...o.mem });
      if (o.gain) w.treasury.coin += o.gain;
      if (o.leaves && !gone(w, p.person)) w.people[p.person].known.push(PARTIU);
      if (o.grain) w.granary += o.grain;
      for (const [g, label, weight] of o.groups ?? []) groupMem(w, g, p.id, label, weight, f);
      for (const [id, label, weight] of o.people ?? []) lembrar(w, id, { id: p.id, label, weight }, false);
      if (o.morale) { const g = w.provinces[o.morale[0]].garrison; g.morale = clamp(g.morale + o.morale[1], 0, 1); }
      if (o.grievance) remember(w.provinces[o.grievance[0]].grievances, { id: p.id, label: o.grievance[1], weight: o.grievance[2], decay: 0.1, strata: ['camponeses', 'artesaos'], fact: f });
      if (o.chron) chron(w, { kind: 'reinado', weight: 1, fact: f, title: o.chron.title, text: forSovereign(w, o.chron.text) });
    },
  };
});
