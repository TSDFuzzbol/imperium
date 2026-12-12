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
import trono from '../../assets/castelo/trono.png';
import gabinete from '../../assets/castelo/gabinete.png';
import guerra from '../../assets/castelo/guerra.png';
import tesouraria from '../../assets/castelo/tesouraria.png';
import biblioteca from '../../assets/castelo/biblioteca.png';
import quarto from '../../assets/castelo/quarto.png';
import cozinha from '../../assets/castelo/cozinha.png';

const IMG: Record<SalaCastelo, string> = { trono, gabinete, guerra, tesouraria, biblioteca, quarto, cozinha };
// Onde cada sala fica na maquete (px com zoom 1) e o tamanho natural do recorte (tools/arte/castelo.py).
const POS: Record<SalaCastelo, { x: number; y: number; w: number; h: number }> = {
  biblioteca: { x: 0, y: 30, w: 172, h: 269 },
  quarto: { x: 166, y: 0, w: 175, h: 224 },
  gabinete: { x: 332, y: 40, w: 175, h: 235 },
  trono: { x: 88, y: 214, w: 171, h: 238 },
  guerra: { x: 262, y: 252, w: 180, h: 203 },
  tesouraria: { x: 18, y: 440, w: 174, h: 205 },
  cozinha: { x: 222, y: 472, w: 173, h: 188 },
};
const ESCALA = 1; // as salas aparecem no tamanho natural do recorte; o zoom aproxima (PROPOSTA)
export const TERRENO = { w: 520, h: 680 };
/** Para que tela cada sala leva quando o soberano entra. A cozinha não tem tela própria: tudo nela se faz aqui. */
export const ENTRAR: Partial<Record<SalaCastelo, string>> = { trono: 'salao', gabinete: 'mesa', guerra: 'reino', tesouraria: 'tesouro', biblioteca: 'cronica', quarto: 'quarto' };
/** O que se pode fazer em cada sala, gastando tarde (além de conversar com quem está nela). */
const ACAO_DA_SALA: Partial<Record<SalaCastelo, AcaoId>> = { biblioteca: 'estudar', cozinha: 'investigar', quarto: 'filho' };
const CONVERSA_NA_SALA = (w: World, id: string) => alvos(w, 'conversa').some((a) => a.id === id);

/** "Tia Brásia", "Madre Clemência", "Otaviano": como o soberano chama a pessoa. */
const curto = (n: string) => (/^(Tia|Madre|Dama|Duque) /.test(n) ? n.split(' ').slice(0, 2).join(' ') : n.split(' ')[0]);
export interface EstadoCastelo { sala: SalaCastelo | null; ouviu: SalaCastelo | null; zoom: number; fila: number }

function velas(w: World) {
  const livres = tardesLivres(w);
  const total = Math.max(livres, 3 + (tardeExtra(w) ? 1 : 0));
  return Array.from({ length: total }, (_, i) => `<i class="ct-vela${i < livres ? ' acesa' : ''}"></i>`).join('');
}

export function castelo(w: World, st: EstadoCastelo, rosto: (id: string) => string): string {
  // as salas primeiro (as de trás antes), depois as placas por cima de todas, para nenhuma sala cobrir o nome de outra
  const salas = SALAS_CASTELO.map((s) => {
    const p = POS[s], quem = quemNaSala(w, s);
    return `<button class="ct-sala${st.sala === s ? ' on' : ''}" data-a="sala" data-v="${s}" aria-label="${NOME_SALA_CASTELO[s]}${quem.length ? `: ${quem.map((id) => nomeDe(w, id)).join(', ')}` : ''}"
      style="left:${p.x * ESCALA}px;top:${p.y * ESCALA}px;width:${p.w * ESCALA}px"><img alt="" src="${IMG[s]}" style="width:${p.w * ESCALA}px;height:${p.h * ESCALA}px"></button>`;
  }).join('');
  const placas = SALAS_CASTELO.map((s) => {
    const p = POS[s], quem = quemNaSala(w, s);
    const faces = quem.slice(0, 3).map((id) => `<span class="ct-face">${rosto(id)}</span>`).join('') + (quem.length > 3 ? `<span class="ct-mais">+${quem.length - 3}</span>` : '');
    const fila = s === 'trono' && st.fila ? `<span class="ct-fila">${st.fila}</span>` : '';
    return `<button class="ct-placa${st.sala === s ? ' on' : ''}" data-a="sala" data-v="${s}" tabindex="-1" aria-hidden="true" style="left:${(p.x + p.w / 2) * ESCALA}px;top:${(p.y + p.h * 0.84) * ESCALA - 8}px"><span class="ct-pl">${faces}<b>${NOME_SALA_CASTELO[s]}</b>${fila}</span></button>`;
  }).join('');
  const extra = tardeExtra(w);
  return `<div class="ct-topo"><div><h2>Castelo de Valtheris</h2><p>${extra ? esc(extra) : 'Andar é livre. Fazer algo numa sala gasta uma tarde.'}</p></div>
      <div class="ct-tardes" aria-label="${tardesLivres(w)} tardes livres"><small>Tardes</small><span>${velas(w)}</span></div></div>
    <div class="ct-moldura"><div class="ct-mapa" id="ct-mapa"><div class="ct-terreno" style="width:${TERRENO.w * st.zoom}px;height:${TERRENO.h * st.zoom}px"><div class="ct-in" style="width:${TERRENO.w}px;height:${TERRENO.h}px;transform:scale(${st.zoom})">${salas}${placas}</div></div></div>
      <div class="ct-zoom"><button data-a="ctzoom" data-v="1" aria-label="Aproximar">+</button><button data-a="ctzoom" data-v="-1" aria-label="Afastar">−</button></div></div>
    ${st.sala ? folha(w, st, rosto) : '<p class="ct-dica">Toque numa sala para ver quem está lá. Arraste para andar pelo castelo.</p>'}`;
}

function folha(w: World, st: EstadoCastelo, rosto: (id: string) => string) {
  const s = st.sala!;
  const quem = quemNaSala(w, s);
  const gente = quem.length
    ? `<ul class="ct-gente">${quem.map((id) => `<li>${rosto(id)}<span>${esc(nomeDe(w, id))}</span></li>`).join('')}</ul>`
    : '<p class="ct-vazio">Ninguém nesta sala agora.</p>';
  const ouvir = st.ouviu === s
    ? `<p class="ct-ouviu">${esc(ouvirDaPorta(w, s))}</p>`
    : `<button class="ct-b" data-a="ouvir" data-v="${s}">Ouvir da porta</button>`;
  const acoes: string[] = [];
  const ir = ENTRAR[s];
  if (s === 'trono' && st.fila) acoes.push(`<button class="ct-b pri" data-a="audnext">Receber quem espera</button>`);
  if (ir) acoes.push(`<button class="ct-b${s === 'trono' && st.fila ? '' : ' pri'}" data-a="view" data-v="${ir}">Entrar</button>`);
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
    for (const a of xs.slice(0, 4)) {
      const err = podeAgir(w, ac, a.id);
      acoes.push(`<button class="ct-b" data-a="agir" data-v="${ac}" data-p="${esc(a.id)}" ${err ? 'disabled' : ''}>${esc(ac === 'estudar' ? `Estudar ${a.nome}` : ac === 'investigar' ? `Pardal, descubra: ${a.nome.charAt(0).toLowerCase()}${a.nome.slice(1)}` : a.nome)}<small>${err ? esc(err) : `${ACOES[ac].tardes} tarde · ${esc(a.dica)}`}</small></button>`);
    }
  }
  return `<div class="ct-folha" role="region" aria-label="${NOME_SALA_CASTELO[s]}">
    <div class="ct-fh"><h3>${NOME_SALA_CASTELO[s]}</h3><button class="x" data-a="sala" data-v="" aria-label="Fechar">✕</button></div>
    ${gente}${ouvir}
    <div class="ct-acoes">${acoes.join('')}</div></div>`;
}
