// Dilemas de verdade (PROPOSTA de 03/12/2026; Tales: "sinto que as escolhas n mudam nada").
// Medido antes: dizer sim a tudo deixava todos os grupos satisfeitos por 5 anos. Agora todo sim tem alguém do outro lado:
// - quando o soberano favorece um grupo, o rival desse grupo lembra (Liga x Ordem, Exército x Casa Rhovar, povo x casa da terra...);
// - quando recusa, o rival gosta um pouco;
// - nada disso aparece antes nas opções (Tales, 03/12/2026: "vira um jogo de estatistica e nao imersivo"); aparece depois, na reação, nos ecos e na carta.
// A mágoa do rival tem teto, para a punição ficar dosada (regra do Tales).
import { HOUSES, PROV_DATA } from '../../data/eldoria';
import { PEOPLE_DATA } from '../../data/elenco';
import { clamp, remember, quando } from '../core';
import { PROVS } from '../types';
import type { Dispatch, GroupId, HouseId, OptionMemory, ProvId, World } from '../types';
import { AO_RESPONDER, GESTURES } from './elenco';
import { deQuem, ecos, porqueTexto } from './ecos';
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
  // "por" aparece na fala de quem vem cobrar e na memória do grupo: tem que explicar sozinho quem perde e por quê.
  const fixos: Record<string, [string, string][]> = {
    liga: [['igreja', 'A Ordem da Fé não gosta de ver banqueiros da Liga mandando no palácio'], ['casa:merrow', 'A Casa Merrow vive dos pedágios que a Liga quer diminuir']],
    igreja: [['liga', 'A Liga Mercantil acha que a Ordem da Fé custa caro demais à coroa']],
    exercito: [['casa:rhovar', 'A Casa Rhovar tem soldados próprios, pagos pelo duque, e não quer ver o Exército do rei mais forte que os soldados dela'], ['liga', 'O soldo dos soldados sai do imposto que os mercadores pagam']],
    'casa:rhovar': [['exercito', 'Os capitães do Exército não querem o duque de Rhovar mandando na fronteira']],
    'casa:vaelmont': [['casa:avarenne', 'A Casa Avarenne não suporta ver a Casa Vaelmont mais perto do trono'], ['povo:valtheris', 'O povo de Valtheris acha que o rei virou amigo dos nobres']],
    'casa:avarenne': [['casa:vaelmont', 'A Casa Vaelmont não suporta ver a Casa Avarenne mais perto do trono'], ['casa:caldran', 'Quando Altamar ganha, a Casa Caldran perde']],
    'casa:caldran': [['casa:avarenne', 'Quando Caldris ganha, a Casa Avarenne perde']],
  };
  if (fixos[g]) return fixos[g].map(([x, por]) => ({ g: x as GroupId, por }));
  if (g.startsWith('povo:')) {
    const prov = g.slice(5) as ProvId;
    const h = PROV_DATA[prov].house;
    return [{ g: `casa:${h}` as GroupId, por: `A ${HOUSES[h].name} acha que o rei dá demais ao povo de ${PROV_DATA[prov].name}` }];
  }
  if (g.startsWith('casa:')) {
    const h = HOUSES[g.slice(5) as HouseId];
    return [{ g: `povo:${h.prov}` as GroupId, por: `O povo de ${PROV_DATA[h.prov].name} acha que é ele quem paga pelo que a ${h.name} ganha` }];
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
    title: `${maiusc(oGrupo(c.rival))} pede o mesmo que ${oGrupo(c.contra)} ganhou`,
    text: `"Majestade, ${quandoMin(c.feito)} o senhor atendeu ao pedido ${deQuem(groupName(c.contra))}. ${c.por}. Viemos pedir o mesmo cuidado: ${c.valor.toLocaleString('pt-BR')} coroas ${PARA_QUE[c.rival] ?? PARA_QUE[kindDe(c.rival)]}. Se o senhor não quiser pagar, que diga aqui, na nossa frente, que não vai tratar a nós como tratou a eles."`,
    eco: { acao: c.acao, titulo: '', dia: c.feito, bom: false, quem: groupName(c.contra) },
    options: [
      { label: `Pagar ${c.valor.toLocaleString('pt-BR')} coroas ${dePronome(c.rival)}`, decree: { verb: 'gesto', dispatch: '', gesture: 'cobra:pagar' }, mem: { label: 'Você pagou a nós o mesmo que pagou ao outro lado', weight: 4 } },
      { label: 'Recusar: a coroa não paga um grupo só porque pagou outro', decree: { verb: 'gesto', dispatch: '', gesture: 'cobra:nao' }, mem: { label: 'Você disse que a coroa não paga um grupo só porque pagou outro', weight: -4 } },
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
    const f = fact(w, `cobra:${d.group}`, `${groupName(d.group!)} recebeu o mesmo que o outro lado`, [{ label: 'Saiu do cofre', amount: -(d.amount ?? 0) }], { source: 'a sala do trono' });
    remember(w.groups[d.group!].memory, { id: `cobra:${d.group}`, label: 'O soberano nos tratou como tratou o outro lado', weight: 5, decay: ESQUECE, strata: [], fact: f });
    chron(w, { kind: 'tesouro', weight: 1, fact: f, title: d.title, text: `${porque(d)}, ${oGrupo(d.group!)} veio pedir o mesmo para si. O soberano pagou ${(d.amount ?? 0).toLocaleString('pt-BR')} coroas.` });
  },
};
GESTURES['cobra:nao'] = {
  cost: 0,
  apply: (w, d) => {
    const f = fact(w, `cobra:${d.group}`, `${groupName(d.group!)} pediu o mesmo que o outro lado e saiu sem nada`, [{ label: 'O soberano recusou pagar' }], { source: 'a sala do trono' });
    remember(w.groups[d.group!].memory, { id: `cobra:${d.group}`, label: 'O soberano não quis nos tratar como tratou o outro lado', weight: -6, decay: ESQUECE, strata: [], fact: f });
    chron(w, { kind: 'politica', weight: 1, fact: f, title: d.title, text: `${porque(d)}, ${oGrupo(d.group!)} veio pedir o mesmo para si e saiu de mãos vazias.` });
  },
};
const porque = (d: Dispatch) => `Porque o soberano ${d.eco ? d.eco.acao.replace(/^Você /i, '').replace(/[.]$/, '') : 'favoreceu outro grupo'}${d.eco ? ` ${quandoMin(d.eco.dia)}` : ''}`;
/** "em março de 1427", ou "antes da coroa". */
const quandoMin = (dia: number) => (dia < 0 ? 'antes da coroa' : `em ${minusc(quando(dia))}`);
const minusc = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const kindDe = (g: string) => (g.startsWith('casa:') ? 'casa' : g.startsWith('povo:') ? 'povo' : g);
/** Para que o grupo diz que quer o dinheiro: sem isso, "a nossa parte" não diz nada. */
const PARA_QUE: Record<string, string> = {
  'casa:rhovar': 'para pagar os soldados do duque',
  exercito: 'para o soldo dos capitães', liga: 'para os mercadores que pagam o imposto', igreja: 'para as obras e as esmolas da Ordem',
  casa: 'para a casa e os soldados dela', povo: 'em obras para a província',
};
/** "à Casa Rhovar", "ao Exército": para o botão dizer a quem vai o dinheiro. */
const dePronome = (g: string) => aoGrupo(g);
AO_RESPONDER.push(oOutroLado);
/** "ao Exército", "à Liga Mercantil", "ao povo de Veyra", "à Casa Vaelmont". */
export const aoGrupo = (g: string) => {
  const n = groupName(g);
  return n.startsWith('Povo') ? 'ao p' + n.slice(1) : n === 'Exército' ? 'ao Exército' : 'à ' + n;
};
/** "o Exército", "a Liga Mercantil", "o povo de Veyra", "a Casa Rhovar". */
export const oGrupo = (g: string) => {
  const n = groupName(g);
  return n.startsWith('Povo') ? 'o p' + n.slice(1) : n === 'Exército' ? 'o Exército' : 'a ' + n;
};
const maiusc = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
