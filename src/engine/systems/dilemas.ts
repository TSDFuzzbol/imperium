// Dilemas de verdade (PROPOSTA de 03/12/2026; Tales: "sinto que as escolhas n mudam nada").
// Medido antes: dizer sim a tudo deixava todos os grupos satisfeitos por 5 anos. Agora todo sim tem alguém do outro lado:
// - quando o soberano favorece um grupo, o rival desse grupo lembra (Liga x Ordem, Exército x Casa Rhovar, povo x casa da terra...);
// - quando recusa, o rival gosta um pouco;
// - cada opção mostra antes quem ganha e quem perde (a tela lê `previa`).
// A mágoa do rival tem teto, para a punição ficar dosada (regra do Tales).
import { HOUSES, PROV_DATA } from '../../data/eldoria';
import { PEOPLE_DATA } from '../../data/elenco';
import { EVENTO } from '../../data/eventos';
import { ECO } from '../../data/ecos';
import { PEDIDOS } from '../../data/pedidos';
import { DISPUTA } from '../../data/disputas';
import { clamp, remember, quando } from '../core';
import { PROVS } from '../types';
import type { Dispatch, DispatchOption, GroupId, HouseId, OptionMemory, ProvId, World } from '../types';
import { AO_RESPONDER, GESTURES } from './elenco';
import { ecos, porqueTexto } from './ecos';
import { chron, fact, fmtMonth } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import { groupName } from './politics';

// ---------- calibração (todas PROPOSTA) ----------
const PESO_MIN = 3; // respostas mais fracas que isto não incomodam ninguém do outro lado
const PARTE_SIM = 0.5; // quanto do agrado ao grupo vira mágoa no rival
const PARTE_NAO = 0.25; // quanto da recusa vira agrado no rival
const TETO = 18; // a mágoa (ou o agrado) de um rival por um mesmo grupo não passa disto
const ESQUECE = 0.12; // por mês
const COBRA_PESO = 5; // um favor deste tamanho pode trazer o rival para cobrar a parte dele
const COBRA_CHANCE = 0.35;
const COBRA_DIAS: [number, number] = [7, 21];
const COBRA_INTERVALO = 14; // dias entre duas cobranças na sala
const COBRA_VALOR: [number, number] = [1500, 3500]; // quanto o rival pede de compensação

/** Quem fica do outro lado de cada grupo, e por quê (PROPOSTA). */
export function rivaisDe(g: GroupId | string): { g: GroupId; por: string }[] {
  const fixos: Record<string, [string, string][]> = {
    liga: [['igreja', 'A Ordem não gosta de banqueiro mandando no palácio'], ['casa:merrow', 'Merrow vive dos pedágios que a Liga quer cortar']],
    igreja: [['liga', 'A Liga acha que a Ordem custa caro à coroa']],
    exercito: [['casa:rhovar', 'O duque quer os soldados dele, não os do rei'], ['liga', 'O soldo sai do imposto do comércio']],
    'casa:rhovar': [['exercito', 'Os capitães não querem um duque mandando na fronteira']],
    'casa:vaelmont': [['casa:avarenne', 'Avarenne não suporta ver Vaelmont mais perto do trono'], ['povo:valtheris', 'Valtheris acha que o rei virou amigo dos nobres']],
    'casa:avarenne': [['casa:vaelmont', 'Vaelmont não suporta ver Avarenne mais perto do trono'], ['casa:caldran', 'Caldran perde quando Altamar ganha']],
    'casa:caldran': [['casa:avarenne', 'Avarenne perde quando Caldris ganha']],
  };
  if (fixos[g]) return fixos[g].map(([x, por]) => ({ g: x as GroupId, por }));
  if (g.startsWith('povo:')) {
    const prov = g.slice(5) as ProvId;
    const h = PROV_DATA[prov].house;
    return [{ g: `casa:${h}` as GroupId, por: `A ${HOUSES[h].name} acha que o rei mima o povo de ${PROV_DATA[prov].name}` }];
  }
  if (g.startsWith('casa:')) {
    const h = HOUSES[g.slice(5) as HouseId];
    return [{ g: `povo:${h.prov}` as GroupId, por: `O povo de ${PROV_DATA[h.prov].name} paga o que a ${h.name} ganha` }];
  }
  return [];
}

/** Para quem a audiência fala: o grupo do cartão, ou o da pessoa, ou o povo da província. */
export function grupoDoPedido(d: Dispatch): GroupId | undefined {
  if (d.group) return d.group;
  if (d.person && PEOPLE_DATA[d.person].group) return PEOPLE_DATA[d.person].group;
  if (d.prov && PROVS.includes(d.prov)) return `povo:${d.prov}` as GroupId;
  return undefined;
}

/** Chamado a cada resposta: o outro lado lembra. */
export function oOutroLado(w: World, d: Dispatch, mem: OptionMemory | null, kind: string) {
  if (!mem || kind === 'adiar' || kind === 'ignorou') return;
  if (/^(disputa|palavra):/.test(d.topic ?? '')) return; // disputas já dizem quem ganha e quem perde (src/engine/systems/disputas.ts)
  if (Math.abs(mem.weight) < PESO_MIN) return;
  const g = grupoDoPedido(d);
  if (!g) return;
  const sim = mem.weight > 0;
  for (const r of rivaisDe(g)) {
    const G = w.groups[r.g];
    if (!G) continue;
    const peso = sim ? -mem.weight * PARTE_SIM : -mem.weight * PARTE_NAO;
    const id = `rival:${g}`;
    remember(G.memory, { id, label: sim ? r.por : `O soberano disse não ${aoGrupo(g)}`, weight: peso, decay: ESQUECE, strata: [] });
    const m = G.memory.find((x) => x.id === id)!;
    m.weight = clamp(m.weight, -TETO, TETO);
    if (sim) m.label = r.por; else if (m.weight > 0) m.label = `O soberano disse não ${aoGrupo(g)}`;
  }
  // um favor grande traz o outro lado à sala, pedindo a parte dele: dizer sim a todos sai caro
  if (sim && mem.weight >= COBRA_PESO && !(d.topic ?? '').startsWith('cobra:')) {
    const E = ecos(w), r = rng(w);
    const cs = (E.cobrancas ??= []);
    const alvo = rivaisDe(g).filter((x) => w.groups[x.g] && !cs.some((c) => c.rival === x.g));
    if (alvo.length && rand(r) < COBRA_CHANCE) {
      const x = alvo[Math.floor(rand(r) * alvo.length)];
      const [a, b] = COBRA_DIAS, [v0, v1] = COBRA_VALOR;
      cs.push({ dia: w.day + a + Math.floor(rand(r) * (b - a + 1)), feito: w.day, rival: x.g, contra: g, por: x.por, acao: mem.label,
        valor: Math.round((v0 + rand(r) * (v1 - v0)) / 100) * 100 });
    }
  }
}
function rng(w: World): RngState {
  if (!w.rngDilema) w.rngDilema = seedRng((w.seed ^ 0x0d11e3a) >>> 0);
  return w.rngDilema;
}
export interface Cobranca { dia: number; feito: number; rival: GroupId; contra: GroupId; por: string; acao: string; valor: number }

const FACE: Record<string, Dispatch['face']> = { igreja: 'clerigo', liga: 'mercador', exercito: 'soldado' };
const QUEM_COBRA: Record<string, string> = { igreja: 'Cônego da Ordem da Fé', liga: 'Procurador da Liga Mercantil', exercito: 'Coronel do Exército' };

type Add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void;
/** Chamado por makeDispatches: o rival chega para cobrar a parte dele. */
export function cobrancasDispatches(w: World, add: Add) {
  const E = ecos(w);
  const cs = E.cobrancas ?? [];
  if (w.day - (E.ultimaCobranca ?? -999) < COBRA_INTERVALO) return;
  const c = cs.filter((x) => x.dia <= w.day).sort((a, b) => a.dia - b.dia)[0];
  if (!c) return;
  cs.splice(cs.indexOf(c), 1);
  const nome = groupName(c.rival);
  const prov = c.rival.startsWith('povo:') ? c.rival.slice(5) as ProvId : c.rival.startsWith('casa:') ? HOUSES[c.rival.slice(5) as HouseId].prov : 'valtheris';
  const casa = c.rival.startsWith('casa:');
  const topic = `cobra:${c.rival}:${w.seq}`;
  add(topic, {
    who: QUEM_COBRA[c.rival] ?? (casa ? `Emissário da ${nome}` : `Porta-voz do povo de ${PROV_DATA[prov].name}`),
    face: FACE[c.rival] ?? (casa ? 'nobre' : 'campones'), prov, group: c.rival, urgent: false, target: prov, amount: c.valor,
    title: `${nome} quer a parte ${dele(c.rival)}`,
    text: `"O senhor deu ${aoGrupo(c.contra)} o que pediram, Majestade. ${c.por}. Viemos pedir a nossa parte: ${c.valor.toLocaleString('pt-BR')} coroas, ou que o senhor diga na nossa cara que não somos iguais."`,
    eco: { acao: c.acao, titulo: '', dia: c.feito, bom: false, quem: groupName(c.contra) },
    options: [
      { label: `Compensar (${c.valor.toLocaleString('pt-BR')})`, decree: { verb: 'gesto', dispatch: '', gesture: 'cobra:pagar' }, mem: { label: 'Você compensou o nosso lado', weight: 4 } },
      { label: 'Dizer que a coroa não faz troca', decree: { verb: 'gesto', dispatch: '', gesture: 'cobra:nao' }, mem: { label: 'Você disse que a coroa não faz troca', weight: -4 } },
    ],
  });
  const d = w.dispatches.find((x) => x.topic === topic);
  if (d) {
    E.ultimaCobranca = w.day;
    E.historia.push({ id: `cobra:${c.rival}`, dia: w.day, bom: false, titulo: d.title, porque: porqueTexto(d.eco!), prov });
  }
}
GESTURES['cobra:pagar'] = {
  cost: (_w, d) => d.amount ?? 0,
  apply: (w, d) => {
    const f = fact(w, `cobra:${d.group}`, `${groupName(d.group!)} recebeu a parte ${dele(d.group!)}`, [{ label: 'Saiu do cofre', amount: -(d.amount ?? 0) }], { source: 'a sala do trono' });
    remember(w.groups[d.group!].memory, { id: `cobra:${d.group}`, label: 'O soberano nos tratou como iguais', weight: 5, decay: ESQUECE, strata: [], fact: f });
    chron(w, { kind: 'tesouro', weight: 1, fact: f, title: d.title, text: `${porque(d)}, ${groupName(d.group!)} veio cobrar a parte ${dele(d.group!)}. O soberano pagou ${(d.amount ?? 0).toLocaleString('pt-BR')} coroas.` });
  },
};
GESTURES['cobra:nao'] = {
  cost: 0,
  apply: (w, d) => {
    const f = fact(w, `cobra:${d.group}`, `${groupName(d.group!)} saiu sem a parte ${dele(d.group!)}`, [{ label: 'O soberano não fez troca' }], { source: 'a sala do trono' });
    remember(w.groups[d.group!].memory, { id: `cobra:${d.group}`, label: 'O soberano disse que não somos iguais', weight: -6, decay: ESQUECE, strata: [], fact: f });
    chron(w, { kind: 'politica', weight: 1, fact: f, title: d.title, text: `${porque(d)}, ${groupName(d.group!)} veio cobrar a parte ${dele(d.group!)} e saiu de mãos vazias.` });
  },
};
const porque = (d: Dispatch) => `Porque o soberano ${d.eco ? d.eco.acao.replace(/^Você /i, '').replace(/[.]$/, '') : 'favoreceu outro grupo'} (${d.eco ? quando(d.eco.dia) : ''})`;
AO_RESPONDER.push(oOutroLado);
/** "ao Exército", "à Liga Mercantil", "ao povo de Veyra", "à Casa Vaelmont". */
export const aoGrupo = (g: string) => {
  const n = groupName(g);
  return n.startsWith('Povo') ? 'ao p' + n.slice(1) : n === 'Exército' ? 'ao Exército' : 'à ' + n;
};
/** Exército e povo são "ele"; Liga, Ordem e casas são "ela". */
const dele = (g: string) => (g === 'exercito' || g.startsWith('povo:') ? 'dele' : 'dela');

// ---------- prévia para a tela ----------
export interface Previa { ganha: string[]; perde: string[] }
/** Quem gosta e quem não gosta desta opção, antes de escolher. Só nomes; os números ficam nos Fios. */
export function previa(w: World, d: Dispatch, o: DispatchOption): Previa {
  const dp = previaDisputa(o);
  if (dp) return dp;
  const sobe = new Map<string, number>();
  const add = (g: string, x: number) => { if (w.groups[g]) sobe.set(g, (sobe.get(g) ?? 0) + x); };
  const g = grupoDoPedido(d);
  const peso = o.mem?.weight ?? (o.decree.verb === 'esperar' ? -2 : 0);
  if (g && Math.abs(peso) >= 1) add(g, peso);
  if (g && Math.abs(peso) >= PESO_MIN) for (const r of rivaisDe(g)) add(r.g, peso > 0 ? -peso * PARTE_SIM : -peso * PARTE_NAO);
  // o que a opção escrita já diz que faz com os grupos (acontecimentos, pedidos e ecos)
  if (o.decree.verb === 'gesto') {
    const parts = o.decree.gesture.split(':');
    const tipo = parts[0], id = parts.slice(1, -1).join(':'), i = parts[parts.length - 1];
    const prov = (d.target ?? d.prov) as ProvId | undefined;
    const casa = prov && PROV_DATA[prov] ? `casa:${PROV_DATA[prov].house}` : '';
    const grupos = tipo === 'evento' ? (i.startsWith('s') ? EVENTO[id]?.sinal?.options[+i.slice(1)] : EVENTO[id]?.options[+i])?.grupos
      : tipo === 'eco' ? ECO[id]?.options[+i]?.grupos
      : tipo === 'pedido' ? PEDIDOS.find((x) => x.id === id)?.options[+i]?.groups
      : undefined;
    for (const [gg, , p] of grupos ?? []) add(gg === 'casa' ? casa : gg, p);
  }
  const nomes = (xs: [string, number][]) => xs.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2).map(([x]) => curto(x));
  return { ganha: nomes([...sobe].filter(([, x]) => x >= 1)), perde: nomes([...sobe].filter(([, x]) => x <= -1)) };
}
/** Disputas e a hora de cumprir: quem ganha e quem perde está escrito em cada opção. */
function previaDisputa(o: DispatchOption): Previa | null {
  if (o.decree.verb !== 'gesto') return null;
  const [tipo, id, l] = o.decree.gesture.split(':');
  const x = DISPUTA[id];
  if (!x || (tipo !== 'disputa' && tipo !== 'palavra')) return null;
  const A = curto(x.a.g), B = curto(x.b.g);
  if (l === 'a') return { ganha: [A], perde: [B] };
  if (l === 'b') return { ganha: [B], perde: [A] };
  return { ganha: [A, B], perde: [] };
}
const curto = (g: string) => groupName(g).replace(/^Povo de /, 'Povo de ').replace(/^Ordem da Fé$/, 'Ordem').replace(/^Liga Mercantil$/, 'Liga');
