// Conversas a sós de verdade (PROPOSTA de 30/11/2026: o Tales pediu personagens "bem caricatos" e conversas pessoais).
// Chamar alguém a sós (agenda) abre uma cena: a pessoa fala com a voz dela e o soberano escolhe uma de três respostas.
// A resposta mexe na estima (a pessoa lembra), e cada um tem uma historinha em três capítulos que só avança se o
// soberano volta. Fechar a historinha dá um prêmio que outros sistemas leem (grupo, estima, o Pardal que lê).
// Só regras: os textos ficam em src/data/conversas.ts; a agenda chama `abrirCena` e `responder`.
import { CONVERSAS, VOZES } from '../../data/conversas';
import type { Cena, Resposta } from '../../data/conversas';
import { PEOPLE_DATA } from '../../data/elenco';
import { chron, clamp, fact, remember } from '../core';
import { rand, talkRng } from '../rng';
import { chanceOf, skillOf } from '../skills';
import type { CheckResult, PersonId, World } from '../types';
import { disposition, forSovereign, knows, lembrar, SECRET_OTAVIANO } from './elenco';
import { menor } from './legado';
import { PRETENDENTES } from '../../data/pretendentes';

// ---------- calibração (todas PROPOSTA) ----------
const FRIO = -6; // estima abaixo da qual a pessoa chega magoada (cena fria)
const CAP_MIN = [0, 6, 10]; // estima para abrir cada capítulo da historinha
const CHECK_STEP = 6; // cada tantos pontos de estima valem +1 no teste da conversa, até ±2
export const PARDAL_LE = 1; // o Pardal que aprendeu a ler: +1 nos testes de Teia das investigações

/** Uma conversa aberta: quem, qual cena, e (depois de responder) o que aconteceu. */
export interface Papo {
  id: PersonId;
  cena: string;
  cap?: number; // capítulo da historinha (1 a 3), se for um
  resp?: number; // a resposta escolhida
  ok?: boolean; // se a resposta tinha teste: passou?
  peso?: number; // quanto a estima mudou
  reage?: string; // a reação, já com as marcas trocadas
  premio?: string; // o que fechar a historinha rendeu
}

/** O que a pessoa lembra das conversas: capítulos fechados e cenas soltas já vistas. */
export interface PapoMemoria { cap: number; soltas: string[] }

const memoria = (w: World, id: PersonId): PapoMemoria => (w.people[id].papo ??= { cap: 0, soltas: [] });
export const capitulos = (w: World, id: PersonId) => w.people[id]?.papo?.cap ?? 0;
/** O Pardal fechou a historinha das letras: agora lê os bilhetes que leva. */
export const pardalLe = (w: World) => capitulos(w, 'pardal') >= 3;

/** Acha a cena pelo id. */
export function cenaPorId(id: string): { cena: Cena; pessoa: PersonId; cap?: number } | null {
  for (const [p, c] of Object.entries(CONVERSAS) as [PersonId, NonNullable<(typeof CONVERSAS)[PersonId]>][]) {
    const i = c.caps.findIndex((x) => x.id === id);
    if (i >= 0) return { cena: c.caps[i], pessoa: p, cap: i + 1 };
    const s = c.soltas.find((x) => x.id === id) ?? (c.frio.id === id ? c.frio : null);
    if (s) return { cena: s, pessoa: p };
  }
  return null;
}

/** A cena fala da vida do soberano como ela está agora? */
function cabe(w: World, c: Cena) {
  if (!c.quando) return true;
  const casado = !!w.familia?.conjuge;
  return c.quando === 'casado' ? casado : !casado && !menor(w);
}
/** A cena que cabe agora: magoada, o próximo capítulo (se a estima deixa), uma cena solta nova, ou nenhuma. */
export function proximaCena(w: World, id: PersonId): { cena: Cena; cap?: number } | null {
  const C = CONVERSAS[id];
  if (!C) return null;
  if (disposition(w, id) < FRIO) return { cena: C.frio };
  const m = w.people[id].papo ?? { cap: 0, soltas: [] };
  if (m.cap < 3 && disposition(w, id) >= CAP_MIN[m.cap]) return { cena: C.caps[m.cap], cap: m.cap + 1 };
  const solta = C.soltas.find((s) => !m.soltas.includes(s.id) && cabe(w, s));
  return solta ? { cena: solta } : null;
}
/** Dica para a lista da agenda: o que espera por você nessa conversa. */
export function dicaConversa(w: World, id: PersonId): string | null {
  const C = CONVERSAS[id];
  const prox = proximaCena(w, id);
  if (!C || !prox) return null;
  if (prox.cena === C.frio) return 'anda magoad' + (PEOPLE_DATA[id].female ? 'a' : 'o') + ' com você';
  if (prox.cap) return `${C.arco} · capítulo ${prox.cap} de 3`;
  return null;
}

/** "Aldric" vira "Aldirc": o nome do soberano como o Pardal escreveu da primeira vez. */
export function nomeErrado(nome: string) {
  const n = nome.trim();
  if (n.length < 4) return n + n.slice(-1);
  const i = n.length - 3;
  return n.slice(0, i) + n[i + 1] + n[i] + n.slice(i + 2);
}
/** Troca as marcas do texto ({nome}, {errado}, {menino}) e ajusta "o senhor" para uma rainha. */
export function textoDe(w: World, s: string) {
  const r = w.sovereign.title === 'rainha';
  const c = w.familia?.conjuge ? PRETENDENTES[w.familia.conjuge.id].name.split(' ')[0] : 'quem você ama';
  s = s.replace(/\{conjuge\}/g, c).replace(/\{Conjuge\}/g, c.charAt(0).toUpperCase() + c.slice(1));
  return forSovereign(w, s.replace(/\{nome\}/g, w.sovereign.name).replace(/\{errado\}/g, nomeErrado(w.sovereign.name)).replace(/\{menino\}/g, r ? 'menina' : 'menino').replace(/\{obrigado\}/g, r ? 'obrigada' : 'obrigado').replace(/\{Obrigado\}/g, r ? 'Obrigada' : 'Obrigado'))
    .replace(/\bo rei\b(?! Teodoro)/g, r ? 'a rainha' : 'o rei');
}
/** A fala de abertura (com a variante de quem já sabe do segredo). */
export function abertura(w: World, c: Cena) {
  return textoDe(w, c.seSabe && knows(w, SECRET_OTAVIANO) ? c.seSabe : c.abre);
}
export const maniaDe = (w: World, id: PersonId) => textoDe(w, VOZES[id].mania);
export const bordaoDe = (w: World, id: PersonId) => textoDe(w, VOZES[id].bordao);

/** Chance do teste de uma resposta: a habilidade, a estima de quem ouve e a dificuldade. Aparece antes de escolher. */
export function chanceResposta(w: World, id: PersonId, r: Resposta) {
  if (!r.teste) return 1;
  return chanceOf(skillOf(w, r.teste.skill), modEstima(w, id), r.teste.dc);
}
const modEstima = (w: World, id: PersonId) => clamp(Math.round(disposition(w, id) / CHECK_STEP), -2, 2);

/** Abre a cena da conversa (se houver uma). Chamado pela agenda depois de "Conversar a sós". */
export function abrirCena(w: World, id: PersonId): Papo | null {
  const p = proximaCena(w, id);
  return p ? { id, cena: p.cena.id, ...(p.cap ? { cap: p.cap } : {}) } : null;
}

const LABEL: Record<Resposta['tom'], [string, string]> = {
  brincar: ['Vocês riram juntos a sós', 'Você fez piada na hora errada'],
  acolher: ['Você ouviu com carinho, a sós', 'Você foi gentil, mas não convenceu'],
  direto: ['Você foi direto, e caiu bem', 'Você foi direto demais'],
  provocar: ['Você respondeu à altura', 'Você provocou e passou do ponto'],
};

/** Responde na conversa aberta. Retorna o texto da reação e, se teve teste, o resultado. */
export function responder(w: World, papo: Papo, idx: number): { text: string; check?: CheckResult } {
  const achado = cenaPorId(papo.cena)!;
  const r = achado.cena.respostas[idx];
  const id = papo.id;
  let ok = true, peso = r.peso, reage = r.reage;
  let check: CheckResult | undefined;
  if (r.teste) {
    const chance = chanceResposta(w, id, r);
    // sorteio de apresentação (ADR-0010): conversar não muda o clima nem a colheita
    const roll = 1 + Math.floor(rand(talkRng(w)) * 6) + 1 + Math.floor(rand(talkRng(w)) * 6);
    ok = roll === 12 || (roll !== 2 && roll + skillOf(w, r.teste.skill) + modEstima(w, id) >= r.teste.dc);
    if (!ok) { peso = r.teste.pesoFalha; reage = r.teste.falha; }
    check = { id: `papo:${papo.cena}:${w.day}`, day: w.day, skill: r.teste.skill, chance, success: ok, title: textoDe(w, r.texto), text: textoDe(w, reage) };
  }
  const label = LABEL[r.tom][peso >= 0 ? 0 : 1];
  // uma lembrança só para as conversas, que soma (não empurra as lembranças das audiências para fora)
  const f = lembrar(w, id, { id: 'papo', label, weight: peso }, false);
  const m = memoria(w, id);
  papo.resp = idx; papo.ok = ok; papo.peso = peso; papo.reage = textoDe(w, reage);
  if (achado.cap) {
    if (achado.cap === m.cap + 1) m.cap = achado.cap;
    if (achado.cap === 3) papo.premio = premio(w, id, f);
  } else if (!m.soltas.includes(papo.cena) && achado.cena !== CONVERSAS[id]!.frio) m.soltas.push(papo.cena);
  if (achado.cap) chron(w, { kind: 'reinado', weight: achado.cap === 3 ? 2 : 1, fact: f, title: `${CONVERSAS[id]!.arco}${achado.cap === 3 ? '' : `, capítulo ${achado.cap}`}`, text: `${abertura(w, achado.cena)} ${papo.reage}` });
  const text = papo.reage + (papo.premio ? ` ${papo.premio}` : '');
  return { text, ...(check ? { check } : {}) };
}

/** Fechar a historinha rende algo que outros sistemas leem. */
function premio(w: World, id: PersonId, f: string): string {
  const P = CONVERSAS[id]!.premio;
  if (P.grupo && w.groups[P.grupo]) {
    remember(w.groups[P.grupo].memory, { id: `historia:${id}`, label: P.label, weight: P.peso, decay: 0.05, strata: [], fact: f });
  } else lembrar(w, id, { id: 'historia', label: P.label, weight: P.peso, grave: true }, true);
  if (id === 'otaviano' && !knows(w, SECRET_OTAVIANO)) {
    w.people.otaviano.known.push(SECRET_OTAVIANO);
    fact(w, 'segredo:otaviano', 'O tesoureiro deve à Liga', [{ label: 'Ele mesmo contou, numa conversa a sós', ref: f }], { source: 'Otaviano Lume', text: 'Otaviano Lume deve dinheiro à Liga Mercantil. É por isso que defende o crédito.' });
    return 'Agora você sabe do segredo dele, e ele sabe que você sabe.';
  }
  return textoDe(w, P.fim);
}
