// Cargos do Conselho Real e da casa do rei: o soberano escolhe quem serve e troca quando quiser
// (pedido do Tales, 03/12/2026: "controle total sobre o castelo, quem está no conselho e mudar caso queira").
// Os 8 cargos do Conselho são CONFIRMADOS como ponto de partida (Memória Mestra 10.2); o resto é PROPOSTA.
//
// Regras:
// - Cada cargo tem no máximo uma pessoa; cada pessoa, no máximo um cargo. Pode ficar vago.
// - Candidatos: o elenco (menos quem foi embora), os forasteiros acolhidos e gente nova que pede para servir.
// - Quem entra fica grato; quem sai guarda rancor (sem punição pesada: a lembrança esquece com o tempo).
//   O grupo de quem entra gosta; o de quem sai, não. Gente de baixo no Conselho incomoda as casas e agrada o povo.
// - Quem está ressentido demais recusa. O duque de Rhovan não aceita cargo enquanto a casa dele não vier à corte.
// - O jeito da pessoa para o cargo (escondido: o jogador só ouve o que a corte diz) mexe todo mês num número do mundo,
//   sempre com Fio. Quem ocupa o cargo no começo dá conta: a partida começa igual a antes.
// - Quem fala no Conselho, nas decisões grandes, são os ocupantes dos cargos (src/engine/systems/conselho.ts).
// Sorteio da gente nova em fluxo próprio: não mexe no clima, no rival nem no narrador.
import { APTIDAO, APTIDAO_OFICIO, CARGOS, CARGOS_INICIAIS, CARGO_DATA, COMO_DIZEM, FALA_NOMEADO, FALA_RECUSA, FALA_TIRADO, FALA_VOLTA, ORIGENS_NOVOS, PERFIS_NOVOS, type CargoId } from '../../data/cargos';
import { PEOPLE_DATA } from '../../data/elenco';
import { PRENOMES_F, PRENOMES_M, APELIDOS } from '../../data/eventos';
import { chron, clamp, fact, remember } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import type { Dispatch, GroupId, PersonId, World } from '../types';
import { PEOPLE } from '../types';
import { disposition, gone, lembrar, quem } from './elenco';
import { estima, forasteiro, forasteiros, oficioDe, oficioNome } from './forasteiros';
import { reagir, rotuloEstima } from './reacao';
import { rivalOf } from './karsk';

export type { CargoId };
export { CARGOS, CARGO_DATA };

// ---------- calibração (todas PROPOSTA) ----------
const NOMEADO = 6; // estima de quem recebe um cargo
const TIRADO = -6; // de quem perde (esquece 10% por mês, como toda lembrança)
const TIRADO_DOI = -9; // de quem tinha medo justamente disso (o tesoureiro que quer manter o cargo, a cozinheira, a Dama trocada por gente de baixo)
const RECUSA = -8; // estima a partir da qual a pessoa recusa
const GRUPO_ENTRA = 2; // o grupo de quem entra no Conselho
const GRUPO_SAI = -2; // o grupo de quem sai
const PLEBEU_CASAS = -1; // cada casa presente, quando gente de baixo entra no Conselho
const PLEBEU_POVO = 1; // o povo da capital, no mesmo caso
const MEM_DECAY = 0.1; // esquecimento das lembranças dos grupos
const QUANTOS_NOVOS = 5;
// efeito mensal de quem leva jeito (+1) ou está fora do lugar (-1); quem dá conta não muda nada
const EFEITO = {
  casas: 0.4, // primeiro-ministro: lembrança das casas presentes (com esquecimento de 10%, chega a ~4)
  ordem: 0.4, // confessor: lembrança da Ordem
  tribunais: 0.3, // mestre das leis: humor do povo de cada província
  portao: 0.3, // cozinha: lembrança do povo da capital
  rival: 0.008, // chanceler: pressão do rival por mês
  cofre: 1200, // tesoureiro: coroas por mês
  casa: 600, // mordomo: coroas por mês
  moral: 0.015, // marechal: moral de cada guarnição por mês
  celeiro: 1000, // intendente: sacas por mês no celeiro real
};

/** Gente nova que pede para servir: existe só nesta partida. */
export interface Novo { id: string; nome: string; fem: boolean; perfil: number; de: string; idade: number; mem: { id: string; day: number; label: string; weight: number }[] }

export interface CargosState {
  ocup: Partial<Record<CargoId, string>>; // id da pessoa (elenco, forasteiro "fo1" ou gente nova "nv1")
  desde: Partial<Record<CargoId, number>>; // dia da nomeação (sem valor: desde o começo)
  estreou: CargoId[]; // cargos cujo primeiro mês já foi contado
  ex: Record<string, CargoId>; // o último cargo que cada pessoa perdeu
  vago?: Partial<Record<CargoId, { dia: number; quem: string }>>; // quando e por quem o cargo ficou vago (sem valor: desde Teodoro)
  novos: Novo[];
}

function rngCargos(w: World): RngState {
  if (!w.rngCargos) w.rngCargos = seedRng((w.seed ^ 0x3c4a7f15) >>> 0);
  return w.rngCargos;
}

/** O estado dos cargos, criado na primeira vez (saves antigos também). */
export function cargos(w: World): CargosState {
  if (w.cargos) return w.cargos;
  const ocup: Partial<Record<CargoId, string>> = {};
  for (const [c, p] of Object.entries(CARGOS_INICIAIS) as [CargoId, PersonId][]) if (!gone(w, p)) ocup[c] = p;
  const r = rngCargos(w);
  const perfis = PERFIS_NOVOS.map((_, i) => i).filter((i) => !CARGOS_INICIAIS[PERFIS_NOVOS[i].cargo]);
  const novos: Novo[] = [];
  const nomes = new Set<string>();
  for (let k = 0; k < QUANTOS_NOVOS && perfis.length; k++) {
    const perfil = perfis.splice(Math.floor(rand(r) * perfis.length), 1)[0];
    const fem = rand(r) < 0.5;
    let nome = '';
    for (let t = 0; t < 30 && (!nome || nomes.has(nome)); t++) nome = `${pickR(r, fem ? PRENOMES_F : PRENOMES_M)} ${pickR(r, APELIDOS)}`;
    nomes.add(nome);
    novos.push({ id: `nv${k + 1}`, nome, fem, perfil, de: pickR(r, ORIGENS_NOVOS), idade: 28 + Math.floor(rand(r) * 30), mem: [] });
  }
  w.cargos = { ocup, desde: {}, estreou: [], ex: {}, novos };
  return w.cargos;
}
const pickR = <T>(r: RngState, xs: readonly T[]) => xs[Math.floor(rand(r) * xs.length)];

// ---------- quem é quem (elenco, forasteiro ou gente nova) ----------
const ehElenco = (id: string): id is PersonId => (PEOPLE as readonly string[]).includes(id);
const novo = (w: World, id: string) => cargos(w).novos.find((n) => n.id === id);
const perfilDe = (n: Novo) => PERFIS_NOVOS[n.perfil];

export function nomeDe(w: World, id: string): string {
  if (ehElenco(id)) return PEOPLE_DATA[id].name;
  return (id.startsWith('fo') ? forasteiro(w, id)?.nome : novo(w, id)?.nome) ?? id;
}
/** Como se diz numa frase: "a Tia Brásia", "o Pardal", "Joana da Ponte". */
export function quemDe(w: World, id: string): string { return ehElenco(id) ? quem(id) : nomeDe(w, id); }
/** Nome curto para uma linha apertada: "Otaviano", "Dama Ysolène", "Joana". */
export function curtoDe(w: World, id: string): string {
  const n = nomeDe(w, id).split(' ');
  return /^(Dama|Madre|Tia|Duque)$/.test(n[0]) ? n.slice(0, 2).join(' ') : n[0];
}
export function femDe(w: World, id: string): boolean {
  if (ehElenco(id)) return PEOPLE_DATA[id].female;
  return (id.startsWith('fo') ? forasteiro(w, id)?.fem : novo(w, id)?.fem) ?? false;
}
export function faceDe(w: World, id: string): Dispatch['face'] {
  if (ehElenco(id)) return PEOPLE_DATA[id].face;
  if (id.startsWith('fo')) { const f = forasteiro(w, id); return f ? oficioDe(f).face as Dispatch['face'] : 'campones'; }
  const n = novo(w, id);
  return n ? perfilDe(n).face : 'campones';
}
export function idadeDe(w: World, id: string): number | undefined {
  if (ehElenco(id)) return PEOPLE_DATA[id].age;
  return id.startsWith('nv') ? novo(w, id)?.idade : undefined;
}
export function estimaDe(w: World, id: string): number {
  if (ehElenco(id)) return w.people[id] ? disposition(w, id) : 0;
  if (id.startsWith('fo')) { const f = forasteiro(w, id); return f ? estima(f) : 0; }
  return (novo(w, id)?.mem ?? []).reduce((a, m) => a + m.weight, 0);
}
/** Conselho seguido ou não: só a pessoa guarda (quem a conhece não fica sabendo). */
export function lembrarConselheiro(w: World, id: string, memId: string, label: string, weight: number) { lembrarDe(w, id, memId, label, weight, false); }
/** Guarda uma lembrança em qualquer pessoa com nome. Retorna o Fio, quando há. */
function lembrarDe(w: World, id: string, memId: string, label: string, weight: number, spread = true): string | undefined {
  if (ehElenco(id)) return lembrar(w, id, { id: memId, label, weight }, spread);
  const mem = id.startsWith('fo') ? forasteiro(w, id)?.mem : novo(w, id)?.mem;
  if (!mem) return undefined;
  const same = mem.find((m) => m.id === memId);
  if (same) { same.weight = clamp(same.weight + weight, -20, 20); same.day = w.day; same.label = label; } else mem.push({ id: memId, day: w.day, label, weight });
  if (mem.length > 12) mem.splice(0, mem.length - 12);
  return undefined;
}
/** Quem pode receber um cargo agora. */
export function disponivel(w: World, id: string): boolean {
  if (ehElenco(id)) return !!w.people[id] && !gone(w, id);
  if (id.startsWith('fo')) return forasteiro(w, id)?.estado === 'corte';
  return !!novo(w, id);
}
/** Gente de baixo (a rede, os indicados plebeus, os forasteiros sem sangue nobre). */
function plebeu(w: World, id: string): boolean {
  if (ehElenco(id)) return !!PEOPLE_DATA[id].rede;
  if (id.startsWith('fo')) return forasteiro(w, id)?.oficio !== 'fidalgo';
  const n = novo(w, id);
  return !!n && perfilDe(n).plebeu;
}
const grupoDe = (id: string): GroupId | undefined => (ehElenco(id) ? PEOPLE_DATA[id].group : undefined);

/** Quem a pessoa é, numa linha (para a lista de candidatos). */
export function quemE(w: World, id: string): string {
  if (ehElenco(id)) return papelDe(w, id);
  if (id.startsWith('fo')) { const f = forasteiro(w, id)!; const o = oficioNome(f); return `${o.charAt(0).toUpperCase()}${o.slice(1)}, forasteir${f.fem ? 'a' : 'o'} acolhid${f.fem ? 'a' : 'o'}`; }
  const n = novo(w, id)!, p = perfilDe(n);
  return `${(n.fem ? p.f : p.m).replace(/^./, (c) => c.toUpperCase())}. ${p.quem}`;
}

// ---------- cargos ----------
export const nomeCargo = (c: CargoId, fem: boolean) => (fem ? CARGO_DATA[c].f : CARGO_DATA[c].m);
const minusc = (s: string) => s.toLowerCase(); // nome de cargo no meio da frase: "mestre dos segredos"
export function ocupante(w: World, c: CargoId): string | undefined { return cargos(w).ocup[c]; }
export function cargoDe(w: World, id: string): CargoId | undefined {
  const o = cargos(w).ocup;
  return CARGOS.find((c) => o[c] === id);
}
/** Papel de uma pessoa do elenco agora: o cargo que ocupa, o que perdeu, ou o lugar dela no mundo. */
export function papelDe(w: World, id: PersonId): string {
  const P = PEOPLE_DATA[id];
  if (!w.cargos) return P.role;
  const c = cargoDe(w, id);
  if (c) return CARGOS_INICIAIS[c] === id && w.cargos.desde[c] === undefined ? P.role : nomeCargo(c, P.female);
  const ex = w.cargos.ex[id];
  return ex ? `Foi ${minusc(nomeCargo(ex, P.female))}` : P.role;
}

/** Jeito da pessoa para o cargo: 2 nasceu para isso, 1 dá conta, 0 fora do lugar. */
export function aptidao(w: World, id: string, c: CargoId): 0 | 1 | 2 {
  if (ehElenco(id)) return APTIDAO[id][c] ?? 1;
  if (id.startsWith('fo')) { const f = forasteiro(w, id); return (f && APTIDAO_OFICIO[f.oficio]?.[c]) ?? 1; }
  const n = novo(w, id);
  if (!n) return 1;
  const p = perfilDe(n);
  if (p.cargo === c) return 2;
  if ((c === 'medico' || c === 'confessor') && p.face !== 'clerigo' && p.cargo !== 'medico') return 0;
  return 1;
}
/** O que muda no mês: +1 quem leva jeito, -1 quem está fora do lugar, 0 quem dá conta ou cargo vago. */
export function nivel(w: World, c: CargoId): -1 | 0 | 1 {
  const id = ocupante(w, c);
  return id ? (aptidao(w, id, c) - 1) as -1 | 0 | 1 : 0;
}
/** O que a corte diz da pessoa para o cargo, sem número. */
export function comoDizem(w: World, id: string, c: CargoId): string {
  const a = aptidao(w, id, c);
  const xs = COMO_DIZEM[a];
  let h = 0;
  for (const ch of `${id}:${c}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return xs[h % xs.length];
}

export interface Candidato { id: string; nome: string; quem: string; fem: boolean; face: Dispatch['face']; idade?: number; estima: number; humor: string; dizem: string; cargo?: CargoId; tipo: 'elenco' | 'forasteiro' | 'novo' }
/** Quem pode ocupar o cargo: elenco, forasteiros acolhidos e gente nova. O ocupante atual fica de fora. */
export function candidatos(w: World, c: CargoId): Candidato[] {
  const atual = ocupante(w, c);
  const ids = [...PEOPLE, ...forasteiros(w).map((f) => f.id), ...cargos(w).novos.map((n) => n.id)].filter((id) => id !== atual && disponivel(w, id));
  return ids.map((id) => {
    const fem = femDe(w, id), e = estimaDe(w, id);
    return {
      id, nome: nomeDe(w, id), quem: quemE(w, id), fem, face: faceDe(w, id), idade: idadeDe(w, id), estima: e,
      humor: rotuloEstima(e, fem), dizem: comoDizem(w, id, c), cargo: cargoDe(w, id),
      tipo: ehElenco(id) ? 'elenco' : id.startsWith('fo') ? 'forasteiro' : 'novo',
    } as Candidato;
  });
}

const groupMem = (w: World, g: string, id: string, label: string, weight: number, f?: string) => {
  if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight, decay: MEM_DECAY, strata: [], fact: f });
};
const textoFala = (s: string, fem: boolean, c: CargoId) => s.replace(/\{cargo\}/g, minusc(nomeCargo(c, fem))).replace(/\{o\/a\}/g, fem ? 'a' : 'o');
function falaPick(xs: string[], key: string) { let h = 0; for (const ch of key) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return xs[h % xs.length]; }

/**
 * Nomeia `quem` para o cargo, ou deixa o cargo vago (quem = ''). Quem sai guarda; quem entra agradece.
 * Retorna erro ou null. A reação aparece na hora (w.reacao).
 */
export function nomear(w: World, c: CargoId, quemId: string): string | null {
  if (!CARGOS.includes(c)) return 'Esse cargo não existe.';
  const st = cargos(w);
  const atual = st.ocup[c];
  const D = CARGO_DATA[c];
  if (!quemId) {
    if (!atual) return 'O cargo já está vago.';
    const extra = tirar(w, c, atual, '');
    const fem = femDe(w, atual);
    const f = fact(w, `cargo:${c}`, `${nomeCargo(c, fem)}: vago`, [{ label: `${nomeDe(w, atual)} saiu por ordem do soberano` }, { label: 'Ninguém no lugar' }], { source: 'o selo do soberano' });
    chron(w, { kind: 'politica', weight: 2, fact: f, title: `${nomeDe(w, atual)} deixa o cargo`, text: `${quemDe(w, atual).replace(/^./, (x) => x.toUpperCase())} já não é ${minusc(nomeCargo(c, fem))}. O cargo fica vago${D.casa ? '' : ', e a cadeira fica vazia nas discussões do Conselho'}.` });
    w.reacao = { ...extra.reacao, outros: extra.outros };
    return null;
  }
  if (atual === quemId) return 'Essa pessoa já ocupa o cargo.';
  if (!disponivel(w, quemId)) return 'Essa pessoa não está na corte.';
  const fem = femDe(w, quemId);
  const antes = estimaDe(w, quemId);
  const q = { nome: nomeDe(w, quemId), papel: ehElenco(quemId) ? papelDe(w, quemId) : quemE(w, quemId).split('.')[0], face: faceDe(w, quemId), female: fem, age: idadeDe(w, quemId), person: quemId };
  // o mundo não é obrigado a aceitar
  const orgulho = quemId === 'vhalmar' && !w.groups['casa:rhovar']?.present;
  if (antes <= RECUSA || orgulho) {
    const fala = (ehElenco(quemId) && FALA_RECUSA[quemId]) || falaPick(FALA_RECUSA.geral, `${quemId}:${w.day}`);
    const f = fact(w, `cargo:${c}`, `${q.nome} recusou o cargo de ${minusc(nomeCargo(c, fem))}`, [{ label: orgulho ? 'A Casa Rhovar não veio à corte' : `Guarda mágoa do soberano (${rotuloEstima(antes, fem).toLowerCase()})` }], { source: 'a corte' });
    chron(w, { kind: 'politica', weight: 1, fact: f, title: `${q.nome} recusa`, text: `O soberano ofereceu a ${quemDe(w, quemId)} o cargo de ${minusc(nomeCargo(c, fem))}. A resposta foi não, diante da corte: "${fala.replace(/^\([^)]*\)\s*/, '')}"` });
    w.reacao = { ...reagir(w, q, -2, `cargo:${c}`, { estima: { antes, depois: antes, rotulo: rotuloEstima(antes, fem) } }), fala: fala.replace(/^\([^)]*\)\s*/, ''), tom: 'contido', outros: [`O cargo de ${minusc(nomeCargo(c, fem))} continua ${atual ? `com ${quemDe(w, atual)}` : 'vago'}.`] };
    return null;
  }
  const outros: string[] = [];
  const volta = st.ex[quemId] === c; // volta ao cargo que perdeu
  // quem já tinha outro cargo deixa o antigo vago
  const velho = cargoDe(w, quemId);
  if (velho) { delete st.ocup[velho]; delete st.desde[velho]; (st.vago ??= {})[velho] = { dia: w.day, quem: quemId }; st.estreou = st.estreou.filter((x) => x !== velho); outros.push(`O cargo de ${minusc(nomeCargo(velho, fem))} fica vago.`); }
  if (atual) outros.push(...tirar(w, c, atual, quemId).outros);
  st.ocup[c] = quemId;
  st.desde[c] = w.day;
  st.estreou = st.estreou.filter((x) => x !== c);
  if (st.ex[quemId] === c) delete st.ex[quemId];
  const nomeC = nomeCargo(c, fem);
  const ff = lembrarDe(w, quemId, `cargo:${c}`, `Você ${fem ? 'a' : 'o'} fez ${minusc(nomeC)}`, NOMEADO);
  const fs = [{ label: `${q.nome} recebe o cargo`, ref: ff }, ...(atual ? [{ label: `No lugar de ${nomeDe(w, atual)}` }] : [{ label: 'O cargo estava vago' }])];
  const g = grupoDe(quemId);
  if (g && !D.casa) { groupMem(w, g, `cargo:${c}`, `Um dos nossos é ${minusc(nomeC)}`, GRUPO_ENTRA); fs.push({ label: `Agrada a quem segue ${quemDe(w, quemId)}` }); }
  const baixo = !D.casa && plebeu(w, quemId);
  if (baixo) fs.push({ label: 'Gente de baixo no Conselho: as casas torcem o nariz, o povo da capital gosta' });
  const f = fact(w, `cargo:${c}`, `${nomeC}: ${q.nome}`, fs, { source: 'o selo do soberano' });
  if (baixo) {
    for (const gr of Object.values(w.groups)) if (gr.id.startsWith('casa:') && gr.present) groupMem(w, gr.id, 'cargo:plebeu', 'O soberano põe gente de baixo no Conselho', PLEBEU_CASAS, f);
    groupMem(w, 'povo:valtheris', 'cargo:plebeu', 'Um dos nossos no Conselho do rei', PLEBEU_POVO, f);
    outros.push('As casas nobres torcem o nariz para gente de baixo no Conselho. O povo da capital comenta, contente.');
  }
  if (ehElenco(quemId) && PEOPLE_DATA[quemId].prov !== 'valtheris') outros.push(`${quemDe(w, quemId).replace(/^./, (x) => x.toUpperCase())} vem morar na capital.`);
  chron(w, { kind: 'politica', weight: 2, fact: f, title: `${q.nome}, ${minusc(nomeC)}`, text: `O soberano fez ${quemDe(w, quemId)} ${minusc(nomeC)}${atual ? `, no lugar de ${quemDe(w, atual)}` : ''}. ${D.faz}` });
  const depois = estimaDe(w, quemId);
  // falas próprias de quem fala do ofício (Ulric, Isaura, Teseu, Lisandro) só no cargo para que nasceram
  const propria = ehElenco(quemId) && (!['ulric', 'isaura', 'teseu', 'lisandro'].includes(quemId) || aptidao(w, quemId, c) === 2) ? FALA_NOMEADO[quemId] : undefined;
  const fala = volta ? textoFala(falaPick(FALA_VOLTA, `${quemId}:${w.day}`), fem, c) : textoFala(propria || falaPick(plebeu(w, quemId) ? FALA_NOMEADO.plebeu : FALA_NOMEADO.geral, `${quemId}:${c}`), fem, c);
  const m = /^\(([^)]+)\)\s*(.*)$/.exec(fala);
  const r = reagir(w, q, NOMEADO, `cargo:${c}`, { estima: { antes, depois, rotulo: rotuloEstima(depois, fem) } });
  w.reacao = { ...r, fala: m ? m[2] : fala, ...(m ? { gesto: m[1].charAt(0).toUpperCase() + m[1].slice(1) + '.' } : {}), papel: nomeC, outros };
  return null;
}

/** Tira alguém do cargo: a lembrança, o grupo e a reação de quem saiu. */
function tirar(w: World, c: CargoId, id: string, novoId: string): { outros: string[]; reacao: ReturnType<typeof reagir> } {
  const st = cargos(w);
  const fem = femDe(w, id), nomeC = nomeCargo(c, fem);
  delete st.ocup[c]; delete st.desde[c];
  st.ex[id] = c;
  (st.vago ??= {})[c] = { dia: w.day, quem: id };
  const antes = estimaDe(w, id);
  const doi = (id === 'otaviano' && c === 'tesoureiro') || (id === 'brasia' && c === 'cozinha') || (id === 'ysolene' && !!novoId && plebeu(w, novoId));
  const peso = doi ? TIRADO_DOI : TIRADO;
  lembrarDe(w, id, `cargo-tirado:${c}`, novoId ? `Você ${fem ? 'a' : 'o'} tirou de ${minusc(nomeC)} e pôs ${quemDe(w, novoId)} no lugar` : `Você ${fem ? 'a' : 'o'} tirou de ${minusc(nomeC)}`, peso);
  const g = grupoDe(id);
  if (g && !CARGO_DATA[c].casa) groupMem(w, g, `cargo-tirado:${c}`, `O soberano tirou ${quemDe(w, id)} do Conselho`, GRUPO_SAI);
  const fala = (ehElenco(id) && FALA_TIRADO[id]) || falaPick(FALA_TIRADO.geral, `${id}:${c}`);
  const sem = fala.replace(/^\([^)]*\)\s*/, '');
  const outros = [`${nomeDe(w, id)} deixa o cargo${sem ? `: "${sem}"` : ', em silêncio.'}`];
  if (id === 'brasia' && c === 'cozinha') outros.push('Ela continua no castelo. Só não manda mais na cozinha.');
  if (g && !CARGO_DATA[c].casa && w.groups[g]) outros.push(`Quem segue ${quemDe(w, id)} não gostou.`);
  const depois = estimaDe(w, id);
  const q = { nome: nomeDe(w, id), papel: `Foi ${minusc(nomeC)}`, face: faceDe(w, id), female: fem, age: idadeDe(w, id), person: id };
  const r = reagir(w, q, peso, `cargo-tirado:${c}`, { estima: { antes, depois, rotulo: rotuloEstima(depois, fem) } });
  const m = /^\(([^)]+)\)\s*(.*)$/.exec(fala);
  return { outros, reacao: { ...r, fala: m ? (m[2] || '…') : fala, ...(m ? { gesto: m[1].charAt(0).toUpperCase() + m[1].slice(1) + '.' } : {}) } };
}

// ---------- o mês ----------
/** Quem foi embora deixa o cargo; quem chegou há pouco tem o primeiro mês contado; cada cargo mexe no seu número. */
export function cargosMensal(w: World) {
  if (!w.cargos) return;
  const st = w.cargos;
  for (const c of CARGOS) {
    const id = st.ocup[c];
    if (id && !disponivel(w, id)) {
      const fem = femDe(w, id);
      delete st.ocup[c]; delete st.desde[c];
      st.ex[id] = c;
      (st.vago ??= {})[c] = { dia: w.day, quem: id };
      const f = fact(w, `cargo:${c}`, `${nomeCargo(c, fem)}: vago`, [{ label: `${nomeDe(w, id)} foi embora da corte` }], { source: 'a corte' });
      chron(w, { kind: 'politica', weight: 1, fact: f, title: `${CARGO_DATA[c].m.split(' ')[0]} vago`, text: `${quemDe(w, id).replace(/^./, (x) => x.toUpperCase())} foi embora da corte, e o cargo de ${minusc(nomeCargo(c, fem))} ficou vago.` });
    }
  }
  for (const c of CARGOS) {
    const id = st.ocup[c];
    if (!id) continue;
    const L = nivel(w, c);
    if (st.desde[c] !== undefined && !st.estreou.includes(c)) {
      st.estreou.push(c);
      const t = CARGO_DATA[c].estreia[1 - L].replace(/\{nome\}/g, nomeDe(w, id));
      chron(w, { kind: 'politica', weight: 1, fact: w.factIndex[`cargo:${c}`], title: `O primeiro mês ${femDe(w, id) ? 'da' : 'do'} ${minusc(nomeCargo(c, femDe(w, id)))}`, text: t });
    }
    if (L) efeito(w, c, id, L);
  }
}

/** O número do mundo que cada cargo mexe, com Fio. */
function efeito(w: World, c: CargoId, id: string, L: 1 | -1) {
  const nome = nomeDe(w, id), bom = L > 0, nomeC = nomeCargo(c, femDe(w, id));
  const fio = (label: string, amount?: number) => fact(w, `cargo-efeito:${c}`, `${nomeC}: ${label}`, [{ label: `${nome} ${bom ? 'leva jeito para o cargo' : 'está fora do lugar'}`, ...(amount !== undefined ? { amount } : {}) }], { source: 'a corte' });
  switch (c) {
    case 'primeiro': { const f = fio(bom ? 'as casas são bem tratadas' : 'as casas se sentem desprezadas'); for (const g of Object.values(w.groups)) if (g.id.startsWith('casa:') && g.present) groupMem(w, g.id, 'cargo-efeito:primeiro', bom ? `${nome} trata bem as casas` : `${nome} despreza as casas`, EFEITO.casas * L, f); break; }
    case 'confessor': { const f = fio(bom ? 'a Ordem confia' : 'a Ordem desconfia'); groupMem(w, 'igreja', 'cargo-efeito:confessor', bom ? `${nome} fala bem da coroa aos mosteiros` : `${nome} não respeita os costumes da Ordem`, EFEITO.ordem * L, f); break; }
    case 'cozinha': { const f = fio(bom ? 'sopa farta no portão' : 'sopa rala no portão'); groupMem(w, 'povo:valtheris', 'cargo-efeito:cozinha', bom ? 'A sopa do portão do castelo' : 'A sopa rala do portão do castelo', EFEITO.portao * L, f); break; }
    case 'leis': {
      const f = fio(bom ? 'os tribunais andam' : 'os tribunais erram');
      for (const p of Object.values(w.provinces)) remember(p.grievances, { id: 'cargo-efeito:leis', label: bom ? 'A justiça do rei chega às vilas' : 'A justiça do rei erra nas vilas', weight: EFEITO.tribunais * L, decay: MEM_DECAY, strata: ['camponeses', 'artesaos', 'mercadores'], fact: f });
      break;
    }
    case 'chanceler': { const d = -EFEITO.rival * L; w.karsk.pressure = clamp((w.karsk.pressure ?? 0) + d, 0, 1); fio(bom ? `${rivalOf(w).name} recebe cartas educadas` : `${rivalOf(w).name} se ofende com as cartas`, Math.round(d * 1000) / 10); break; }
    case 'tesoureiro': case 'mordomo': { const v = (c === 'tesoureiro' ? EFEITO.cofre : EFEITO.casa) * L; w.treasury.coin += v; fio(bom ? 'contas em ordem' : 'contas que vazam', v); break; }
    case 'marechal': { for (const p of Object.values(w.provinces)) p.garrison.morale = clamp(p.garrison.morale + EFEITO.moral * L, 0, 1); fio(bom ? 'os quartéis em ordem' : 'os quartéis riem do comando', Math.round(EFEITO.moral * L * 100)); break; }
    case 'intendente': { const v = L > 0 ? EFEITO.celeiro : -Math.min(EFEITO.celeiro, w.granary); w.granary += v; fio(bom ? 'o celeiro sem perdas' : 'grão perdido no celeiro', v); break; }
    default: break; // segredos, guarda e médico agem em outros sistemas (tramas e legado)
  }
}

// ---------- o que outros sistemas perguntam ----------
/** Mestre dos Segredos: em que etapa uma trama deixa de ser segredo (padrão: 2). */
export function tramaReveladaEm(w: World): number {
  if (!w.cargos || !ocupante(w, 'segredos')) return 2;
  return 1 - nivel(w, 'segredos'); // leva jeito: já na primeira; dá conta: na segunda etapa; fora do lugar: como sem ninguém
}
/** Capitão da guarda: quanto do desvio de uma trama que estoura chega a acontecer. */
export function desvioDaTrama(w: World): number { return w.cargos ? 1 - 0.5 * nivel(w, 'guarda') : 1; }
/** Médico da corte: quanto da chance de morrer pela idade vale. */
export function fatorMedico(w: World): number { return w.cargos ? 1 - 0.25 * nivel(w, 'medico') : 1; }

/** Quem fala pelo tesouro nos pedidos: o tesoureiro de agora (ou o escrivão, com o cargo vago). */
export function falaPeloTesouro(w: World): Pick<Dispatch, 'who' | 'face'> & Partial<Pick<Dispatch, 'person' | 'petitioner' | 'female'>> {
  const id = w.cargos ? ocupante(w, 'tesoureiro') : 'otaviano';
  if (!id) return { who: 'Escrivão do tesouro', face: 'tesoureiro', female: false };
  const fem = femDe(w, id);
  if (ehElenco(id)) return { who: nomeCargo('tesoureiro', fem), person: id, face: PEOPLE_DATA[id].face };
  return { who: nomeCargo('tesoureiro', fem), petitioner: nomeDe(w, id), face: faceDe(w, id), female: fem };
}
