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
import type { PretId } from '../../data/pretendentes';
import { CONVERSAS_PRET, RUA } from '../../data/conversas-fora';
import type { LugarRua } from '../../data/conversas-fora';
import { afetoDe, familiaDe, mudarAfeto } from './familia';
import { ASSUNTO_NOME, ASSUNTOS } from '../../data/assuntos';
import type { Assunto } from '../../data/assuntos';
import { rivalOf, stageOf } from './karsk';
import { PROVS } from '../types';
import type { ProvId } from '../types';
import { PROV_DATA } from '../../data/eldoria';
import { PROSAS } from '../../data/prosas';
import type { Gatilho, Prosa } from '../../data/prosas';
import { dateOf } from '../core';
import { crisesAbertas } from './crises';
import { tramaAberta } from './tramas';
import { CARGOS, CARGO_DATA } from '../../data/cargos';

// ---------- calibração (todas PROPOSTA) ----------
const FRIO = -6; // estima abaixo da qual a pessoa chega magoada (cena fria)
const CAP_MIN = [0, 6, 10]; // estima para abrir cada capítulo da historinha
const CHECK_STEP = 6; // cada tantos pontos de estima valem +1 no teste da conversa, até ±2
export const PARDAL_LE = 1; // o Pardal que aprendeu a ler: +1 nos testes de Teia das investigações
export const AFETO_PESO = 2; // com pretendentes, cada ponto da resposta vale 2 de afeto (o afeto vai de 0 a 100)
// assunto do momento visto não volta na partida (ADR-0020); antes voltava a cada 6 semanas
const ASSUNTO_FOME = 0.1; // fome que os relatórios do castelo mostram numa província para virar assunto
const PROSA_FORA = 0.2; // fração das prosas do dia a dia ('sempre') de cada pessoa que a partida deixa de fora, por sorteio
const MARCA_FORTE = 3; // lembrança com esse peso (ou -3) vira assunto: "grato" ou "magoado"
const RUA_PESO = 0.5; // gente da rua: metade do peso vira o que o lugar fala da coroa

/** Uma conversa aberta: quem, qual cena, e (depois de responder) o que aconteceu. */
export interface Papo {
  id: string; // PersonId, PretId (de: 'pret') ou o lugar do disfarce (de: 'rua')
  de?: 'pret' | 'rua';
  cena: string;
  cap?: number; // capítulo da historinha (1 a 3), se for um
  resp?: number; // a resposta escolhida
  ok?: boolean; // se a resposta tinha teste: passou?
  peso?: number; // quanto a estima mudou
  reage?: string; // a reação, já com as marcas trocadas
  premio?: string; // o que fechar a historinha rendeu
}

/** O que a pessoa lembra das conversas: capítulos fechados e cenas soltas já vistas. */
export type PapoMemoria = NonNullable<World['people'][PersonId]['papo']>;

const memoria = (w: World, id: PersonId): PapoMemoria => (w.people[id].papo ??= { cap: 0, soltas: [] });
export const capitulos = (w: World, id: PersonId) => w.people[id]?.papo?.cap ?? 0;
/** O Pardal fechou a historinha das letras: agora lê os bilhetes que leva. */
export const pardalLe = (w: World) => capitulos(w, 'pardal') >= 3;

/** Acha a cena pelo id. */
export function cenaPorId(id: string): { cena: Cena; pessoa: string; cap?: number; assunto?: Assunto } | null {
  for (const [p, c] of Object.entries(CONVERSAS_PRET)) {
    const s = c.encontros.find((x) => x.id === id) ?? c.casados.find((x) => x.id === id);
    if (s) return { cena: s, pessoa: p };
  }
  for (const [l, g] of Object.entries(RUA)) {
    const s = g.cenas.find((x) => x.id === id);
    if (s) return { cena: s, pessoa: l };
  }
  const pr = PROSA_POR_ID.get(id);
  if (pr) return { cena: pr, pessoa: pr.quem };
  for (const [p, A] of Object.entries(ASSUNTOS)) {
    const k = (Object.keys(A!) as Assunto[]).find((x) => A![x].id === id);
    if (k) return { cena: A![k], pessoa: p, assunto: k };
  }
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
  const k = assuntoDe(w, id);
  if (k) return { cena: ASSUNTOS[id]![k] };
  const agora = prosasAgora(w, id);
  const viva = agora.find((p) => p.gatilho !== 'sempre');
  if (viva) return { cena: viva };
  const solta = C.soltas.find((s) => !m.soltas.includes(s.id) && cabe(w, s));
  if (solta) return { cena: solta };
  return agora[0] ? { cena: agora[0] } : null;
}

// ---------- prosas: muitos assuntos, sorteados por partida e ligados ao mundo (PROPOSTA, 11/12/2026) ----------
const PROSA_POR_ID = new Map<string, Prosa>(PROSAS.map((p) => [p.id, p]));
/** Número em [0,1) que só depende da semente e do texto: a mesma partida sorteia sempre igual, outra partida sorteia diferente. Não gasta o RNG do mundo. */
export function sorteioFixo(seed: number, s: string): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** As prosas desta pessoa nesta partida, na ordem desta partida (parte das do dia a dia fica de fora). */
export function prosasDaPartida(w: World, id: PersonId): Prosa[] {
  const sorte = (p: Prosa, k: string) => sorteioFixo(w.seed, k + p.id);
  const todas = PROSAS.filter((p) => p.quem === id);
  const dia = todas.filter((p) => p.gatilho === 'sempre').sort((a, b) => sorte(a, 'fora:') - sorte(b, 'fora:'));
  const fora = new Set(dia.slice(0, Math.round(dia.length * PROSA_FORA)));
  return todas.filter((p) => !fora.has(p)).sort((a, b) => sorte(a, 'ordem:') - sorte(b, 'ordem:'));
}
/** A lembrança mais forte que a pessoa guarda do soberano (sem contar as próprias conversas). */
export function marcaForte(w: World, id: PersonId) {
  return w.people[id].memory.filter((m) => m.id !== 'a-sos' && m.id !== 'papo' && !m.id.startsWith('soube:') && m.label.length <= 90)
    .sort((x, y) => Math.abs(y.weight) - Math.abs(x.weight))[0];
}
const estacao = (w: World) => { const m = dateOf(w.day).month; return m === 12 || m <= 2 ? 'inverno' : m <= 5 ? 'primavera' : m <= 8 ? 'verao' : 'outono'; };
const forasteiroNaCorte = (w: World) => (w.forasteiros ?? []).find((f) => f.estado === 'corte');
const cargoDaPessoa = (w: World, id: PersonId) => CARGOS.find((c) => w.cargos?.ocup[c] === id);
const voltouDeViagem = (w: World) => !!w.viagem && w.day >= w.viagem.ate && w.day - w.viagem.ate <= 40;
/** O mundo está assim agora, para essa pessoa? */
export function gatilhoVale(w: World, id: PersonId, g: Gatilho): boolean {
  const gasto = Math.max(1, w.treasury.lastExpense);
  switch (g) {
    case 'sempre': return true;
    case 'inverno': case 'primavera': case 'verao': case 'outono': return estacao(w) === g;
    case 'fome': return !!provComFome(w);
    case 'fartura': return !provComFome(w) && w.granary >= 8000;
    case 'rival': return stageOf(w) >= 1 && stageOf(w) < 4;
    case 'guerra': return stageOf(w) >= 4;
    case 'cofre-baixo': return w.day > 30 && w.treasury.coin < gasto * 2;
    case 'cofre-cheio': return w.day > 30 && w.treasury.coin > gasto * 8;
    case 'trama': { const t = tramaAberta(w); return !!t && !t.revelada && t.lider !== id; }
    case 'crise': return crisesAbertas(w).length > 0;
    case 'solteiro': return !w.familia?.conjuge && !menor(w);
    case 'casado': return !!w.familia?.conjuge;
    case 'filho': return !!w.familia?.filhos?.length;
    case 'cargo': return !!cargoDaPessoa(w, id);
    case 'grato': { const m = marcaForte(w, id); return !!m && m.weight >= MARCA_FORTE; }
    case 'magoado': { const m = marcaForte(w, id); return !!m && m.weight <= -MARCA_FORTE; }
    case 'forasteiro': return !!forasteiroNaCorte(w);
    case 'viagem': return voltouDeViagem(w);
    case 'comeco': return w.day < 120;
    case 'veterano': return w.day >= 360;
  }
}
/** As prosas que cabem agora e que a pessoa ainda não teve com o soberano (prosa vista não volta). */
export function prosasAgora(w: World, id: PersonId): Prosa[] {
  const vistas = w.people[id].papo?.soltas ?? [];
  return prosasDaPartida(w, id).filter((p) => !vistas.includes(p.id) && gatilhoVale(w, id, p.gatilho));
}
/** Troca as marcas que dependem de quem fala: {lembra}, {cargo}, {forasteiro}, {viagem}. */
function marcasDaPessoa(w: World, id: PersonId, s: string) {
  if (!/\{(lembra|cargo|forasteiro|viagem)\}/.test(s)) return s;
  const m = marcaForte(w, id), c = cargoDaPessoa(w, id), f = forasteiroNaCorte(w);
  return s.replace(/\{lembra\}/g, m ? `“${m.label.replace(/"([^"]*)"/g, '‘$1’')}”` : '“aquilo”')
    .replace(/\{cargo\}/g, c ? (PEOPLE_DATA[id].female ? CARGO_DATA[c].f : CARGO_DATA[c].m).toLowerCase() : 'cargo')
    .replace(/\{forasteiro\}/g, f ? f.nome : 'o estrangeiro')
    .replace(/\{viagem\}/g, w.viagem ? PROV_DATA[w.viagem.prov].name : 'o interior');
}
/** Escolhe, uma vez por partida, entre as variantes escritas como {isto|aquilo|outro}. */
function variantes(w: World, s: string) {
  let n = 0;
  return s.replace(/\{([^{}|]*\|[^{}]*)\}/g, (_m, corpo: string) => {
    const ops = corpo.split('|');
    return ops[Math.floor(sorteioFixo(w.seed, `${n++}:${s}`) * ops.length)];
  });
}
/** A província com mais fome segundo os relatórios do castelo (o que a corte sabe, não a verdade). */
export function provComFome(w: World): ProvId | null {
  let pior: ProvId | null = null, h = ASSUNTO_FOME;
  for (const p of PROVS) { const r = w.reports[p]; if (r && r.hunger >= h) { h = r.hunger; pior = p; } }
  return pior;
}
/** O que está acontecendo agora que essa pessoa ainda não comentou (ou comentou há tempo). */
export function assuntosAgora(w: World): Assunto[] {
  const out: Assunto[] = [];
  if (provComFome(w)) out.push('fome');
  if (stageOf(w) >= 1) out.push('rival');
  if (w.familia?.filhos?.length) out.push('filho');
  return out;
}
function assuntoDe(w: World, id: PersonId): Assunto | null {
  const A = ASSUNTOS[id], visto = w.people[id].papo?.assuntos ?? {};
  if (!A) return null;
  return assuntosAgora(w).find((k) => visto[k] === undefined) ?? null;
}
/** Dica para a lista da agenda: o que espera por você nessa conversa. */
export function dicaConversa(w: World, id: PersonId): string | null {
  const C = CONVERSAS[id];
  const prox = proximaCena(w, id);
  if (!C || !prox) return null;
  if (prox.cena === C.frio) return 'anda magoad' + (PEOPLE_DATA[id].female ? 'a' : 'o') + ' com você';
  if (prox.cap) return `${C.arco} · capítulo ${prox.cap} de 3`;
  const k = (Object.keys(ASSUNTOS[id] ?? {}) as Assunto[]).find((x) => ASSUNTOS[id]![x] === prox.cena);
  if (k) return textoDe(w, `quer falar ${ASSUNTO_NOME[k]}`);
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
  s = variantes(w, s);
  const r = w.sovereign.title === 'rainha';
  const c = w.familia?.conjuge ? PRETENDENTES[w.familia.conjuge.id].name.split(' ')[0] : 'quem você ama';
  const f = w.familia?.filhos?.[0], fome = /\{prov\}/.test(s) ? provComFome(w) : null;
  // contrações: "de {o filho}" vira "da Brites", não "de a Brites"
  const junto: Record<string, string> = !f || f.female ? { de: 'da', em: 'na', por: 'pela', a: 'à' } : { de: 'do', em: 'no', por: 'pelo', a: 'ao' };
  s = s.replace(/\b(de|em|por|a) \{o filho\}/g, (_m, p: string) => `${junto[p]} ${f?.nome ?? 'criança'}`);
  s = s.replace(/\{o filho\}/g, f ? `${f.female ? 'a' : 'o'} ${f.nome}` : 'a criança').replace(/\{filho\}/g, f?.nome ?? 'a criança').replace(/\{Filho\}/g, f?.nome ?? 'A criança')
    .replace(/\{prov\}/g, fome ? PROV_DATA[fome].name : 'o interior').replace(/\{rival\}/g, rivalOf(w).name);
  s = s.replace(/\{conjuge\}/g, c).replace(/\{Conjuge\}/g, c.charAt(0).toUpperCase() + c.slice(1));
  return forSovereign(w, s.replace(/\{nome\}/g, w.sovereign.name).replace(/\{errado\}/g, nomeErrado(w.sovereign.name)).replace(/\{menino\}/g, r ? 'menina' : 'menino').replace(/\{obrigado\}/g, r ? 'obrigada' : 'obrigado').replace(/\{Obrigado\}/g, r ? 'Obrigada' : 'Obrigado'))
    .replace(/\bo rei\b(?! Teodoro)/g, r ? 'a rainha' : 'o rei')
    .replace(/\{O rei\}/g, r ? 'A rainha' : 'O rei').replace(/\{ele\}/g, r ? 'ela' : 'ele').replace(/\{Ele\}/g, r ? 'Ela' : 'Ele').replace(/\{novato\}/g, r ? 'novata' : 'novato')
    .replace(/\b([oO]) soberano\b/g, (_, o) => (r ? (o === 'O' ? 'A' : 'a') + ' soberana' : o + ' soberano')).replace(/\bum soberano\b/g, r ? 'uma soberana' : 'um soberano');
}
/** A fala de abertura (com a variante de quem já sabe do segredo). */
export function abertura(w: World, c: Cena) {
  const s = c.seSabe && knows(w, SECRET_OTAVIANO) ? c.seSabe : c.abre, p = PROSA_POR_ID.get(c.id);
  return textoDe(w, p ? marcasDaPessoa(w, p.quem, s) : s);
}
export const maniaDe = (w: World, id: PersonId) => textoDe(w, VOZES[id].mania);
export const bordaoDe = (w: World, id: PersonId) => textoDe(w, VOZES[id].bordao);

/** Chance do teste de uma resposta: a habilidade, a estima de quem ouve e a dificuldade. Aparece antes de escolher. */
export function chanceResposta(w: World, id: string, r: Resposta) {
  if (!r.teste) return 1;
  return chanceOf(skillOf(w, r.teste.skill), modEstima(w, id), r.teste.dc);
}
/** A estima de quem ouve ajuda no teste (só o elenco tem estima; pretendentes e gente da rua, não). */
const modEstima = (w: World, id: string) => (w.people[id as PersonId] ? clamp(Math.round(disposition(w, id as PersonId) / CHECK_STEP), -2, 2) : 0);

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
  papo.resp = idx; papo.ok = ok; papo.peso = peso; papo.reage = textoDe(w, PROSA_POR_ID.has(papo.cena) ? marcasDaPessoa(w, papo.id as PersonId, reage) : reage);
  if (papo.de === 'pret') return { text: papo.reage + respostaPret(w, papo, peso), ...(check ? { check } : {}) };
  if (papo.de === 'rua') return { text: papo.reage + respostaRua(w, papo, peso), ...(check ? { check } : {}) };
  const label = LABEL[r.tom][peso >= 0 ? 0 : 1];
  // uma lembrança só para as conversas, que soma (não empurra as lembranças das audiências para fora)
  const pid = id as PersonId;
  const f = lembrar(w, pid, { id: 'papo', label, weight: peso }, false);
  const m = memoria(w, pid);
  if (achado.cap) {
    if (achado.cap === m.cap + 1) m.cap = achado.cap;
    if (achado.cap === 3) papo.premio = premio(w, pid, f);
  } else if (achado.assunto) (m.assuntos ??= {})[achado.assunto] = w.day;
  else if (!m.soltas.includes(papo.cena) && achado.cena !== CONVERSAS[pid]!.frio) m.soltas.push(papo.cena);
  if (achado.cap) chron(w, { kind: 'reinado', weight: achado.cap === 3 ? 2 : 1, fact: f, title: `${CONVERSAS[pid]!.arco}${achado.cap === 3 ? '' : `, capítulo ${achado.cap}`}`, text: `${abertura(w, achado.cena)} ${papo.reage}` });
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

// ---------- fora da corte: pretendentes e gente da rua (PROPOSTA, 30/11/2026) ----------
/** O próximo encontro com voz depois de cortejar (ou a próxima cena de casados), se ainda houver. */
export function abrirCenaPret(w: World, id: PretId): Papo | null {
  const fam = familiaDe(w), C = CONVERSAS_PRET[id];
  if (fam.conjuge?.id === id) {
    const c = C.casados[fam.paposCasados ?? 0];
    return c ? { id, de: 'pret', cena: c.id } : null;
  }
  const c = C.encontros[fam.papos?.[id] ?? 0];
  return c ? { id, de: 'pret', cena: c.id, cap: (fam.papos?.[id] ?? 0) + 1 } : null;
}
function respostaPret(w: World, papo: Papo, peso: number): string {
  const id = papo.id as PretId, fam = familiaDe(w);
  if (fam.conjuge?.id === id) fam.paposCasados = (fam.paposCasados ?? 0) + 1;
  else (fam.papos ??= {})[id] = (fam.papos[id] ?? 0) + 1;
  const nome = PRETENDENTES[id].name;
  fact(w, `familia:${id}`, `Conversa com ${nome}`, [{ label: peso >= 0 ? 'Gostou do que você disse' : 'Não gostou do que você disse', amount: peso * AFETO_PESO }, { label: `Afeto agora: ${afetoDe(w, id) + peso * AFETO_PESO}` }], { source: 'você mesmo' });
  return mudarAfeto(w, id, peso * AFETO_PESO);
}
/** Uma noite disfarçado: o freguês de sempre do lugar puxa conversa (só quando ninguém reconheceu o soberano). */
export function abrirCenaRua(w: World, l: LugarRua, vistas: number): Papo | null {
  const c = RUA[l].cenas[vistas];
  return c ? { id: l, de: 'rua', cena: c.id, cap: vistas + 1 } : null;
}
function respostaRua(w: World, papo: Papo, peso: number): string {
  const l = papo.id as LugarRua, g = RUA[l];
  if (w.agenda) (w.agenda.rua ??= {})[l] = (w.agenda.rua[l] ?? 0) + 1;
  const f = fact(w, `rua:${papo.id}`, `${g.nome} conversou com você disfarçado`, [{ label: peso >= 0 ? 'Você falou bem da coroa, e caiu bem' : 'A conversa azedou', amount: peso * RUA_PESO }], { source: 'você mesmo, disfarçado' });
  if (w.groups[g.grupo]) remember(w.groups[g.grupo].memory, { id: `rua:${papo.id}`, label: peso >= 0 ? `Gente ${papo.id === 'quartel' ? 'do quartel' : 'da cidade'} falou bem da coroa à noite` : 'Uma conversa de taverna contra a coroa', weight: peso * RUA_PESO, decay: 0.12, strata: [], fact: f });
  if (g.lembra && peso > 0) lembrar(w, g.lembra, { id: `rua:${papo.id}`, label: `O ${g.nome} falou de um ${textoDe(w, '{novato}')} que descasca como você`, weight: 1 }, false);
  return '';
}
/** Quem fala na conversa, para a tela: nome, papel, rosto, mania e a linha de cima. */
export function falante(w: World, p: Papo): { nome: string; papel: string; face: string; female: boolean; age: number; mania: string; humor: number; sobre: string; quanto: string } {
  if (p.de === 'pret') {
    const P = PRETENDENTES[p.id as PretId], casado = w.familia?.conjuge?.id === p.id;
    return { nome: P.name, papel: P.role, face: P.tipo === 'alianca' ? 'nobre' : P.id === 'gaspar' ? 'soldado' : P.id === 'tobias' ? 'intendente' : 'campones', female: P.female, age: P.age, mania: textoDe(w, CONVERSAS_PRET[p.id as PretId].mania), humor: afetoDe(w, p.id as PretId) - 40,
      sobre: casado ? 'Vida de casados' : `Encontro ${p.cap} de 3`, quanto: 'afeto' };
  }
  if (p.de === 'rua') {
    const g = RUA[p.id as LugarRua];
    return { nome: g.nome, papel: g.papel, face: g.face, female: g.female, age: g.age, mania: textoDe(w, g.mania), humor: 0, sobre: `Disfarçado · noite ${p.cap} de 3`, quanto: 'o que se fala da coroa' };
  }
  const id = p.id as PersonId, P = PEOPLE_DATA[id], C = CONVERSAS[id]!, a = cenaPorId(p.cena)!;
  return { nome: P.name, papel: P.role, face: P.face, female: P.female, age: P.age, mania: maniaDe(w, id), humor: disposition(w, id) * 4,
    sobre: p.cap ? `${C.arco} · capítulo ${p.cap} de 3` : a.assunto ? 'A sós · assunto do momento' : a.cena === C.frio ? 'A sós · anda magoad' + (P.female ? 'a' : 'o') : 'A sós', quanto: 'estima' };
}
