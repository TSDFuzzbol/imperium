// Cartão da reação na hora (PROPOSTA de 02/12/2026): logo depois de uma resposta, a pessoa reage.
// O rosto passa do humor de antes para a expressão de agora, a fala sai na voz dela, e a estima anda na barra.
// Não para o jogo: some sozinho em alguns segundos ou com um toque.
import type { Reacao, TomReacao } from '../engine/systems/reacao';
import { esc } from './fmt';
import { pixelPortrait } from './pixelPortrait';
import { roleFace } from './portrait';
import type { Expr, Face } from './portrait';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** Expressão e humor do rosto para cada tom. */
export const ROSTO_DO_TOM: Record<TomReacao, { expr?: Expr; mood: number }> = {
  encantado: { expr: 'alegre', mood: 90 },
  grato: { mood: 70 },
  contido: { mood: -10 },
  magoado: { expr: 'triste', mood: -50 },
  furioso: { expr: 'bravo', mood: -90 },
  surpreso: { expr: 'surpreso', mood: 30 },
};

const TOM_NOME: Record<TomReacao, string> = {
  encantado: 'Saiu encantado', grato: 'Saiu satisfeito', contido: 'Saiu sem dizer o que sente',
  magoado: 'Saiu magoado', furioso: 'Saiu furioso', surpreso: 'Saiu surpreso',
};
/** "Saiu encantado" no feminino quando é uma mulher. */
export function tomNome(t: TomReacao, female?: boolean) {
  const s = TOM_NOME[t];
  return female ? s.replace(/o$/, 'a') : s;
}

/** Dois rostos empilhados: o de antes some e o de agora aparece. */
export function rostosAntesDepois(base: Face, antes: number, depois: { expr?: Expr; mood: number }, px = 3, label = 'Retrato') {
  const a = pixelPortrait({ ...base, mood: clamp(antes, -100, 100) }, px, 'cabeca', label);
  const d = pixelPortrait({ ...base, mood: depois.mood, ...(depois.expr ? { expr: depois.expr } : {}) }, px, 'cabeca', label);
  return `<div class="rc-face"><div class="rc-antes" aria-hidden="true">${a}</div><div class="rc-depois">${d}</div></div>`;
}

// a barra da estima vai de -20 a +20 (a disposição real pode passar disso; a barra para na ponta)
const ESCALA = 20;
const pos = (v: number) => Math.round(((clamp(v, -ESCALA, ESCALA) + ESCALA) / (2 * ESCALA)) * 100);

export function reacaoHtml(r: Reacao): string {
  const base: Face = { ...roleFace(r.nome, r.face, 0), ...(r.female !== undefined ? { female: r.female } : {}), ...(r.age !== undefined ? { age: r.age } : {}) };
  const antes = r.estima ? r.estima.antes * 4 : 0;
  const rosto = rostosAntesDepois(base, antes, ROSTO_DO_TOM[r.tom], 3, `Retrato de ${r.nome}`);
  const e = r.estima;
  const delta = e ? Math.round(e.depois - e.antes) : 0;
  const estima = e ? `<div class="rc-estima" style="--de:${pos(e.antes)}%;--para:${pos(e.depois)}%">
      <span class="rc-el">Estima</span>
      <span class="rc-trilho" aria-hidden="true"><i></i><b></b></span>
      <em class="${delta > 0 ? 'pos' : delta < 0 ? 'neg' : ''}">${delta > 0 ? '+' : delta < 0 ? '−' : '±'}${Math.abs(delta)}</em>
      <span class="rc-rot">${esc(e.rotulo)}</span>
    </div>` : '';
  const eco = [
    ...(r.soube?.length ? [`Ficou sabendo: ${esc(r.soube.join(' e '))}.`] : []),
    ...(r.grupo ? [esc(r.grupo)] : []),
    ...(r.ordem ? [esc(r.ordem)] : []),
    ...(r.outros ?? []).map(esc),
  ].map((t) => `<li>${t}</li>`).join('');
  return `<div class="rc-card tom-${r.tom}" data-a="closereacao">
    ${rosto}
    <div class="rc-body">
      <p class="rc-tom">${esc(tomNome(r.tom, base.female))}</p>
      <p class="rc-quem"><b>${esc(r.nome)}</b>${r.papel ? ` <small>${esc(r.papel)}</small>` : ''}</p>
      <p class="rc-fala">“${esc(r.fala)}”</p>
      ${r.gesto ? `<p class="rc-gesto">${esc(r.gesto)}</p>` : ''}
    </div>
    ${estima}
    ${eco ? `<ul class="rc-eco">${eco}</ul>` : ''}
    <p class="rc-dica">Toque para fechar</p>
  </div>`;
}
