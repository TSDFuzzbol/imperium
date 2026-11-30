// O Conselho discute (direção CONFIRMADA pelo Tales em 30/11/2026; quem aconselha, como pesa e os textos são PROPOSTA).
// Nas decisões grandes, três pessoas da corte defendem opções diferentes, cada uma pelo que quer:
// o tesoureiro pelo cofre (e pela Liga, a quem deve), a Dama Vaelmont pela força e pelas casas, a Madre pelo povo e pela paz.
// O soberano escolhe. Dois meses depois, o mundo diz se a coisa melhorou ou piorou, e a Crônica conta quem tinha razão.
// Cada conselheiro guarda o placar de acertos e lembra se foi ouvido.
import { PEOPLE_DATA } from '../../data/elenco';
import { PROV_DATA } from '../../data/eldoria';
import { chron, fact, fmtMonth } from '../core';
import type { Dispatch, DispatchOption, PersonId, ProvId, World } from '../types';
import { PROVS } from '../types';
import { gone, lembrar, quem } from './elenco';
import { lowerHumor, lowerHunger } from './people';
import { rivalOf, stageOf } from './karsk';

// ---------- calibração (todas PROPOSTA) ----------
export const CONSELHEIROS: PersonId[] = ['otaviano', 'ysolene', 'clemencia'];
const ESPERA = 60; // dias até o mundo dizer quem tinha razão
const OUVIDO = 2; // estima de quem foi ouvido
const IGNORADO = -1; // estima de quem deu conselho diferente
/** Assuntos grandes, em que o Conselho se mete. */
const GRANDES = ['soldo', 'colheita', 'liga', 'karsk', 'rival', 'tarifa', 'fome', 'ordem', 'tesouro', 'casa', 'igreja'];

export interface Conselho { quem: PersonId; opcao: number; fala: string }
type Metrica = 'moral' | 'fome' | 'cofre' | 'ameaca' | 'humor' | 'aceitacao';
interface Pendente { id: string; day: number; title: string; seguiu: PersonId[]; outros: PersonId[]; escolha: string; metrica: Metrica; alvo: string; antes: number }
export interface ConselhoState { pend: Pendente[]; placar: Partial<Record<PersonId, [number, number]>> } // [acertos, erros]

const topico = (d: Dispatch) => (d.topic ?? d.id.split(':')[1] ?? '').split(':')[0];
export const grande = (d: Dispatch) => GRANDES.includes(topico(d)) && d.options.length >= 2;

// ---------- quem defende o quê ----------
type Tag = 'liga' | 'semLiga' | 'povo' | 'fe' | 'forca' | 'soldo' | 'paz' | 'espera' | 'outro';
function tag(o: DispatchOption): Tag {
  const d = o.decree;
  switch (d.verb) {
    case 'credito_liga': return d.accept ? 'liga' : 'semLiga';
    case 'distribuir_grao': case 'comprar_grao': case 'importar_grao': case 'isentar': return 'povo';
    case 'doar_igreja': return 'fe';
    case 'enviar_tropas': case 'convocar_casa': return 'forca';
    case 'pagar_soldo': return 'soldo'; // soldo atrasado é gente sem pão, além de exército
    case 'esperar': return 'espera';
    case 'gesto': return /mobilizar|recusar/.test(d.gesture) ? 'forca' : /tributo|resgate|presentes/.test(d.gesture) ? 'paz' : 'outro';
    default: return 'outro';
  }
}
const PESO: Record<string, Partial<Record<Tag, number>>> = {
  otaviano: { liga: 6, espera: 3, semLiga: -2, forca: -1 },
  ysolene: { forca: 5, soldo: 4, semLiga: 3, paz: -4, espera: -2, povo: -1, liga: -1 },
  clemencia: { povo: 5, fe: 5, soldo: 1, paz: 2, forca: -2, liga: -2, espera: -1 },
};
/** Quanto o cofre pesa para cada um (por 10 mil coroas): o tesoureiro conta cada moeda; a Madre gasta com o povo. */
const PESO_CUSTO: Record<string, number> = { otaviano: -1.5, ysolene: -0.3, clemencia: 0.2 };

const FALAS: Record<string, Partial<Record<Tag, string>> & { padrao: string }> = {
  otaviano: {
    liga: 'Aceite, Majestade. Dinheiro barato não bate duas vezes na mesma porta.',
    espera: 'O cofre agradece cada semana de paciência. Ninguém morreu de esperar uma resposta.',
    padrao: 'Das opções, essa é a que menos pesa no cofre. O resto é poesia.',
  },
  ysolene: {
    forca: 'Um trono sem espada é só uma cadeira alta. Mostre os dentes, Majestade.',
    soldo: 'Soldado mal pago escolhe outro patrão. Pague, e lembre a eles quem pagou.',
    semLiga: 'A Liga compra reis. Não deixe que comprem o senhor no primeiro ano.',
    padrao: 'Faça o que mostra firmeza. A corte inteira está olhando.',
  },
  clemencia: {
    povo: 'Pão primeiro. Quem tem fome não reza e não obedece.',
    soldo: 'Esses homens também têm filhos, Majestade. Soldo atrasado é pão que não chega em casa.',
    fe: 'Dê à Ordem o que é da Ordem, e a Ordem dará ao senhor o que é do céu.',
    paz: 'Toda guerra começa com orgulho. Se a paz custa prata, pague a prata.',
    padrao: 'Escolha o que fere menos gente, Majestade. Os mortos não pagam imposto.',
  },
};

/** O que cada conselheiro defende num pedido grande. `custos` vem de decrees.cost, na ordem das opções. */
export function aconselhar(w: World, d: Dispatch, custos: number[]): Conselho[] {
  if (!grande(d)) return [];
  const out: Conselho[] = [];
  for (const id of CONSELHEIROS) {
    if (gone(w, id) || d.person === id) continue; // quem pede não aconselha sobre o próprio pedido
    let best = -1, score = -Infinity;
    d.options.forEach((o, i) => {
      const t = tag(o);
      const s = (PESO[id][t] ?? 0) + (PESO_CUSTO[id] * (custos[i] ?? 0)) / 10000;
      if (s > score + 1e-9) { score = s; best = i; }
    });
    if (best < 0) continue;
    const t = tag(d.options[best]);
    out.push({ quem: id, opcao: best, fala: FALAS[id][t] ?? FALAS[id].padrao });
  }
  return out;
}

// ---------- quem tinha razão ----------
function metricaDe(d: Dispatch): { metrica: Metrica; alvo: string } | null {
  const t = topico(d);
  if (t === 'soldo') return { metrica: 'moral', alvo: d.prov ?? 'rhovan' };
  if (t === 'karsk' || t === 'rival') return { metrica: 'ameaca', alvo: '' };
  if (t === 'colheita' || t === 'fome') return { metrica: 'fome', alvo: d.prov ?? '' };
  if (t === 'liga' || t === 'tesouro' || t === 'tarifa') return { metrica: 'cofre', alvo: '' };
  if (t === 'igreja') return { metrica: 'aceitacao', alvo: 'igreja' };
  if (t === 'ordem') return { metrica: 'humor', alvo: d.prov ?? 'valtheris' };
  if (t === 'casa' && d.group) return { metrica: 'aceitacao', alvo: d.group };
  return null;
}
/** Valor de agora; maior é melhor em todas. */
function medir(w: World, m: Metrica, alvo: string): number {
  switch (m) {
    case 'moral': return w.provinces[alvo as ProvId].garrison.morale * 100;
    case 'fome': return -100 * (alvo ? lowerHunger(w.provinces[alvo as ProvId]) : PROVS.reduce((a, p) => a + lowerHunger(w.provinces[p]), 0) / PROVS.length);
    case 'cofre': return (w.treasury.coin - w.treasury.debt) / 1000;
    case 'ameaca': return -stageOf(w) * 10 - (w.karsk.pressure ?? 0) * 10;
    case 'humor': return lowerHumor(w.provinces[alvo as ProvId]);
    case 'aceitacao': return w.groups[alvo]?.acceptance ?? 0;
  }
}
const COMO: Record<Metrica, (w: World, alvo: string, antes: number, depois: number) => string> = {
  moral: (_w, a, x, y) => `a moral da guarda de ${PROV_DATA[a as ProvId].name} foi de ${Math.round(x)} para ${Math.round(y)}`,
  fome: (_w, a, x, y) => `a fome ${a ? `em ${PROV_DATA[a as ProvId].name}` : 'no reino'} foi de ${Math.round(-x)}% para ${Math.round(-y)}%`,
  cofre: (_w, _a, x, y) => `o cofre, contando a dívida, ${y >= x ? 'melhorou' : 'piorou'} ${Math.abs(Math.round(y - x)).toLocaleString('pt-BR')} mil coroas`,
  ameaca: (w, _a, x, y) => `${rivalOf(w).name} ${y > x ? 'recuou' : y < x ? 'apertou mais' : 'ficou onde estava'}`,
  humor: (_w, a, x, y) => `o humor do povo de ${PROV_DATA[a as ProvId].name} foi de ${Math.round(x)} para ${Math.round(y)}`,
  aceitacao: (_w, a, x, y) => `${a === 'igreja' ? 'a Ordem da Fé' : 'a casa'} ${y >= x ? 'se aproximou' : 'se afastou'} da coroa`,
};

/** Chamado por issue() quando o soberano responde um pedido grande com uma das opções. */
export function seguiu(w: World, d: Dispatch, opcao: number) {
  const cs = d.conselho;
  if (!cs?.length || opcao < 0) return;
  const seguiu = cs.filter((c) => c.opcao === opcao).map((c) => c.quem);
  const outros = cs.filter((c) => c.opcao !== opcao).map((c) => c.quem);
  for (const id of seguiu) lembrar(w, id, { id: 'conselho', label: 'Você seguiu o conselho dela'.replace('dela', PEOPLE_DATA[id].female ? 'dela' : 'dele'), weight: OUVIDO }, false);
  for (const id of outros) lembrar(w, id, { id: 'conselho', label: 'Você não seguiu o conselho dela'.replace('dela', PEOPLE_DATA[id].female ? 'dela' : 'dele'), weight: IGNORADO }, false);
  const m = metricaDe(d);
  if (!m) return;
  const st = (w.conselho ??= { pend: [], placar: {} });
  st.pend.push({ id: d.id, day: w.day, title: d.title, seguiu, outros, escolha: d.options[opcao].label, ...m, antes: medir(w, m.metrica, m.alvo) });
}

const nomes = (ids: PersonId[]) => { const n = ids.map((id) => quem(id)); return n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}` : n[0] ?? ''; };
const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** No fim de cada mês: decisões de dois meses atrás ganham veredito. */
export function conselhoMensal(w: World) {
  const st = w.conselho;
  if (!st) return;
  const prontos = st.pend.filter((p) => w.day - p.day >= ESPERA);
  st.pend = st.pend.filter((p) => w.day - p.day < ESPERA);
  for (const p of prontos) {
    const depois = medir(w, p.metrica, p.alvo);
    const dif = depois - p.antes;
    if (Math.abs(dif) < 1) continue; // nada mudou de verdade: ninguém ganha a discussão
    const melhorou = dif > 0;
    const certos = melhorou ? p.seguiu : p.outros, errados = melhorou ? p.outros : p.seguiu;
    for (const id of certos) { const s = (st.placar[id] ??= [0, 0]); s[0]++; }
    for (const id of errados) { const s = (st.placar[id] ??= [0, 0]); s[1]++; }
    const como = COMO[p.metrica](w, p.alvo, p.antes, depois);
    const f = fact(w, `conselho:${p.id}`, `Quem tinha razão: "${p.title}"`, [
      { label: `Você escolheu: ${p.escolha}` },
      { label: `Dois meses depois, ${como}`, amount: Math.round(dif) },
      ...certos.map((id) => ({ label: `${Cap(quem(id))} acertou` })),
      ...errados.map((id) => ({ label: `${Cap(quem(id))} errou` })),
    ], { source: 'a corte' });
    const quemSeguiu = p.seguiu.length ? `seguindo ${nomes(p.seguiu)}` : 'contra o Conselho inteiro';
    const text = melhorou
      ? `Em ${fmtMonth(p.day)}, você escolheu "${p.escolha}", ${quemSeguiu}. Dois meses depois, ${como}.${p.seguiu.length ? ` ${Cap(nomes(p.seguiu))} ${p.seguiu.length > 1 ? 'lembram' : 'lembra'} disso na corte.` : ' O Conselho ficou quieto.'}`
      : `Em ${fmtMonth(p.day)}, você escolheu "${p.escolha}", ${quemSeguiu}. Dois meses depois, ${como}.${p.outros.length ? ` ${Cap(nomes(p.outros))} tinha${p.outros.length > 1 ? 'm' : ''} dito outra coisa, e ninguém esqueceu.` : ''}`;
    chron(w, { kind: 'politica', weight: 1, fact: f, title: `Quem tinha razão: ${p.title}`, text });
  }
}

export const placar = (w: World, id: PersonId) => w.conselho?.placar[id] ?? [0, 0];
