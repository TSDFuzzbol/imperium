// O narrador e o baralho de acontecimentos (PROPOSTA de 02/12/2026; pedido do Tales: "tem q ser dinamico, como o rimworld").
// O narrador olha o reino toda semana e decide se acontece alguma coisa, e de que tom:
// - depois de um golpe vem calmaria ou coisa boa; nunca dois golpes colados (regra de punição dosada do Tales);
// - com o reino em crise (fome, crises abertas, rival perto, cofre vazio), só chega coisa boa ou mista;
// - desastres quase sempre mandam um sinal antes, com tempo e saída para preparar;
// - cada partida embaralha os pesos do baralho pela semente, e quem traz a notícia tem nome sorteado.
// Usa um fluxo de sorteio próprio (w.rngEv), para não mexer no clima, na colheita nem no rival.
import { APELIDOS, EVENTO, EVENTOS, naOrdem, PRENOMES_F, PRENOMES_M, type Efeito, type Evento, type Opcao } from '../../data/eventos';
import { deLinha } from '../../data/rivais';
import { HOUSES, PROV_DATA } from '../../data/eldoria';
import { chron, clamp, dateOf, fact, fmtMonth, remember, quando } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import { PROVS } from '../types';
import type { Dispatch, DispatchOption, FactFactor, GroupId, Motivo, ProvId, SkillId, World } from '../types';
import { GESTURES, forSovereign, lembrar } from './elenco';
import { rivalOf } from './karsk';
import { crisesAbertas } from './crises';
import { skillOf } from '../skills';
import { forasteiro, lembrarForasteiro, naCortePor } from './forasteiros';
import { aparteDe, viuAResposta } from './apartes';

// ---------- calibração (todas PROPOSTA) ----------
const PRIMEIRO_DIA = 21; // as três primeiras semanas são da coroação e do elenco
const INTERVALO_MIN = 7; // dias mínimos entre dois acontecimentos
const CHANCE_BASE = 0.3; // chance por semana logo depois de um acontecimento
const CHANCE_POR_SEMANA = 0.1; // quanto a chance cresce a cada semana de calmaria
const CHANCE_MAX = 0.85;
const CALMA_DEPOIS_DE_GOLPE = 35; // dias sem outro golpe depois de um golpe
const TENSAO_SEM_GOLPE = 55; // com a tensão acima disto, o narrador não manda golpe
const TENSAO_GOLPE = 22; // quanto um golpe soma na tensão
const TENSAO_ESQUECE = 0.88; // quanto da tensão dos golpes sobra a cada semana
const PREP_SOBRA = 0.3; // fração do golpe que chega numa província preparada
const POVO_DECAY = 0.08; // quanto a lembrança do povo enfraquece por mês
const SORTE_POR_PONTO = 0.07; // quanto cada ponto de habilidade acima de 3 soma na chance de um risco
const PESO_PARTIDA: [number, number] = [0.4, 1.8]; // cada partida multiplica o peso de cada acontecimento por um valor nesta faixa
const MOTIVO_PESO = 4; // um acontecimento que nasceu da memória pesa isto vezes mais que um comum (PROPOSTA de 03/12/2026)
/** Teto da memória no sorteio (PROPOSTA de 08/12/2026): com muita gente lembrando ao mesmo tempo, os acontecimentos da memória
 * dividem no máximo esta fração do peso, para a corte magoada não engolir o resto do baralho (punição dosada). */
const MOTIVO_TETO = 0.45;

/** Qual habilidade do soberano pesa no risco de cada acontecimento (PROPOSTA). Sem entrada: Mão Firme. */
const SKILL_RISCO: Record<string, SkillId> = {
  desertores: 'rostos', 'herdeiro-aparece': 'rostos', incendio: 'teia', 'peste-gado': 'tinta', febre: 'tinta', lobo: 'aco',
  'bandido-lenda': 'aco', desabamento: 'mao', espiao: 'teia', falsificador: 'tinta', ponte: 'tinta', embaixada: 'lingua',
  pregador: 'vela', curandeira: 'faro', ruina: 'faro', profeta: 'encanto', duelo: 'peso',
  'chuva-paga': 'vela', 'aposta-lisandro': 'faro', escaramuca: 'aco', 'furto-tesouro': 'teia', 'furto-pista': 'teia', 'carta-anonima': 'rostos',
  'greve-teceloes': 'lingua', 'boato-morte': 'teia', 'mapa-tesouro': 'faro', 'seca-pocos': 'faro',
};

export interface Fila { id: string; dia: number; prov: ProvId; nome: string; fem?: boolean; etapa: 'sinal' | 'golpe' | 'evento'; prep?: true; motivo?: Motivo }
export interface Narrador {
  tensao: number; // tensão dos golpes recentes (a do estado do reino é calculada na hora)
  ultimo: number; // dia do último acontecimento
  ultimoGolpe: number; // dia do último golpe
  vistos: Record<string, number>; // acontecimento -> último dia
  fila: Fila[];
  apartes?: Record<string, number>; // quem da corte já assistiu a um acontecimento -> último dia (src/engine/systems/apartes.ts)
  apartesDitos?: string[]; // frases de quem assiste já ditas nesta partida (não voltam)
  historia: { id: string; dia: number; prov: ProvId; titulo?: string; porque?: string; bom?: boolean; escolha?: true }[]; // o que já aconteceu nesta partida (com o porquê, quando nasceu da memória)
}

export function rngEv(w: World): RngState {
  if (!w.rngEv) w.rngEv = seedRng((w.seed ^ 0x3e7e4705) >>> 0);
  return w.rngEv;
}
export function narrador(w: World): Narrador {
  if (!w.narrador) w.narrador = { tensao: 0, ultimo: 0, ultimoGolpe: -999, vistos: {}, fila: [], historia: [] };
  return w.narrador;
}

/** Hash estável (não gasta sorteio): os pesos de cada partida. */
function hash(a: number, s: string) {
  let h = (a ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 0x85ebca6b); h ^= h >>> 13; }
  h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/** Quanto este acontecimento pesa nesta partida: cada semente favorece uns e esquece outros. */
export function pesoPartida(w: World, e: Evento) {
  return e.peso * (PESO_PARTIDA[0] + (PESO_PARTIDA[1] - PESO_PARTIDA[0]) * hash(w.seed, e.id));
}

/** A tensão do reino agora, de 0 a 100: o que já está difícil mais os golpes recentes. */
export function tensao(w: World): number {
  let t = narrador(w).tensao;
  const famintas = PROVS.filter((p) => w.provinces[p].strata.camponeses.hunger >= 0.05).length;
  t += famintas * 10;
  t += crisesAbertas(w).length * 12;
  t += (w.karsk.stage ?? 0) * 8;
  if (w.treasury.coin < 5000) t += 15;
  if (PROVS.some((p) => w.provinces[p].unrest === 'motins' || w.provinces[p].unrest === 'revolta')) t += 15;
  return clamp(t, 0, 100);
}

// ---------- textos ----------
export function preencher(w: World, s: string, prov: ProvId, nome: string) {
  const rv = rivalOf(w);
  return forSovereign(w, s.replace(/\{nome\}/g, nome).replace(/\{prov\}/g, PROV_DATA[prov].name)
    .replace(/\{rival\}/g, rv.name).replace(/\{povo\}/g, rv.povo).replace(/\{linha\}/g, deLinha(rv)).replace(/\{tropa\}/g, rv.tropa)
    .replace(/\{capital\}/g, rv.capital).replace(/\{casa\}/g, HOUSES[PROV_DATA[prov].house].name));
}
/** Quem traz a notícia: mulher ou homem (o texto às vezes já diz) e um nome sorteado. */
export function sortearPessoa(w: World, e: Evento): { nome: string; fem: boolean } {
  const r = rngEv(w);
  if (e.nomeFixo) return { nome: e.nomeFixo, fem: e.genero === 'f' };
  const fem = e.genero ? e.genero === 'f' : rand(r) < 0.5;
  const ps = fem ? PRENOMES_F : PRENOMES_M;
  return { nome: `${ps[Math.floor(rand(r) * ps.length)]} ${APELIDOS[Math.floor(rand(r) * APELIDOS.length)]}`, fem };
}
/** O papel na forma certa ('Lavrador|Lavradora'). */
export function papelDe(e: Evento, fem: boolean) {
  const [m, f] = e.papel.split('|');
  return fem && f ? f : m;
}
/** Como a pessoa aparece no cartão: "Joana Cabrita, lavradora" (a província já vem ao lado). */
function quemFala(w: World, e: Evento, f: Fila) {
  const p = (f.motivo?.quem?.papel ?? papelDe(e, !!f.fem)).replace(/ (de|em|da|do) \{prov\}$/, '');
  return `${f.nome}, ${preencher(w, p.charAt(0).toLowerCase() + p.slice(1), f.prov, f.nome)}`;
}

// ---------- o narrador ----------
function pode(w: World, e: Evento, prov: ProvId) {
  return (e.onde?.(w, prov) ?? true) && (!e.motivo || !!e.motivo(w, prov));
}
/** Quanto pesa no sorteio agora: o peso da partida, multiplicado se nasceu da memória. */
const pesoAgora = (w: World, e: Evento) => pesoPartida(w, e) * (e.motivo ? MOTIVO_PESO : 1);
/** Os acontecimentos que a memória do mundo permite agora, com o porquê (para teste e ferramentas). */
export function lembrancasVivas(w: World): { id: string; prov: ProvId; motivo: Motivo }[] {
  const out: { id: string; prov: ProvId; motivo: Motivo }[] = [];
  for (const e of EVENTOS) if (e.motivo && !e.cadeia) for (const p of PROVS) {
    if (!(e.onde?.(w, p) ?? true)) continue;
    const m = e.motivo(w, p);
    if (m) out.push({ id: e.id, prov: p, motivo: m });
  }
  return out;
}
function candidatos(w: World, tom: Evento['tom']) {
  const n = narrador(w);
  const { month } = dateOf(w.day);
  return EVENTOS.filter((e) => e.tom === tom && !e.cadeia
    && n.vistos[e.id] === undefined // acontecimento visto não volta na mesma partida (Tales, 08/12/2026: "não faz sentido ficar voltando")
    && w.day >= (e.desde ?? 0)
    && (!e.meses || e.meses.includes(month))
    && (e.quando?.(w) ?? true)
    && !n.fila.some((f) => f.id === e.id)
    && PROVS.some((p) => pode(w, e, p)));
}
function sortearPeso<T>(r: RngState, xs: T[], peso: (x: T) => number): T | undefined {
  const total = xs.reduce((a, x) => a + peso(x), 0);
  if (total <= 0) return undefined;
  let k = rand(r) * total;
  for (const x of xs) { k -= peso(x); if (k <= 0) return x; }
  return xs[xs.length - 1];
}

/** Os pesos de tom com a tensão de agora (exportado para teste). */
export function pesosDeTom(w: World): Record<Evento['tom'], number> {
  const n = narrador(w), t = tensao(w);
  const golpeOk = t < TENSAO_SEM_GOLPE && w.day - n.ultimoGolpe >= CALMA_DEPOIS_DE_GOLPE;
  return { bom: 1 + t / 35, misto: 1.1, ruim: golpeOk ? 1.3 * (1 - t / TENSAO_SEM_GOLPE) + 0.2 : 0 };
}

/** Toda semana: o narrador decide se acontece alguma coisa. */
export function narradorSemanal(w: World) {
  const n = narrador(w), r = rngEv(w);
  n.tensao *= TENSAO_ESQUECE;
  if (w.day < PRIMEIRO_DIA || w.day - n.ultimo < INTERVALO_MIN) return;
  const semanas = Math.floor((w.day - n.ultimo) / 7);
  const p = Math.min(CHANCE_MAX, CHANCE_BASE + CHANCE_POR_SEMANA * Math.max(0, semanas - 1));
  if (rand(r) >= p) return;
  const pesos = pesosDeTom(w);
  const toms = (['bom', 'misto', 'ruim'] as const).filter((t) => pesos[t] > 0 && candidatos(w, t).length);
  const tom = sortearPeso(r, toms, (t) => pesos[t]);
  if (!tom) return;
  const cs = candidatos(w, tom);
  const somaM = cs.reduce((t, x) => t + (x.motivo ? pesoAgora(w, x) : 0), 0), somaN = cs.reduce((t, x) => t + (x.motivo ? 0 : pesoAgora(w, x)), 0);
  const k = somaN > 0 && somaM / (somaM + somaN) > MOTIVO_TETO ? (MOTIVO_TETO * somaN) / ((1 - MOTIVO_TETO) * somaM) : 1;
  const e = sortearPeso(r, cs, (x) => pesoAgora(w, x) * (x.motivo ? k : 1))!;
  const provs = PROVS.filter((p) => pode(w, e, p));
  const prov = provs[Math.floor(rand(r) * provs.length)];
  const motivo = e.motivo?.(w, prov) ?? undefined;
  // quem o mundo já conhece (um forasteiro) fala por si; os outros recebem nome sorteado
  const quem = motivo?.quem ?? sortearPessoa(w, e);
  agendar(w, e, prov, quem.nome, w.day, quem.fem, motivo);
}

/** Põe um acontecimento na fila (com o sinal antes, se for desastre anunciado). */
export function agendar(w: World, e: Evento, prov: ProvId, nome: string, dia: number, fem = e.genero === 'f', motivo?: Motivo) {
  const n = narrador(w), r = rngEv(w);
  n.ultimo = dia;
  n.vistos[e.id] = dia;
  let chega = dia;
  if (e.sinal) {
    const [a, b] = e.sinal.dias;
    chega = dia + a + Math.floor(rand(r) * (b - a + 1));
    n.fila.push({ id: e.id, dia, prov, nome, fem, etapa: 'sinal', ...(motivo ? { motivo } : {}) });
    n.fila.push({ id: e.id, dia: chega, prov, nome, fem, etapa: 'golpe' });
  } else n.fila.push({ id: e.id, dia, prov, nome, fem, etapa: 'evento', ...(motivo ? { motivo } : {}) });
  // a calmaria conta a partir do dia em que o golpe cai, não do aviso
  if (e.tom === 'ruim') { n.ultimoGolpe = Math.max(n.ultimoGolpe, chega); n.tensao += TENSAO_GOLPE; }
}

// ---------- da fila para a sala do trono ----------
type Add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void;

/** Chamado por makeDispatches: o que está na fila e já chegou vira audiência. */
export function eventosDispatches(w: World, add: Add) {
  const n = narrador(w);
  const prontos = n.fila.filter((f) => f.dia <= w.day);
  n.fila = n.fila.filter((f) => f.dia > w.day);
  for (const f of prontos) {
    const e = EVENTO[f.id];
    if (!e) continue;
    const sinal = f.etapa === 'sinal';
    let intro = '';
    if (!sinal && e.golpe) intro = golpe(w, e, f);
    const motivo = f.motivo ? { ...f.motivo, texto: preencher(w, f.motivo.texto, f.prov, f.nome) } : undefined;
    const titulo = preencher(w, sinal ? e.sinal!.title : e.title, f.prov, f.nome);
    if (!sinal) n.historia.push({ id: e.id, dia: w.day, prov: f.prov, ...(motivo ? { titulo, porque: porqueDoMotivo(motivo), bom: motivo.bom, ...(motivo.tipo === 'escolha' ? { escolha: true as const } : {}) } : {}) });
    const ops = sinal ? e.sinal!.options : e.options;
    const text = preencher(w, sinal ? e.sinal!.text : e.text, f.prov, f.nome);
    // a corte assiste: quem tem algo a ver com o assunto e sentimento forte pelo soberano (não nos que já nasceram da memória)
    const aparte = f.motivo ? undefined : aparteDe(w, e, f.prov, w.day);
    add(`evento:${e.id}:${sinal ? 's' : 'e'}:${w.seq}`, {
      who: quemFala(w, e, f), female: !!f.fem, face: f.motivo?.quem?.face ?? e.face, prov: f.prov, group: `povo:${f.prov}` as GroupId,
      urgent: !!e.urgente && !sinal, petitioner: f.nome, target: f.prov,
      title: titulo,
      text: intro ? text.replace(/"$/, `" ${intro}`) : text,
      options: naOrdem(ops).map(([o, i]) => opcao(w, e, o, i, sinal, f.prov, f.nome)),
      ...(motivo ? { motivo } : {}),
      ...(aparte ? { aparte } : {}),
    });
  }
}

const memPeso = (o: Efeito) => clamp(Math.round((o.povo ?? 0) + (o.grupos ?? []).reduce((a, g) => a + g[2], 0) / 3), -6, 6);
function chanceDe(w: World, e: Evento, o: Opcao) {
  const sk = SKILL_RISCO[e.id] ?? 'mao';
  return clamp(o.risco!.pct / 100 + (skillOf(w, sk) - 3) * SORTE_POR_PONTO, 0.1, 0.92);
}
function opcao(w: World, e: Evento, o: Opcao, i: number, sinal: boolean, prov: ProvId, nome: string): DispatchOption {
  const label = o.risco ? `${o.label} (${Math.round(chanceDe(w, e, o) * 100)}%)` : o.label;
  const peso = o.risco ? 1 : memPeso(o);
  return {
    label: preencher(w, label, prov, nome),
    decree: { verb: 'gesto', dispatch: '', gesture: `evento:${e.id}:${sinal ? 's' : ''}${i}` },
    ...(peso ? { mem: { label: preencher(w, o.label, prov, nome), weight: peso } } : {}),
  };
}

/** "Porque você aumentou o imposto em Veyra (Março de 1427)"; do passado e do começo, sem data. */
export function porqueDoMotivo(m: Motivo) {
  return m.tipo === 'escolha' ? `${m.texto.replace(/[.]$/, '')}${m.dia < 0 ? ', antes da coroa' : `, em ${quando(m.dia).replace(/^./, (c) => c.toLowerCase())}`}` : m.texto;
}

/** O que o desastre faz sozinho ao chegar. Devolve a frase que vai no cartão. */
function golpe(w: World, e: Evento, f: Fila) {
  const g = e.golpe!;
  const escala = f.prep ? PREP_SOBRA : 1;
  aplicar(w, e, g, f.prov, f.nome, escala, `Chegou: ${preencher(w, e.title, f.prov, f.nome)}`, undefined, f.fem);
  return f.prep && g.prepText ? g.prepText : '';
}

// ---------- efeitos: tudo vira estado e deixa Fio ----------
export function aplicar(w: World, e: Evento, ef: Efeito, prov: ProvId, nome: string, escala: number, titulo: string, texto?: string, fem?: boolean, causa?: FactFactor, motivo?: Motivo) {
  const P = w.provinces[prov];
  const fs: FactFactor[] = causa ? [causa] : [];
  const pn = PROV_DATA[prov].name;
  if (ef.gain) {
    // uma perda nunca deixa o cofre abaixo de zero: o que não havia para tirar não sai (antes o cofre ficava negativo)
    const g = ef.gain > 0 ? ef.gain : -Math.min(-ef.gain, Math.max(0, w.treasury.coin));
    w.treasury.coin += g;
    fs.push({ label: ef.gain > 0 ? 'Entrou no cofre' : 'Saiu do cofre', amount: g, note: g > ef.gain + 0.5 ? `o cofre só tinha ${Math.round(-g)}` : undefined });
  }
  if (ef.cost) fs.push({ label: 'Saiu do cofre', amount: -ef.cost });
  if (ef.grain) { const q = ef.grain < 0 ? -Math.min(w.granary, -ef.grain) : ef.grain; w.granary = Math.max(0, w.granary + q); fs.push({ label: 'Celeiro real (sacas)', amount: q }); }
  for (const [good, frac] of ef.estoque ?? []) {
    const d = P.stock[good] * frac * (frac < 0 ? escala : 1);
    P.stock[good] = Math.max(0, P.stock[good] + d);
    fs.push({ label: `Estoque de ${good === 'grao' ? 'grão' : good === 'la' ? 'lã' : good} em ${pn}`, amount: Math.round(d) });
  }
  if (ef.mortos) {
    const c = P.strata.camponeses, m = Math.round(c.pop * ef.mortos * escala);
    c.pop = Math.max(0, c.pop - m);
    fs.push({ label: `Mortos em ${pn}`, amount: -m });
  }
  if (ef.moral) { const d = ef.moral * (ef.moral < 0 ? escala : 1); P.garrison.morale = clamp(P.garrison.morale + d, 0, 1); fs.push({ label: `Moral da guarnição de ${pn}`, amount: d }); }
  if (ef.soldados) { const d = Math.round(ef.soldados * (ef.soldados < 0 ? escala : 1)); P.garrison.soldiers = Math.max(0, P.garrison.soldiers + d); fs.push({ label: `Soldados em ${pn}`, amount: d }); }
  if (ef.rival) { const d = ef.rival * (ef.rival > 0 ? escala : 1); w.karsk.pressure = clamp((w.karsk.pressure ?? 0.3) + d, 0, 1); fs.push({ label: `Pressão de ${rivalOf(w).name}`, amount: d }); }
  const f = fact(w, `evento:${e.id}:${prov}`, titulo, fs.length > (causa ? 1 : 0) ? fs : [...fs, { label: 'Nada mudou nos números, só na memória' }], { source: 'a sala do trono', text: texto });
  if (ef.povo) {
    const peso = ef.povo * (ef.povo < 0 ? escala : 1);
    remember(P.grievances, { id: `evento:${e.id}`, label: preencher(w, ef.povoLabel ?? titulo, prov, nome), weight: peso, decay: POVO_DECAY, strata: ['camponeses', 'artesaos'], fact: f });
  }
  for (const [g0, label, peso] of ef.grupos ?? []) {
    const g = g0 === 'casa' ? `casa:${PROV_DATA[prov].house}` : g0;
    if (w.groups[g]) remember(w.groups[g].memory, { id: `evento:${e.id}`, label: preencher(w, label, prov, nome), weight: peso * (peso < 0 ? escala : 1), decay: POVO_DECAY, strata: [], fact: f });
  }
  if (ef.pessoa) lembrar(w, ef.pessoa[0], { id: `evento:${e.id}`, label: ef.pessoa[1], weight: ef.pessoa[2] }, false);
  // o forasteiro de quem se fala lembra, e pode voltar para a corte
  const fo = motivo?.quem?.fo ? forasteiro(w, motivo.quem.fo) : undefined;
  if (fo && ef.forasteiro) lembrarForasteiro(w, fo, `evento:${e.id}:${w.day}`, ef.forasteiro[0], ef.forasteiro[1]);
  if (fo && ef.acolher && fo.estado !== 'corte') naCortePor(w, fo);
  if (ef.chron || texto) chron(w, { kind: 'reinado', weight: e.tom === 'ruim' ? 2 : 1, prov, fact: f, title: titulo, text: preencher(w, texto ?? ef.chron!, prov, nome) });
  if (ef.segue) {
    const n = narrador(w), r = rngEv(w), [a, b] = ef.segue.dias;
    const prox = EVENTO[ef.segue.id];
    if (prox) {
      const dia = w.day + a + Math.floor(rand(r) * (b - a + 1));
      const quem = NOVA_PESSOA.has(prox.id) || prox.outraPessoa || prox.nomeFixo || (prox.genero && (prox.genero === 'f') !== !!fem) ? sortearPessoa(w, prox) : { nome, fem: !!fem };
      // o passado do soberano continua com a faixa "Do seu passado" (o capítulo seguinte diz o que mudou)
      const mot: Motivo | undefined = motivo?.tipo === 'passado' ? { ...motivo, texto: prox.porque ?? motivo.texto, dia: w.day, fact: f } : undefined;
      n.fila.push({ id: prox.id, dia, prov, nome: quem.nome, fem: quem.fem, etapa: 'evento', ...(mot ? { motivo: mot } : {}) });
    }
  }
  return f;
}
/** Continuações em que quem fala é outra pessoa. */
const NOVA_PESSOA = new Set(['poeta-satira', 'furto-pista', 'carta-verdade', 'herdeiro-aparece', 'bandido-lenda', 'mercenarios-rival', 'especiarias-moda', 'rota-volta', 'astronomo', 'curandeira', 'ruina-dentro', 'prodigio-cresce']);

/** Responde: aplica a opção (com o risco, se houver) e prepara o golpe, se for um sinal. */
function responder(w: World, d: Dispatch, e: Evento, o: Opcao) {
  const prov = (d.target as ProvId) ?? 'valtheris';
  const nome = d.petitioner ?? '';
  const titulo = d.title;
  const causa = d.motivo ? { label: porqueDoMotivo(d.motivo), ...(d.motivo.fact ? { ref: d.motivo.fact } : {}) } : undefined;
  aplicar(w, e, o, prov, nome, 1, titulo, undefined, d.female, causa, d.motivo);
  if (o.prep) prepara(w, e, prov);
  if (o.risco) {
    const chance = chanceDe(w, e, o);
    const ok = rand(rngEv(w)) < chance;
    const res = ok ? o.risco.sim : o.risco.nao;
    if (res.cost) w.treasury.coin -= res.cost;
    const txt = preencher(w, res.texto, prov, nome);
    aplicar(w, e, res, prov, nome, 1, `${preencher(w, o.label, prov, nome)}: ${ok ? 'deu certo' : 'deu errado'}`, txt, d.female, undefined, d.motivo);
    if (res.prep) prepara(w, e, prov);
    const sk = SKILL_RISCO[e.id] ?? 'mao';
    w.lastCheck = { id: `evento:${e.id}:${w.day}`, day: w.day, skill: sk, chance, success: ok, title: preencher(w, o.label, prov, nome), text: txt };
    viuAResposta(w, d, { ...o, label: preencher(w, o.label, prov, nome) }, res);
  } else viuAResposta(w, d, { ...o, label: preencher(w, o.label, prov, nome) });
}
function prepara(w: World, e: Evento, prov: ProvId) {
  const g = narrador(w).fila.find((f) => f.id === e.id && f.prov === prov && f.etapa === 'golpe');
  if (g) g.prep = true;
}

// cada resposta é um gesto: o efeito vem dos dados (src/data/eventos.ts)
for (const e of EVENTOS) {
  e.options.forEach((o, i) => { GESTURES[`evento:${e.id}:${i}`] = { cost: o.cost ?? 0, apply: (w, d) => responder(w, d, e, o) }; });
  e.sinal?.options.forEach((o, i) => { GESTURES[`evento:${e.id}:s${i}`] = { cost: o.cost ?? 0, apply: (w, d) => responder(w, d, e, o) }; });
}

/** Para testes que isolam outra cadeia: o narrador não escolhe mais nada nesta partida. */
export function calarNarrador(w: World) {
  const n = narrador(w);
  n.ultimo = Number.MAX_SAFE_INTEGER; n.fila = [];
}

/** Resumo para a tela e para as ferramentas: o que aconteceu, quanto falta, a tensão. */
export function resumoNarrador(w: World) {
  const n = narrador(w);
  return { tensao: Math.round(tensao(w)), historia: n.historia, fila: n.fila.length, pesos: pesosDeTom(w) };
}
