// A maquete do castelo (direção CONFIRMADA pelo Tales em 12/12/2026: "a base é a 3, mas os elementos das 1 e 2").
// Base: as salas isométricas montadas como um castelo, para arrastar e aproximar.
// Da planta de cima: os rostos de quem está em cada sala e a cozinha da gente de baixo.
// Do corredor: ouvir da porta antes de entrar. Andar é livre; agir numa sala gasta uma tarde.
import type { World } from '../engine/types';
import type { PersonId } from '../engine/types';
import { NOME_SALA_CASTELO, ouvirDaPorta, quemNaSala, SALAS_CASTELO, tardeExtra, type SalaCastelo } from '../engine/systems/castelo';
import { alvos, podeAgir, tardesLivres, ACOES, type AcaoId } from '../engine/systems/agenda';
import { nomeDe } from '../engine/systems/cargos';
import { esc } from './fmt';
import maquete from '../../assets/castelo/maquete.png';
import bTrono from '../../assets/castelo/brilho-trono.png';
import bGabinete from '../../assets/castelo/brilho-gabinete.png';
import bGuerra from '../../assets/castelo/brilho-guerra.png';
import bTesouraria from '../../assets/castelo/brilho-tesouraria.png';
import bBiblioteca from '../../assets/castelo/brilho-biblioteca.png';
import bQuarto from '../../assets/castelo/brilho-quarto.png';
import bCozinha from '../../assets/castelo/brilho-cozinha.png';
import { MAQUETE, SALAS_DO_MAPA, TOQUE } from './castelo-mapa';
import { SKIN, HAIR, type Face } from './portrait';

const BRILHO: Record<SalaCastelo, string> = { trono: bTrono, gabinete: bGabinete, guerra: bGuerra, tesouraria: bTesouraria, biblioteca: bBiblioteca, quarto: bQuarto, cozinha: bCozinha };
const { w: MW, h: MH } = MAQUETE;
const pct = (x: number, y: number) => `left:${((x / MW) * 100).toFixed(2)}%;top:${((y / MH) * 100).toFixed(2)}%`;
/** Onde fica o rótulo de cada sala na maquete (px da imagem; PROPOSTA, ajustado a olho). */
const ROTULO: Record<SalaCastelo, [number, number]> = {
  quarto: [94, 18], trono: [158, 32], gabinete: [60, 50], guerra: [206, 42], biblioteca: [27, 84], tesouraria: [194, 126], cozinha: [72, 124],
};
const CURTO: Record<SalaCastelo, string> = { trono: 'Trono', gabinete: 'Gabinete', guerra: 'Guerra', tesouraria: 'Tesouro', biblioteca: 'Biblioteca', quarto: 'Quarto', cozinha: 'Cozinha' };

/** Qual sala está no ponto tocado da maquete (x e y de 0 a 1), pelo mapa de toque gerado com a arte. */
let linhas: string[][] | null = null;
export function salaNoPonto(fx: number, fy: number): SalaCastelo | null {
  linhas ??= TOQUE.split('|').map((l) => l.split('.'));
  const procura = (x: number, y: number) => {
    const lin = linhas![Math.floor(y / 2)];
    if (!lin) return 0;
    let c = Math.floor(x / 2);
    for (const t of lin) { const n = Number(t.slice(1)); if (c < n) return Number(t[0]); c -= n; }
    return 0;
  };
  const x = fx * MW, y = fy * MH;
  // o dedo é grosso: se o ponto exato cai no chão, olha em volta (até 6 px da imagem)
  for (const r of [0, 3, 6]) for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
    const v = procura(x + dx, y + dy);
    if (v) return SALAS_DO_MAPA[v - 1] as SalaCastelo;
  }
  return null;
}

const MANTO: Record<Face['mantle'], string> = { real: '#8a2a35', simples: '#7a6548', cota: '#8d939c', habito: '#4a4038', rico: '#34508f' };
/** Bonequinho de 5x9 px para andar na maquete: cabelo, rosto, manto e pernas com as cores da pessoa. */
function boneco(f: Face) {
  const pele = SKIN[((f.skin % 5) + 5) % 5], cab = HAIR[((f.hair % 6) + 6) % 6], manto = MANTO[f.mantle] ?? '#6b5a44';
  return `<svg viewBox="0 0 5 9" aria-hidden="true" shape-rendering="crispEdges"><rect x="1" y="0" width="3" height="1" fill="${cab}"/><rect x="1" y="1" width="3" height="2" fill="${pele}"/><rect x="0" y="3" width="5" height="4" fill="${manto}"/><rect x="1" y="7" width="1" height="2" fill="#2a1d14"/><rect x="3" y="7" width="1" height="2" fill="#2a1d14"/></svg>`;
}

/** Para que tela cada sala leva quando o soberano entra. A cozinha não tem tela própria: tudo nela se faz aqui. */
export const ENTRAR: Partial<Record<SalaCastelo, string>> = { trono: 'salao', gabinete: 'mesa', guerra: 'reino', tesouraria: 'tesouro', biblioteca: 'cronica', quarto: 'quarto' };
/** O que se pode fazer em cada sala, gastando tarde (além de conversar com quem está nela). */
const ACAO_DA_SALA: Partial<Record<SalaCastelo, AcaoId>> = { biblioteca: 'estudar', cozinha: 'investigar', quarto: 'filho' };
const CONVERSA_NA_SALA = (w: World, id: string) => alvos(w, 'conversa').some((a) => a.id === id);

/** "Tia Brásia", "Madre Clemência", "Otaviano": como o soberano chama a pessoa. */
const curto = (n: string) => (/^(Tia|Madre|Dama|Duque) /.test(n) ? n.split(' ').slice(0, 2).join(' ') : n.split(' ')[0]);
export interface EstadoCastelo { sala: SalaCastelo | null; ouviu: SalaCastelo | null; fila: number }

function velas(w: World) {
  const livres = tardesLivres(w);
  const total = Math.max(livres, 3 + (tardeExtra(w) ? 1 : 0));
  return Array.from({ length: total }, (_, i) => `<i class="ct-vela${i < livres ? ' acesa' : ''}"></i>`).join('');
}

export function castelo(w: World, st: EstadoCastelo, rosto: (id: string) => string, face: (id: string) => Face, andando: { id: PersonId; de: SalaCastelo; para: SalaCastelo }[]): string {
  const rotulos = SALAS_CASTELO.map((s) => {
    const quem = quemNaSala(w, s);
    const faces = quem.slice(0, 3).map((id) => `<span class="ct-face">${rosto(id)}</span>`).join('') + (quem.length > 3 ? `<span class="ct-mais">+${quem.length - 3}</span>` : '');
    const fila = s === 'trono' && st.fila ? `<span class="ct-fila">${st.fila}</span>` : '';
    const [x, y] = ROTULO[s];
    return `<button class="ct-rot${st.sala === s ? ' on' : st.sala ? ' longe' : ''}" data-a="sala" data-v="${st.sala === s ? '' : s}" style="${pct(x, y)}" aria-label="${NOME_SALA_CASTELO[s]}${quem.length ? `: ${quem.map((id) => nomeDe(w, id)).join(', ')}` : ', vazia'}"><span class="ct-pl">${faces ? `<span class="ct-fs">${faces}</span>` : ''}<b>${CURTO[s]}${fila}</b></span></button>`;
  }).join('');
  const P = MAQUETE.portas as unknown as Record<SalaCastelo, [number, number]>;
  const gente = andando.map((a, i) => {
    const [x, y] = P[a.de];
    return `<i class="ct-andante" data-i="${i}" data-de="${a.de}" data-para="${a.para}" style="${pct(x, y)}">${boneco(face(a.id))}</i>`;
  }).join('');
  const [fx, fy] = MAQUETE.fumo;
  const extra = tardeExtra(w);
  return `<div class="ct-topo"><div><h2>Castelo de Valtheris</h2><p>${extra ? esc(extra) : 'Andar é livre. Fazer algo numa sala gasta uma tarde.'}</p></div>
      <div class="ct-tardes" aria-label="${tardesLivres(w)} tardes livres"><small>Tardes</small><span>${velas(w)}</span></div></div>
    <div class="ct-palco"><div class="ct-maq" data-a="ctpix" style="aspect-ratio:${MW}/${MH}">
      <img class="ct-img" alt="" src="${maquete}">${st.sala ? `<img class="ct-brilho" alt="" src="${BRILHO[st.sala]}">` : ''}
      <span class="ct-fumo" style="${pct(fx, fy)}" aria-hidden="true"><i></i><i></i><i></i></span>
      ${gente}${rotulos}</div></div>
    ${st.sala ? folha(w, st, rosto) : '<p class="ct-dica">Toque numa sala para ver quem está lá.</p>'}`;
}

function folha(w: World, st: EstadoCastelo, rosto: (id: string) => string) {
  const s = st.sala!;
  const quem = quemNaSala(w, s);
  const gente = quem.length
    ? `<ul class="ct-gente">${quem.map((id) => `<li>${rosto(id)}<span>${esc(curto(nomeDe(w, id)))}</span></li>`).join('')}</ul>`
    : '<p class="ct-vazio">Ninguém nesta sala agora.</p>';
  const ouviu = st.ouviu === s ? `<p class="ct-ouviu">${esc(ouvirDaPorta(w, s))}</p>` : '';
  const acoes: string[] = [];
  if (st.ouviu !== s) acoes.push(`<button class="ct-b" data-a="ouvir" data-v="${s}">Ouvir da porta</button>`);
  const ir = ENTRAR[s];
  if (s === 'trono' && st.fila) acoes.unshift(`<button class="ct-b pri" data-a="audnext">Receber quem espera</button>`);
  if (ir) acoes.push(`<button class="ct-b" data-a="view" data-v="${ir}">Entrar</button>`);
  // conversar com quem está aqui (1 tarde)
  for (const id of quem as PersonId[]) {
    if (!CONVERSA_NA_SALA(w, id)) continue;
    const err = podeAgir(w, 'conversa', id);
    acoes.push(`<button class="ct-b" data-a="agir" data-v="conversa" data-p="${esc(id)}" ${err ? 'disabled' : ''}>Conversar com ${esc(curto(nomeDe(w, id)))}<small>${err ? esc(err) : '1 tarde'}</small></button>`);
  }
  // o que a sala oferece
  const ac = ACAO_DA_SALA[s];
  if (ac) {
    const xs = alvos(w, ac);
    for (const a of xs.slice(0, 2)) {
      const err = podeAgir(w, ac, a.id);
      acoes.push(`<button class="ct-b" data-a="agir" data-v="${ac}" data-p="${esc(a.id)}" ${err ? 'disabled' : ''}>${esc(ac === 'estudar' ? `Estudar ${a.nome}` : ac === 'investigar' ? `Pardal, descubra: ${a.nome.charAt(0).toLowerCase()}${a.nome.slice(1)}` : a.nome)}<small>${err ? esc(err) : `${ACOES[ac].tardes} tarde · ${esc(a.dica)}`}</small></button>`);
    }
  }
  return `<div class="ct-folha" role="region" aria-label="${NOME_SALA_CASTELO[s]}">
    <div class="ct-fh"><h3>${NOME_SALA_CASTELO[s]}</h3><button class="x" data-a="sala" data-v="" aria-label="Fechar">✕</button></div>
    ${gente}${ouviu}
    <div class="ct-acoes">${acoes.join('')}</div></div>`;
}
