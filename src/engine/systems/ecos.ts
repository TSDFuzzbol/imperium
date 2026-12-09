// Ecos das escolhas (PROPOSTA de 03/12/2026; Tales: "o jogo ta bem chato", "sinto que as escolhas n mudam nada").
// 1. Uma resposta forte numa audiência (atender bem, dispensar, deixar esperando) planta uma semente.
// 2. Semanas depois a semente vira cena na sala do trono: alguém conta o que aconteceu POR CAUSA da escolha,
//    o efeito já está no reino (cofre, soldados, grão, humor, grupos, rival) e o cartão diz "Porque você…".
// 3. Quem do elenco gosta muito ou pouco do soberano age sozinho: faz um favor ou cobra o troco (src/data/ecos.ts).
// Punição dosada (regra do Tales): todo troco tem uma saída no cartão, e com o reino tenso o troco espera.
// Sorteios num fluxo próprio (w.rngEco), para não mexer no clima, no narrador nem no rival.
import { ocupante } from './cargos';
import { CAT_DA_FACE, ECO, ECOS, type Eco } from '../../data/ecos';
import { PEOPLE_DATA } from '../../data/elenco';
import { clamp, fmtMonth, quando } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import { PEOPLE } from '../types';
import type { Dispatch, GroupId, OptionMemory, PersonId, PersonMemory, ProvId, World } from '../types';
import { AO_RESPONDER, GESTURES, disposition, gone } from './elenco';
import { aplicar, narrador, papelDe, preencher, tensao } from './eventos';
import { naOrdem, type Evento } from '../../data/eventos';
import type { Cobranca } from './dilemas';

// ---------- calibração (todas PROPOSTA) ----------
const PESO_MIN = 4; // só respostas com lembrança desse tamanho (ou mais) plantam semente
const CHANCE_BASE = 0.3; // chance de uma semente brotar com peso 4
const CHANCE_POR_PONTO = 0.06; // cada ponto acima de 4 soma isto
const CHANCE_MAX = 0.6;
const DIAS: [number, number] = [12, 40]; // quando a semente brota, depois da resposta
const MAX_SEMENTES = 10; // sementes esperando ao mesmo tempo (as mais fracas saem)
const POR_SEMANA = 1; // ecos que chegam à sala na mesma semana, no máximo
const PAUSA_ATO = 150; // dias entre dois atos (favor ou troco) da mesma pessoa
const ATO_ESTIMA = 9; // estima (para cima ou para baixo) a partir da qual a pessoa age sozinha
const ATO_CHANCE = 0.25; // chance por mês, quando a estima passou do limite
const ATO_DIAS: [number, number] = [4, 20];
const TENSAO_SEM_TROCO = 55; // com o reino tenso assim, o troco espera
const TROCO_ESPERA = 14; // dias que o troco espera quando o reino está tenso

/** Uma escolha esperando para voltar. */
export interface Semente {
  dia: number; // quando brota
  feito: number; // dia da escolha
  acao: string; // o que o soberano fez, como a pessoa lembra ("Você dispensou sem ouvir: ...")
  titulo: string; // o pedido daquela vez
  bom: boolean;
  peso: number;
  prov: ProvId;
  face: Dispatch['face'];
  pessoa?: PersonId; // gente do elenco: volta ela mesma (favor ou troco)
  nome?: string; // quem pediu da primeira vez, sem nome no elenco
  ato?: true; // nasceu da estima acumulada, não de uma resposta só
}
export interface Ecos {
  sementes: Semente[];
  vistos: Record<string, number>; // eco -> último dia
  atos: Partial<Record<PersonId, number>>; // pessoa -> dia do último favor ou troco
  historia: { id: string; dia: number; bom: boolean; titulo?: string; porque?: string; prov?: ProvId }[]; // o que já voltou (a carta do mês e o mapa leem)
  cobrancas?: Cobranca[]; // o outro lado vindo cobrar a parte dele (src/engine/systems/dilemas.ts)
  ultimaCobranca?: number;
}

/** Tudo o que voltou de uma escolha: os ecos e os acontecimentos que nasceram da memória (a carta e o mapa leem). */
export function voltas(w: World): Ecos['historia'] {
  const ev = narrador(w).historia.filter((h) => h.escolha)
    .map((h) => ({ id: h.id, dia: h.dia, bom: !!h.bom, titulo: h.titulo, porque: h.porque, prov: h.prov }));
  return [...ecos(w).historia, ...ev].sort((a, b) => a.dia - b.dia);
}

export function ecos(w: World): Ecos {
  if (!w.ecos) w.ecos = { sementes: [], vistos: {}, atos: {}, historia: [] };
  return w.ecos;
}
function rngEco(w: World): RngState {
  if (!w.rngEco) w.rngEco = seedRng((w.seed ^ 0x51ec0e5) >>> 0);
  return w.rngEco;
}
const entre = (r: RngState, [a, b]: [number, number]) => a + Math.floor(rand(r) * (b - a + 1));

// ---------- plantar ----------
/** Chamado a cada resposta (src/engine/systems/elenco.ts, onAnswer). */
export function plantar(w: World, d: Dispatch, mem: OptionMemory | null, kind: string) {
  if (!mem || /^(eco|cobra):/.test(d.topic ?? '')) return; // eco e cobrança não plantam eco (sem bola de neve)
  if (Math.abs(mem.weight) < PESO_MIN || kind === 'adiar') return;
  const E = ecos(w), r = rngEco(w);
  if (d.person && E.sementes.some((s) => s.pessoa === d.person)) return; // uma volta por pessoa de cada vez
  const chance = Math.min(CHANCE_MAX, CHANCE_BASE + CHANCE_POR_PONTO * (Math.abs(mem.weight) - PESO_MIN));
  if (rand(r) >= chance) return;
  E.sementes.push({
    dia: w.day + entre(r, DIAS), feito: w.day, acao: mem.label, titulo: d.title, bom: mem.weight > 0, peso: mem.weight,
    prov: d.prov ?? (d.person ? PEOPLE_DATA[d.person].prov : 'valtheris'), face: d.face,
    ...(d.person ? { pessoa: d.person } : {}), ...(d.petitioner ? { nome: d.petitioner } : {}),
  });
  if (E.sementes.length > MAX_SEMENTES) {
    const fraca = E.sementes.reduce((a, s) => (Math.abs(s.peso) < Math.abs(a.peso) ? s : a));
    E.sementes.splice(E.sementes.indexOf(fraca), 1);
  }
}
AO_RESPONDER.push(plantar);

/** Todo mês: quem do elenco gosta muito ou pouco do soberano pode agir sozinho. */
export function ecosMensal(w: World) {
  const E = ecos(w), r = rngEco(w);
  for (const id of PEOPLE) {
    if (gone(w, id) || E.sementes.some((s) => s.pessoa === id)) continue;
    if (w.day - (E.atos[id] ?? -999) < PAUSA_ATO) continue;
    const est = disposition(w, id);
    if (Math.abs(est) < ATO_ESTIMA) continue;
    if (rand(r) >= ATO_CHANCE) continue;
    // a lembrança própria que mais pesa (não o que ela só ouviu falar), do mesmo lado da estima
    const m = w.people[id].memory.filter((x) => !x.id.startsWith('soube:') && Math.sign(x.weight) === Math.sign(est))
      .reduce<PersonMemory | null>((a, x) => (!a || Math.abs(x.weight) > Math.abs(a.weight) ? x : a), null);
    if (!m) continue;
    E.sementes.push({ dia: w.day + entre(r, ATO_DIAS), feito: m.day, acao: m.label, titulo: '', bom: est > 0, peso: est, prov: PEOPLE_DATA[id].prov, face: PEOPLE_DATA[id].face, pessoa: id, ato: true });
  }
}

// ---------- brotar ----------
function escolher(w: World, s: Semente): Eco | undefined {
  const E = ecos(w), r = rngEco(w);
  const livre = (e: Eco) => E.vistos[e.id] === undefined; // a mesma cena não volta na partida (Tales, 08/12/2026)
  if (s.pessoa) {
    const proprio = ECOS.find((e) => e.de === s.pessoa && e.bom === s.bom);
    if (proprio && livre(proprio) && (s.pessoa !== 'otaviano' || ocupante(w, 'tesoureiro') === 'otaviano')) return proprio; // as cenas do Otaviano são do tesouro
  }
  const cat = CAT_DA_FACE[s.pessoa ? PEOPLE_DATA[s.pessoa].face : s.face];
  const xs = ECOS.filter((e) => e.de === cat && e.bom === s.bom && livre(e));
  return xs.length ? xs[Math.floor(rand(r) * xs.length)] : undefined;
}

type Add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void;

/** Chamado por makeDispatches: as sementes que chegaram viram cena na sala do trono. */
export function ecosDispatches(w: World, add: Add) {
  const E = ecos(w);
  let n = 0;
  const prontas = E.sementes.filter((s) => s.dia <= w.day).sort((a, b) => a.dia - b.dia);
  for (const s of prontas) {
    if (n >= POR_SEMANA) break;
    // punição dosada: com o reino tenso, o troco espera um pouco (não some)
    if (!s.bom && tensao(w) >= TENSAO_SEM_TROCO) { s.dia = w.day + TROCO_ESPERA; continue; }
    E.sementes.splice(E.sementes.indexOf(s), 1);
    if (s.pessoa && gone(w, s.pessoa)) continue;
    const e = escolher(w, s);
    if (!e) continue;
    const pessoa = PEOPLE.includes(e.de as PersonId) ? (e.de as PersonId) : undefined;
    const prov = pessoa ? PEOPLE_DATA[pessoa].prov : s.prov;
    const nome = s.nome ?? (s.pessoa ? PEOPLE_DATA[s.pessoa].name : '');
    const fem = pessoa ? PEOPLE_DATA[pessoa].female : (e.papel.includes('|') ? rand(rngEco(w)) < 0.5 : false);
    const topic = `eco:${e.id}:${w.seq}`;
    const ev = { id: `eco-${e.id}`, tom: e.bom ? 'bom' : 'ruim' } as Evento;
    add(topic, {
      who: pessoa ? PEOPLE_DATA[pessoa].role : preencher(w, papelDe({ papel: e.papel } as Evento, fem), prov, nome),
      ...(pessoa ? { person: pessoa } : { female: fem }), face: e.face, prov, group: (pessoa ? PEOPLE_DATA[pessoa].group : undefined) ?? (`povo:${prov}` as GroupId),
      urgent: false, target: prov, ...(nome ? { petitioner: nome } : {}),
      title: preencher(w, e.title, prov, nome),
      text: preencher(w, e.text, prov, nome),
      eco: { acao: s.acao, titulo: s.titulo, dia: s.feito, bom: s.bom, ...(s.pessoa ? { quem: PEOPLE_DATA[s.pessoa].name } : {}) },
      options: naOrdem(e.options).map(([o, i]) => ({
        label: preencher(w, o.label, prov, nome),
        decree: { verb: 'gesto' as const, dispatch: '', gesture: `eco:${e.id}:${i}` },
        ...(memPeso(o) ? { mem: { label: preencher(w, o.label, prov, nome), weight: memPeso(o) } } : {}),
      })),
    });
    const d = w.dispatches.find((x) => x.topic === topic);
    if (!d) continue; // a sala não aceitou (assunto parecido aberto): sem cena, sem efeito
    delete d.opener; delete d.memo; // quem volta por causa de uma escolha fala dela, não de outra lembrança
    E.vistos[e.id] = w.day;
    if (pessoa) E.atos[pessoa] = w.day;
    const porque = porqueTexto(d.eco!);
    E.historia.push({ id: e.id, dia: w.day, bom: e.bom, titulo: d.title, porque, prov });
    d.fact = aplicar(w, ev, e.efeito, prov, nome, 1, preencher(w, e.title, prov, nome), `${porque}: ${preencher(w, e.efeito.chron ?? e.title, prov, nome)}`);
    n++;
  }
}
const memPeso = (o: Eco['options'][number]) => clamp(Math.round((o.povo ?? 0) + (o.grupos ?? []).reduce((a, g) => a + g[2], 0) / 3 + (o.pessoa?.[2] ?? 0) / 2), -6, 6);

/** "Porque você pagou todo o soldo atrasado, na audiência do Exército, em março de 1427", para o cartão e a Crônica.
 *  Uma frase só, em ordem direta: o que você fez, com quem, e quando (pedido do Tales, 09/12/2026: "tem q ser de facil entendimento"). */
export function porqueTexto(eco: NonNullable<Dispatch['eco']>) {
  const a = eco.acao.trim().replace(/[.]$/, '');
  const fez = /^você /i.test(a) ? a.replace(/^você /i, '') : `escolheu "${a}"${eco.titulo ? ` no caso "${eco.titulo}"` : ''}`;
  const quem = eco.quem ? `, na audiência ${deQuem(eco.quem)}` : '';
  const dia = eco.dia < 0 ? ', antes da coroa' : `, em ${quando(eco.dia).replace(/^./, (c) => c.toLowerCase())}`;
  return `Porque você ${fez}${quem}${dia}`;
}
/** "do Exército", "da Casa Rhovar", "do povo de Veyra", "de Brena". */
export function deQuem(nome: string) {
  if (/^Povo /.test(nome)) return 'do p' + nome.slice(1);
  if (/^(Exército|Conselho|Mestre|Capitão|Duque|Conde|Bispo)\b/.test(nome)) return 'do ' + nome;
  if (/^(Casa|Liga|Ordem|Guilda|Igreja|Coroa|Duquesa|Condessa)\b/.test(nome)) return 'da ' + nome;
  return 'de ' + nome;
}

// cada resposta é um gesto: o efeito vem dos dados (src/data/ecos.ts)
for (const e of ECOS) {
  const ev = { id: `eco-${e.id}`, tom: e.bom ? 'bom' : 'ruim' } as Evento;
  e.options.forEach((o, i) => {
    GESTURES[`eco:${e.id}:${i}`] = {
      cost: o.cost ?? 0,
      // o custo sai pelo gesto (src/engine/decrees.ts); aqui só o resto do efeito
      apply: (w, d) => {
        aplicar(w, ev, o, (d.target as ProvId) ?? 'valtheris', d.petitioner ?? '', 1, `${d.title}: ${o.label}`);
      },
    };
  });
}

/** Para testes que isolam outra cadeia: nenhuma escolha volta como eco nesta partida. */
export function calarEcos(w: World) {
  const E = ecos(w);
  E.sementes = [];
  for (const id of PEOPLE) E.atos[id] = Number.MAX_SAFE_INTEGER / 2;
  E.vistos = Object.fromEntries(ECOS.map((e) => [e.id, Number.MAX_SAFE_INTEGER / 2]));
}
export { ECO };
