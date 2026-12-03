// A carta do escrivão (PROPOSTA de 03/12/2026; PR 3 de "sinto que as escolhas n mudam nada").
// No fim de cada mês, o escrivão junta numa carta curta o que as escolhas do soberano causaram:
// as escolhas que voltaram (ecos e cobranças), os grupos que mudaram de opinião e as províncias que mudaram de ânimo,
// cada linha com o porquê. Só lê o mundo; a tela mostra a carta uma vez e o jogo pausa.
import { PROV_DATA } from '../../data/eldoria';
import { fmtMonth } from '../core';
import { PROVS } from '../types';
import type { GroupId, ProvId, UnrestLevel, World } from '../types';
import { ecos } from './ecos';
import { groupName } from './politics';

// ---------- calibração (todas PROPOSTA) ----------
const DELTA_GRUPO = 5; // mudança de aceitação no mês que vale uma linha
const MAX_LINHAS = 6;
const ORDEM: Record<UnrestLevel, number> = { calma: 0, tensa: 1, motins: 2, revolta: 3 };
const ANIMO: Record<UnrestLevel, string> = { calma: 'calma', tensa: 'tensa', motins: 'em motins', revolta: 'em revolta' };

export interface LinhaCarta { texto: string; porque?: string; bom: boolean; prov?: ProvId; fact?: string }
export interface Carta {
  dia: number; // fim do mês da carta
  linhas: LinhaCarta[];
  lida?: boolean; // a tela já mostrou
  /** Como o reino estava no fim do mês anterior, para comparar. */
  antes: { g: Record<string, number>; animo: Partial<Record<ProvId, UnrestLevel>>; dia: number };
}

function foto(w: World): Carta['antes'] {
  return { g: Object.fromEntries(Object.values(w.groups).map((g) => [g.id, Math.round(g.acceptance)])), animo: Object.fromEntries(PROVS.map((p) => [p, w.provinces[p].unrest])), dia: w.day };
}

/** "Porque você…" a partir da lembrança mais forte do mesmo lado. */
function porqueDe(lista: { label: string; weight: number }[], sinal: number): string | undefined {
  const m = lista.filter((x) => Math.sign(x.weight) === sinal && x.label !== 'Favores demais já não impressionam')
    .reduce<{ label: string; weight: number } | null>((a, x) => (!a || Math.abs(x.weight) > Math.abs(a.weight) ? x : a), null);
  return m?.label;
}

/** Fim do mês: escreve a carta do mês que acabou e guarda a foto para o próximo. */
export function cartaMensal(w: World) {
  const antes = w.carta?.antes;
  const agora = foto(w);
  if (!antes) { w.carta = { dia: w.day, linhas: [], lida: true, antes: agora }; return; }
  const linhas: LinhaCarta[] = [];
  // 1. escolhas que voltaram neste mês
  for (const h of ecos(w).historia.filter((x) => x.dia > antes.dia && x.dia <= w.day)) {
    linhas.push({ texto: h.titulo ?? h.id, porque: h.porque, bom: h.bom, prov: h.prov });
  }
  // 2. grupos que mudaram de opinião
  const grupos = Object.values(w.groups)
    .map((g) => ({ g, d: Math.round(g.acceptance) - (antes.g[g.id] ?? Math.round(g.acceptance)) }))
    .filter((x) => Math.abs(x.d) >= DELTA_GRUPO)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  for (const { g, d } of grupos) {
    const prov = g.id.startsWith('povo:') ? (g.id.slice(5) as ProvId) : undefined;
    const lembra = [...g.memory, ...(prov ? w.provinces[prov].grievances : [])];
    linhas.push({ texto: `${groupName(g.id as GroupId)} ${d > 0 ? 'gosta mais' : 'gosta menos'} de você (${d > 0 ? '+' : '−'}${Math.abs(d)})`, porque: porqueDe(lembra, Math.sign(d)), bom: d > 0, prov, fact: w.factIndex[`grupo:${g.id}`] });
  }
  // 3. províncias que mudaram de ânimo
  for (const p of PROVS) {
    const a = antes.animo[p], b = w.provinces[p].unrest;
    if (!a || a === b) continue;
    const melhor = ORDEM[b] < ORDEM[a];
    linhas.push({ texto: `${PROV_DATA[p].name} ficou ${ANIMO[b]}`, porque: porqueDe(w.provinces[p].grievances, melhor ? 1 : -1), bom: melhor, prov: p, fact: w.factIndex[`inquietacao:${p}`] });
  }
  w.carta = { dia: w.day, linhas: linhas.slice(0, MAX_LINHAS), lida: linhas.length === 0, antes: agora };
}

/** O título da carta: "O que suas escolhas fizeram em março de 1427". */
export const tituloCarta = (c: Carta) => `O que suas escolhas fizeram em ${fmtMonth(c.dia).replace(/^./, (x) => x.toLowerCase())}`;
