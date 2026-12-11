// Reação na hora (PROPOSTA de 02/12/2026). Quando o soberano responde uma audiência, a pessoa reage ali mesmo:
// o tom sai do peso da lembrança que ela guardou, a fala vem da voz dela (ou de falas gerais, para quem não tem voz
// própria), e a tela mostra a estima de antes e de depois e quem mais ficou sabendo.
// Não sorteia nada: a fala é escolhida por um hash do pedido e do dia, para não mexer no RNG do mundo.
// Genérico de propósito: qualquer personagem (do elenco, sem nome ou criado durante a partida) reage pelo mesmo caminho,
// chamando `reagir()` com nome, papel, rosto e peso.
import { PEOPLE_DATA } from '../../data/elenco';
import { REACAO_GERAL, REACOES } from '../../data/reacoes';
import type { TomReacao } from '../../data/reacoes';
import { PROV_DATA } from '../../data/eldoria';
import type { Dispatch, PersonId, World } from '../types';
import { disposition, quem } from './elenco';
import { textoDe } from './conversas';
import { groupName } from './politics';
import { cargoDe, nomeCargo, papelDe } from './cargos';
import { estima as estimaForasteiro, forasteiro, oficioNome, texto } from './forasteiros';
import { REACAO_FORASTEIRO } from '../../data/forasteiros';
import { linhaDoAparte } from './apartes';

export type { TomReacao };

/** O que a tela mostra logo depois de uma resposta. Fica no mundo (é JSON) até a próxima ação. */
export interface Reacao {
  day: number;
  dispatch?: string;
  nome: string;
  papel: string;
  face: Dispatch['face'];
  female?: boolean;
  age?: number;
  person?: string; // id de quem reagiu, se tem nome (do elenco ou criado na partida)
  tom: TomReacao;
  fala: string;
  gesto?: string;
  /** Estima de quem tem nome: antes, depois e como ficou, em palavras. */
  estima?: { antes: number; depois: number; rotulo: string };
  soube?: string[]; // quem mais ficou sabendo (com artigo: "a Tia Brásia")
  grupo?: string; // o grupo que escuta, numa frase
  ordem?: string; // quando a resposta foi um decreto: quando ele chega
  outros?: string[]; // o que mais aconteceu junto (quem saiu do cargo, o que a corte achou)
}

/** Resposta registrada por `onAnswer`, esperando o fim do decreto para virar reação. */
export interface RespostaPendente { day: number; dispatch: string; kind: string; peso: number | null; antes: number }

// Limites do tom, pelo peso da lembrança (PROPOSTA).
const ENCANTA = 5; // atender um pedido caro e querido (peso 5 ou 6)
const AGRADA = 1;
const MAGOA = -2; // pedir paciência já magoa
const ENFURECE = -5; // dispensar sem ouvir
const VIRADA = -2; // estava ressentido até aqui e foi bem tratado: sai surpreso

export function tomDe(peso: number, antes = 0): TomReacao {
  if (peso >= 3 && antes <= VIRADA) return 'surpreso';
  if (peso >= ENCANTA) return 'encantado';
  if (peso >= AGRADA) return 'grato';
  if (peso <= ENFURECE) return 'furioso';
  if (peso <= MAGOA) return 'magoado';
  return 'contido';
}

/** A estima em palavras (PROPOSTA). Mesma escala da disposição do elenco. */
export function rotuloEstima(d: number, female = false): string {
  const a = (m: string) => (female ? m.replace(/o$/, 'a') : m);
  if (d >= 14) return 'Leal';
  if (d >= 6) return a('Grato');
  if (d >= 2) return a('Simpático');
  if (d > -2) return 'Sem opinião';
  if (d > -6) return a('Desconfiado');
  if (d > -14) return a('Ressentido');
  return a('Inimigo');
}

/** "o Exército", "a Casa Rhovar", "o povo de Veyra": o grupo como se diz no começo de uma frase. */
function comArtigo(g: string) {
  const n = groupName(g);
  const art = g.startsWith('casa:') || g === 'igreja' || g === 'liga' ? 'A' : 'O';
  return `${art} ${g.startsWith('povo:') ? n.charAt(0).toLowerCase() + n.slice(1) : n}`;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const pick = <T>(xs: T[], key: string): T => xs[hash(key) % xs.length];
/** Escolhe uma fala sem sortear (hash da chave): serve a quem monta reações fora deste arquivo. */
export const escolha = pick;

/** "Obrigado" na boca de uma mulher vira "Obrigada" (a concordância é de quem fala). */
export const naVozDe = (s: string, female?: boolean) => (female ? s.replace(/\bObrigado\b/g, 'Obrigada').replace(/\bobrigado\b/g, 'obrigada') : s);

/** Separa o gesto do começo da fala: "(abaixa os olhos) Eu não disse nada." */
export function falaEGesto(s: string): { fala: string; gesto?: string } {
  const m = /^\(([^)]+)\)\s*(.*)$/.exec(s);
  return m ? { fala: m[2] || '…', gesto: m[1].charAt(0).toUpperCase() + m[1].slice(1) + '.' } : { fala: s };
}

/** Quando um decreto assinado hoje chega ao destino, numa frase (ou nada, se não tem caminho a fazer). */
export function quandoChega(w: World, ok: (decree: World['orders'][number]['decree']) => boolean): string | undefined {
  const o = [...w.orders].reverse().find((x) => x.issued === w.day && !x.done && ok(x.decree));
  if (!o) return undefined;
  const dias = o.arrives - w.day;
  return `O decreto chega ao destino ${dias <= 0 ? 'hoje' : dias === 1 ? 'amanhã' : `em ${dias} dias`}.`;
}

export interface QuemReage {
  nome: string;
  papel: string;
  face: Dispatch['face'];
  female?: boolean;
  age?: number;
  person?: string;
  /** Falas próprias, se tiver (personagens criados na partida podem trazer as suas). */
  falas?: { boa: string[]; ma: string[] };
  /** Quantas vezes já foi recebido: gira as falas próprias para não repetir a última. */
  vez?: number;
}

/** Monta a reação de qualquer personagem. `chave` muda a fala escolhida (use o id do pedido). */
export function reagir(w: World, q: QuemReage, peso: number, chave: string, extra: Partial<Reacao> = {}): Reacao {
  const antes = extra.estima?.antes ?? 0;
  const tom = tomDe(peso, antes);
  const k = `${chave}:${w.day}`;
  const proprias = q.falas && (tom === 'encantado' || tom === 'grato' ? q.falas.boa : tom === 'magoado' || tom === 'furioso' ? q.falas.ma : null);
  const fala = proprias?.length ? (q.vez !== undefined ? proprias[q.vez % proprias.length] : pick(proprias, k)) : pick(REACAO_GERAL[tom].fala, k);
  // quem tem voz própria não precisa de gesto; quem fala as frases gerais ganha um, para não parecer qualquer um
  const gesto = proprias?.length ? undefined : pick(REACAO_GERAL[tom].gesto, k + ':g');
  // "(abaixa os olhos) Eu não disse nada." — o que está entre parênteses é gesto, não fala
  const m = /^\(([^)]+)\)\s*(.*)$/.exec(fala);
  const r: Reacao = { day: w.day, nome: q.nome, papel: q.papel, face: q.face, tom, fala: textoDe(w, m ? m[2] : fala), ...extra };
  if (m) r.gesto = m[1].charAt(0).toUpperCase() + m[1].slice(1) + '.';
  else if (gesto) r.gesto = gesto;
  if (q.female !== undefined) r.female = q.female;
  if (q.age !== undefined) r.age = q.age;
  if (q.person) r.person = q.person;
  return r;
}

const cargoAgora = (w: World, id: string, fem: boolean) => { const c = w.cargos ? cargoDe(w, id) : undefined; return c ? nomeCargo(c, fem) : undefined; };
/** O forasteiro dono do pedido, se for um (quem chegou à corte nesta partida). O Pardal contando o segredo não conta. */
function forasteiroDo(w: World, d: Dispatch) {
  if (d.person || !d.target || !d.topic?.startsWith('forasteiro:')) return undefined;
  return forasteiro(w, d.target);
}
/** A estima de quem tem nome antes da resposta, para quem não está no elenco (hoje, os forasteiros). */
export function estimaDoAlvo(w: World, d: Dispatch): number | undefined {
  const f = forasteiroDo(w, d);
  return f ? estimaForasteiro(f) : undefined;
}

/** Quem reage a um pedido: a pessoa do elenco, o forasteiro ou o papel de quem falou. */
function quemDoPedido(w: World, d: Dispatch): QuemReage {
  if (d.person && PEOPLE_DATA[d.person]) {
    const P = PEOPLE_DATA[d.person];
    return { nome: P.name, papel: papelDe(w, P.id), face: P.face, female: P.female, age: P.age, person: P.id, falas: REACOES[P.id], vez: w.people?.[P.id]?.met ?? 0 };
  }
  const f = forasteiroDo(w, d);
  if (f) {
    const of = oficioNome(f);
    const falas = { boa: REACAO_FORASTEIRO.boa.map((x) => naVozDe(texto(w, f, x), f.fem)), ma: REACAO_FORASTEIRO.ma.map((x) => naVozDe(texto(w, f, x), f.fem)) };
    return { nome: f.nome, papel: cargoAgora(w, f.id, f.fem) ?? of.charAt(0).toUpperCase() + of.slice(1), face: d.face, female: f.fem, person: f.id, falas, vez: f.mem.length + f.mania }; // a mania gira o ponto de partida: cada um chega com uma fala
  }
  const prov = d.prov ? PROV_DATA[d.prov].name : '';
  return { nome: d.petitioner ?? d.who, papel: d.petitioner ? d.who : prov && !d.who.includes(prov) ? prov : '', face: d.face, ...(d.female !== undefined ? { female: d.female } : {}) };
}

/** Humor de quem pediu antes da resposta (para o rosto e a estima). */
export function humorAntes(w: World, d: Dispatch): number {
  if (d.person && w.people?.[d.person]) return disposition(w, d.person);
  return 0;
}

/** Fecha a resposta registrada: vira a reação que a tela mostra. Chamado no fim de `issue`. */
export function fecharReacao(w: World, antesAlvo?: number) {
  const p = w.resposta;
  delete w.resposta;
  if (!p) return;
  const d = w.dispatches.find((x) => x.id === p.dispatch);
  if (!d) return;
  const q = quemDoPedido(w, d);
  const extra: Partial<Reacao> = { dispatch: d.id };
  let peso = p.peso ?? 0;
  if (d.person && w.people?.[d.person]) {
    const id = d.person as PersonId;
    const depois = disposition(w, id);
    if (p.peso === null) peso = depois - p.antes; // gesto: vale o que mudou de fato
    extra.estima = { antes: p.antes, depois, rotulo: rotuloEstima(depois, PEOPLE_DATA[id].female) };
    const links = PEOPLE_DATA[id].links.filter((l) => w.people[l]);
    if (links.length && Math.abs(peso) >= 1) extra.soube = links.map((l) => quem(l));
    const g = PEOPLE_DATA[id].group;
    if (g && w.groups[g] && Math.abs(peso) >= 2) extra.grupo = `${comArtigo(g)} vai ouvir falar ${peso > 0 ? 'bem' : 'mal'} de você.`;
  } else if (antesAlvo !== undefined && forasteiroDo(w, d)) {
    const f = forasteiroDo(w, d)!;
    const depois = estimaForasteiro(f);
    if (p.peso === null) peso = depois - antesAlvo;
    extra.estima = { antes: antesAlvo, depois, rotulo: rotuloEstima(depois, f.fem) };
    if (f.estado === 'partiu' || f.estado === 'recusado') extra.outros = [texto(w, f, f.estado === 'recusado' ? '{curto} pega a estrada para fora de Valtheris.' : '{curto} não fica mais na corte.')];
  } else if (d.group && w.groups[d.group]) {
    if (Math.abs(peso) >= 1) extra.grupo = peso > 0 ? `${comArtigo(d.group)} vai lembrar que você atendeu.` : `${comArtigo(d.group)} vai lembrar disso.`;
  } else if (d.prov && Math.abs(peso) >= 2) {
    extra.grupo = peso > 0 ? `Em ${PROV_DATA[d.prov].name}, vão contar que você ouviu.` : `Em ${PROV_DATA[d.prov].name}, vão contar que você não quis ouvir.`;
  }
  // quem da corte assistia ao acontecimento e o que achou (src/engine/systems/apartes.ts)
  const viu = linhaDoAparte(d);
  if (viu) extra.outros = [...(extra.outros ?? []), viu];
  // quando a resposta foi um decreto com caminho a fazer: quando chega
  const ordem = quandoChega(w, (dec) => d.options.some((op) => JSON.stringify(op.decree) === JSON.stringify(dec)));
  if (ordem) extra.ordem = ordem;
  w.reacao = reagir(w, q, peso, d.id, extra);
}
