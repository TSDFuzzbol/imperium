// Triagem semanal (PROPOSTA de 29/11/2026, aprovada para teste pelo Tales).
// Toda semana, até sete pedidos chegam à sala do trono. O soberano pode receber todos que quiser
// (Tales, 30/11/2026: sem limite de respostas; antes eram cinco). Cada um que ele recebe abre lugar
// para o próximo da antessala entrar na mesma semana.
// Quem fica na sala sem ser recebido até a semana virar lembra disso e volta dias depois cobrando.
// Só regras: a tela lê `w.week` e `canReceive`.
import { remember } from '../core';
import type { Dispatch, World } from '../types';
import { lembrar, quem } from './elenco';

// ---------- calibração (todas PROPOSTA) ----------
export const WEEK_DAYS = 7;
export const PER_WEEK = 7; // pedidos que chegam à sala do trono por semana
const URGENT_EXTRA = 1; // um pedido urgente pode entrar no meio da semana, além dos sete
export const PASSED_REST = 10; // dias até quem ficou de fora pedir de novo
const PASSED_WEIGHT = -7; // ficar de fora enquanto outro foi recebido
const NOBODY_WEIGHT = -6; // ficar de fora numa semana em que ninguém foi recebido
// Um grupo (Igreja, casa, Liga...) guarda UMA mágoa de ser deixado de fora, que não passa deste piso.
// Antes cada semana somava -3 sem limite e, num reino parado, a Igreja e as casas iam ao último degrau
// só por isso (sermões e agitadores em todas as províncias, impostos retidos, cofre seco). PROPOSTA.
const GRUPO_PRETERIDO = -3;
export const GRUPO_PRETERIDO_PISO = -12;

export const weekIndex = (day: number) => Math.floor(day / WEEK_DAYS);
export const isWeekStart = (day: number) => day % WEEK_DAYS === 0;

/** O pedido está na sala do trono desta semana. */
export function inWeek(w: World, d: Dispatch) {
  return !d.answered && d.week === w.week.index && !((d.hiddenUntil ?? 0) > w.day);
}
/** Pedidos desta semana, na ordem em que aparecem. */
export function weekDispatches(w: World) {
  return w.dispatches.filter((d) => inWeek(w, d));
}
/** Quem espera na antessala (fora da semana, ainda de pé). */
export function antessala(w: World) {
  return w.dispatches.filter((d) => !d.answered && d.week === undefined && !((d.hiddenUntil ?? 0) > w.day));
}

/** O soberano ainda pode receber esta pessoa? Retorna o motivo se não puder. */
export function canReceive(w: World, d: Dispatch): string | null {
  if (w.week.received.includes(d.id)) return null; // já está diante dele
  if (d.week !== w.week.index) return 'Esse pedido ainda está na antessala.';
  return null; // sem limite por semana (CONFIRMADO pelo Tales em 30/11/2026)
}
/** Marca que o soberano recebeu esta pessoa e chama o próximo da antessala. */
export function receive(w: World, d: Dispatch) {
  if (!w.week.received.includes(d.id)) w.week.received.push(d.id);
  fillWeek(w);
}

/** Quem passa na frente na antessala, quando nada mais desempata (PROPOSTA). */
const RANK: Record<string, number> = { palavra: -5, eco: -4, cobra: -3, disputa: -3, rival: -3, ambicao: -2, carta: -1, evento: -1, forasteiro: -1, fome: 0, ordem: 1, soldo: 2, colheita: 3, karsk: 4, tesouro: 5, liga: 6, tarifa: 7, igreja: 8, bento: 9, rosalva: 10, pardal: 11, brasia: 12, vhalmar: 6, ysolene: 7, casa: 13 };
const rank = (d: Dispatch) => RANK[(d.topic ?? '').split(':')[0]] ?? 50;

function priority(a: Dispatch, b: Dispatch) {
  return Number(b.urgent) - Number(a.urgent) || Number(!!b.postponed) - Number(!!a.postponed)
    || a.expires - b.expires || rank(a) - rank(b) || (a.id < b.id ? -1 : 1);
}

/** Leva pedidos da antessala para a sala do trono, até o limite. */
export function fillWeek(w: World) {
  const here = w.dispatches.filter((d) => !d.answered && d.week === w.week.index);
  const seen = w.dispatches.filter((d) => w.week.received.includes(d.id));
  const faces = new Set([...here, ...seen].map((d) => d.person).filter(Boolean));
  let n = here.length;
  for (const d of antessala(w).sort(priority)) {
    if (n >= PER_WEEK + (d.urgent ? URGENT_EXTRA : 0)) continue;
    if (d.person && faces.has(d.person)) continue; // a mesma pessoa não entra duas vezes na mesma semana
    d.week = w.week.index;
    if (d.person) faces.add(d.person);
    n++;
  }
}

/** Fecha a semana: quem estava na sala e não foi recebido fica de fora e lembra disso. */
export function closeWeek(w: World) {
  const received = w.dispatches.filter((d) => w.week.received.includes(d.id));
  const names = received.map((d) => (d.person ? quem(d.person) : d.letter ? 'uma carta' : d.who.toLowerCase()));
  for (const d of w.dispatches) {
    if (d.answered || d.week !== w.week.index || (d.hiddenUntil ?? 0) > w.day) continue;
    d.answered = true;
    d.passed = true;
    if (d.group) {
      const mem = w.groups[d.group].memory;
      remember(mem, { id: 'preterido', label: 'O soberano preferiu ouvir outros', weight: GRUPO_PRETERIDO, decay: 0.1, strata: [] });
      const m = mem.find((x) => x.id === 'preterido')!;
      m.weight = Math.max(GRUPO_PRETERIDO_PISO, m.weight);
    }
    if (!d.person) continue;
    const other = received.find((r) => r.person && r.person !== d.person && !r.letter); // carta não ocupa a antessala
    lembrar(w, d.person, other
      ? { id: `preterido:${(d.topic ?? '').split(':')[0]}`, label: `Você recebeu ${quem(other.person!)} e deixou o meu pedido ("${d.title}") sem resposta`, weight: PASSED_WEIGHT, other: other.person }
      : { id: `preterido:${(d.topic ?? '').split(':')[0]}`, label: names.length ? `Você recebeu ${names.join(' e ')} e deixou o meu pedido ("${d.title}") sem resposta` : `Você deixou o meu pedido ("${d.title}") sem resposta`, weight: names.length ? PASSED_WEIGHT : NOBODY_WEIGHT });
  }
}

/** Abre a semana nova. */
export function openWeek(w: World) {
  w.week = { index: weekIndex(w.day), received: [] };
  fillWeek(w);
}
