// "Enquanto você estava fora" (PROPOSTA de 29/11/2026).
// Ao abrir o jogo, até 3 pessoas cujo sentimento mais mudou desde a última abertura,
// cada uma com rosto e com a decisão que causou a mudança. Só lê o mundo: não muda nada além da marca.
import { PEOPLE_DATA } from '../../data/elenco';
import { PEOPLE } from '../types';
import type { PersonId, World } from '../types';
import { disposition, forSovereign, gone, quem } from './elenco';

// ---------- calibração (todas PROPOSTA) ----------
const MIN_DAYS = 7; // menos que uma semana de jogo desde a última abertura: nada a contar
const MIN_DELTA = 2; // mudança de estima que vale contar
const SHOW = 3;

export interface RecapItem {
  person: PersonId;
  text: string; // o que a corte conta
  cause: string; // a decisão (a lembrança que mais pesou)
  causeDay: number;
  fact?: string; // o fio da lembrança
  delta: number;
  kind: 'bom' | 'mau' | 'soube' | 'esperou';
}

/** Guarda como as pessoas estão agora. A interface chama ao abrir o jogo, depois de mostrar o resumo. */
export function markSession(w: World) {
  w.recapMark = { day: w.day, disp: Object.fromEntries(PEOPLE.map((id) => [id, Math.round(disposition(w, id) * 10) / 10])) };
}

const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// frases neutras: dizem o que aconteceu, sem enfeitar (a ordem gira pelo dia, sem sorteio)
const GOOD = ['{Q} anda falando bem de você pelos corredores.', '{Q} defendeu o seu nome quando alguém o criticou.', '{Q} contou a quem quisesse ouvir o que você fez.'];
const BAD = ['{Q} fecha o rosto quando ouve o seu nome.', '{Q} contou a mais gente o que você fez.', '{Q} não esqueceu, e anda dizendo isso.'];
const HEARD = ['{Q} soube de uma coisa sua por outra pessoa.', 'A história chegou aos ouvidos {de}.'];
const WAITED = ['{Q} conta que esperou na antessala enquanto você recebia {O}.', '{Q} ainda fala da semana em que ficou de fora.', '{Q} lembra a quem pergunta que você preferiu ouvir {O}.'];

/** O que mudou desde a última abertura do jogo. Vazio se pouco tempo passou. */
export function recap(w: World): RecapItem[] {
  const mark = w.recapMark ?? { day: 0, disp: {} };
  if (w.day - mark.day < MIN_DAYS) return [];
  const items: RecapItem[] = [];
  for (const id of PEOPLE) {
    if (gone(w, id)) continue; // quem foi embora não anda mais pelos corredores
    const delta = disposition(w, id) - (mark.disp[id] ?? 0);
    if (Math.abs(delta) < MIN_DELTA) continue;
    const fresh = w.people[id].memory.filter((m) => m.day >= mark.day && Math.sign(m.weight) === Math.sign(delta));
    if (!fresh.length) continue; // a estima mudou só porque o tempo apagou lembranças: não há decisão para mostrar
    const c = fresh.reduce((a, b) => (Math.abs(b.weight) > Math.abs(a.weight) ? b : a));
    const kind = c.id.startsWith('soube:') ? 'soube' : c.id.startsWith('preterido') ? 'esperou' : delta > 0 ? 'bom' : 'mau';
    const pool = (kind === 'esperou' && !c.other ? WAITED.filter((x) => !x.includes('{O}')) : { soube: HEARD, esperou: WAITED, bom: GOOD, mau: BAD }[kind]);
    const t = pool[(w.day + PEOPLE.indexOf(id)) % pool.length];
    items.push({
      person: id, delta, kind, cause: c.label, causeDay: c.day, fact: c.fact,
      text: forSovereign(w, up(t.replace('{Q}', quem(id)).replace('{de}', deQuem(id)).replace('{O}', c.other ? quem(c.other) : ''))),
    });
  }
  items.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || PEOPLE.indexOf(a.person) - PEOPLE.indexOf(b.person));
  // variedade: primeiro o mais forte de cada tipo, depois o resto
  const out: RecapItem[] = [];
  for (const it of items) if (out.length < SHOW && !out.some((o) => o.kind === it.kind)) out.push(it);
  for (const it of items) if (out.length < SHOW && !out.includes(it)) out.push(it);
  return out.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}
/** "de Ulric Daskar", "da Tia Brásia". */
function deQuem(id: PersonId) {
  const q = quem(id);
  return q.startsWith('o ') ? `do ${q.slice(2)}` : q.startsWith('a ') ? `da ${q.slice(2)}` : `de ${PEOPLE_DATA[id].name}`;
}
