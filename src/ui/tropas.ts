// Tropas à vista: quantos soldados há em cada guarnição de Eldoria e o que o rei sabe das forças do rival.
// Eldoria: números do relatório do intendente (w.reports, com o mesmo erro dele). Rival: só a estimativa do
// comandante da fronteira (w.karsk.estimate), mostrada como faixa, nunca o número verdadeiro.
import { PROV_DATA } from '../data/eldoria';
import { deLinha } from '../data/rivais';
import { AMEACA, rivalOf, stageOf } from '../engine/systems/karsk';
import { PROVS } from '../engine/types';
import type { ProvId, World } from '../engine/types';
import { esc, n0 } from './fmt';
import { icone } from './icones';

// PROPOSTA: o comandante erra uns 15% para cada lado (mesma faixa do relatório da fronteira em reports.ts)
const FAIXA = 0.15;

/** A faixa que o comandante da fronteira dá para as forças do rival, arredondada a 500. */
export function faixaDoRival(w: World): [number, number] {
  const e = w.karsk.estimate;
  return [Math.max(500, Math.floor((e * (1 - FAIXA)) / 500) * 500), Math.ceil((e * (1 + FAIXA)) / 500) * 500];
}

const milhar = (x: number) => (x / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
/** "8,5 a 11 mil" (curto, para o mapa) */
export function faixaCurta(w: World): string {
  const [a, b] = faixaDoRival(w);
  return `${milhar(a)} a ${milhar(b)} mil`;
}

/** Soldados que marcham para cada província (ordens de enviar tropas ainda na estrada). */
export function aCaminho(w: World): Partial<Record<ProvId, number>> {
  const r: Partial<Record<ProvId, number>> = {};
  for (const o of w.orders) if (!o.done && o.decree.verb === 'enviar_tropas') r[o.decree.to] = (r[o.decree.to] ?? 0) + o.decree.qty;
  return r;
}

function moralPalavra(m: number): string {
  // PROPOSTA: palavras da moral (só interface)
  return m >= 0.75 ? 'moral alta' : m >= 0.5 ? 'moral firme' : m >= 0.3 ? 'moral baixa' : 'à beira do motim';
}

// barrinha comparável entre todas as linhas: a maior força (de Eldoria ou do rival) enche a barra
const barra = (x: number, cheio: number, cls = '') => `<span class="t-barra ${cls}" aria-hidden="true"><i style="width:${Math.max(2, Math.round(Math.min(1, x / Math.max(1, cheio)) * 100))}%"></i></span>`;

/** Cartão "Tropas" da Sala de guerra. */
export function tropasCard(w: World): string {
  const rv = rivalOf(w);
  const ida = aCaminho(w);
  let total = 0;
  const [a, b] = faixaDoRival(w);
  const cheio = Math.max(b, ...PROVS.map((id) => w.reports[id]?.soldiers ?? 0));
  const linhas = PROVS.map((id) => {
    const r = w.reports[id];
    if (!r) return '';
    total += r.soldiers;
    const g = w.provinces[id].garrison;
    const extra = [r.morale >= 0.5 && r.morale < 0.75 ? '' : r.morale < 0.3 ? `<span class="bad">${moralPalavra(r.morale)}</span>` : moralPalavra(r.morale), g.monthsUnpaid > 0 ? '<span class="bad">sem soldo</span>' : '', ida[id] ? `+${n0(ida[id]!)} a caminho` : '', id === rv.border ? `fronteira com ${rv.name}` : ''].filter(Boolean).join(' · ');
    return `<button class="t-linha" data-a="prov" data-v="${id}"><span class="t-nome">${PROV_DATA[id].name}</span><b>${n0(r.soldiers)}</b>${barra(r.soldiers, cheio)}${extra ? `<small>${extra}</small>` : ''}</button>`;
  }).join('');
  const st = stageOf(w);
  const kf = w.factIndex.karsk ?? '';
  const inimigo = `<button class="t-linha inimigo" data-a="fios" data-v="${kf}" ${kf ? '' : 'disabled'}><span class="t-nome">${esc(rv.name)}</span><b>${n0(a)} a ${n0(b)}</b>${barra((a + b) / 2, cheio, 'rival')}<small>do outro lado ${esc(deLinha(rv))} · ${esc(AMEACA[st].toLowerCase())} · contados de ${esc(rv.forte)}</small></button>`;
  return `<section class="card" id="c-tropas"><h2>${icone('tropas', 22)} Tropas</h2>
    <div class="t-lista">${linhas}</div>
    <p class="t-total">Eldoria tem cerca de <b>${n0(total)}</b> soldados nas guarnições${Object.keys(ida).length ? `, fora os que marcham` : ''}.</p>
    <h4>Do outro lado da fronteira</h4>
    <div class="t-lista">${inimigo}</div>
    <p class="note">Os números de Eldoria vêm dos intendentes. Os de ${esc(rv.name)}, só do que o comandante de ${PROV_DATA[rv.border].name} consegue contar de longe: podem estar errados.</p>
  </section>`;
}

/** Linha para a folha da província que encosta no rival. */
export function linhaFronteira(w: World, id: ProvId): { k: string; v: string; f?: string } | null {
  const rv = rivalOf(w);
  if (id !== rv.border) return null;
  const [a, b] = faixaDoRival(w);
  return { k: `Do outro lado: ${rv.name}`, v: `${n0(a)} a ${n0(b)} homens`, f: w.factIndex.karsk };
}

/** Marca do rival no mapa (só na camada Tropas). Coordenadas no espaço do mapa (1000×1200). */
// Onde a plaquinha cabe sem cobrir nomes de província: ajustado à mão para cada rival (PROPOSTA, só interface).
const PLACA: Record<string, [number, number]> = { mordane: [790, 72], karsk: [840, 270], valedorn: [150, 420], edria: [150, 1050], theryn: [820, 960] };
export function marcaDoRival(w: World): string {
  const rv = rivalOf(w);
  const [x, y] = PLACA[rv.id] ?? [500, 80];
  const val = faixaCurta(w);
  const larg = Math.max(rv.name.length * 24, val.length * 15.5) + 36;
  return `<g class="m-inimigo"><rect class="m-placa" x="${x - larg / 2}" y="${y - 34}" width="${larg}" height="76" rx="6"/><text class="m-inname" x="${x}" y="${y - 4}">${esc(rv.name.toUpperCase())}</text><text class="m-inval" x="${x}" y="${y + 30}">${esc(val)}</text></g>`;
}
