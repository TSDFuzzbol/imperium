// Tramas da corte com rosto (ideia CONFIRMADA pelo Tales em 30/11/2026; a versão com pistas e rostos, pedida em
// 08/12/2026, é PROPOSTA nas regras, textos e números). Regra do Tales para os riscos: punição bem dosada, todo risco
// anunciado, com saída e com troco; nada estraga a partida de surpresa; nenhum caso se repete igual na partida.
//
// Como funciona:
// - Uma trama nasce de uma mágoa grande ou de uma ambição (alguém morno com a coroa e com um motivo no mundo).
// - Cada trama tem um líder, um objetivo (cofre, cargo, rival, panfletos, ceia) e cúmplices com rosto.
//   O par líder + objetivo nunca se repete na partida, e o objetivo prefere um que ainda não aconteceu.
// - O soberano descobre aos poucos: gente da rede de confiança (quem gosta dele) traz o que viu, chegam cartas
//   sem assinatura (umas verdadeiras, outras escritas por quem trama para acusar um inocente), a cidade espalha boatos,
//   o Mestre dos Segredos traz relatórios (bons ou ruins, pelo jeito dele) e um cúmplice pode fraquejar e confessar.
// - Quanto mais gente gosta do soberano, mais pistas chegam. As pistas anunciam o objetivo (é assim que o risco avisa).
// - Saídas: o Pardal investiga; conversar a sós com o líder desmonta; prender qualquer suspeito (se for inocente, ele
//   lembra; se for cúmplice, conta quem lidera; se for o líder, acaba). As opções não dizem antes o que vai acontecer.
// - Se ninguém fizer nada, a trama estoura no fim da quarta etapa: um revés que se conserta, nunca a morte.
// Sorteios em fluxo próprio (rngTrama): a corte não muda o clima nem o rival.
import { AFINIDADE, ARES, BOATO, CARTA_ANONIMA, COMO_CONTA, COMO_CONTA_OUTROS, CONFISSAO, DETALHE, ESTOURO_TITULO, OFICIO_CRIADA, OFICIO_CRIADO, SEGREDOS_TRAZ, VISTO, type TramaTipo } from '../../data/tramas';
import { PEOPLE_DATA } from '../../data/elenco';
import { PROV_DATA } from '../../data/eldoria';
import { CARGOS_INICIAIS, CARGO_DATA, type CargoId } from '../../data/cargos';
import { PRENOMES_F, PRENOMES_M } from '../../data/eventos';
import { chron, clamp, fact, remember } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import type { Dispatch, GroupId, PersonId, World } from '../types';
import { PEOPLE } from '../types';
import { GESTURES, disposition, gone, lembrar, quem } from './elenco';
import { cargoDe, cargos, desvioDaTrama, estimaDe, faceDe, fatorMedico, femDe, idadeDe, lembrarConselheiro, nivel, nomeCargo, nomeDe, ocupante, quemDe, tramaReveladaEm } from './cargos';
import { naCorte as forasteirosNaCorte } from './forasteiros';
import { groupName } from './politics';
import { rivalOf } from './karsk';

export type { TramaTipo };

// ---------- calibração (todas PROPOSTA) ----------
const MAGOA = -12; // estima a partir da qual alguém trama por mágoa
const MORNO = 4; // estima até a qual alguém trama por ambição (se o mundo der motivo)
const CHANCE_MAGOA = 0.3; // por mês
const CHANCE_AMBICAO = 0.12; // por mês
const CHANCE_INVEJA = 0.04; // por mês: até um soberano querido desperta inveja (Tales, 09/12/2026: "pode ser")
const INVEJA_DESDE = 360; // só depois do primeiro ano
const CARENCIA = 150; // dias do começo do reinado sem tramas (a corte ainda mede o soberano novo)
const INTERVALO = 120; // dias entre o fim de uma trama e o começo de outra
const ETAPA_DIAS = 28; // cada etapa leva umas quatro semanas
export const ETAPAS = ['Sussurro', 'Recrutar', 'Preparar', 'Agir'] as const;
const REDE = 8; // estima a partir da qual alguém conta ao soberano o que viu
const PISTA_BASE = 0.12, PISTA_POR_AMIGO = 0.07, PISTA_SEGREDOS = 0.1, PISTA_TETO = 0.6; // chance por semana
const MAX_PISTAS = 7;
const CONFESSA = 3; // estima do cúmplice com o soberano a partir da qual ele fraqueja
const CONFESSA_CHANCE = 0.35, CONFESSA_CRIADO = 0.1;
const CARTA_FALSA = 0.5; // chance de uma carta sem assinatura ser de quem trama, acusando um inocente
const ESTOURO_GRUPO = -6;
const ESTOURO_COFRE = 3000;
const ESTOURO_RIVAL = 0.08; // pressão do rival
const ESTOURO_POVO = -5; // panfletos: lembrança do povo da capital
const CAMA_DIAS = 14; // ceia: dias de cama (o médico encurta)
const FRUSTROU = 2;
const PRENDER_GRUPO = -6, PRENDER_ESTIMA = -10;
const INOCENTE_ESTIMA = -10, INOCENTE_GRUPO = -4;
const CUMPLICE_PRESO = -8, CUMPLICE_GRUPO = -3, CUMPLICE_ATRASA = 14;
const PERDOADO = 6;
const EXPOSTO_ESTIMA = -6, EXPOSTO_GRUPO = -4, EXPOSTO_ATRASA = 7; // contar à corte: humilha menos que a cela
const ACUSOU_CASAS = -1; // cada casa presente, quando o soberano acusa um inocente diante de todos

/** Quem pode liderar: gente da corte com um grupo por trás (todos podem ser chamados a sós: a saída precisa existir). */
const LIDERES: Record<string, GroupId> = { ysolene: 'casa:vaelmont', vhalmar: 'casa:rhovar', lisandro: 'liga', otaviano: 'liga', clemencia: 'igreja' };

export type ComoPista = 'rede' | 'carta' | 'boato' | 'segredos' | 'confissao' | 'pardal' | 'disfarce' | 'corte';
export interface Pista {
  dia: number;
  como: ComoPista;
  de?: string; // quem contou (elenco, forasteiro "fo1", gente nova "nv1"); sem valor: ninguém assina
  texto: string;
  aponta?: string; // de quem a pista fala
  grupo?: GroupId; // de que grupo fala, quando não tem rosto
  verdade: boolean; // o soberano não vê isto
  descartada?: boolean; // o soberano disse que era intriga
  nota?: string; // o que se soube depois sobre a pista (a letra da carta)
}
export interface Trama {
  lider: PersonId;
  grupo: GroupId;
  etapa: number; // 0..3
  desde: number;
  proxima: number; // dia em que passa para a próxima etapa (ou estoura, na última)
  revelada?: boolean; // o soberano sabe quem lidera
  fim?: { dia: number; como: 'estourou' | 'desmontada' | 'presa' | 'exposta' };
  // campos da versão com rosto (opcionais: tramas de saves antigos são de cofre, sem pistas)
  tipo?: TramaTipo;
  motivo?: 'magoa' | 'ambicao' | 'inveja';
  cargo?: CargoId; // o cargo que querem (tipo cargo)
  cumplices?: string[];
  criado?: { nome: string; fem: boolean; oficio: string }; // cúmplice sem nome no elenco (id "criado")
  falso?: string; // o inocente que a trama quer incriminar
  pistas?: Pista[];
  pendentes?: Record<string, Pista>; // pistas esperando o soberano receber quem traz (por tópico da audiência)
  ultimaPista?: number;
  olho?: string; // quem ficou de olho a pedido do soberano (traz a próxima pista, mais precisa)
  confissao?: boolean; // um cúmplice já tentou confessar
  cartaFalsa?: boolean; // quem trama já mandou a carta que acusa um inocente
  fraca?: boolean; // um cúmplice abandonou a trama: o estouro vale metade
  presos?: string[]; // quem já foi preso ou acusado diante da corte nesta trama (sai da lista de suspeitos)
  cama?: number; // ceia: o soberano de cama até este dia
}

export const tramaAberta = (w: World) => (w.trama && !w.trama.fim ? w.trama : null);
/** A trama que acabou há pouco (para a tela contar o desfecho). */
export const tramaRecente = (w: World) => (w.trama?.fim && w.day - w.trama.fim.dia <= 45 ? w.trama : null);
/** O soberano está de cama por causa da ceia? (a agenda fica sem tardes) */
export const deCama = (w: World) => (w.trama?.cama ?? -1) > w.day;

function rngTrama(w: World): RngState {
  if (!w.rngTrama) w.rngTrama = seedRng((w.seed ^ 0x5eac0de1) >>> 0);
  return w.rngTrama;
}
const sorte = (w: World) => rand(rngTrama(w));
const pick = <T>(w: World, xs: readonly T[]): T => xs[Math.floor(sorte(w) * xs.length)];
/** Um texto desta lista que esta trama ainda não usou (nenhuma pista sai igual a outra). */
const marca = (x: string) => x.split(/\{[^}]*\}/).sort((a, b) => b.length - a.length)[0].trim(); // o maior pedaço fixo do modelo
function novo(w: World, t: Trama, xs: readonly string[]): string {
  const usados = [...(t.pistas ?? []), ...Object.values(t.pendentes ?? {})].map((p) => p.texto).join('\n');
  const ok = xs.filter((x) => !usados.includes(marca(x)));
  return pick(w, ok.length ? ok : xs);
}
const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ehElenco = (id: string): id is PersonId => (PEOPLE as readonly string[]).includes(id);

// ---------- quem é quem numa trama (inclui o criado sem nome no elenco) ----------
export function nomeNaTrama(w: World, id: string): string {
  if (id === 'criado') { const c = w.trama?.criado; return c ? `${c.nome}, ${c.oficio}` : 'um criado'; }
  return nomeDe(w, id);
}
/** Com artigo, para frases: "a Dama Vaelmont", "Joana, copeira". */
export function quemNaTrama(w: World, id: string): string {
  if (id === 'criado') { const c = w.trama?.criado; return c ? `${c.nome}, ${c.fem ? 'a' : 'o'} ${c.oficio}` : 'um criado'; }
  return quemDe(w, id);
}
export function femNaTrama(w: World, id: string): boolean { return id === 'criado' ? !!w.trama?.criado?.fem : femDe(w, id); }
export function faceNaTrama(w: World, id: string): Dispatch['face'] { return id === 'criado' ? 'campones' : faceDe(w, id); }
export function idadeNaTrama(w: World, id: string): number | undefined { return id === 'criado' ? undefined : idadeDe(w, id); }
export function estimaNaTrama(w: World, id: string): number { return id === 'criado' ? 0 : estimaDe(w, id); }
function lembrarNaTrama(w: World, id: string, memId: string, label: string, weight: number): string | undefined {
  if (id === 'criado') return undefined;
  if (ehElenco(id)) return lembrar(w, id, { id: memId, label, weight, ...(Math.abs(weight) >= 8 ? { grave: true } : {}) }, false);
  lembrarConselheiro(w, id, memId, label, weight);
  return undefined;
}
const grupoDaPessoa = (id: string): GroupId | undefined => (ehElenco(id) ? PEOPLE_DATA[id].group : undefined);
/** "da Casa Vaelmont", "da Liga Mercantil". */
export const doGrupo = (g: GroupId) => `da ${groupName(g)}`;

// Lê os cargos sem criar o estado deles (criar liga os efeitos mensais dos cargos, e isso é escolha da tela, não da trama).
const ocupa = (w: World, c: CargoId): string | undefined => (w.cargos ? ocupante(w, c) : CARGOS_INICIAIS[c]);
const jeito = (w: World, c: CargoId): -1 | 0 | 1 => (w.cargos && ocupante(w, c) ? nivel(w, c) : 0);
const groupMem = (w: World, g: GroupId, id: string, label: string, weight: number, f?: string) => { if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight, decay: 0.08, strata: [], fact: f }); };
/** Quem do elenco vive no castelo (os outros mandam carta). */
const CASTELO: PersonId[] = ['otaviano', 'brasia', 'pardal', 'rosalva', 'ysolene', 'clemencia', 'lisandro', 'vhalmar'];
const naCorteElenco = (w: World, id: PersonId) => CASTELO.includes(id) && !gone(w, id) && (id !== 'vhalmar' || !!w.groups['casa:rhovar']?.present);

// ---------- nascimento ----------
/** Por que alguém tramaria por ambição agora (sem motivo no mundo, ninguém trama morno). */
function ambicao(w: World, id: PersonId): boolean {
  switch (id) {
    case 'ysolene': { const p = ocupa(w, 'primeiro'); return p !== 'ysolene' && (!p || faceDe(w, p) !== 'nobre'); } // gente de baixo (ou ninguém) onde ela queria estar
    case 'otaviano': return w.cargos?.ex.otaviano === 'tesoureiro'; // perdeu o cargo que mais temia perder
    case 'lisandro': return (w.groups.liga?.acceptance ?? 0) < -10; // a Liga anda maltratada
    case 'clemencia': return (w.groups.igreja?.acceptance ?? 0) < -10 || (!w.anointed && w.day > 360);
    case 'vhalmar': return (w.karsk.paid ?? 0) > 0 || (w.karsk.truce ?? 0) > w.day; // pagou ao rival ou fez trégua
    default: return false;
  }
}
const feitas = (w: World) => w.tramasFeitas ?? [];
/** O que esta pessoa ainda pode tramar nesta partida (nada se repete igual). */
function tiposLivres(w: World, id: PersonId): TramaTipo[] {
  const A = AFINIDADE[id];
  const usados = new Set(feitas(w).filter((f) => f.lider === id).map((f) => f.tipo));
  const noMundo = new Set(feitas(w).map((f) => f.tipo));
  const xs = A.tipos.filter((t) => !usados.has(t) && (t !== 'cargo' || ocupa(w, A.cargo as CargoId) !== id));
  return [...xs.filter((t) => !noMundo.has(t)), ...xs.filter((t) => noMundo.has(t))]; // o que ainda não aconteceu vem antes
}

/** Todo mês: uma trama pode nascer de uma mágoa ou de uma ambição. */
export function tramaMensal(w: World) {
  if (tramaAberta(w) || w.day < CARENCIA) return;
  if (w.trama?.fim && w.day - w.trama.fim.dia < INTERVALO) return;
  const ids = (Object.keys(LIDERES) as PersonId[]).filter((id) => naCorteElenco(w, id) && tiposLivres(w, id).length);
  const magoa = ids.filter((id) => disposition(w, id) <= MAGOA).sort((a, b) => disposition(w, a) - disposition(w, b));
  const amb = ids.filter((id) => disposition(w, id) <= MORNO && ambicao(w, id));
  let lider: PersonId | undefined, motivo: 'magoa' | 'ambicao' | 'inveja' = 'magoa';
  if (magoa.length && sorte(w) < CHANCE_MAGOA) lider = magoa[0];
  else if (amb.length && sorte(w) < CHANCE_AMBICAO) { lider = pick(w, amb); motivo = 'ambicao'; }
  else if (w.day >= INVEJA_DESDE && ids.length && sorte(w) < CHANCE_INVEJA) { lider = pick(w, ids); motivo = 'inveja'; } // gente poderosa quer mais, mesmo de um soberano de quem gosta
  if (!lider) return;
  abrir(w, lider, motivo);
}

/** Abre uma trama (exportado para os testes montarem uma de cada tipo). */
export function abrir(w: World, lider: PersonId, motivo: 'magoa' | 'ambicao' | 'inveja' = 'magoa', tipo?: TramaTipo) {
  const livres = tiposLivres(w, lider);
  const t: Trama = { lider, grupo: LIDERES[lider], etapa: 0, desde: w.day, proxima: w.day + ETAPA_DIAS, motivo, tipo: tipo ?? (motivo !== 'magoa' && livres.includes('cargo') ? 'cargo' : livres[0] ?? 'cofre'), pistas: [], pendentes: {}, ultimaPista: w.day };
  if (t.tipo === 'cargo') t.cargo = AFINIDADE[lider].cargo as CargoId;
  w.trama = t;
  recrutar(w, t);
  t.falso = inocente(w, t);
  const f = fact(w, 'trama', 'Passos à noite no castelo', [{ label: 'Reuniões depois da meia-noite, na ala velha' }, { label: 'Ninguém sabe ainda quem' }], { source: 'Rosalva, lavadeira' });
  chron(w, { kind: 'politica', weight: 2, fact: f, title: 'Passos no corredor', text: ARES[0] });
}

/** Quem entra na trama com o líder: alguém da corte que anda magoado, ou um criado, se ninguém topar. */
function recrutar(w: World, t: Trama) {
  const cand: string[] = [];
  for (const id of PEOPLE) if (id !== t.lider && naCorteElenco(w, id) && disposition(w, id) <= 0 && !PEOPLE_DATA[id].rede) cand.push(id);
  for (const f of forasteirosNaCorte(w)) if (estimaDe(w, f.id) < 2) cand.push(f.id);
  for (const n of w.cargos?.novos ?? []) if (cargoDe(w, n.id) && estimaDe(w, n.id) < 2) cand.push(n.id);
  const xs: string[] = [];
  if (cand.length) xs.push(cand.splice(Math.floor(sorte(w) * cand.length), 1)[0]);
  if (cand.length && sorte(w) < 0.3) xs.push(cand.splice(Math.floor(sorte(w) * cand.length), 1)[0]);
  if (!xs.length || sorte(w) < 0.4) {
    const fem = sorte(w) < 0.5;
    t.criado = { nome: pick(w, fem ? PRENOMES_F : PRENOMES_M), fem, oficio: pick(w, fem ? OFICIO_CRIADA : OFICIO_CRIADO) };
    xs.push('criado');
  }
  t.cumplices = xs;
}
/** Quem a trama quer ver acusado: alguém próximo do soberano (assim a corte desconfia dos amigos dele). */
function inocente(w: World, t: Trama): string | undefined {
  const xs = PEOPLE.filter((id) => id !== t.lider && naCorteElenco(w, id) && !t.cumplices!.includes(id))
    .sort((a, b) => disposition(w, b) - disposition(w, a));
  return xs.length ? xs[Math.floor(sorte(w) * Math.min(3, xs.length))] : undefined;
}

// ---------- o dia e a semana ----------
/** Todo dia: na data marcada, a trama avança; depois da última etapa, estoura. */
export function tramaDiaria(w: World) {
  const t = tramaAberta(w);
  if (!t || w.day < t.proxima) return;
  if (t.etapa < 3) {
    t.etapa += 1;
    t.proxima = w.day + ETAPA_DIAS;
    const ja = t.revelada;
    if (!ja && t.etapa >= Math.min(3, tramaReveladaEm(w) + 1)) t.revelada = true; // ninguém esconde uma trama pronta; o Mestre dos Segredos descobre antes
    const f = fact(w, 'trama', `Trama: ${ETAPAS[t.etapa].toLowerCase()}`, [
      { label: t.revelada ? `Quem lidera: ${quem(t.lider)}` : 'Quem lidera: ninguém sabe ainda' },
      { label: `Etapa ${t.etapa + 1} de 4` },
    ], { source: t.revelada ? 'a corte' : 'o castelo' });
    chron(w, { kind: 'politica', weight: 2, fact: f, title: t.etapa === 3 ? 'O castelo está quieto demais' : 'A trama cresce', text: ARES[t.etapa] });
    if (t.revelada && !ja) revelar(w, 'corte', `Ninguém esconde uma trama tão adiantada: a corte inteira cochicha que é ${quem(t.lider)} quem chama as reuniões.`);
    return;
  }
  estourar(w, t);
}

/** Chamado por makeDispatches: as pistas da semana chegam com rosto (ou sem assinatura, ou pela cidade). */
export function tramaDispatches(w: World, add: Add) {
  const t = tramaAberta(w);
  if (!t || !t.pistas) return; // trama de save antigo: sem pistas com rosto
  if (w.day - (t.ultimaPista ?? t.desde) < 7) return;
  if (confissao(w, t, add)) return;
  if (t.pistas.length >= MAX_PISTAS) return;
  const amigos = rede(w, t);
  const seg = ocupa(w, 'segredos');
  const segOk = seg && !t.cumplices!.includes(seg) && seg !== t.lider;
  const chance = Math.min(PISTA_TETO, PISTA_BASE + PISTA_POR_AMIGO * amigos.length + (segOk ? PISTA_SEGREDOS : 0)) + (t.olho ? 0.3 : 0);
  if (sorte(w) >= chance) return;
  t.ultimaPista = w.day;
  // quem ficou de olho traz primeiro; depois a rede, o Mestre dos Segredos, uma carta ou a cidade
  const r = sorte(w);
  const olho = t.olho;
  delete t.olho;
  if (olho && olho === seg && segOk) return pistaDosSegredos(w, t, seg, add);
  if (olho && amigos.includes(olho)) return pistaDaRede(w, t, olho, add, 1);
  if (amigos.length && r < 0.5) return pistaDaRede(w, t, pick(w, amigos), add, 0);
  if (segOk && r < 0.65) return pistaDosSegredos(w, t, seg!, add);
  if (r < 0.85) return cartaAnonima(w, t, add);
  boato(w, t);
}
type Add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void;

/** A rede de confiança: quem gosta do soberano e não está na trama. */
export function rede(w: World, t = tramaAberta(w)): string[] {
  if (!t) return [];
  const fora = new Set([t.lider, ...(t.cumplices ?? [])]);
  const xs: string[] = PEOPLE.filter((id) => !gone(w, id) && !fora.has(id) && disposition(w, id) >= REDE);
  for (const f of forasteirosNaCorte(w)) if (!fora.has(f.id) && estimaDe(w, f.id) >= REDE - 2) xs.push(f.id);
  return xs;
}

/** O que alguém viu, com a precisão que a etapa permite (e um passo a mais para quem ficou de olho). */
function oQueViu(w: World, t: Trama, extra: number): { nivel: number; aponta?: string } {
  const nivel = clamp(Math.min(t.etapa, 2) + extra - (sorte(w) < 0.35 ? 1 : 0), 0, 2);
  if (nivel === 0) return { nivel };
  if (nivel === 1) return { nivel, aponta: pick(w, t.cumplices!) };
  return { nivel, aponta: t.lider };
}
function textoVisto(w: World, t: Trama, nivel: number, aponta: string | undefined, grupo: GroupId) {
  return preencher(w, t, novo(w, t, VISTO[nivel]), aponta, grupo);
}
function preencher(w: World, t: Trama, s: string, aponta: string | undefined, grupo: GroupId) {
  const q = aponta ? quemNaTrama(w, aponta) : '';
  const de = q.replace(/^o /, 'do ').replace(/^a /, 'da ').replace(/^(?!do |da )/, 'de ');
  const atual = t.cargo ? ocupa(w, t.cargo) : undefined;
  return s.replace(/\{Suspeito\}/g, Cap(q)).replace(/\{suspeito\}/g, q).replace(/\{de_suspeito\}/g, de).replace(/\{grupo\}/g, doGrupo(grupo))
    .replace(/\{cargo\}/g, t.cargo ? nomeCargo(t.cargo, false).toLowerCase() : 'um cargo').replace(/\{quem\}/g, atual ? quemNaTrama(w, atual) : 'ninguém').replace(/\{rival\}/g, rivalOf(w).name);
}
function detalhe(w: World, t: Trama) { return preencher(w, t, novo(w, t, DETALHE[t.tipo ?? 'cofre']), undefined, t.grupo); }

function quemFala(w: World, id: string): Pick<Dispatch, 'who' | 'face'> & Partial<Pick<Dispatch, 'person' | 'petitioner' | 'female' | 'letter' | 'prov' | 'group'>> {
  if (ehElenco(id)) {
    const P = PEOPLE_DATA[id];
    const longe = !CASTELO.includes(id);
    return { who: P.role, person: id, face: P.face, prov: P.prov, ...(longe ? { letter: true } : {}) };
  }
  return { who: nomeDe(w, id), petitioner: nomeDe(w, id), face: faceDe(w, id), female: femDe(w, id), prov: 'valtheris' };
}
function pedir(w: World, t: Trama, topic: string, p: Pista, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>, add: Add) {
  add(topic, d);
  const disp = w.dispatches.find((x) => x.topic === topic && !x.answered);
  if (!disp) return;
  delete disp.opener; delete disp.memo; // quem traz uma pista vai direto ao assunto
  t.pendentes![topic] = p;
}
const g = (gesture: string) => ({ verb: 'gesto' as const, dispatch: '', gesture });

function pistaDaRede(w: World, t: Trama, id: string, add: Add, extra: number) {
  const v = oQueViu(w, t, extra);
  const texto = `${textoVisto(w, t, v.nivel, v.aponta, t.grupo)} ${v.nivel >= 1 || t.etapa >= 1 ? detalhe(w, t) : ''}`.trim();
  const como = ehElenco(id) ? COMO_CONTA[id] : pick(w, COMO_CONTA_OUTROS);
  const topic = `trama:pista:${w.day}`;
  const p: Pista = { dia: w.day, como: 'rede', de: id, texto, ...(v.aponta ? { aponta: v.aponta } : { grupo: t.grupo }), verdade: true };
  const rosa = id === 'rosalva';
  pedir(w, t, topic, p, {
    ...quemFala(w, id), urgent: false, title: ehElenco(id) && !CASTELO.includes(id) ? 'Um aviso de longe' : 'Uma coisa que vi à noite',
    text: rosa ? `${como} "${texto}"` : `"${como} ${texto}"`,
    options: [
      { label: 'Agradecer e pedir segredo', decree: g('trama:guardar'), mem: { label: 'Você ouviu o que eu vi à noite', weight: 2 } },
      { label: 'Pedir que fique de olho', decree: g('trama:olho'), mem: { label: 'Você confiou em mim para vigiar', weight: 3 } },
      { label: 'Dizer que é intriga de corredor', decree: g('trama:descartar'), mem: { label: 'Você disse que era intriga', weight: -3 } },
    ],
  }, add);
}

function pistaDosSegredos(w: World, t: Trama, id: string, add: Add) {
  const L = jeito(w, 'segredos');
  let s: string, aponta: string | undefined, verdade = true;
  if (L > 0) { aponta = t.etapa >= 1 ? t.lider : pick(w, t.cumplices!); s = SEGREDOS_TRAZ.bom; }
  else if (L === 0) { aponta = t.etapa >= 2 ? pick(w, t.cumplices!) : undefined; s = aponta ? SEGREDOS_TRAZ.bom : SEGREDOS_TRAZ.meio; }
  else { aponta = t.falso ?? pick(w, t.cumplices!); verdade = aponta !== t.falso; s = SEGREDOS_TRAZ.ruim; }
  const texto = `${preencher(w, t, s, aponta, t.grupo)} ${detalhe(w, t)}`;
  const topic = `trama:segredos:${w.day}`;
  pedir(w, t, topic, { dia: w.day, como: 'segredos', de: id, texto, ...(aponta ? { aponta } : { grupo: t.grupo }), verdade }, {
    ...quemFala(w, id), who: `${nomeCargo('segredos', femDe(w, id))}`, urgent: false, title: 'O relatório da noite',
    text: `"${texto}"`,
    options: [
      { label: 'Guardar o relatório', decree: g('trama:guardar'), mem: { label: 'Você leu o meu relatório', weight: 1 } },
      { label: 'Pedir que continue', decree: g('trama:olho'), mem: { label: 'Você confiou no meu trabalho', weight: 2 } },
      { label: 'Duvidar do relatório', decree: g('trama:descartar'), mem: { label: 'Você duvidou do meu relatório', weight: -3 } },
    ],
  }, add);
}

function cartaAnonima(w: World, t: Trama, add: Add) {
  const falsa = !!t.falso && !t.cartaFalsa && sorte(w) < CARTA_FALSA; // quem trama só arrisca uma carta falsa
  if (falsa) t.cartaFalsa = true;
  const aponta = falsa ? t.falso! : t.etapa >= 2 && sorte(w) < 0.5 ? t.lider : pick(w, t.cumplices!);
  const texto = preencher(w, t, novo(w, t, CARTA_ANONIMA), aponta, t.grupo);
  const topic = `trama:carta:${w.day}`;
  const seg = ocupa(w, 'segredos');
  pedir(w, t, topic, { dia: w.day, como: 'carta', texto, aponta, verdade: !falsa }, {
    who: 'Carta sem assinatura', face: 'espiao', letter: true, prov: 'valtheris', urgent: false, title: 'Uma carta sem assinatura',
    text: texto,
    options: [
      { label: 'Guardar a carta', decree: g('trama:guardar') },
      ...(seg && seg !== t.lider && !t.cumplices!.includes(seg) ? [{ label: 'Mostrar a letra ao Mestre dos Segredos', decree: g('trama:letra') }] : []),
      { label: 'Queimar a carta', decree: g('trama:descartar') },
    ],
  }, add);
}

/** Boato da cidade: entra na Crônica e nas pistas, sem rosto. Às vezes erra o grupo. */
function boato(w: World, t: Trama) {
  const outros = (Object.values(LIDERES) as GroupId[]).filter((x) => x !== t.grupo && w.groups[x]);
  const certo = sorte(w) < 0.6 || !outros.length;
  const grupo = certo ? t.grupo : pick(w, outros);
  const texto = preencher(w, t, novo(w, t, BOATO), undefined, grupo);
  registrarPista(w, { dia: w.day, como: 'boato', texto, grupo, verdade: certo });
  const f = fact(w, 'trama:boato', 'Boato na cidade', [{ label: `Falam ${doGrupo(grupo)}` }, { label: 'Boato: ninguém assina' }], { source: 'a cidade' });
  chron(w, { kind: 'politica', weight: 1, fact: f, title: 'O que a cidade cochicha', text: texto });
}

/** Um cúmplice que gosta do soberano fraqueja e vem confessar (uma vez por trama). */
function confissao(w: World, t: Trama, add: Add): boolean {
  if (t.confissao || t.revelada || t.etapa < 1) return false;
  const xs = (t.cumplices ?? []).filter((id) => (id === 'criado' ? t.etapa >= 2 && sorte(w) < CONFESSA_CRIADO : estimaNaTrama(w, id) >= CONFESSA && sorte(w) < CONFESSA_CHANCE));
  if (!xs.length) return false;
  const id = xs[0];
  t.confissao = true;
  t.ultimaPista = w.day;
  const topic = `trama:confissao:${w.day}`;
  const base = id === 'criado'
    ? { who: Cap(t.criado!.oficio) + ' do castelo', petitioner: t.criado!.nome, face: 'campones' as const, female: t.criado!.fem, prov: 'valtheris' as const }
    : quemFala(w, id);
  pedir(w, t, topic, { dia: w.day, como: 'confissao', de: id, texto: '', aponta: t.lider, verdade: true }, {
    ...base, urgent: false, target: id, title: 'Alguém quer falar a sós', text: `"${pick(w, CONFISSAO)}"`,
    options: [
      { label: 'Ouvir e perdoar', decree: g('trama:perdoar'), mem: { label: 'Você me ouviu e me perdoou', weight: PERDOADO } },
      { label: 'Ouvir e mandar prender depois', decree: g('trama:entregar'), mem: { label: 'Você ouviu e me mandou prender', weight: CUMPLICE_PRESO } },
      { label: 'Não querer ouvir', decree: g('trama:calar'), mem: { label: 'Você não quis ouvir', weight: -3 } },
    ],
  }, add);
  return true;
}

/** Guarda uma pista no que o soberano sabe (as cenas de fora também chamam). */
export function registrarPista(w: World, p: Pista) {
  const t = tramaAberta(w);
  if (!t) return;
  (t.pistas ??= []).push(p);
}
/** O soberano descobre quem lidera, com a pista que mostra como. */
function revelar(w: World, como: ComoPista, texto: string, de?: string) {
  const t = tramaAberta(w)!;
  t.revelada = true;
  registrarPista(w, { dia: w.day, como, texto, aponta: t.lider, verdade: true, ...(de ? { de } : {}) });
}

// ---------- as respostas às pistas (gestos) ----------
const pendente = (w: World, d: Dispatch) => { const t = tramaAberta(w); const p = t?.pendentes?.[d.topic ?? '']; if (t && p) delete t.pendentes![d.topic!]; return { t, p }; };
GESTURES['trama:guardar'] = { cost: 0, apply: (w, d) => { const { p } = pendente(w, d); if (p) registrarPista(w, p); } };
GESTURES['trama:olho'] = { cost: 0, apply: (w, d) => { const { t, p } = pendente(w, d); if (!t || !p) return; registrarPista(w, p); if (p.de) t.olho = p.de; } };
GESTURES['trama:descartar'] = { cost: 0, apply: (w, d) => { const { p } = pendente(w, d); if (p) registrarPista(w, { ...p, descartada: true }); } };
GESTURES['trama:letra'] = { cost: 0, apply: (w, d) => {
  const { t, p } = pendente(w, d);
  if (!t || !p) return;
  const seg = ocupa(w, 'segredos');
  const L = jeito(w, 'segredos');
  const acerta = L > 0 || (L === 0 && sorte(w) < 0.7) || (L < 0 && sorte(w) < 0.4);
  const diz = acerta ? p.verdade : !p.verdade;
  const nome = seg ? nomeDe(w, seg) : 'O Mestre dos Segredos';
  p.nota = diz ? `${nome} olhou a letra: "Quem escreveu sabe do que fala."` : `${nome} olhou a letra: "Isto foi escrito para enganar. Alguém quer ver ${quemNaTrama(w, p.aponta!)} na cela."`;
  registrarPista(w, p);
  chron(w, { kind: 'politica', weight: 1, title: 'A letra da carta', text: p.nota });
} };
GESTURES['trama:perdoar'] = { cost: 0, apply: (w, d) => {
  const { t } = pendente(w, d);
  if (!t) return;
  const id = d.target!;
  t.cumplices = t.cumplices!.filter((x) => x !== id);
  t.fraca = true;
  if (id !== 'criado' && !ehElenco(id)) lembrarConselheiro(w, id, 'trama-perdoado', 'Você me ouviu e me perdoou', PERDOADO);
  const nome = Cap(quemNaTrama(w, id));
  revelar(w, 'confissao', `${nome} contou tudo: quem chama as reuniões é ${quem(t.lider)}. Saiu da trama, e a trama ficou com um braço a menos.`, id);
  fact(w, 'trama', `Quem trama: ${quem(t.lider)}`, [{ label: `${nome} confessou e foi perdoad${femNaTrama(w, id) ? 'a' : 'o'}` }], { source: nomeNaTrama(w, id) });
  chron(w, { kind: 'politica', weight: 2, fact: w.factIndex.trama, title: 'Uma confissão', text: `${nome} pediu para falar a sós e contou tudo: quem chama as reuniões da meia-noite é ${quem(t.lider)}. Você perdoou. A trama perdeu um braço.` });
} };
GESTURES['trama:entregar'] = { cost: 0, apply: (w, d) => {
  const { t } = pendente(w, d);
  if (!t) return;
  const id = d.target!;
  t.cumplices = t.cumplices!.filter((x) => x !== id);
  t.fraca = true;
  (t.presos ??= []).push(id);
  if (id !== 'criado' && !ehElenco(id)) lembrarConselheiro(w, id, 'trama-preso', 'Você me ouviu e me mandou prender', CUMPLICE_PRESO);
  const gr = grupoDaPessoa(id);
  if (gr) groupMem(w, gr, 'trama-cumplice', `O soberano prendeu ${quemNaTrama(w, id)} depois de ouvir a confissão`, CUMPLICE_GRUPO);
  const nome = Cap(quemNaTrama(w, id));
  revelar(w, 'confissao', `${nome} contou tudo antes de ir para a cela: quem chama as reuniões é ${quem(t.lider)}.`, id);
  chron(w, { kind: 'politica', weight: 2, title: 'Uma confissão, e a cela', text: `${nome} contou tudo: quem chama as reuniões é ${quem(t.lider)}. Depois, a guarda levou ${femNaTrama(w, id) ? 'a confessora' : 'o confessor'} para a cela. A corte ouviu falar das duas coisas.` });
} };
GESTURES['trama:calar'] = { cost: 0, apply: (w, d) => {
  const { t } = pendente(w, d);
  if (!t) return;
  const id = d.target!;
  if (id !== 'criado' && !ehElenco(id)) lembrarConselheiro(w, id, 'trama-calado', 'Você não quis ouvir', -3);
  chron(w, { kind: 'politica', weight: 1, title: 'Uma porta fechada', text: `${Cap(quemNaTrama(w, id))} pediu para falar a sós, e você não quis ouvir. Saiu pálid${femNaTrama(w, id) ? 'a' : 'o'}, olhando para trás.` });
} };

// ---------- o que o soberano faz ----------
/** Quem o soberano pode suspeitar: todo mundo para quem uma pista guardada aponta (e o líder, se revelado). */
export function suspeitos(w: World): { id: string; pistas: number }[] {
  const t = tramaAberta(w);
  if (!t) return [];
  const n = new Map<string, number>();
  for (const p of t.pistas ?? []) if (p.aponta && !p.descartada && !(t.presos ?? []).includes(p.aponta)) n.set(p.aponta, (n.get(p.aponta) ?? 0) + 1);
  if (t.revelada && !n.has(t.lider)) n.set(t.lider, 1);
  return [...n.entries()].filter(([id]) => id === 'criado' ? !!t.criado : ehElenco(id) ? !gone(w, id) : true).map(([id, pistas]) => ({ id, pistas })).sort((a, b) => b.pistas - a.pistas);
}

/** O Pardal descobre quem lidera (chamado pela investigação da agenda, quando ela dá certo). */
export function investigarTrama(w: World): string {
  const t = tramaAberta(w)!;
  const texto = `O Pardal seguiu um criado até a porta certa: quem chama as reuniões é ${quem(t.lider)}.`;
  revelar(w, 'pardal', texto, 'pardal');
  fact(w, 'trama', `Quem trama: ${quem(t.lider)}`, [{ label: 'O Pardal seguiu quem saía das reuniões' }, { label: `Etapa: ${ETAPAS[t.etapa]}` }], { source: 'o Pardal' });
  return `${texto} Ainda dá tempo de agir.`;
}

/** Conversar a sós: com o líder revelado, ouvir a queixa desmonta a trama; um cúmplice que gosta do soberano abre o jogo. */
export function desmontarNaConversa(w: World, id: PersonId): string | null {
  const t = tramaAberta(w);
  if (!t) return null;
  if (!t.revelada && t.cumplices?.includes(id) && disposition(w, id) >= -3) {
    t.cumplices = t.cumplices.filter((x) => x !== id);
    t.fraca = true;
    revelar(w, 'confissao', `${Cap(quem(id))} abriu o jogo numa conversa a sós: quem chama as reuniões é ${quem(t.lider)}.`, id);
    lembrar(w, id, { id: 'trama-abriu', label: 'Você perguntou, e eu contei o que não devia', weight: 3 }, false);
    return ` No fim, ${quem(id)} baixou a voz: andou indo às reuniões da meia-noite, e não quer mais. Quem chama é ${quem(t.lider)}.`;
  }
  if (!t.revelada || t.lider !== id) return null;
  t.fim = { dia: w.day, como: 'desmontada' };
  const f = lembrar(w, id, { id: 'trama-poupado', label: 'Você ouviu a queixa em vez de mandar prender', weight: 6 }, false);
  frustrou(w, f);
  fechar(w, t);
  return ` Você não falou da trama. Perguntou o que pesava, e ouviu até o fim. Na manhã seguinte, as reuniões da meia-noite acabaram. ${Cap(quem(id))} sabe que você sabia, e fica devendo essa.`;
}

/** Mandar prender um suspeito. O que acontece depende de quem é, e só se sabe depois. */
export function prender(w: World, alvo?: string): { text: string } {
  const t = tramaAberta(w)!;
  const id = alvo ?? t.lider;
  const nome = quemNaTrama(w, id), fem = femNaTrama(w, id);
  (t.presos ??= []).push(id);
  if (id === t.lider) {
    t.fim = { dia: w.day, como: 'presa' };
    const f = lembrar(w, t.lider, { id: 'trama-preso', label: 'Você mandou a guarda me buscar', weight: PRENDER_ESTIMA }, false);
    groupMem(w, t.grupo, 'trama-preso', `O soberano prendeu ${quem(t.lider)}`, PRENDER_GRUPO, f);
    frustrou(w, f);
    fechar(w, t);
    const text = `A guarda buscou ${nome} antes do amanhecer. Na cela, ${fem ? 'ela' : 'ele'} não negou: as reuniões da meia-noite acabaram ali. A ${groupName(t.grupo)} não vai esquecer, mas as outras casas viram que a coroa não dorme.`;
    chron(w, { kind: 'politica', weight: 3, fact: f, title: 'Prisão ao amanhecer', text });
    return { text };
  }
  if (t.cumplices?.includes(id)) {
    t.cumplices = t.cumplices.filter((x) => x !== id);
    t.fraca = true;
    t.proxima += CUMPLICE_ATRASA;
    const f = lembrarNaTrama(w, id, 'trama-preso', 'Você mandou a guarda me buscar', CUMPLICE_PRESO);
    const gr = grupoDaPessoa(id);
    if (gr) groupMem(w, gr, 'trama-cumplice', `O soberano prendeu ${nome}`, CUMPLICE_GRUPO, f);
    revelar(w, 'confissao', `Na cela, ${nome} falou: quem chama as reuniões é ${quem(t.lider)}.`, id);
    const text = `A guarda buscou ${nome} antes do amanhecer. Na cela, ${fem ? 'ela' : 'ele'} durou uma noite: quem chama as reuniões é ${quem(t.lider)}. A trama perdeu um braço, mas ainda respira.`;
    chron(w, { kind: 'politica', weight: 3, fact: f, title: 'Uma prisão, e um nome', text });
    return { text };
  }
  // inocente: a trama ganhou o que queria
  const f = lembrarNaTrama(w, id, 'trama-inocente', 'Você me mandou para a cela sem culpa', INOCENTE_ESTIMA) ?? fact(w, 'trama:inocente', `${nomeNaTrama(w, id)} preso sem culpa`, [{ label: 'As pistas apontavam errado' }], { source: 'a guarda' });
  const gr = grupoDaPessoa(id);
  if (gr) groupMem(w, gr, 'trama-inocente', `O soberano prendeu ${nome} sem culpa`, INOCENTE_GRUPO, f);
  const armou = id === t.falso ? ' Alguém queria muito que isso acontecesse.' : '';
  const text = `A guarda buscou ${nome} antes do amanhecer. Na cela, ${fem ? 'ela' : 'ele'} jurou que não sabia de reunião nenhuma, e dois dias de perguntas mostraram que era verdade. Saiu pelo portão da frente, de cabeça erguida, e não vai esquecer.${armou} Nas noites seguintes, os passos no corredor continuaram.`;
  chron(w, { kind: 'politica', weight: 3, fact: f, title: 'Um inocente na cela', text });
  return { text };
}

/** Contar à corte, diante de todos, quem trama (o soberano escolhe a hora; Tales, 09/12/2026). Só se sabe depois se acertou. */
export function denunciar(w: World, alvo: string): { text: string } {
  const t = tramaAberta(w)!;
  const nome = quemNaTrama(w, alvo), fem = femNaTrama(w, alvo), Nome = Cap(nome);
  (t.presos ??= []).push(alvo);
  if (alvo === t.lider) {
    t.fim = { dia: w.day, como: 'exposta' };
    const f = lembrar(w, t.lider, { id: 'trama-exposta', label: 'Você me expôs diante da corte inteira', weight: EXPOSTO_ESTIMA }, false);
    groupMem(w, t.grupo, 'trama-exposta', `O soberano expôs ${quem(t.lider)} diante da corte`, EXPOSTO_GRUPO, f);
    frustrou(w, f);
    fechar(w, t);
    const text = `Diante da corte reunida, você disse em voz alta o que sabia: as reuniões da meia-noite, as datas, os nomes. ${Nome} ficou ${fem ? 'branca' : 'branco'} e não negou. Ninguém foi para a cela, mas a trama morreu ali: ninguém mais vai às reuniões de quem foi descoberto. A ${groupName(t.grupo)} saiu calada do salão.`;
    chron(w, { kind: 'politica', weight: 3, fact: f, title: 'A trama exposta diante da corte', text });
    return { text };
  }
  if (t.cumplices?.includes(alvo)) {
    t.cumplices = t.cumplices.filter((x) => x !== alvo);
    t.fraca = true;
    t.proxima += EXPOSTO_ATRASA;
    const f = lembrarNaTrama(w, alvo, 'trama-exposta', 'Você me expôs diante da corte inteira', EXPOSTO_ESTIMA);
    const gr = grupoDaPessoa(alvo);
    if (gr) groupMem(w, gr, 'trama-exposta', `O soberano expôs ${nome} diante da corte`, EXPOSTO_GRUPO / 2, f);
    const text = `Diante da corte reunida, você contou que ${nome} anda indo às reuniões da meia-noite. ${Nome} gaguejou, olhou para alguém no fundo do salão e saiu antes do fim. Não volta às reuniões. Quem chama ainda está solto, e agora sabe que você está perto.`;
    chron(w, { kind: 'politica', weight: 2, fact: f, title: 'Um nome dito em voz alta', text });
    return { text };
  }
  // inocente: a corte viu o soberano acusar sem prova
  const f = lembrarNaTrama(w, alvo, 'trama-acusado', 'Você me acusou diante da corte sem culpa nenhuma', INOCENTE_ESTIMA + 2) ?? fact(w, 'trama:inocente', `${nomeNaTrama(w, alvo)} acusad${fem ? 'a' : 'o'} sem culpa`, [{ label: 'As pistas apontavam errado' }], { source: 'a corte' });
  const gr = grupoDaPessoa(alvo);
  if (gr) groupMem(w, gr, 'trama-acusado', `O soberano acusou ${nome} sem prova`, INOCENTE_GRUPO, f);
  for (const g of Object.values(w.groups)) if (g.id.startsWith('casa:') && g.present && g.id !== t.grupo) groupMem(w, g.id, 'trama-acusou', 'O soberano acusa sem prova', ACUSOU_CASAS, f);
  const armou = alvo === t.falso ? ' Alguém no fundo do salão quase sorriu.' : '';
  const text = `Diante da corte reunida, você acusou ${nome} de tramar. ${Nome} pediu que mostrassem uma prova, uma só. Ninguém mostrou. A corte cochicha agora sobre um soberano que acusa sem prova.${armou} E nas noites seguintes, os passos no corredor continuaram.`;
  chron(w, { kind: 'politica', weight: 3, fact: f, title: 'Uma acusação sem prova', text });
  return { text };
}

/** O troco de frustrar uma trama: as casas presentes respeitam um soberano que não dorme. */
function frustrou(w: World, f: string) {
  for (const gr of Object.values(w.groups)) if (gr.id.startsWith('casa:') && gr.present && gr.id !== w.trama!.grupo) groupMem(w, gr.id, 'trama-frustrada', 'O soberano frustrou uma trama', FRUSTROU, f);
}
/** A trama acabou: entra no registro da partida (o par líder + objetivo não volta). */
function fechar(w: World, t: Trama) {
  (w.tramasFeitas ??= []).push({ lider: t.lider, tipo: t.tipo ?? 'cofre', dia: w.day, como: t.fim!.como });
  t.pendentes = {};
  delete t.olho;
}

// ---------- o estouro: um revés que se conserta, nunca a morte ----------
function estourar(w: World, t: Trama) {
  t.fim = { dia: w.day, como: 'estourou' };
  const tipo = t.tipo ?? 'cofre', meio = t.fraca ? 0.5 : 1;
  const P = PEOPLE_DATA[t.lider], nome = Cap(quem(t.lider));
  const fs: { label: string; amount?: number }[] = [];
  let text = '';
  if (tipo === 'cofre') {
    const tira = Math.round(Math.min(ESTOURO_COFRE * desvioDaTrama(w) * meio, Math.max(0, w.treasury.coin)));
    w.treasury.coin -= tira;
    fs.push({ label: `${tira.toLocaleString('pt-BR')} coroas desviadas do cofre`, amount: -tira }, { label: `A nobreza de ${PROV_DATA[P.prov].name} vira as costas`, amount: ESTOURO_GRUPO * meio });
    remember(w.provinces[P.prov].grievances, { id: 'trama', label: `${nome} venceu o soberano`, weight: ESTOURO_GRUPO * meio, decay: 0.15, strata: ['nobreza', 'mercadores'] });
    text = `${nome} agiu: desviou ${tira.toLocaleString('pt-BR')} coroas do cofre e convenceu a nobreza de ${PROV_DATA[P.prov].name} de que a coroa é fraca.`;
  } else if (tipo === 'cargo') {
    const c = t.cargo!, atual = ocupa(w, c);
    if (atual && atual !== t.lider) {
      const st = cargos(w);
      delete st.ocup[c]; delete st.desde[c]; (st.vago ??= {})[c] = { dia: w.day, quem: atual };
      st.estreou = st.estreou.filter((x) => x !== c);
      lembrarNaTrama(w, atual, 'trama-cargo', 'Me tiraram do cargo com mentiras, e a coroa não viu', -4);
      fs.push({ label: `${nomeDe(w, atual)} deixou o cargo de ${nomeCargo(c, femDe(w, atual)).toLowerCase()}, envergonhad${femDe(w, atual) ? 'a' : 'o'}` });
      text = `${nome} agiu: espalhou pela corte uma história velha e meio inventada sobre ${quemDe(w, atual)}, que deixou o cargo de ${nomeCargo(c, femDe(w, atual)).toLowerCase()} na mesma semana. O cargo está vago. Quem senta ali agora é escolha sua.`;
    } else {
      text = `${nome} agiu para ficar com a cadeira de ${CARGO_DATA[c].m.toLowerCase()}, e descobriu que não tinha de quem tirar. Ficou só o barulho, e a corte reparou que a coroa não viu chegar.`;
    }
    fs.push({ label: `${groupName(t.grupo)} acha que manda no Conselho`, amount: 3 * meio });
    groupMem(w, t.grupo, 'trama-cargo', `${nome} derrubou quem queria no Conselho`, 3 * meio);
  } else if (tipo === 'rival') {
    const d = ESTOURO_RIVAL * meio;
    w.karsk.pressure = clamp((w.karsk.pressure ?? 0.3) + d, 0, 1);
    fs.push({ label: `Pressão de ${rivalOf(w).name}`, amount: Math.round(d * 100) });
    text = `${nome} agiu: cópias dos mapas da sala de guerra atravessaram a fronteira. ${rivalOf(w).name} agora sabe onde a guarda é fina, e fala mais grosso. Dá para mudar as guarnições de lugar, com tempo.`;
  } else if (tipo === 'panfleto') {
    groupMem(w, 'povo:valtheris', 'trama-panfleto', 'Os panfletos contra o soberano', ESTOURO_POVO * meio);
    remember(w.provinces.valtheris.grievances, { id: 'trama-panfleto', label: 'Panfletos dizem que o soberano é um impostor', weight: ESTOURO_POVO * meio, decay: 0.2, strata: ['artesaos', 'mercadores', 'camponeses'] });
    fs.push({ label: 'O povo da capital leu os panfletos', amount: ESTOURO_POVO * meio });
    text = `${nome} agiu: numa manhã, Valtheris acordou com panfletos em todas as portas. Dizem que o soberano é um impostor que Teodoro escolheu bêbado. É mentira, e mentira bem impressa. A capital vai precisar ver o soberano de perto para esquecer.`;
  } else {
    const dias = Math.max(3, Math.round(CAMA_DIAS * fatorMedico(w) * (t.fraca ? 0.6 : 1) * (jeito(w, 'medico') > 0 ? 0.4 : 1)));
    t.cama = w.day + dias;
    fs.push({ label: `Erva-de-sono no vinho: ${dias} dias de cama` });
    text = `${nome} agiu: na ceia, o vinho tinha erva-de-sono. O soberano dormiu à mesa e acordou com febre. ${ocupa(w, 'medico') ? `${Cap(quemDe(w, ocupa(w, 'medico')!))} diz que não é grave` : 'O médico da cidade diz que não é grave'}: ${dias} dias de cama, sem tardes, enquanto a corte faz o que quer. Ninguém morreu, e a corte ficou sabendo de quem tentou.`;
  }
  fs.push({ label: `${groupName(t.grupo)} perdeu o respeito pela coroa`, amount: ESTOURO_GRUPO * meio });
  const f = fact(w, 'trama:fim', `${ESTOURO_TITULO[tipo]}: a trama de ${quem(t.lider)}`, fs, { source: 'a corte' });
  groupMem(w, t.grupo, 'trama', `A trama de ${quem(t.lider)} deu certo`, ESTOURO_GRUPO * meio, f);
  t.revelada = true;
  fechar(w, t);
  chron(w, { kind: 'politica', weight: 3, fact: f, title: ESTOURO_TITULO[tipo], text: `${text}${t.fraca ? ' Saiu pela metade: faltou gente na hora.' : ''} Dá para reconquistar, com tempo e com gestos.` });
}

/** Uma linha curta para a agenda: só que algo se trama (o resto está no Salão). */
export function pista(w: World): string | null {
  const t = tramaAberta(w);
  if (!t) return deCama(w) ? 'Você está de cama por causa da ceia. As tardes voltam quando a febre passar.' : null;
  return t.revelada ? `${Cap(quem(t.lider))} trama contra você. As pistas estão no Salão.` : `${ARES[t.etapa]} As pistas estão no Salão.`;
}
