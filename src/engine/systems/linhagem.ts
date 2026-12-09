// Casamento com peso e herdeiro que cresce (PROPOSTA, thread "Dar peso ao casamento e ao herdeiro", 08/12/2026).
// Ideia aprovada pelo Tales em 08/12/2026 ("pode fazer todas"): a escolha do casamento mexe com as casas nobres,
// e o herdeiro cresce de verdade. Textos, regras e números abaixo são PROPOSTA.
//
// 1. O casamento e as casas
//    - Casar com uma aliança: a casa paga o dote (o cofre recebe) e vira família da coroa. Depois, de tempos em tempos,
//      o cônjuge traz um pedido da casa dele, e o soberano fica entre o cônjuge e as outras casas.
//    - Quem foi cortejado e ficou para trás (a "preterida") leva o rancor para a casa. Meses depois, casa com outra casa,
//      e as duas viram uma família só: o convite chega ao castelo.
//    - Casar com alguém do povo: o povo comemora, e as casas esnobam o cônjuge na frente da corte.
// 2. O herdeiro cresce: um marco por fase da vida, cada um uma cena com escolha (batizado e padrinho, primeira palavra,
//    a febre, o preceptor, a primeira vez na corte, o noivado, a rebeldia, a maioridade). O que se escolhe forma o
//    jeito (systems/herdeiro.ts), o que ele aprende, quem fica do lado dele e como a corte o recebe quando herdar.
// Regra de imersão (ADR-0017): o botão diz o que o soberano faz, nunca o que vai acontecer. Punição dosada: nada
// aqui mata ou estraga a partida; a febre sempre passa.
// Só regras: o mês chama `linhagemMensal` (abre no máximo uma cena), a agenda chama `aoCasar` e `tardeDeEnsino`,
// o legado chama `linhagemNaCoroa`. As cenas rodam pelo motor de cenas (systems/cenas.ts).
import { PROV_DATA } from '../../data/eldoria';
import { PRETENDENTES, PRET_IDS } from '../../data/pretendentes';
import type { PretId } from '../../data/pretendentes';
import { chron, clamp, fact, remember } from '../core';
import { rand } from '../rng';
import type { GroupId, PersonId, ProvId, SkillId, World } from '../types';
import type { Batida, CenaFora, Contexto } from './cenas';
import { gone, lembrar } from './elenco';
import type { Filho } from './familia';
import { EIXOS, JEITO_MAX, temperamento, tracoForte } from './herdeiro';
import type { Eixo, Jeito } from './herdeiro';
import { groupName } from './politics';

// ---------- calibração (todas PROPOSTA) ----------
const ANO = 360;
export const DOTE: Partial<Record<PretId, number>> = { celene: 3000, dario: 2000, mirela: 4000 }; // coroas que a casa paga no casamento
const PRETERIDA_MIN = 25; // afeto a partir do qual quem ficou para trás se sente preterido
const PRETERIDA_CASA = 150; // dias até quem ficou para trás casar em outra casa
const PEDIDO_PRIMEIRO = 120, PEDIDO_INTERVALO = 180; // dias até o cônjuge trazer o primeiro (e o próximo) pedido da casa
const DESFEITA_PRIMEIRA = 90, DESFEITA_INTERVALO = 240; // dias até as casas esnobarem o cônjuge do povo
const PRESENTE = 500, LEMBRANCA = 200; // coroas: ir ao casamento da preterida, ou só mandar presente
const MEDICO = 800; // coroas: o médico da corte na febre
const PRECEPTOR_JEITO = 0.25; // por mês, o quanto o preceptor puxa o jeito
const PRECEPTOR_ENSINO = 120; // dias entre uma lição que conta (ensino) e outra
const MEM_LONGA = 0.03; // o padrinho e o noivado ficam muito tempo na memória das casas

// ---------- estado (em Familia e Filho: campos opcionais, saves antigos começam vazios) ----------
export interface CasasDoCasamento {
  dote?: number; // coroas recebidas
  preterida?: { id: PretId; desde: number; fim?: boolean; com?: GroupId };
  pedidos?: string[]; // pedidos da casa já trazidos
  proximoPedido?: number;
  desfeitas?: string[];
  proximaDesfeita?: number;
  unioes?: [GroupId, GroupId][]; // casas que viraram uma família só (para as tramas lerem)
}
export interface Crescer {
  marcos?: string[]; // marcos já vividos
  padrinho?: GroupId;
  preceptor?: PreceptorId;
  licao?: number; // último dia de lição que contou
  noivo?: GroupId | 'livre';
  adiado?: boolean; // o soberano já respondeu "ainda é cedo" uma vez
  tarefa?: Tarefa;
  tarefaProv?: ProvId;
  decisao?: { com: GroupId; cumpriu: boolean | null }; // o que o herdeiro decidiu, guardado quando a cena abre
  casou?: { com: GroupId; cumpriu: boolean | null }; // aos 18: com quem o herdeiro casou e se cumpriu o noivado (null: não havia noivado)
}
export type PreceptorId = 'frade' | 'capitao' | 'escrivao' | 'mestre' | 'casa' | 'voce';
export type Tarefa = 'provincia' | 'guarda' | 'conselho' | 'perto';

const familia = (w: World) => w.familia;
const casas = (w: World): CasasDoCasamento => (familia(w)!.casas ??= {});
const cresc = (f: Filho): Crescer => (f.crescer ??= {});
export const crescerDe = (f: Filho): Crescer => f.crescer ?? {};
const herdeiro = (w: World) => w.familia?.filhos?.[0];
const idade = (w: World, f: Filho) => Math.floor((w.day - f.nasceu) / ANO);
const conjuge = (w: World) => w.familia?.conjuge?.id;

// ---------- auxiliares ----------
const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const oa = (fem: boolean) => (fem ? 'a' : 'o');
const pai = (w: World) => (w.sovereign.title === 'rainha' ? 'mãe' : 'pai');
const primeiro = (n: string) => n.split(' ')[0];
const casasPresentes = (w: World) => Object.values(w.groups).filter((g) => g.id.startsWith('casa:') && g.present).map((g) => g.id as GroupId);
const sogra = (w: World): GroupId | undefined => { const c = conjuge(w); return c && PRETENDENTES[c].tipo === 'alianca' ? PRETENDENTES[c].grupo : undefined; };
const casaNome = (g: GroupId) => groupName(g);
/** "da Casa Dorn", "do povo de Valtheris", "do Exército": o grupo com a contração certa. */
const daGrupo = (g: GroupId) => (g.startsWith('povo:') ? `do ${groupName(g).charAt(0).toLowerCase()}${groupName(g).slice(1)}` : g === 'exercito' ? 'do Exército' : `da ${groupName(g)}`);
const oGrupo = (g: GroupId) => (g.startsWith('povo:') ? `O ${groupName(g).charAt(0).toLowerCase()}${groupName(g).slice(1)}` : g === 'exercito' ? 'O Exército' : `A ${groupName(g)}`);
function grupo(w: World, g: GroupId, id: string, label: string, peso: number, f?: string, decay = 0.08) {
  if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight: peso, decay, strata: [], fact: f });
}
const fio = (w: World, key: string, label: string, fatores: { label: string; amount?: number }[], extra: Record<string, unknown> = {}) =>
  fact(w, key, label, fatores, { source: 'você mesmo', ...extra });
const afeto = (w: World, id: PretId, d: number) => { const f = familia(w)!; f.afeto[id] = clamp(Math.round((f.afeto[id] ?? PRETENDENTES[id].afeto0) + d), 0, 100); };
const afetoAgora = (w: World, id: PretId) => w.familia?.afeto[id] ?? PRETENDENTES[id].afeto0;
/** Mexe no jeito sem passar pelo "viu" (o que o preceptor ensina e o que a escolha do marco marca). */
function puxar(f: Filho, d: Jeito, k = 1) {
  const j = (f.jeito ??= {});
  for (const e of EIXOS) if (d[e]) j[e] = clamp(Math.round(((j[e] ?? 0) + d[e]! * k) * 100) / 100, -JEITO_MAX, JEITO_MAX);
}
const filhoDaCena = (w: World, c: CenaFora) => w.familia?.filhos?.find((x) => x.id === c.alvo);
const fh = (x: Contexto) => filhoDaCena(x.w, x.c)!;
const ele = (f: Filho) => (f.female ? 'ela' : 'ele');
function marcar(w: World, f: Filho, titulo: string, text: string, fa: string, peso = 2) {
  chron(w, { kind: 'reinado', weight: peso, fact: fa, title: titulo, text });
}
/** A casa mais de mal com a coroa entre as presentes (sem a da família), para quem o batizado pode ser um aceno. */
function casaDeMal(w: World, fora: (GroupId | undefined)[]) {
  return casasPresentes(w).filter((g) => !fora.includes(g)).sort((a, b) => w.groups[a].acceptance - w.groups[b].acceptance || a.localeCompare(b))[0];
}
function casaDeBem(w: World, fora: (GroupId | undefined)[]) {
  return casasPresentes(w).filter((g) => !fora.includes(g)).sort((a, b) => w.groups[b].acceptance - w.groups[a].acceptance || a.localeCompare(b))[0];
}

// =====================================================================
// 1. O casamento e as casas
// =====================================================================

/** Chamado pela agenda logo depois de um pedido de casamento aceito: o dote e quem ficou para trás. Retorna texto extra. */
export function aoCasar(w: World): string {
  const id = conjuge(w);
  const fam = familia(w);
  if (!id || !fam) return '';
  const C = casas(w), P = PRETENDENTES[id];
  let extra = '';
  const dote = DOTE[id];
  if (P.tipo === 'alianca' && dote && C.dote === undefined) {
    w.treasury.coin += dote;
    C.dote = dote;
    const f = fio(w, 'casamento:dote', `O dote da ${casaNome(P.grupo)}`, [{ label: `A ${casaNome(P.grupo)} pagou o dote`, amount: dote }], { value: dote, unit: 'coroas' });
    chron(w, { kind: 'reinado', weight: 2, fact: f, title: 'O dote chegou', text: `Doze carroças subiram a ladeira do castelo com o dote da ${casaNome(P.grupo)}: ${dote.toLocaleString('pt-BR')} coroas, prata lavrada e um cavalo branco que ninguém consegue montar.` });
    extra += ` A ${casaNome(P.grupo)} mandou o dote: ${dote.toLocaleString('pt-BR')} coroas.`;
  }
  C.proximoPedido = P.tipo === 'alianca' ? w.day + PEDIDO_PRIMEIRO : undefined;
  C.proximaDesfeita = P.tipo === 'amor' ? w.day + DESFEITA_PRIMEIRA : undefined;
  // quem foi cortejado de verdade e ficou para trás: a aliança com mais afeto
  const outra = PRET_IDS.filter((x) => x !== id && PRETENDENTES[x].tipo === 'alianca' && (fam.afeto[x] ?? 0) >= PRETERIDA_MIN)
    .sort((a, b) => (fam.afeto[b] ?? 0) - (fam.afeto[a] ?? 0))[0];
  if (outra && !C.preterida) {
    const O = PRETENDENTES[outra];
    C.preterida = { id: outra, desde: w.day };
    const f = fio(w, 'casamento:preterida', `${O.name} ficou para trás`, [{ label: `Você cortejou ${primeiro(O.name)} e casou com outra pessoa` }, { label: `A ${casaNome(O.grupo)} não esquece`, amount: -4 }]);
    grupo(w, O.grupo, 'casamento:preterida', `A coroa brincou com ${primeiro(O.name)}`, -4, f, 0.05);
    chron(w, { kind: 'reinado', weight: 2, fact: f, title: `${O.name} não foi ao casamento`, text: `${O.name} não apareceu na catedral. A ${casaNome(O.grupo)} mandou um primo distante e um presente pequeno demais para não ser recado.` });
  }
  return extra;
}

// ----- os pedidos da casa, pela boca do cônjuge -----
interface Pedido {
  id: string;
  casa: GroupId;
  texto: (w: World, nome: string) => string;
  custo?: number; // coroas que atender custa
  ganha: { g: GroupId; peso: number; label: string }[]; // quem lembra quando o soberano atende
}
const PEDIDOS: Pedido[] = [
  { id: 'avr:porto', casa: 'casa:avarenne', texto: (_w, n) => `${n} senta na beira da cama e fala baixo: o primo Tiago quer ser capitão do porto de Altamar. "Ele é bom no que faz. E a minha mãe não me deixa em paz."`, ganha: [{ g: 'casa:avarenne', peso: 4, label: 'O soberano deu o porto a um Avarenne' }, { g: 'casa:merrow', peso: -2, label: 'O porto de Altamar virou coisa dos Avarenne' }] },
  { id: 'avr:pedagio', casa: 'casa:avarenne', custo: 600, texto: (_w, n) => `${n} traz uma carta do pai: os navios da casa queriam entrar no porto da capital sem pagar pedágio, "como família".`, ganha: [{ g: 'casa:avarenne', peso: 3, label: 'Os navios da família não pagam pedágio' }, { g: 'liga', peso: -2, label: 'Uns pagam pedágio, outros são família' }] },
  { id: 'avr:navio', casa: 'casa:avarenne', texto: (_w, n) => `${n} pede, quase sem jeito: a casa vai lançar um navio novo e gostaria que o soberano quebrasse a garrafa no casco. "Só uma manhã. Para eles, é tudo."`, ganha: [{ g: 'casa:avarenne', peso: 3, label: 'O soberano foi ao nosso cais' }, { g: 'casa:vaelmont', peso: -1, label: 'O soberano tem tempo para os Avarenne' }] },
  { id: 'vey:vale', casa: 'casa:deveyr', texto: (_w, n) => `${n} desenrola um mapa velho na mesa do quarto: as terras do vale do Sorn, que Teodoro tomou da casa. "Meu pai pede de volta. Só isso. Pela família."`, ganha: [{ g: 'casa:deveyr', peso: 5, label: 'O vale do Sorn voltou para nós' }, { g: 'povo:veyra', peso: -2, label: 'Os camponeses do Sorn voltaram a pagar aos senhores' }] },
  { id: 'vey:guarda', casa: 'casa:deveyr', texto: (_w, n) => `${n} diz que a guarda de Veyra devia ser comandada por um Veyr. "É a nossa fronteira. Quem conhece aquela terra somos nós."`, ganha: [{ g: 'casa:deveyr', peso: 4, label: 'Um Veyr comanda a guarda de Veyra' }, { g: 'exercito', peso: -2, label: 'A guarda de Veyra virou guarda da casa' }] },
  { id: 'vey:trigo', casa: 'casa:deveyr', custo: 800, texto: (_w, n) => `${n} pede que a coroa compre o trigo da casa a preço de antes da colheita. "Foi um ano ruim para eles. Para nós, é pouco."`, ganha: [{ g: 'casa:deveyr', peso: 3, label: 'A coroa pagou bem pelo nosso trigo' }] },
  { id: 'dor:mina', casa: 'casa:dorn', texto: (_w, n) => `${n} chega com as mãos sujas de tinta: a casa quer a concessão da mina nova de Ferrocova. "O tio fez as contas. Eu conferi. Estão certas."`, ganha: [{ g: 'casa:dorn', peso: 5, label: 'Ferrocova é dos Dorn' }, { g: 'casa:caldran', peso: -2, label: 'O ferro de Ferrocova ficou com os Dorn' }] },
  { id: 'dor:soldados', casa: 'casa:dorn', custo: 500, texto: (_w, n) => `${n} conta que homens de Mordane rondam as minas da casa à noite. O tio pede soldados da coroa, pagos pela coroa.`, ganha: [{ g: 'casa:dorn', peso: 3, label: 'A coroa guardou as nossas minas' }, { g: 'exercito', peso: -1, label: 'Soldados viraram vigias de mina' }] },
  { id: 'dor:primo', casa: 'casa:dorn', texto: (_w, n) => `${n} não olha nos seus olhos: um primo está preso em Dornhelm por bater num capataz até ele não levantar. A casa pede perdão real.`, ganha: [{ g: 'casa:dorn', peso: 3, label: 'O soberano perdoou o nosso primo' }, { g: 'povo:dornhelm', peso: -3, label: 'Um Dorn bateu num capataz e saiu livre' }] },
];

function pedidoDaVez(w: World): Pedido | undefined {
  const g = sogra(w), C = casas(w);
  return g ? PEDIDOS.find((p) => p.casa === g && !C.pedidos?.includes(p.id)) : undefined;
}
const pedidoDaCena = (x: Contexto) => PEDIDOS.find((p) => p.id === x.c.batidas[x.c.passo].slice('casa:pedido:'.length))!;
function atender(w: World, p: Pedido, f?: string, k = 1) {
  if (p.custo) w.treasury.coin -= p.custo;
  for (const x of p.ganha) grupo(w, x.g, `pedido:${p.id}`, x.label, Math.round(x.peso * k), f);
}
const PEDIDO_BATIDAS: Batida[] = PEDIDOS.map((p) => ({
  id: `casa:pedido:${p.id}`, ambiente: () => 'quarto',
  titulo: ({ w }) => `${primeiro(PRETENDENTES[conjuge(w)!].name)} pede pela família`,
  texto: ({ w }) => p.texto(w, primeiro(PRETENDENTES[conjuge(w)!].name)),
  opcoes: [
    {
      id: 'atender', nome: () => (p.custo ? `Atender (${p.custo.toLocaleString('pt-BR')} coroas)` : 'Atender, pela família'),
      fazer: ({ w }) => {
        const c = conjuge(w)!, n = primeiro(PRETENDENTES[c].name);
        const f = fio(w, `pedido:${p.id}`, `Você atendeu a ${casaNome(p.casa)}`, [...p.ganha.map((x) => ({ label: x.label, amount: x.peso })), ...(p.custo ? [{ label: 'Pago pelo cofre', amount: -p.custo }] : [])]);
        atender(w, p, f);
        afeto(w, c, 8);
        return `${n} beija a sua testa e escreve para casa na mesma noite. Amanhã a corte inteira vai saber que a família da coroa pede, e leva.`;
      },
    },
    {
      id: 'explicar', nome: () => 'Dizer não, e explicar com calma o porquê', teste: { skill: 'rostos', dc: 8 },
      fazer: ({ w }, ok) => {
        const c = conjuge(w)!, n = primeiro(PRETENDENTES[c].name);
        const f = fio(w, `pedido:${p.id}`, `Você negou o pedido da ${casaNome(p.casa)}`, [{ label: 'A casa da família se sentiu de fora', amount: -3 }, { label: ok ? `${n} entendeu` : `${n} não entendeu`, amount: ok ? 0 : -8 }]);
        grupo(w, p.casa, `pedido:${p.id}`, 'Nem a família da coroa é atendida', -3, f);
        if (!ok) afeto(w, c, -8);
        return ok ? `Você explica, sem pressa, o que as outras casas diriam. ${n} fica quieto um tempo e diz: "Eu teria dito o mesmo. Só não conte à minha mãe."` : `Você explica, mas ${n} só ouve o não. Dorme virad${oa(PRETENDENTES[c].female)} para a parede.`;
      },
    },
    {
      id: 'deixar', nome: ({ w }) => `Deixar que ${primeiro(PRETENDENTES[conjuge(w)!].name)} decida`,
      fazer: ({ w }) => {
        const c = conjuge(w)!, n = primeiro(PRETENDENTES[c].name), comCoroa = afetoAgora(w, c) >= 60;
        afeto(w, c, 5);
        const f = fio(w, `pedido:${p.id}`, comCoroa ? `${n} negou o pedido da própria casa` : `${n} atendeu a própria casa`, comCoroa
          ? [{ label: `${n} escolheu a coroa`, amount: -1 }]
          : [...p.ganha.map((x) => ({ label: x.label, amount: x.peso })), { label: 'As outras casas: a família manda pela cama do soberano', amount: -1 }]);
        if (comCoroa) {
          grupo(w, p.casa, `pedido:${p.id}`, `${n} escolheu a coroa e não a casa`, -1, f);
          return `${n} pensa a noite inteira. De manhã, escreve para casa: não. "Eu moro aqui agora." A carta vai lacrada com o seu selo, não com o da família.`;
        }
        atender(w, p, f);
        for (const g of casasPresentes(w)) if (g !== p.casa) grupo(w, g, 'pedido:cama', 'A família da coroa manda pela cama do soberano', -1, f);
        return `${n} escreve para casa: sim, em seu nome. Ninguém perguntou a você. As outras casas notaram quem decidiu.`;
      },
    },
  ],
}));

// ----- a desfeita: as casas esnobam o cônjuge que veio do povo -----
interface Desfeita { id: string; ambiente: 'salao' | 'trono'; quem?: PersonId; texto: (w: World, n: string, fem: boolean) => string; casa: GroupId }
const DESFEITAS: Desfeita[] = [
  { id: 'baile', ambiente: 'salao', quem: 'ysolene', casa: 'casa:vaelmont', texto: (_w, n, fem) => `No baile da corte, a Dama Ysolène Vaelmont chama ${n} de "${fem ? 'a moça da praça' : 'o rapaz da praça'}", alto o bastante para o salão inteiro ouvir. Alguém ri. ${n} finge que não ouviu.` },
  { id: 'missa', ambiente: 'trono', casa: 'casa:merrow', texto: (_w, n) => `Na missa de São Brás, as damas das casas não abrem lugar no banco da frente para ${n}. A Casa Merrow ocupa o banco inteiro com os chapéus. ${n} fica de pé no corredor, sozinho no meio da corte.` },
  { id: 'brinde', ambiente: 'salao', casa: 'casa:caldran', texto: (_w, n) => `No jantar dos senhores, o velho Caldran ergue um brinde "às famílias de sangue de Eldoria" e olha direto para ${n}. Ninguém mais ergue a taça.` },
];
const desfeitaDaCena = (x: Contexto) => DESFEITAS.find((d) => d.id === x.c.batidas[x.c.passo].slice('casa:desfeita:'.length))!;
const DESFEITA_BATIDAS: Batida[] = DESFEITAS.map((d) => ({
  id: `casa:desfeita:${d.id}`, ambiente: () => d.ambiente,
  titulo: ({ w }) => `A corte e ${primeiro(PRETENDENTES[conjuge(w)!].name)}`,
  texto: ({ w }) => { const c = conjuge(w)!; return d.texto(w, primeiro(PRETENDENTES[c].name), PRETENDENTES[c].female); },
  opcoes: [
    {
      id: 'defender', nome: () => 'Defender o seu par ali mesmo, na frente de todos',
      fazer: ({ w }) => {
        const c = conjuge(w)!, n = primeiro(PRETENDENTES[c].name);
        const f = fio(w, `desfeita:${d.id}`, `Você defendeu ${n} diante da corte`, [{ label: `${casaNome(d.casa)} passou vergonha`, amount: -3 }, { label: 'As outras casas acharam demais', amount: -1 }, { label: 'O povo soube', amount: 2 }]);
        grupo(w, d.casa, `desfeita:${d.id}`, 'O soberano nos humilhou por causa do par dele', -3, f);
        for (const g of casasPresentes(w)) if (g !== d.casa) grupo(w, g, 'desfeita', 'O soberano escolheu o par do povo em vez da corte', -1, f);
        grupo(w, PRETENDENTES[c].grupo, 'desfeita', 'O soberano defendeu um dos nossos', 2, f);
        if (d.quem && !gone(w, d.quem)) lembrar(w, d.quem, { id: 'desfeita', label: 'Você me corrigiu na frente da corte', weight: -3 }, false);
        afeto(w, c, 10);
        return `Você atravessa a sala, pega a mão de ${n} e diz, em voz alta, que quem ofende o seu par ofende a coroa. O silêncio dura até a música voltar. Na cidade, a história chega antes do amanhecer.`;
      },
    },
    {
      id: 'piada', nome: () => 'Responder com uma piada', teste: { skill: 'lingua', dc: 9 },
      fazer: ({ w }, ok) => {
        const c = conjuge(w)!, n = primeiro(PRETENDENTES[c].name);
        const f = fio(w, `desfeita:${d.id}`, ok ? 'Você virou a desfeita contra quem fez' : 'A piada não pegou', [{ label: ok ? `A corte riu da ${casaNome(d.casa)}` : `${n} ficou sozinh${oa(PRETENDENTES[c].female)} de novo`, amount: ok ? -1 : -4 }]);
        if (ok) { grupo(w, d.casa, `desfeita:${d.id}`, 'A corte riu de nós', -1, f); afeto(w, c, 6); }
        else afeto(w, c, -4);
        return ok ? `Você diz que, pelo cheiro, a família de sangue andou comendo o mesmo peixe que o povo. A corte ri, de ${casaNome(d.casa)}. ${n} ri mais alto que todos.` : `A piada sai torta e ninguém ri. ${n} sorri para você, por educação, e vai embora cedo.`;
      },
    },
    {
      id: 'deixar', nome: () => 'Fingir que não viu, para não dar mais assunto',
      fazer: ({ w }) => {
        const c = conjuge(w)!, n = primeiro(PRETENDENTES[c].name);
        const f = fio(w, `desfeita:${d.id}`, `Você deixou a desfeita a ${n} passar`, [{ label: `${n} esperava outra coisa`, amount: -8 }]);
        grupo(w, d.casa, `desfeita:${d.id}`, 'O par do soberano baixou a cabeça', 1, f);
        afeto(w, c, -8);
        return `Você segue conversando com o embaixador como se nada fosse. A corte entende: pode. No quarto, ${n} só diz: "Você viu." Não é uma pergunta.`;
      },
    },
  ],
}));

// ----- quem ficou para trás casa em outra casa -----
const casaDaPreterida = (w: World) => { const p = casas(w).preterida; return p ? PRETENDENTES[p.id] : undefined; };
const PRETERIDA_BATIDA: Batida = {
  id: 'casa:preterida', ambiente: () => 'salao',
  titulo: ({ w }) => `O casamento de ${primeiro(casaDaPreterida(w)!.name)}`,
  texto: ({ w }) => { const O = casaDaPreterida(w)!, com = casas(w).preterida!.com!; return `Chega um convite com dois selos: ${O.name} vai casar com o herdeiro da ${casaNome(com)}. Daqui para a frente, as duas casas são uma família só. Embaixo, com a letra de ${primeiro(O.name)}: "Espero você."`; },
  opcoes: [
    {
      id: 'ir', nome: () => `Ir ao casamento, com um presente à altura (${PRESENTE} coroas)`,
      fazer: ({ w }) => {
        const O = casaDaPreterida(w)!, com = casas(w).preterida!.com!, c = conjuge(w);
        w.treasury.coin -= PRESENTE;
        const f = fio(w, 'preterida:casamento', `Você foi ao casamento de ${O.name}`, [{ label: `A ${casaNome(O.grupo)} fez as pazes`, amount: 4 }, { label: `A ${casaNome(com)} gostou`, amount: 1 }, { label: 'O presente', amount: -PRESENTE }]);
        grupo(w, O.grupo, 'casamento:preterida', 'O soberano veio ao casamento da nossa filha', 4, f, 0.05);
        grupo(w, com, 'preterida:uniao', 'O soberano honrou a nossa união', 1, f);
        if (c) afeto(w, c, -4);
        return `Você dança uma vez com ${primeiro(O.name)}, só uma. Ela agradece, e parece que é de verdade. Na volta, ${c ? `${primeiro(PRETENDENTES[c].name)} passa a carruagem inteira olhando pela janela.` : 'a estrada parece mais curta.'}`;
      },
    },
    {
      id: 'presente', nome: () => `Mandar só um presente (${LEMBRANCA} coroas)`,
      fazer: ({ w }) => {
        const O = casaDaPreterida(w)!;
        w.treasury.coin -= LEMBRANCA;
        const f = fio(w, 'preterida:casamento', `Você mandou um presente a ${O.name}`, [{ label: 'Educado, e só', amount: 1 }, { label: 'O presente', amount: -LEMBRANCA }]);
        grupo(w, O.grupo, 'casamento:preterida', 'O soberano mandou presente, mas não veio', 1, f, 0.05);
        return `O presente chega a tempo e é colocado na mesa com os outros. ${primeiro(O.name)} manda um bilhete de agradecimento, curto e bem escrito.`;
      },
    },
    {
      id: 'nada', nome: () => 'Não ir, e não mandar nada',
      fazer: ({ w }) => {
        const O = casaDaPreterida(w)!, com = casas(w).preterida!.com!;
        const f = fio(w, 'preterida:casamento', `Você ignorou o casamento de ${O.name}`, [{ label: `A ${casaNome(O.grupo)}`, amount: -2 }, { label: `A ${casaNome(com)}`, amount: -1 }]);
        grupo(w, O.grupo, 'casamento:preterida', 'O soberano nem mandou um bilhete', -2, f, 0.05);
        grupo(w, com, 'preterida:uniao', 'A coroa desprezou a nossa união', -1, f);
        return `O convite fica na mesa do gabinete até alguém guardar. Dizem que, na festa, ${primeiro(O.name)} olhou para a porta umas três vezes.`;
      },
    },
  ],
};

// =====================================================================
// 2. O herdeiro cresce
// =====================================================================
interface Marco { id: string; idade: number; quando?: (w: World, f: Filho) => boolean; batida: Batida; anunciar: (w: World, f: Filho) => string }

// ----- batizado: quem apadrinha -----
type Padrinho = { id: string; g: GroupId; nome: string };
function padrinhos(w: World): Padrinho[] {
  const s = sogra(w), xs: Padrinho[] = [];
  if (s) xs.push({ id: 'sogra', g: s, nome: `Convidar a ${casaNome(s)}, a família de ${primeiro(PRETENDENTES[conjuge(w)!].name)}` });
  const mal = casaDeMal(w, [s]);
  if (mal) xs.push({ id: 'mal', g: mal, nome: `Convidar a ${casaNome(mal)}` });
  if (w.groups.igreja) xs.push({ id: 'igreja', g: 'igreja', nome: 'Pedir à Ordem da Fé' });
  xs.push({ id: 'povo', g: 'povo:valtheris', nome: 'Chamar um casal do povo de Valtheris' });
  return xs;
}
const BATIZADO: Batida = {
  id: 'marco:batizado', ambiente: () => 'trono',
  titulo: ({ w, c }) => `O batizado de ${filhoDaCena(w, c)!.nome}`,
  texto: ({ w, c }) => `Por uma manhã, a sala do trono vira capela: a pia de prata já está no estrado para o batizado de ${filhoDaCena(w, c)!.nome}. Falta o padrinho. No castelo, todo mundo sabe que padrinho de herdeiro não é só padrinho: é quem vai estar ao lado da criança quando ela precisar, e quem vai cobrar por isso.`,
  opcoes: ['sogra', 'mal', 'igreja', 'povo'].map((k) => ({
    id: k, nome: ({ w }: Contexto) => padrinhos(w).find((p) => p.id === k)!.nome, quando: ({ w }: Contexto) => padrinhos(w).some((p) => p.id === k),
    fazer: (x: Contexto) => {
      const w = x.w, f = fh(x), p = padrinhos(w).find((y) => y.id === k)!, s = sogra(w);
      cresc(f).padrinho = p.g;
      const fat: { label: string; amount?: number }[] = [{ label: `${groupName(p.g)} apadrinha ${f.nome}`, amount: 5 }];
      if (s && p.g !== s) fat.push({ label: `A ${casaNome(s)} esperava o convite`, amount: -2 });
      if (p.g.startsWith('casa:')) fat.push({ label: 'As outras casas viram uma casa subir', amount: -1 });
      const fa = fio(w, `filho:${f.id}:padrinho`, `${groupName(p.g)} apadrinha ${f.nome}`, fat);
      grupo(w, p.g, 'herdeiro:padrinho', `Somos padrinhos de ${f.nome}`, 5, fa, MEM_LONGA);
      if (s && p.g !== s) grupo(w, s, 'herdeiro:padrinho', 'O neto não foi apadrinhado pela família', -2, fa);
      if (p.g.startsWith('casa:')) for (const g of casasPresentes(w)) if (g !== p.g && g !== s) grupo(w, g, 'herdeiro:padrinho', `A ${casaNome(p.g)} apadrinhou o herdeiro`, -1, fa);
      const text = k === 'sogra' ? `A avó segura ${f.nome} na pia como quem segura uma coroa. A ${casaNome(p.g)} enche a capela; as outras casas contam quantos são.`
        : k === 'mal' ? `A ${casaNome(p.g)} demora a responder. Depois responde com tudo: o senhor em pessoa, de luvas brancas, segurando ${f.nome} como se pesasse mais do que pesa. As outras casas não sabem o que pensar.`
          : k === 'igreja' ? `A Madre da Ordem molha a testa de ${f.nome} e diz uma oração mais longa do que o costume. A Ordem vai lembrar que o herdeiro é afilhado dela.`
            : `Um ferreiro e uma lavadeira da Rua das Velas seguram ${f.nome} na pia, de roupa emprestada. As casas olham do fundo da capela. Na rua, fazem festa até de manhã.`;
      marcar(w, f, `O batizado de ${f.nome}`, text, fa, 2);
      return text;
    },
  })),
};

// ----- a febre (nunca mata: regra do Tales) -----
const FEBRE: Batida = {
  id: 'marco:febre', ambiente: () => 'quarto',
  titulo: ({ w, c }) => `${filhoDaCena(w, c)!.nome} está com febre`,
  texto: ({ w, c }) => { const f = filhoDaCena(w, c)!; return `A ama acorda o castelo de madrugada: ${f.nome} arde em febre e não quer mamar. O médico diz que é febre de criança, das que passam. Mas a criança chora, e o castelo inteiro escuta.`; },
  opcoes: [
    {
      id: 'medico', nome: () => `Mandar chamar o médico da corte (${MEDICO} coroas)`,
      fazer: (x) => { const f = fh(x); x.w.treasury.coin -= MEDICO; const fa = fio(x.w, `filho:${f.id}:febre`, `O médico cuidou da febre de ${f.nome}`, [{ label: 'Pago pelo cofre', amount: -MEDICO }]); const t = `O médico fica dois dias, receita caldo e compressa e cobra como se tivesse salvado o reino. No terceiro dia, ${f.nome} já está pedindo colo.`; marcar(x.w, f, `A febre de ${f.nome}`, t, fa, 1); return t; },
    },
    {
      id: 'ervas', nome: () => 'Mandar buscar a ervanária da praça',
      fazer: (x) => { const f = fh(x); const fa = fio(x.w, `filho:${f.id}:febre`, `A ervanária da praça curou ${f.nome}`, [{ label: 'O povo de Valtheris soube', amount: 2 }]); grupo(x.w, 'povo:valtheris', 'herdeiro:febre', 'A ervanária da praça curou o herdeiro', 2, fa); const t = `A ervanária chega com um cesto de folhas e ordens para todo mundo, até para você. Chá de casca de salgueiro, pano molhado, janela aberta. A febre cede antes do médico acordar. Na praça, ninguém fala de outra coisa.`; marcar(x.w, f, `A febre de ${f.nome}`, t, fa, 1); return t; },
    },
    {
      id: 'velar', nome: () => 'Passar a noite ao lado do berço',
      fazer: (x) => { const f = fh(x); f.tardes += 2; const c = conjuge(x.w); if (c) afeto(x.w, c, 5); const fa = fio(x.w, `filho:${f.id}:febre`, `Você velou ${f.nome} a noite inteira`, [{ label: 'Tempo junto', amount: 2 }]); const t = `Você troca o pano da testa a cada hora, até o sino das seis. A febre vai embora com o sol. ${f.nome} dorme no seu peito, e você dorme sentad${oa(x.w.sovereign.title === 'rainha')} na cadeira. A audiência da manhã espera.`; marcar(x.w, f, `A febre de ${f.nome}`, t, fa, 1); return t; },
    },
  ],
};

// ----- o preceptor -----
interface Preceptor { nome: (w: World, f: Filho) => string; g?: (w: World, f: Filho) => GroupId | undefined; jeito: Jeito; skill?: SkillId; quem: string }
const casaDoPreceptor = (w: World, f: Filho) => { const p = crescerDe(f).padrinho; return p?.startsWith('casa:') ? p : sogra(w); };
const PRECEPTORES: Record<PreceptorId, Preceptor> = {
  frade: { nome: () => 'Confiar à Ordem da Fé: um frade letrado', g: () => 'igreja', jeito: { mao: -1, palavra: 1 }, skill: 'remorso', quem: 'um frade da Ordem da Fé' },
  capitao: { nome: () => 'Chamar um velho capitão da guarda', g: () => 'exercito', jeito: { animo: 1, mao: 1 }, skill: 'aco', quem: 'um velho capitão da guarda' },
  escrivao: { nome: () => 'Contratar um escrivão da Liga Mercantil', g: () => 'liga', jeito: { animo: -1, palavra: -1 }, skill: 'tinta', quem: 'um escrivão da Liga Mercantil' },
  mestre: { nome: () => 'Trazer o mestre-escola da Rua dos Tecelões', g: () => 'povo:valtheris', jeito: { lado: 1, palavra: 1 }, skill: 'lingua', quem: 'o mestre-escola da Rua dos Tecelões' },
  casa: { nome: (w, f) => `Aceitar o sábio que a ${casaNome(casaDoPreceptor(w, f)!)} oferece`, g: (w, f) => casaDoPreceptor(w, f), jeito: { lado: -1 }, skill: 'peso', quem: 'um sábio de uma casa nobre' },
  voce: { nome: () => 'Ensinar você mesmo, nas tardes', jeito: {}, quem: 'você mesmo' },
};
const PRECEPTOR: Batida = {
  id: 'marco:preceptor', ambiente: () => 'biblioteca',
  titulo: ({ w, c }) => `Quem vai ensinar ${filhoDaCena(w, c)!.nome}`,
  texto: ({ w, c }) => { const f = filhoDaCena(w, c)!; return `${f.nome} já tem quatro anos, faz perguntas o dia inteiro e escreveu o próprio nome na parede da biblioteca, com carvão. A Tia Brásia diz que está na hora de um preceptor. Quem ensina ${f.female ? 'uma herdeira ensina a futura rainha' : 'um herdeiro ensina o futuro rei'} a pensar.`; },
  opcoes: (Object.keys(PRECEPTORES) as PreceptorId[]).map((k) => ({
    id: k, nome: (x: Contexto) => PRECEPTORES[k].nome(x.w, fh(x)), quando: (x: Contexto) => k !== 'casa' || !!casaDoPreceptor(x.w, fh(x)),
    fazer: (x: Contexto) => {
      const w = x.w, f = fh(x), P = PRECEPTORES[k], g = P.g?.(w, f), cr = cresc(f);
      cr.preceptor = k; cr.licao = w.day;
      const fa = fio(w, `filho:${f.id}:preceptor`, `${Cap(P.quem)} ensina ${f.nome}`, g ? [{ label: `${groupName(g)} ganhou o ouvido do herdeiro`, amount: 3 }] : [{ label: 'As tardes com você valem o dobro' }, { label: 'As casas acham estranho', amount: -1 }]);
      if (g) grupo(w, g, 'herdeiro:preceptor', `Um dos nossos ensina ${f.nome}`, 3, fa, MEM_LONGA);
      else for (const c of casasPresentes(w)) grupo(w, c, 'herdeiro:preceptor', 'O herdeiro não tem preceptor de verdade', -1, fa);
      const text = k === 'frade' ? `O frade chega com três livros e nenhuma vara. Na primeira semana, ${f.nome} aprende a rezar pelos inimigos e a perguntar por que existem inimigos.`
        : k === 'capitao' ? `O capitão chega mancando e com uma espada de pau embaixo do braço. Na primeira semana, ${f.nome} aprende a cair sem chorar e a levantar sem pedir ajuda.`
          : k === 'escrivao' ? `O escrivão chega com um ábaco e um livro de contas. Na primeira semana, ${f.nome} aprende que todo mundo deve alguma coisa a alguém, e a anotar quem.`
            : k === 'mestre' ? `O mestre-escola chega de tamanco e com os filhos dos tecelões atrás, para "não ensinar sozinho". ${Cap(f.nome)} aprende a ler junto com eles, no chão da biblioteca. As casas torcem o nariz.`
              : k === 'casa' ? `O sábio da ${casaNome(g!)} chega com um baú de genealogias. Na primeira semana, ${f.nome} decora o nome de cada casa de Eldoria, e de quem cada uma odeia.`
                : `Você limpa a mesa da biblioteca e senta ${f.nome} do seu lado. Vai ser você, nas tardes que conseguir arrancar do reino. A corte acha estranho; ${f.nome} acha o máximo.`;
      marcar(w, f, `${f.nome} ganha um preceptor`, text, fa, 2);
      return text;
    },
  })),
};

// ----- a primeira vez na corte: o jeito aparece em público -----
const NA_CORTE: Record<string, { texto: (n: string, f: Filho) => string; gosta: (g: string) => boolean; desgosta: (g: string) => boolean }> = {
  'mao1': { texto: (n) => `Na primeira audiência a que assiste, ${n} aponta para um ladrão de galinhas e diz, bem alto: "Corta a mão dele." A sala congela.`, gosta: (g) => g === 'exercito', desgosta: (g) => g.startsWith('povo:') || g === 'igreja' },
  'mao-1': { texto: (n) => `Na primeira audiência a que assiste, ${n} desce do estrado e dá o próprio pão ao ladrão de galinhas que esperava a sentença. A sala não sabe se ri.`, gosta: (g) => g.startsWith('povo:') || g === 'igreja', desgosta: (g) => g === 'exercito' },
  'lado1': { texto: (n, f) => `Apresentad${oa(f.female)} à corte, ${n} cumprimenta primeiro os criados, um por um, pelo nome. Os senhores esperam na fila, de chapéu na mão.`, gosta: (g) => g.startsWith('povo:'), desgosta: (g) => g.startsWith('casa:') },
  'lado-1': { texto: (n, f) => `Apresentad${oa(f.female)} à corte, ${n} ignora o pajem que segura a bandeja e vai direto beijar o anel da Dama Vaelmont. Os criados se olham.`, gosta: (g) => g.startsWith('casa:'), desgosta: (g) => g.startsWith('povo:') },
  'palavra1': { texto: (n) => `${n} olha para o embaixador de barba pintada e pergunta, na frente de todos, por que a barba dele é de uma cor e o cabelo é de outra.`, gosta: (g) => g.startsWith('povo:'), desgosta: (g) => g === 'liga' },
  'palavra-1': { texto: (n) => `${n} passa a tarde inteira cochichando com os pajens. À noite, sabe quem da corte deve dinheiro a quem. Ninguém contou a você como.`, gosta: (g) => g === 'liga', desgosta: (g) => g.startsWith('casa:') },
  'animo1': { texto: (n) => `Na primeira vez na sala do trono, ${n} sobe no trono vazio e grita que o reino agora é dele. Metade da corte ri. A outra metade não.`, gosta: (g) => g === 'exercito', desgosta: (g) => g === 'igreja' },
  'animo-1': { texto: (n) => `Na primeira vez na sala do trono, ${n} se esconde atrás da cortina e só sai quando a corte vai embora. Os pajens contam a história na cozinha.`, gosta: (g) => g === 'igreja' || g === 'liga', desgosta: (g) => g === 'exercito' },
};
const traçoDaCorte = (f: Filho) => { const t = tracoForte(f); return t ? `${t.eixo}${t.lado}` : null; };
const NA_CORTE_BATIDA: Batida = {
  id: 'marco:corte', ambiente: () => 'trono',
  titulo: ({ w, c }) => `${filhoDaCena(w, c)!.nome} diante da corte`,
  texto: ({ w, c }) => { const f = filhoDaCena(w, c)!, k = traçoDaCorte(f); return k ? NA_CORTE[k].texto(f.nome, f) : `${f.nome} é apresentad${oa(f.female)} à corte pela primeira vez. Fica quiet${oa(f.female)}, olhando tudo, sem pressa de agradar ninguém. A corte espera que você mostre quem ${ele(f)} é.`; },
  opcoes: [
    {
      id: 'rir', nome: ({ w, c }) => (traçoDaCorte(filhoDaCena(w, c)!) ? 'Rir junto e deixar como está' : 'Apresentar a cada senhor, um por um'),
      fazer: (x) => {
        const w = x.w, f = fh(x), k = traçoDaCorte(f);
        if (!k) { puxar(f, { lado: -1 }); const fa = fio(w, `filho:${f.id}:corte`, `${f.nome} foi apresentad${oa(f.female)} aos senhores`, [{ label: 'As casas gostaram', amount: 1 }]); for (const g of casasPresentes(w)) grupo(w, g, 'herdeiro:corte', `${f.nome} foi apresentad${oa(f.female)} a nós`, 1, fa); return `${f.nome} aperta trinta mãos e decora vinte nomes. As casas gostam. Os pajens, que esperavam brincar, ficam olhando da porta.`; }
        const N = NA_CORTE[k], [e, l] = [k.replace(/-?1$/, '') as Eixo, k.endsWith('-1') ? -1 : 1];
        puxar(f, { [e]: 1.5 * l });
        const fa = fio(w, `filho:${f.id}:corte`, `A corte viu quem ${f.nome} é`, [{ label: 'Quem gostou', amount: 2 }, { label: 'Quem não gostou', amount: -1 }]);
        for (const g of Object.values(w.groups)) { if (N.gosta(g.id)) grupo(w, g.id as GroupId, 'herdeiro:corte', `${f.nome} é dos nossos`, 2, fa); else if (N.desgosta(g.id)) grupo(w, g.id as GroupId, 'herdeiro:corte', `${f.nome} não vai ser dos nossos`, -1, fa); }
        const t = `Você ri, e a corte ri porque você riu. ${f.nome} entende que pode. Uns saem do salão contentes; outros saem fazendo contas do futuro.`;
        marcar(w, f, `${f.nome} diante da corte`, t, fa, 2);
        return t;
      },
    },
    {
      id: 'corrigir', nome: ({ w, c }) => (traçoDaCorte(filhoDaCena(w, c)!) ? 'Corrigir ali mesmo, na frente de todos' : 'Deixar brincar com os pajens'),
      fazer: (x) => {
        const w = x.w, f = fh(x), k = traçoDaCorte(f);
        if (!k) { puxar(f, { lado: 1 }); const fa = fio(w, `filho:${f.id}:corte`, `${f.nome} brincou com os pajens`, [{ label: 'Os criados gostaram', amount: 1 }]); grupo(w, 'povo:valtheris', 'herdeiro:corte', `${f.nome} brinca com os filhos dos criados`, 1, fa); return `${f.nome} some com os pajens pelos corredores e volta com o joelho ralado e dois amigos para a vida inteira. As casas acharam o herdeiro "simples".`; }
        const e = k.replace(/-?1$/, '') as Eixo, l = k.endsWith('-1') ? -1 : 1, contra = temperamento(f) === 'do-contra';
        puxar(f, { [e]: contra ? 1 * l : -2 * l });
        const fa = fio(w, `filho:${f.id}:corte`, `Você corrigiu ${f.nome} diante da corte`, [{ label: 'A corte gostou do pulso', amount: 1 }, ...(contra ? [{ label: `${f.nome} fez de birra` }] : [])]);
        for (const g of casasPresentes(w)) grupo(w, g, 'herdeiro:corte', 'O soberano educa o herdeiro com pulso', 1, fa);
        const t = contra ? `Você corrige ${f.nome} na frente de todos. ${Cap(ele(f))} fica vermelh${oa(f.female)}, abaixa a cabeça e, no dia seguinte, faz tudo de novo, de propósito.` : `Você corrige ${f.nome} na frente de todos, sem levantar a voz. ${Cap(ele(f))} pede desculpas à sala. A corte aprova; ${f.nome} passa o jantar calad${oa(f.female)}.`;
        marcar(w, f, `${f.nome} diante da corte`, t, fa, 2);
        return t;
      },
    },
    {
      id: 'sos', nome: ({ w, c }) => (traçoDaCorte(filhoDaCena(w, c)!) ? 'Levar para fora e conversar a sós' : 'Deixar sentar no degrau do trono, ao seu lado'),
      fazer: (x) => {
        const w = x.w, f = fh(x), k = traçoDaCorte(f);
        f.tardes += 1;
        if (!k) { puxar(f, { animo: 1, palavra: 0.5 }); const fa = fio(w, `filho:${f.id}:corte`, `${f.nome} sentou no degrau do trono`, [{ label: 'Tempo junto', amount: 1 }]); return `${f.nome} senta no degrau e assiste à tarde inteira de petições sem dar um pio. À noite, sabe o nome de cada pedinte e o que cada um queria.`; }
        const e = k.replace(/-?1$/, '') as Eixo, l = k.endsWith('-1') ? -1 : 1;
        puxar(f, { [e]: -1 * l });
        const fa = fio(w, `filho:${f.id}:corte`, `Você conversou com ${f.nome} longe da corte`, [{ label: 'Tempo junto', amount: 1 }]);
        const t = `No corredor, longe dos olhos da corte, você explica a ${f.nome} o que uma sala inteira ouve quando um herdeiro fala. ${Cap(ele(f))} ouve, pensa, e volta para dentro mais devagar.`;
        marcar(w, f, `${f.nome} diante da corte`, t, fa, 1);
        return t;
      },
    },
  ],
};

// ----- o noivado: a mão do herdeiro vale mais que ouro -----
function noivos(w: World, f: Filho): GroupId[] {
  const s = sogra(w), p = crescerDe(f).padrinho, xs: GroupId[] = [];
  for (const g of [s, p?.startsWith('casa:') ? p : undefined, casaDeBem(w, [s, p])]) if (g && !xs.includes(g) && w.groups[g]) xs.push(g);
  return xs.slice(0, 3);
}
const noivoOp = (i: number) => ({
  id: `casa${i}`, nome: (x: Contexto) => `Prometer à ${casaNome(noivos(x.w, fh(x))[i])}`, quando: (x: Contexto) => noivos(x.w, fh(x)).length > i,
  fazer: (x: Contexto) => {
    const w = x.w, f = fh(x), g = noivos(w, f)[i], s = sogra(w), pad = crescerDe(f).padrinho;
    cresc(f).noivo = g;
    const fat: { label: string; amount?: number }[] = [{ label: `A ${casaNome(g)} vai casar com a coroa`, amount: 6 }, { label: 'As outras casas perderam a chance', amount: -2 }];
    if (s && s !== g) fat.push({ label: `A ${casaNome(s)}, a família, esperava`, amount: -3 });
    const fa = fio(w, `filho:${f.id}:noivado`, `${f.nome} prometid${oa(f.female)} à ${casaNome(g)}`, fat);
    grupo(w, g, 'herdeiro:noivado', `${f.nome} vai casar na nossa casa`, 6, fa, MEM_LONGA);
    for (const o of casasPresentes(w)) if (o !== g) grupo(w, o, 'herdeiro:noivado', `A mão de ${f.nome} foi para a ${casaNome(g)}`, o === s || o === pad ? -3 : -2, fa);
    const t = `Os papéis são assinados na mesa grande, com dois selos e um bispo. ${f.nome} pergunta se pode ver a pessoa antes do casamento. Pode, dizem: daqui a uns anos. A ${casaNome(g)} dá um banquete; as outras casas mandam desculpas.`;
    marcar(w, f, `${f.nome} está prometid${oa(f.female)}`, t, fa, 3);
    return t;
  },
});
const NOIVADO: Batida = {
  id: 'marco:noivado', ambiente: () => 'salao',
  titulo: ({ w, c }) => `A mão de ${filhoDaCena(w, c)!.nome}`,
  texto: ({ w, c }) => { const f = filhoDaCena(w, c)!, xs = noivos(w, f); const segunda = crescerDe(f).adiado; return `${segunda ? 'De novo, as' : 'As'} casas mandam cartas, presentes e retratos. ${xs.map((g) => `a ${casaNome(g)}`).join(', ').replace(/, ([^,]*)$/, ' e $1').replace(/^a/, 'A')} quer${xs.length > 1 ? 'em' : ''} a mão de ${f.nome} para um dos seus. ${f.nome} tem ${idade(w, f)} anos e acha tudo muito engraçado. A corte não acha.`; },
  opcoes: [
    noivoOp(0), noivoOp(1), noivoOp(2),
    {
      id: 'cedo', nome: () => 'Responder que ainda é cedo', quando: ({ w, c }) => !crescerDe(filhoDaCena(w, c)!).adiado,
      fazer: (x) => { const f = fh(x); cresc(f).adiado = true; const fa = fio(x.w, `filho:${f.id}:noivado`, `Você adiou o noivado de ${f.nome}`, [{ label: 'As casas vão perguntar de novo', amount: -1 }]); for (const g of noivos(x.w, f)) grupo(x.w, g, 'herdeiro:noivado', 'O soberano nos fez esperar', -1, fa); return `As casas recebem a mesma carta educada, com o mesmo "ainda não". Vão perguntar de novo. ${f.nome} pergunta o que é noivado.`; },
    },
    {
      id: 'livre', nome: ({ w, c }) => `Dizer que ${filhoDaCena(w, c)!.nome} vai escolher quando crescer`,
      fazer: (x) => {
        const w = x.w, f = fh(x);
        cresc(f).noivo = 'livre';
        puxar(f, { palavra: 1, animo: 1 });
        const fa = fio(w, `filho:${f.id}:noivado`, `${f.nome} vai escolher com quem casa`, [{ label: 'As casas: a mão do herdeiro saiu da mesa', amount: -2 }, { label: 'O povo gostou da ideia', amount: 1 }]);
        for (const g of casasPresentes(w)) grupo(w, g, 'herdeiro:noivado', 'A mão do herdeiro não está à venda', -2, fa);
        for (const g of Object.keys(w.groups)) if (g.startsWith('povo:')) grupo(w, g as GroupId, 'herdeiro:noivado', `${f.nome} vai casar por amor`, 1, fa);
        const t = `Você responde a todas as casas com a mesma frase: ${f.nome} escolhe. As casas acham que é loucura; a cidade acha bonito. ${f.nome} ouve atrás da porta e sai correndo para contar aos pajens.`;
        marcar(w, f, `${f.nome} vai escolher`, t, fa, 2);
        return t;
      },
    },
  ],
};

// ----- os treze anos: foge à noite, ou pede para entrar no Conselho -----
const longe = (w: World, f: Filho) => f.tardes < idade(w, f) || temperamento(f) === 'do-contra';
const FUGA: Batida = {
  id: 'marco:fuga', ambiente: () => 'taverna',
  titulo: ({ w, c }) => `${filhoDaCena(w, c)!.nome} sumiu`,
  texto: ({ w, c }) => { const f = filhoDaCena(w, c)!; return `A cama de ${f.nome} amanhece vazia. Um guarda do portão confessa: viu sair de capuz, à meia-noite, para os lados do porto. Na taverna do Cais, dizem, tem alguém de treze anos pagando rodada para os marinheiros com moedas de ouro.`; },
  opcoes: [
    { id: 'buscar', nome: () => 'Ir buscar pessoalmente, de capuz', fazer: (x) => { const f = fh(x); f.tardes += 3; puxar(f, { lado: 1, palavra: 1 }); const fa = fio(x.w, `filho:${f.id}:fuga`, `Você foi buscar ${f.nome} na taverna`, [{ label: 'Tempo junto', amount: 3 }]); const t = `Você senta ao lado de ${f.nome} no balcão e pede uma caneca. ${Cap(ele(f))} gela. Vocês bebem em silêncio, depois conversam até o dono fechar. Na volta, ${ele(f)} diz que só queria saber como era. Você diz que sabe.`; marcar(x.w, f, `A noite em que ${f.nome} fugiu`, t, fa, 2); return t; } },
    { id: 'guarda', nome: () => 'Mandar a guarda trazer de volta', fazer: (x) => { const f = fh(x); puxar(f, { mao: 1, palavra: -1 }); const fa = fio(x.w, `filho:${f.id}:fuga`, `A guarda trouxe ${f.nome} de volta`, [{ label: `${f.nome} voltou entre dois soldados` }]); const t = `Quatro guardas entram na taverna e saem com ${f.nome} entre eles. ${Cap(ele(f))} não fala com ninguém por uma semana. A cidade inteira viu.`; marcar(x.w, f, `A noite em que ${f.nome} fugiu`, t, fa, 2); return t; } },
    { id: 'esperar', nome: (x) => `Esperar que volte sozinh${oa(fh(x).female)}`, fazer: (x) => { const f = fh(x); puxar(f, { animo: 2 }); grupo(x.w, 'povo:valtheris', 'herdeiro:fuga', `${f.nome} bebeu com a gente no Cais`, 1); const fa = fio(x.w, `filho:${f.id}:fuga`, `${f.nome} voltou sozinh${oa(f.female)}`, [{ label: 'Ninguém foi buscar' }]); const t = `${f.nome} volta ao amanhecer, sem as moedas e com um dente de tubarão no pescoço. Ninguém pergunta nada. ${Cap(ele(f))} também não conta.`; marcar(x.w, f, `A noite em que ${f.nome} fugiu`, t, fa, 2); return t; } },
  ],
};
const CONSELHO: Batida = {
  id: 'marco:conselho', ambiente: () => 'gabinete',
  titulo: ({ w, c }) => `${filhoDaCena(w, c)!.nome} quer ver o Conselho`,
  texto: ({ w, c }) => { const f = filhoDaCena(w, c)!; return `${f.nome} bate na porta do gabinete com o livro do preceptor debaixo do braço. Tem treze anos e uma pergunta só: pode assistir ao Conselho? "Eu fico quiet${oa(f.female)}. Prometo."`; },
  opcoes: [
    { id: 'sentar', nome: () => 'Dar uma cadeira ao seu lado na mesa', fazer: (x) => { const f = fh(x); f.tardes += 1; puxar(f, { palavra: 1, animo: 1 }); const fa = fio(x.w, `filho:${f.id}:conselho`, `${f.nome} senta no Conselho`, [{ label: 'O Conselho acha cedo', amount: -1 }]); for (const g of casasPresentes(x.w)) grupo(x.w, g, 'herdeiro:conselho', 'Uma criança no Conselho', -1, fa); const t = `${f.nome} fica quiet${oa(f.female)} por uma hora inteira. Depois, pergunta ao tesoureiro por que a conta não fecha. O tesoureiro não sabe responder. O Conselho nunca mais esquece a pergunta.`; marcar(x.w, f, `${f.nome} no Conselho`, t, fa, 2); return t; } },
    { id: 'cortina', nome: () => 'Deixar assistir escondido, atrás da cortina', fazer: (x) => { const f = fh(x); puxar(f, { palavra: -1.5 }); const fa = fio(x.w, `filho:${f.id}:conselho`, `${f.nome} ouviu o Conselho escondid${oa(f.female)}`, [{ label: 'Ninguém soube' }]); return `Atrás da cortina, ${f.nome} ouve tudo: quem mente, quem bajula, quem cochila. À noite, conta a você coisas que você mesm${oa(x.w.sovereign.title === 'rainha')} não tinha notado.`; } },
    { id: 'nao', nome: () => 'Dizer que ainda não é hora', fazer: (x) => { const f = fh(x); puxar(f, { animo: -1 }); fio(x.w, `filho:${f.id}:conselho`, `Você deixou ${f.nome} fora do Conselho`, [{ label: 'Ainda não' }]); return `${f.nome} diz que entende, e fecha a porta devagar demais. O livro do preceptor fica esquecido no corredor.`; } },
  ],
};

// ----- a maioridade: uma tarefa para quem vai herdar -----
const provDoNoivo = (w: World, f: Filho): ProvId => { const n = crescerDe(f).noivo; return n && n !== 'livre' && n.startsWith('casa:') ? (Object.keys(PROV_DATA) as ProvId[]).find((p) => `casa:${PROV_DATA[p].house}` === n) ?? 'valtheris' : 'valtheris'; };
const tarefaOp = (t: Tarefa, nome: (w: World, f: Filho) => string, texto: (w: World, f: Filho) => string, efeito: (w: World, f: Filho, fa: string) => void, jeito: Jeito) => ({
  id: t, nome: (x: Contexto) => nome(x.w, fh(x)),
  fazer: (x: Contexto) => {
    const w = x.w, f = fh(x), cr = cresc(f);
    cr.tarefa = t;
    if (t === 'provincia') cr.tarefaProv = provDoNoivo(w, f);
    puxar(f, jeito);
    const fa = fio(w, `filho:${f.id}:maioridade`, `${f.nome}: ${nome(w, f).toLowerCase()}`, [{ label: `${f.nome} fez dezesseis anos` }]);
    efeito(w, f, fa);
    const tx = texto(w, f);
    marcar(w, f, `${f.nome} é adult${oa(f.female)}`, tx, fa, 3);
    return tx;
  },
});
const MAIORIDADE: Batida = {
  id: 'marco:maioridade', ambiente: () => 'trono',
  titulo: ({ w, c }) => `${filhoDaCena(w, c)!.nome} faz dezesseis anos`,
  texto: ({ w, c }) => { const f = filhoDaCena(w, c)!; return `${f.nome} faz dezesseis anos e ajoelha diante do trono, como manda o costume, para pedir uma tarefa. A corte inteira assiste. O que você der agora é o que o reino vai lembrar quando ${ele(f)} herdar.`; },
  opcoes: [
    tarefaOp('provincia', (w, f) => `Dar o governo de ${PROV_DATA[provDoNoivo(w, f)].name}`, (w, f) => `${f.nome} parte para ${PROV_DATA[provDoNoivo(w, f)].name} com dez cavaleiros e um baú de livros. As primeiras cartas chegam cheias de erros de conta e de gente que ${ele(f)} conheceu pelo nome.`, (w, f, fa) => grupo(w, `povo:${provDoNoivo(w, f)}` as GroupId, 'herdeiro:governa', `${f.nome} nos governa`, 3, fa, MEM_LONGA), { lado: 1, animo: 1 }),
    tarefaOp('guarda', () => 'Dar o comando da guarda do palácio', (_w, f) => `${f.nome} recebe a espada do capitão e passa a primeira semana dormindo no quartel. Os soldados apostam quanto tempo vai durar. Perdem.`, (w, f, fa) => grupo(w, 'exercito', 'herdeiro:guarda', `${f.nome} comanda a guarda`, 3, fa, MEM_LONGA), { animo: 1, mao: 1 }),
    tarefaOp('conselho', () => 'Dar um assento no Conselho', (_w, f) => `${f.nome} ganha cadeira e voto no Conselho. Vota contra você na primeira semana, por princípio, e a favor na segunda, por convicção.`, (w, f, fa) => { for (const g of casasPresentes(w)) grupo(w, g, 'herdeiro:conselho', `${f.nome} senta com os senhores`, 1, fa, MEM_LONGA); grupo(w, 'liga', 'herdeiro:conselho', `${f.nome} entende de contas`, 1, fa, MEM_LONGA); }, { palavra: -1 }),
    tarefaOp('perto', () => 'Pedir que fique ao seu lado, sem cargo', (w, f) => (f.tardes >= idade(w, f) ? `${f.nome} fica. Vira sua sombra nas audiências, no gabinete, na mesa. Aprende sem que ninguém precise ensinar.` : `${f.nome} fica, porque você mandou. Mas olha pela janela cada vez que uma comitiva sai do castelo.`), (w, f) => { if (f.tardes >= idade(w, f)) f.tardes += 4; }, { palavra: 0.5 }),
  ],
};

// ----- os 18 anos: o herdeiro decide com quem casa (Tales, 09/12/2026: "ele q sabe") -----
// Quem decide é o herdeiro, não o jogador. A decisão sai do jeito e da criação (PROPOSTA):
// - prometido a uma casa: cumpre, a não ser que tenha crescido perto do povo (lado 3+) ou seja do contra e tenha ficado sozinho;
//   ou que seja de palavra franca e de ânimo ousado ao mesmo tempo (diz o que quer e não tem medo).
// - livre (ou sem noivado): perto do povo, casa com alguém do povo; senão, com a casa mais de bem com a coroa.
// O jogador escolhe só como reage. Ninguém briga para sempre: a pior saída é uma casa ofendida.
const RECUSA_LADO = 3, RECUSA_FRANCO = 3;
const COMPENSACAO = 2000, FESTA = 1500; // coroas
export function decisaoDoHerdeiro(w: World, f: Filho): { com: GroupId; cumpriu: boolean | null } {
  const j = f.jeito ?? {}, n = crescerDe(f).noivo;
  const sozinho = temperamento(f) === 'do-contra' && f.tardes < idade(w, f);
  if (n && n !== 'livre') {
    const recusa = (j.lado ?? 0) >= RECUSA_LADO || sozinho || ((j.palavra ?? 0) >= RECUSA_FRANCO && (j.animo ?? 0) >= RECUSA_FRANCO);
    return recusa ? { com: (j.lado ?? 0) >= 0 ? 'povo:valtheris' : casaDeBem(w, [n]) ?? 'povo:valtheris', cumpriu: false } : { com: n, cumpriu: true };
  }
  return { com: (j.lado ?? 0) >= 0 || !casaDeBem(w, []) ? 'povo:valtheris' : casaDeBem(w, [])!, cumpriu: null };
}
const comNome = (g: GroupId) => (g.startsWith('povo:') ? 'gente do povo' : `a ${casaNome(g)}`);
const quemCasa = (w: World, f: Filho) => crescerDe(f).casou ?? crescerDe(f).decisao ?? decisaoDoHerdeiro(w, f);
const comQuem = (g: GroupId, f: Filho) => (g.startsWith('povo:') ? `${f.female ? 'um rapaz' : 'uma moça'} da Rua dos Tecelões, filh${f.female ? 'o' : 'a'} de um tintureiro` : `${f.female ? 'o herdeiro' : 'a herdeira'} da ${casaNome(g)}`);
const CASAMENTO: Batida = {
  id: 'marco:casamento', ambiente: () => 'salao',
  titulo: ({ w, c }) => `${filhoDaCena(w, c)!.nome} vai casar`,
  texto: ({ w, c }) => {
    const f = filhoDaCena(w, c)!, d = quemCasa(w, f), n = crescerDe(f).noivo;
    if (d.cumpriu === true) return `${f.nome} faz dezoito anos e entra no salão de mão dada com ${comQuem(d.com, f)}, como foi prometido há tantos anos. "Eu dei a sua palavra, e vou cumprir", diz. "Mas fui eu que escolhi cumprir." A ${casaNome(d.com)} já mandou os convites.`;
    if (d.cumpriu === false) return `${f.nome} faz dezoito anos e pede para falar com você a sós. Não vai casar com quem foi prometid${oa(f.female)}: a ${casaNome(n as GroupId)} vai ter de engolir. Vai casar com ${comQuem(d.com, f)}. "Você me ensinou a decidir sozinh${oa(f.female)}. Estou decidindo."`;
    return `${f.nome} faz dezoito anos e conta, sem pedir licença, que já escolheu: vai casar com ${comQuem(d.com, f)}. Não está perguntando. Está avisando.`;
  },
  opcoes: [
    {
      id: 'abencoar', nome: () => 'Abençoar o casamento diante da corte',
      fazer: (x) => {
        const w = x.w, f = fh(x), d = quemCasa(w, f), n = crescerDe(f).noivo;
        cresc(f).casou = d; f.tardes += 1;
        const fat: { label: string; amount?: number }[] = [{ label: `${f.nome} escolheu ${comNome(d.com)}`, amount: 3 }];
        if (d.cumpriu === false) fat.push({ label: `A ${casaNome(n as GroupId)} perdeu o noivado`, amount: -6 });
        const fa = fio(w, `filho:${f.id}:casamento`, `${f.nome} casa com ${comNome(d.com)}`, fat);
        grupo(w, d.com, 'herdeiro:casamento', `${f.nome} casou com um dos nossos`, 3, fa, MEM_LONGA);
        if (d.cumpriu === false) grupo(w, n as GroupId, 'herdeiro:noivado', `A coroa quebrou o noivado de ${f.nome}`, -6, fa, 0.05);
        const t = d.cumpriu === false ? `Você abençoa diante de todos. ${f.nome} sorri como não sorria desde pequen${oa(f.female)}. A ${casaNome(n as GroupId)} sai do salão antes da música, e manda devolver os presentes no dia seguinte.` : `Você abençoa diante de todos, e a corte aplaude porque você abençoou. ${f.nome} aperta a sua mão por baixo da mesa, como fazia quando era criança.`;
        marcar(w, f, `O casamento de ${f.nome}`, t, fa, 3);
        return t;
      },
    },
    {
      id: 'festa', nome: () => `Dar uma festa para a cidade inteira (${FESTA.toLocaleString('pt-BR')} coroas)`, quando: ({ w, c }) => quemCasa(w, filhoDaCena(w, c)!).cumpriu !== false,
      fazer: (x) => {
        const w = x.w, f = fh(x), d = quemCasa(w, f);
        cresc(f).casou = d; w.treasury.coin -= FESTA;
        const fa = fio(w, `filho:${f.id}:casamento`, `A cidade festejou o casamento de ${f.nome}`, [{ label: `${groupName(d.com)}`, amount: 3 }, { label: 'O povo de Valtheris comeu e dançou', amount: 2 }, { label: 'A festa', amount: -FESTA }]);
        grupo(w, d.com, 'herdeiro:casamento', `${f.nome} casou com um dos nossos`, 3, fa, MEM_LONGA);
        grupo(w, 'povo:valtheris', 'herdeiro:festa', `A festa do casamento de ${f.nome}`, 2, fa);
        const t = `Três dias de festa: vinho nas fontes, pão de graça, dança na praça até o sino da manhã. ${f.nome} dança com o ferreiro, com a lavadeira e com você.`;
        marcar(w, f, `O casamento de ${f.nome}`, t, fa, 3);
        return t;
      },
    },
    {
      id: 'convencer', nome: ({ w, c }) => `Tentar convencer ${filhoDaCena(w, c)!.nome} a cumprir o prometido`, teste: { skill: 'lingua', dc: 10 }, quando: ({ w, c }) => quemCasa(w, filhoDaCena(w, c)!).cumpriu === false,
      fazer: (x, ok) => {
        const w = x.w, f = fh(x), n = crescerDe(f).noivo as GroupId, d = quemCasa(w, f);
        if (ok) {
          cresc(f).casou = { com: n, cumpriu: true }; puxar(f, { lado: -1 });
          const fa = fio(w, `filho:${f.id}:casamento`, `${f.nome} cumpriu o noivado, convencid${oa(f.female)} por você`, [{ label: `A ${casaNome(n)} respirou aliviada`, amount: 3 }]);
          grupo(w, n, 'herdeiro:casamento', `${f.nome} cumpriu a palavra da coroa`, 3, fa, MEM_LONGA);
          const t = `Vocês conversam a noite inteira. De manhã, ${f.nome} diz que vai cumprir. "Pela coroa, não por você." O casamento é bonito; ${ele(f)} não sorri nas pinturas.`;
          marcar(w, f, `O casamento de ${f.nome}`, t, fa, 3);
          return t;
        }
        cresc(f).casou = d; puxar(f, { palavra: 1 });
        const fa = fio(w, `filho:${f.id}:casamento`, `${f.nome} casou com quem quis, contra a sua vontade`, [{ label: `A ${casaNome(n)} perdeu o noivado`, amount: -6 }, { label: `${f.nome} não esqueceu a conversa` }]);
        grupo(w, n, 'herdeiro:noivado', `A coroa quebrou o noivado de ${f.nome}`, -6, fa, 0.05);
        grupo(w, d.com, 'herdeiro:casamento', `${f.nome} casou com um dos nossos`, 2, fa, MEM_LONGA);
        const t = `Você fala de dever, de palavra dada, de casas e de guerra. ${f.nome} ouve tudo, agradece e casa com quem escolheu, na capela, sem você. A ${casaNome(n)} manda devolver os presentes.`;
        marcar(w, f, `O casamento de ${f.nome}`, t, fa, 3);
        return t;
      },
    },
    {
      id: 'compensar', nome: ({ w, c }) => `Abençoar e mandar ${COMPENSACAO.toLocaleString('pt-BR')} coroas à ${casaNome(crescerDe(filhoDaCena(w, c)!).noivo as GroupId)}`, quando: ({ w, c }) => quemCasa(w, filhoDaCena(w, c)!).cumpriu === false,
      fazer: (x) => {
        const w = x.w, f = fh(x), n = crescerDe(f).noivo as GroupId, d = quemCasa(w, f);
        cresc(f).casou = d; w.treasury.coin -= COMPENSACAO;
        const fa = fio(w, `filho:${f.id}:casamento`, `${f.nome} casou com quem quis, e a coroa pagou o noivado desfeito`, [{ label: `A ${casaNome(n)} aceitou o ouro, não o insulto`, amount: -2 }, { label: 'A compensação', amount: -COMPENSACAO }]);
        grupo(w, n, 'herdeiro:noivado', 'A coroa pagou pelo noivado desfeito', -2, fa, 0.05);
        grupo(w, d.com, 'herdeiro:casamento', `${f.nome} casou com um dos nossos`, 3, fa, MEM_LONGA);
        const t = `O ouro sobe a estrada da ${casaNome(n)} na mesma semana. O velho senhor aceita, e manda dizer que aceita o ouro, não o insulto. ${f.nome} casa em paz.`;
        marcar(w, f, `O casamento de ${f.nome}`, t, fa, 3);
        return t;
      },
    },
  ],
};

const MARCOS: Marco[] = [
  { id: 'batizado', idade: 0, batida: BATIZADO, anunciar: (_w, f) => `O batizado de ${f.nome}` },
  { id: 'febre', idade: 2, batida: FEBRE, anunciar: (_w, f) => `${f.nome} está com febre` },
  { id: 'preceptor', idade: 4, batida: PRECEPTOR, anunciar: (_w, f) => `Um preceptor para ${f.nome}` },
  { id: 'corte', idade: 7, batida: NA_CORTE_BATIDA, anunciar: (_w, f) => `${f.nome} diante da corte` },
  { id: 'noivado', idade: 9, batida: NOIVADO, anunciar: (_w, f) => `A mão de ${f.nome}` },
  { id: 'noivado2', idade: 12, quando: (_w, f) => !crescerDe(f).noivo, batida: NOIVADO, anunciar: (_w, f) => `A mão de ${f.nome}` },
  { id: 'treze', idade: 13, batida: FUGA, anunciar: (_w, f) => `${f.nome} sumiu` },
  { id: 'maioridade', idade: 16, batida: MAIORIDADE, anunciar: (_w, f) => `${f.nome} faz dezesseis anos` },
  { id: 'casamento', idade: 18, batida: CASAMENTO, anunciar: (_w, f) => `${f.nome} vai casar` },
];

/** A primeira palavra não é cena: é a ama que conta. E conta o que o tempo junto fez. */
function primeiraPalavra(w: World, f: Filho) {
  const c = conjuge(w), perto = f.tardes >= 2;
  const palavra = perto ? pai(w) : c ? primeiro(PRETENDENTES[c].name) : 'ama';
  const fa = fio(w, `filho:${f.id}:palavra`, `A primeira palavra de ${f.nome}: "${palavra}"`, [{ label: `${f.tardes} tarde${f.tardes === 1 ? '' : 's'} com você` }], { source: 'a ama' });
  chron(w, { kind: 'reinado', weight: 1, fact: fa, title: `A primeira palavra de ${f.nome}`, text: perto ? `A ama veio correndo: ${f.nome} disse "${palavra}". Olhando para a porta do seu gabinete.` : `A ama veio contar, sem graça: a primeira palavra de ${f.nome} foi "${palavra}". ${c && palavra !== 'ama' ? `${palavra} sorriu o dia inteiro.` : 'Ela disse que é normal. Não pareceu acreditar.'}` });
}

// =====================================================================
// O mês
// =====================================================================
export const BATIDAS_DA_LINHAGEM: Batida[] = [...PEDIDO_BATIDAS, ...DESFEITA_BATIDAS, PRETERIDA_BATIDA, BATIZADO, FEBRE, PRECEPTOR, NA_CORTE_BATIDA, NOIVADO, FUGA, CONSELHO, MAIORIDADE, CASAMENTO];

function abrir(w: World, tipo: 'marco' | 'casa', alvo: string, batida: string, pausa: string) {
  w.cenaFora = { tipo, alvo, batidas: [batida], passo: 0, desde: w.day, abre: w.day };
  w.pauseRequest = w.pauseRequest ?? pausa;
}

/**
 * Todo mês: o preceptor ensina, a primeira palavra acontece, e abre no máximo uma cena (um marco do herdeiro,
 * um pedido da casa, uma desfeita, o casamento de quem ficou para trás). Retorna se abriu uma cena.
 */
export function linhagemMensal(w: World): boolean {
  const fam = w.familia;
  if (!fam) return false;
  const h = herdeiro(w);
  if (h) {
    const cr = crescerDe(h), i = idade(w, h);
    // o preceptor puxa o jeito todo mês e, de tempos em tempos, uma lição vira ensino (que conta na sucessão)
    if (cr.preceptor && cr.preceptor !== 'voce' && i < 16) {
      const P = PRECEPTORES[cr.preceptor];
      puxar(h, P.jeito, PRECEPTOR_JEITO);
      if (P.skill && w.day - (cr.licao ?? 0) >= PRECEPTOR_ENSINO) { cresc(h).licao = w.day; h.ensino[P.skill] = (h.ensino[P.skill] ?? 0) + 1; }
    }
    if (i >= 1 && !cr.marcos?.includes('palavra')) { (cresc(h).marcos ??= []).push('palavra'); primeiraPalavra(w, h); }
  }
  if (w.cenaFora && !w.cenaFora.fim) return false;
  if (w.viagem && !w.viagem.voltou && w.day < w.viagem.ate) return false; // a comitiva está fora: espera voltar
  if (fam.nomes) return false; // falta confirmar o nome do bebê
  // 1) um marco do herdeiro
  if (h) {
    const cr = cresc(h), i = idade(w, h);
    const m = MARCOS.find((x) => i >= x.idade && i < x.idade + 3 && !cr.marcos?.includes(x.id) && (!x.quando || x.quando(w, h)));
    if (m) {
      (cr.marcos ??= []).push(m.id);
      for (const x of MARCOS) if (x.idade < m.idade && !cr.marcos.includes(x.id)) cr.marcos.push(x.id); // o que passou, passou
      if (m.id === 'casamento') cr.decisao = decisaoDoHerdeiro(w, h); // quem decide é o herdeiro, no dia em que conta
      const b = m.id === 'treze' && !longe(w, h) ? CONSELHO : m.batida;
      abrir(w, 'marco', h.id, b.id, m.anunciar(w, h));
      return true;
    }
  }
  // 2) o casamento e as casas
  const C = fam.casas, c = fam.conjuge?.id;
  if (!C) return false;
  if (C.preterida && !C.preterida.fim && w.day - C.preterida.desde >= PRETERIDA_CASA) {
    const O = PRETENDENTES[C.preterida.id];
    const com = casasPresentes(w).filter((g) => g !== O.grupo && g !== sogra(w));
    C.preterida.fim = true;
    if (com.length) {
      C.preterida.com = com[Math.floor(rand(w.rng) * com.length)];
      (C.unioes ??= []).push([O.grupo, C.preterida.com]);
      abrir(w, 'casa', C.preterida.id, PRETERIDA_BATIDA.id, `O casamento de ${primeiro(O.name)}`);
      return true;
    }
  }
  if (!c) return false;
  if (C.proximoPedido !== undefined && w.day >= C.proximoPedido) {
    const p = pedidoDaVez(w);
    C.proximoPedido = p ? w.day + PEDIDO_INTERVALO : undefined;
    if (p && afetoAgora(w, c) >= 30) {
      (C.pedidos ??= []).push(p.id);
      abrir(w, 'casa', c, `casa:pedido:${p.id}`, `${primeiro(PRETENDENTES[c].name)} pede pela família`);
      return true;
    }
  }
  if (C.proximaDesfeita !== undefined && w.day >= C.proximaDesfeita) {
    const d = DESFEITAS.find((x) => !C.desfeitas?.includes(x.id) && (!x.quem || !gone(w, x.quem)) && w.groups[x.casa]?.present);
    C.proximaDesfeita = d ? w.day + DESFEITA_INTERVALO : undefined;
    if (d) {
      (C.desfeitas ??= []).push(d.id);
      abrir(w, 'casa', c, `casa:desfeita:${d.id}`, `A corte e ${primeiro(PRETENDENTES[c].name)}`);
      return true;
    }
  }
  return false;
}

/** A tarde com o filho, quando o preceptor é o próprio soberano: a lição conta o dobro. Chamado pela agenda. */
export function tardeDeEnsino(w: World, id: string) {
  const f = w.familia?.filhos?.find((x) => x.id === id);
  if (!f || crescerDe(f).preceptor !== 'voce' || idade(w, f) < 3) return;
  const k = Object.entries(f.ensino).sort((a, b) => b[1]! - a[1]!)[0]?.[0] as SkillId | undefined;
  if (k) f.ensino[k] = (f.ensino[k] ?? 0) + 1;
}

// ---------- para o motor de cenas ----------
/** A cena da linhagem ainda faz sentido? (o filho ou o cônjuge continuam aqui) */
export function linhagemValida(w: World, c: CenaFora): boolean {
  if (c.tipo === 'marco') return !!filhoDaCena(w, c);
  if (c.batidas[0] === PRETERIDA_BATIDA.id) return !!casas(w).preterida?.com;
  return !!w.familia?.conjuge && w.familia.conjuge.id === c.alvo;
}
/** O sobretítulo da cena. */
export function olhoDaLinhagem(w: World, c: CenaFora): string {
  if (c.tipo === 'marco') { const f = filhoDaCena(w, c); return f ? (idade(w, f) ? `${f.nome}, ${idade(w, f)} ano${idade(w, f) === 1 ? '' : 's'}` : `${f.nome}, recém-nascid${oa(f.female)}`) : 'O herdeiro'; }
  return c.batidas[0].startsWith('casa:pedido') ? 'No quarto, à noite' : 'A corte';
}

// ---------- para a tela (Quarto) ----------
/** O que já marcou a vida do filho, em palavras: padrinho, preceptor, noivado, tarefa. */
export function linhagemDoFilho(w: World, f: Filho): string[] {
  const cr = crescerDe(f), xs: string[] = [];
  if (cr.padrinho) xs.push(`Afilhad${oa(f.female)} ${daGrupo(cr.padrinho)}`);
  if (cr.preceptor) xs.push(cr.preceptor === 'voce' ? 'Aprende com você' : `Aprende com ${PRECEPTORES[cr.preceptor].quem}`);
  if (cr.noivo && !cr.casou) xs.push(cr.noivo === 'livre' ? 'Vai escolher com quem casa' : `Prometid${oa(f.female)} à ${casaNome(cr.noivo)}`);
  if (cr.casou) xs.push(`Casad${oa(f.female)} com ${cr.casou.com.startsWith('povo:') ? 'gente do povo' : `a ${casaNome(cr.casou.com)}`}${cr.casou.cumpriu === false ? ', contra o prometido' : ''}`);
  if (cr.tarefa) xs.push(cr.tarefa === 'provincia' ? `Governa ${PROV_DATA[cr.tarefaProv ?? 'valtheris'].name}` : cr.tarefa === 'guarda' ? 'Comanda a guarda do palácio' : cr.tarefa === 'conselho' ? 'Tem assento no Conselho' : 'Fica ao seu lado');
  return xs;
}
/** Para a tela: a família do cônjuge e o que ela pagou. */
export function casaDoConjuge(w: World): string | null {
  const s = sogra(w), C = w.familia?.casas;
  if (!s) return null;
  return `A ${casaNome(s)} é família da coroa${C?.dote ? `: pagou ${C.dote.toLocaleString('pt-BR')} coroas de dote` : ''}.`;
}

// ---------- quando o herdeiro sobe ao trono ----------
/** O que a vida dele deixou: o padrinho, o noivado e a tarefa fazem grupos lembrarem na coroação. Chamado pelo legado. */
export function linhagemNaCoroa(w: World, f: Filho, fatoLegado?: string): string {
  const cr = crescerDe(f), frases: string[] = [];
  const fa = fact(w, 'herdeiro:vida', `A vida de ${f.nome} antes da coroa`, [
    ...(cr.padrinho ? [{ label: `Afilhad${oa(f.female)} ${daGrupo(cr.padrinho)}`, amount: 2 }] : []),
    ...(cr.noivo && cr.noivo !== 'livre' && cr.casou?.cumpriu !== false ? [{ label: `Prometid${oa(f.female)} à ${casaNome(cr.noivo)}`, amount: 3 }] : []),
    ...(cr.tarefa === 'provincia' ? [{ label: `Já governou ${PROV_DATA[cr.tarefaProv ?? 'valtheris'].name}`, amount: 3 }] : cr.tarefa === 'guarda' ? [{ label: 'Comandou a guarda', amount: 3 }] : []),
    ...(fatoLegado ? [{ label: 'A sucessão', ref: fatoLegado }] : []),
  ], { source: 'a corte' });
  if (cr.padrinho) { grupo(w, cr.padrinho, 'herdeiro:coroa', 'O nosso afilhado no trono', 2, fa, 0.05); frases.push(`${oGrupo(cr.padrinho)} chora na coroação ${f.female ? 'da afilhada' : 'do afilhado'}.`); }
  if (cr.noivo && cr.noivo !== 'livre' && cr.casou?.cumpriu !== false) { grupo(w, cr.noivo, 'herdeiro:coroa', 'Quem vai casar conosco está no trono', 3, fa, 0.05); frases.push(`A ${casaNome(cr.noivo)} já se sente parte do trono.`); }
  if (cr.casou && cr.casou.com !== cr.noivo) { grupo(w, cr.casou.com, 'herdeiro:coroa', 'O par do novo soberano é dos nossos', 2, fa, 0.05); frases.push(cr.casou.com.startsWith('povo:') ? 'O povo vê um dos seus ao lado do trono.' : `A ${casaNome(cr.casou.com)} vê um dos seus ao lado do trono.`); }
  if (cr.tarefa === 'provincia') { const p = cr.tarefaProv ?? 'valtheris'; grupo(w, `povo:${p}` as GroupId, 'herdeiro:coroa', 'Quem nos governou agora governa o reino', 3, fa, 0.05); frases.push(`Em ${PROV_DATA[p].name}, festejam quem já os governou.`); }
  if (cr.tarefa === 'guarda') { grupo(w, 'exercito', 'herdeiro:coroa', 'O nosso comandante no trono', 3, fa, 0.05); frases.push('A guarda bate as lanças no chão por quem a comandou.'); }
  return frases.join(' ');
}

// para os testes
export const _MARCOS = MARCOS.map((m) => m.id);
