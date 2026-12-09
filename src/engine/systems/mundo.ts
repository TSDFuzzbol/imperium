// Pedidos que nascem do estado do mundo (PROPOSTA de 29/11/2026).
// Diferente dos pedidos escritos à mão, estes voltam sempre que o mundo pede, com os números do momento:
// a província mais descontente, o pão mais caro, a guarnição mais desanimada, a dívida, a casa mais ofendida.
// Quem traz é a pessoa do elenco ligada àquele lugar, quando há uma.
import { falaPeloTesouro } from './cargos';
import { HOUSES, PROV_DATA } from '../../data/eldoria';
import { clamp, remember } from '../core';
import { PROVS } from '../types';
import type { Dispatch, DispatchOption, GroupId, HouseId, PersonId, ProvId, World } from '../types';
import { lowerHumor } from './people';
import { GESTURES, lembrar } from './elenco';
import { fmt } from './economy';

// ---------- calibração (todas PROPOSTA) ----------
const HUMOR_BAD = -3; // humor do povo que faz alguém vir reclamar
const PRICE_BAD = 1.35; // preço do grão (coroas a saca) que vira queixa
const MORALE_BAD = 0.7; // moral de guarnição que faz o capitão pedir prêmio
const PREMIO_POR_SOLDADO = 0.4; // coroas por soldado no prêmio
const DEBT_PAY = 20000; // quanto a Liga aceita receber de uma vez
const DEBT_RATE_CUT = 0.97; // juros caem 3% quando a coroa paga
const COIN_TO_PAY = 40000; // a Liga só propõe se o cofre aguenta
const CASA_BAD = 0; // aceitação da casa que faz a Dama oferecer ajuda

/** Quem fala por cada província. Onde o elenco não tem ninguém, vem um mensageiro sem nome. */
const VOICE: Partial<Record<ProvId, PersonId>> = { valtheris: 'brasia', veyra: 'bento', altamar: 'teseu', rhovan: 'ulric', esteren: 'clemencia', merovan: 'lisandro' };

export type Spec = Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'> & { severity: number };

const g = (gesture: string) => ({ verb: 'gesto' as const, dispatch: '', gesture });
const wait = (label: string, weight: number): DispatchOption => ({ label: 'Mandar dizer que não pode agora', decree: { verb: 'esperar', dispatch: '' }, mem: { label, weight } });
/** Escolhe uma das falas pelo dia (sem sorteio, para não mexer no RNG do mundo). */
const pick = (w: World, xs: string[]) => xs[Math.floor(w.day / 7) % xs.length];
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const who = (prov: ProvId, person?: PersonId) => (person ? {} : { who: `Mensageiro de ${PROV_DATA[prov].name}`, face: 'campones' as const });

/** Os pedidos que o mundo faria agora, do mais grave ao menos grave. */
/** Quantas províncias podem mandar a mesma queixa na mesma época (PROPOSTA): com 5 lugares por semana, uma só deixava a sala vazia. */
const MULTI = 3;

export function mundoSpecs(w: World): Spec[] {
  const out: Spec[] = [];

  // o povo mais descontente, com a queixa que mais pesa
  for (const sad of PROVS.map((p) => ({ p, h: lowerHumor(w.provinces[p]) })).sort((a, b) => a.h - b.h).filter((x) => x.h <= HUMOR_BAD).slice(0, MULTI)) {
    const P = w.provinces[sad.p], name = PROV_DATA[sad.p].name, person = VOICE[sad.p];
    const top = [...P.grievances].sort((a, b) => a.weight - b.weight)[0];
    out.push({
      severity: -sad.h, topic: `mundo:humor:${sad.p}`, target: sad.p, amount: 800,
      who: person ? 'Fala pelo povo' : '', person, face: 'campones', prov: sad.p, group: `povo:${sad.p}` as GroupId, urgent: false,
      ...who(sad.p, person),
      title: `${name} anda de cara fechada`,
      text: `"${pick(w, [`Em ${name}, o povo anda resmungando`, `Nas feiras de ${name}, ninguém fala bem do trono`, `Em ${name}, as tavernas estão cheias e as conversas, azedas`])}${top && top.weight < 0 ? `. O que mais se ouve é: ${lower(top.label)}` : '. Ninguém diz bem por quê'}. Uma palavra do trono ajudaria."`,
      options: [
        { label: 'Mandar um arauto ouvir o povo (800)', decree: g('mundo:arauto') },
        { label: `Isentar ${name} por 2 meses`, decree: { verb: 'isentar', prov: sad.p, months: 2 }, mem: { label: `Você isentou ${name} quando o povo resmungou`, weight: 4 } },
        wait('Você não mandou resposta ao povo descontente', -2),
      ],
    });
  }

  // o pão mais caro do reino
  // um cartão de pão caro por vez no reino todo: com várias províncias caras, eram dois ou três cartões iguais por mês (Tales, 03/12/2026)
  const paoRecente = Object.entries(w.topicRest ?? {}).some(([t, ate]) => t.startsWith('mundo:pao:') && ate > w.day) || w.dispatches.some((d) => !d.answered && d.topic?.startsWith('mundo:pao:'));
  if (!paoRecente) for (const dear of PROVS.map((p) => ({ p, v: w.provinces[p].price.grao })).sort((a, b) => b.v - a.v).filter((x) => x.v >= PRICE_BAD).slice(0, 1)) {
    const name = PROV_DATA[dear.p].name, person = VOICE[dear.p];
    const qty = Math.min(2000, Math.floor(w.granary / 500) * 500);
    out.push({
      severity: (dear.v - 1) * 40, topic: `mundo:pao:${dear.p}`, target: dear.p,
      who: person ? 'Fala pelo povo' : '', person, face: 'campones', prov: dear.p, group: `povo:${dear.p}` as GroupId, urgent: false,
      ...who(dear.p, person),
      title: `O pão subiu em ${name}`,
      text: `"A saca de grão em ${name} está a ${dear.v.toFixed(2).replace('.', ',')} coroas. ${pick(w, ['Quem ganha por dia já compra meio pão.', 'As padarias abrem tarde e fecham cedo.', 'As mães cortam o pão mais fino a cada semana.'])}"`,
      options: [
        ...(qty >= 500 ? [{ label: `Mandar ${fmt(qty)} sacas do celeiro`, decree: { verb: 'distribuir_grao' as const, prov: dear.p, qty }, mem: { label: `Você mandou grão quando o pão subiu em ${name}`, weight: 5 } }] : []),
        { label: 'Pedir aos mercadores que segurem o preço', decree: g('mundo:preco') },
        wait('Você deixou o pão caro sem resposta', -2),
      ],
    });
  }

  // a guarnição mais desanimada
  const low = PROVS.map((p) => ({ p, g: w.provinces[p].garrison })).filter((x) => x.g.soldiers >= 500).sort((a, b) => a.g.morale - b.g.morale)[0];
  if (low && low.g.morale < MORALE_BAD) {
    const name = PROV_DATA[low.p].name, person = low.p === 'rhovan' ? 'ulric' as const : undefined;
    const amount = Math.round((low.g.soldiers * PREMIO_POR_SOLDADO) / 100) * 100;
    out.push({
      severity: (MORALE_BAD - low.g.morale) * 100, topic: `mundo:moral:${low.p}`, target: low.p, amount,
      who: person ? 'Capitão da guarnição de Rhovan' : `Capitão da guarnição de ${name}`, person, face: 'soldado', prov: low.p, group: 'exercito', urgent: false,
      title: `A guarnição de ${name} está desanimada`,
      text: `"Os ${fmt(low.g.soldiers)} homens de ${name} ${pick(w, ['andam de cabeça baixa', 'jogam dados no turno da guarda', 'falam mais de casa do que de guerra'])}. A moral está em ${Math.round(low.g.morale * 100)}%. Um prêmio, mesmo pequeno, lembra a eles para quem lutam."`,
      options: [
        { label: `Pagar um prêmio (${fmt(amount)})`, decree: g('mundo:premio') },
        wait('Você não respondeu sobre a moral dos homens', -2),
      ],
    });
  }

  // a dívida com a Liga
  const T = w.treasury;
  if (T.debt >= DEBT_PAY && T.coin >= COIN_TO_PAY) out.push({
    severity: 3, topic: 'mundo:divida', amount: DEBT_PAY,
    who: 'Banqueiro da Liga Mercantil', person: 'lisandro', face: 'mercador', prov: 'merovan', group: 'liga', urgent: false,
    title: 'A Liga propõe abater a dívida',
    text: `"A coroa deve ${fmt(T.debt)} coroas e paga ${fmt(T.debt * T.interest)} de juros por mês. Se pagar ${fmt(DEBT_PAY)} agora, a Liga baixa um pouco os juros do resto."`,
    options: [
      { label: `Pagar ${fmt(DEBT_PAY)} da dívida`, decree: g('mundo:divida') },
      { label: 'Dizer que a coroa paga quando puder', decree: g('mundo:prazo') },
      wait('Você deixou a proposta da Liga sem resposta', -1),
    ],
  });

  // o mês fechou no vermelho: o tesoureiro propõe cortar a mesa da corte
  const gap = T.lastExpense - T.lastIncome;
  if (gap > 1000 && (w.aperto?.etapa ?? -1) < 0 && !w.aperto?.corte) out.push({ // com o cofre apertado, quem fala é o tesoureiro no cartão do aperto
    severity: 2, topic: 'mundo:contas', amount: Math.round(Math.min(gap, 3000) / 100) * 100,
    ...falaPeloTesouro(w), prov: 'valtheris', urgent: false,
    title: 'O mês fechou no vermelho',
    text: `"Entraram ${fmt(T.lastIncome)} coroas e saíram ${fmt(T.lastExpense)}. ${pick(w, ['A mesa da corte come como no tempo de Teodoro.', 'Os banquetes dos nobres saem do nosso cofre.', 'Cada vela do salão é paga pela coroa.'])} Cortar os banquetes poupa uns ${fmt(Math.min(gap, 3000))} já neste mês. Os nobres vão reclamar."`,
    options: [
      { label: 'Cortar os banquetes da corte', decree: g('mundo:banquetes') },
      { label: 'Manter a mesa como está', decree: g('mundo:mesa') },
      wait('Você deixou as contas para depois', -1),
    ],
  });

  // a casa mais ofendida (a Dama Vaelmont oferece falar com eles)
  if (w.groups['casa:vaelmont'].present) {
    const casa = (Object.keys(HOUSES) as HouseId[]).filter((h) => h !== 'vaelmont' && w.groups[`casa:${h}`].present)
      .map((h) => ({ h, a: w.groups[`casa:${h}`].acceptance })).sort((a, b) => a.a - b.a)[0];
    if (casa && casa.a < CASA_BAD) {
      const H = HOUSES[casa.h];
      const why = [...w.groups[`casa:${casa.h}`].memory].sort((a, b) => a.weight - b.weight)[0];
      out.push({
        severity: -casa.a / 2, topic: `mundo:casa:${casa.h}`, target: casa.h, amount: 2000,
        who: 'Chefe da Casa Vaelmont', person: 'ysolene', face: 'nobre', prov: 'valtheris', group: 'casa:vaelmont', urgent: false,
        title: `A ${H.name} está ofendida`,
        // a queixa vem entre aspas, como fala da outra casa: dita pela Dama sem aspas, parecia ela falando de si mesma (Tales, 09/12/2026)
        text: `"Majestade, a ${H.name} anda falando mal do trono.${why && why.weight < 0 ? ` Lá, o que mais repetem é: \u2018${why.label.replace(/[.]$/, '')}\u2019.${/Vaelmont|Dama/.test(why.label) ? ' Sim, é de mim e da minha casa que falam.' : ''}` : ''} Eu janto com eles na semana que vem. Se eu levar um presente de 2 mil coroas em nome do senhor, posso acalmar os ânimos."`,
        options: [
          { label: 'Mandar o presente pela Dama (2.000)', decree: g('mundo:interceder') },
          { label: 'Dizer que a coroa fala com as casas sem intermediária', decree: g('mundo:dispensar-dama') },
          wait('Você deixou a oferta da Dama sem resposta', -1),
        ],
      });
    }
  }
  return out.sort((a, b) => b.severity - a.severity);
}

// ---------- o que cada resposta faz ----------
const prov = (d: Dispatch) => d.target as ProvId;
const casaG = (w: World, h: string) => w.groups[`casa:${h}` as GroupId];
Object.assign(GESTURES, {
  'mundo:arauto': {
    cost: 800,
    apply: (w: World, d: Dispatch) => {
      const name = PROV_DATA[prov(d)].name;
      remember(w.provinces[prov(d)].grievances, { id: 'arauto', label: 'O arauto do rei veio ouvir', weight: 4, decay: 0.08, strata: ['camponeses', 'artesaos'] });
      if (d.person) lembrar(w, d.person, { id: 'arauto', label: `Você mandou um arauto ouvir ${name}`, weight: 3 });
    },
  },
  'mundo:preco': {
    cost: 0,
    apply: (w: World, d: Dispatch) => {
      const P = w.provinces[prov(d)];
      P.price.grao *= 0.93; // os mercadores seguram, a contragosto
      remember(w.groups.liga.memory, { id: 'preco', label: 'O soberano pediu que segurássemos o preço do grão', weight: -2, decay: 0.1, strata: [] });
      remember(P.grievances, { id: 'preco', label: 'O rei falou com os mercadores pelo pão', weight: 2, decay: 0.1, strata: ['camponeses', 'artesaos'] });
      if (d.person) lembrar(w, d.person, { id: 'preco', label: 'Você pediu aos mercadores que segurassem o preço', weight: 2 });
    },
  },
  'mundo:premio': {
    cost: (_w: World, d: Dispatch) => d.amount ?? 0,
    apply: (w: World, d: Dispatch) => {
      const G = w.provinces[prov(d)].garrison;
      G.morale = clamp(G.morale + 0.07, 0, 1);
      remember(w.groups.exercito.memory, { id: 'premio', label: 'O soberano pagou prêmio aos soldados', weight: 2, decay: 0.1, strata: [] });
      if (d.person) lembrar(w, d.person, { id: 'premio', label: 'Você pagou prêmio aos homens', weight: 3 });
    },
  },
  'mundo:divida': {
    cost: (_w: World, d: Dispatch) => d.amount ?? DEBT_PAY,
    apply: (w: World, d: Dispatch) => {
      w.treasury.debt = Math.max(0, w.treasury.debt - (d.amount ?? DEBT_PAY));
      w.treasury.interest *= DEBT_RATE_CUT;
      remember(w.groups.liga.memory, { id: 'divida', label: 'A coroa paga o que deve', weight: 3, decay: 0.08, strata: [] });
      lembrar(w, 'lisandro', { id: 'divida', label: 'Você abateu a dívida com a Liga', weight: 3 });
    },
  },
  'mundo:prazo': {
    cost: 0,
    apply: (w: World) => { lembrar(w, 'lisandro', { id: 'divida', label: 'Você pediu prazo para a dívida', weight: -2 }); },
  },
  'mundo:banquetes': {
    cost: 0,
    apply: (w: World, d: Dispatch) => {
      w.treasury.coin += d.amount ?? 0; // o que se deixou de gastar este mês
      for (const h of Object.keys(HOUSES) as HouseId[]) if (w.groups[`casa:${h}`].present) remember(w.groups[`casa:${h}`].memory, { id: 'banquetes', label: 'O plebeu cortou os banquetes da corte', weight: -2, decay: 0.1, strata: [] });
      remember(w.groups['povo:valtheris'].memory, { id: 'banquetes', label: 'O rei cortou a festa dos nobres', weight: 2, decay: 0.1, strata: [] });
      lembrar(w, 'otaviano', { id: 'contas', label: 'Você cortou os banquetes quando ele pediu', weight: 3 });
    },
  },
  'mundo:mesa': {
    cost: 0,
    apply: (w: World) => {
      for (const h of Object.keys(HOUSES) as HouseId[]) if (w.groups[`casa:${h}`].present) remember(w.groups[`casa:${h}`].memory, { id: 'banquetes', label: 'O soberano mantém a mesa farta', weight: 1, decay: 0.1, strata: [] });
      lembrar(w, 'otaviano', { id: 'contas', label: 'Você não quis cortar gastos', weight: -2 });
    },
  },
  'mundo:interceder': {
    cost: 2000,
    apply: (w: World, d: Dispatch) => {
      remember(casaG(w, d.target!).memory, { id: 'vaelmont-jantar', label: 'A Dama Vaelmont trouxe um presente do soberano', weight: 6, decay: 0.08, strata: [] });
      lembrar(w, 'ysolene', { id: 'interceder', label: 'Você pediu que ela falasse pela coroa', weight: 3 });
      remember(w.groups['casa:vaelmont'].memory, { id: 'interceder', label: 'O soberano precisa de nós', weight: 2, decay: 0.08, strata: [] });
    },
  },
  'mundo:dispensar-dama': {
    cost: 0,
    apply: (w: World) => { lembrar(w, 'ysolene', { id: 'interceder', label: 'Você disse que não precisa dela', weight: -3 }); },
  },
});
