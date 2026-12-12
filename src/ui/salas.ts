// Cômodos do palácio em pixel art isométrica (docs/design/ART_STYLE.md, seção 00).
// Cada tela do jogo abre com o seu cômodo. O brasão escolhido pelo soberano é desenhado por cima dos estandartes,
// nas posições de src/data/estandartes.json; camadas condicionais (o berço) entram conforme o mundo.
import type { World } from '../engine/types';
import { brasaoDe } from '../data/brasoes';
import EST from '../data/estandartes.json';
import trono from '../../assets/salas/trono.png';
import gabinete from '../../assets/salas/gabinete.png';
import guerra from '../../assets/salas/guerra.png';
import tesouraria from '../../assets/salas/tesouraria.png';
import biblioteca from '../../assets/salas/biblioteca.png';
import quarto from '../../assets/salas/quarto.png';
import berco from '../../assets/salas/quarto-berco.png';
import vazio1 from '../../assets/salas/tesouraria-vazio-1.png';
import vazio2 from '../../assets/salas/tesouraria-vazio-2.png';
import vazio3 from '../../assets/salas/tesouraria-vazio-3.png';
import fila1 from '../../assets/salas/trono-fila-1.png';
import fila2 from '../../assets/salas/trono-fila-2.png';
import fila3 from '../../assets/salas/trono-fila-3.png';
import fila4 from '../../assets/salas/trono-fila-4.png';
import taverna from '../../assets/cenas/taverna.png';
import quartel from '../../assets/cenas/quartel.png';
import cozinhas from '../../assets/cenas/cozinhas.png';
import estrada from '../../assets/cenas/estrada.png';
import salao from '../../assets/cenas/salao.png';
import leito from '../../assets/cenas/leito.png';
import { antessala, weekDispatches } from '../engine/systems/triagem';
import { temBebe as bebeNoMundo } from '../engine/systems/familia';
/** O berço aparece no quarto enquanto houver filho com menos de dois anos. */
const temBebe = (w: World | null) => !!w && bebeNoMundo(w);
import { escudo } from './escudos';
import { estacao, TOQUES } from './toques';

export type Sala = 'trono' | 'gabinete' | 'guerra' | 'tesouraria' | 'biblioteca' | 'quarto';
const IMG: Record<Sala, string> = { trono, gabinete, guerra, tesouraria, biblioteca, quarto };
const W = 180, H = 320;

// Faixa de cada cômodo que aparece no topo da tela (linhas da grade de 180x320): a maquete inteira, sem corte
// (medida pelos pixels que não são fundo, com 3 linhas de folga). Pedido do Tales, 29/11/2026: cômodos com mais destaque.
const FAIXA: Record<Sala, [number, number]> = {
  trono: [30, 268], gabinete: [33, 269], guerra: [50, 254], tesouraria: [45, 250], biblioteca: [17, 284], quarto: [37, 260],
};
// Nome do cômodo, para leitores de tela e para o rótulo da cena.
export const NOME_SALA: Record<Sala, string> = {
  trono: 'Sala do trono', gabinete: 'Gabinete', guerra: 'Sala de guerra', tesouraria: 'Tesouraria', biblioteca: 'Biblioteca', quarto: 'Quarto',
};
// Chamas de cada cômodo (x, y, raio, na grade): ganham um brilho que tremula. Posições marcadas à mão.
const LUZES: Record<Sala, [number, number, number][]> = {
  trono: [[21, 113, 11], [74, 83, 11], [85, 108, 9], [158, 113, 11], [160, 153, 9]],
  gabinete: [[73, 155, 10], [155, 163, 15], [153, 198, 8]],
  guerra: [[61, 98, 12], [114, 98, 12]],
  tesouraria: [[14, 116, 10], [58, 98, 11], [82, 152, 10], [117, 85, 9], [160, 110, 8]],
  biblioteca: [[78, 72, 17], [20, 115, 8], [106, 130, 8], [106, 165, 8], [12, 182, 9], [69, 218, 10], [166, 190, 8]],
  quarto: [[35, 157, 15], [25, 120, 8], [55, 110, 8], [67, 205, 10], [170, 143, 8]],
};
const TAM: Record<string, [number, number]> = { m: [22, 30], p: [14, 20], mini: [7, 10] };

const pc = (v: number, total: number) => `${((v / total) * 100).toFixed(3)}%`;

/** Brasão do soberano; enquanto a criação não grava a escolha, vale o padrão. */
export function brasaoId(w: World | null): string {
  return brasaoDe((w?.sovereign as { brasao?: string } | undefined)?.brasao).id;
}

/** Quantas pessoas esperam diante do trono (para a fila pintada no tapete). */
export function filaDoTrono(w: World): number {
  const semana = weekDispatches(w).filter((d) => !d.answered && !w.week.received.includes(d.id)).length;
  return semana + antessala(w).length;
}
export function cena(sala: Sala, w: World | null, legenda = '', vivo = true): string {
  const [y0, y1] = FAIXA[sala];
  const h = y1 - y0;
  const id = brasaoId(w);
  const camadas: string[] = [];
  for (const e of (EST as Record<string, { x: number; y: number; tam: string }[]>)[sala] ?? []) {
    const [bw, bh] = TAM[e.tam];
    camadas.push(`<img class="cena-l" alt="" src="${escudo(id, e.tam)}" style="left:${pc(e.x, W)};top:${pc(e.y, H)};width:${pc(bw, W)};height:${pc(bh, H)}">`);
  }
  LUZES[sala].forEach(([x, y, r], i) => {
    camadas.push(`<i class="luz" style="left:${pc(x - r, W)};top:${pc(y - r, H)};width:${pc(2 * r, W)};height:${pc(2 * r, H)};animation-delay:-${(i * 0.37) % 1.3}s;animation-duration:${1.1 + (i % 3) * 0.35}s"></i>`);
  });
  // o ouro dos baús acompanha o cofre (limites PROPOSTA): abaixo de 120 mil somem os sacos e as pilhas da mesa,
  // abaixo de 60 mil dois baús, abaixo de 20 mil o baú grande
  if (sala === 'tesouraria' && w) {
    const c = w.treasury.coin;
    ([[120000, vazio1], [60000, vazio2], [20000, vazio3]] as [number, string][]).forEach(([lim, img]) => {
      if (c < lim) camadas.unshift(`<img class="cena-l cena-full" alt="" src="${img}">`);
    });
  }
  // a fila no tapete é a fila de verdade: quem ainda espera ser recebido esta semana e quem está na antessala
  if (sala === 'trono' && w) {
    const n = Math.min(4, filaDoTrono(w));
    [fila1, fila2, fila3, fila4].slice(0, n).forEach((img) => camadas.push(`<img class="cena-l cena-full" alt="" src="${img}">`));
  }
  if (sala === 'quarto' && temBebe(w)) camadas.push(`<img class="cena-l" alt="" src="${berco}" style="left:${pc(100, W)};top:${pc(188, H)};width:${pc(60, W)};height:${pc(48, H)}">`);
  // o tempo lá fora: neve no inverno, chuva fina no outono (PROPOSTA, 12/12/2026)
  const est = w ? estacao(w) : 'primavera';
  const tempo = vivo && (est === 'inverno' || est === 'outono') ? `<i class="clima ${est === 'inverno' ? 'neve' : 'chuva'}" aria-hidden="true"></i>` : '';
  // cantos que respondem ao toque (src/ui/toques.ts)
  const toques = vivo && w ? TOQUES[sala].map((t) => `<button class="toque" data-a="toque" data-v="${sala}:${t.id}" aria-label="${t.nome}" style="left:${pc(t.x, W)};top:${pc(t.y, H)};width:${pc(t.w, W)};height:${pc(t.h, H)}"></button>`).join('') : '';
  return `<figure class="cena" aria-label="${NOME_SALA[sala]}"><div class="cena-box" style="aspect-ratio:${W}/${h}">
    <div class="cena-in" style="top:${pc(-y0, h)};height:${pc(H, h)}"><img class="cena-base" alt="" src="${IMG[sala]}">${camadas.join('')}${toques}</div>${tempo}</div>
    ${legenda ? `<figcaption>${legenda}</figcaption>` : ''}</figure>`;
}

// ---------- cenas de fora do palácio (disfarce e viagem; PROPOSTA, 08/12/2026) ----------
// Mesmo estilo e mesma paleta dos cômodos (tools/arte/cenas-fora.py). A carroça da estrada leva o brasão do soberano.
export type Fora = 'taverna' | 'quartel' | 'cozinhas' | 'estrada' | 'salao' | 'leito';
const IMG_FORA: Record<Fora, string> = { taverna, quartel, cozinhas, estrada, salao, leito };
const FAIXA_FORA: Record<Fora, [number, number]> = { taverna: [64, 239], quartel: [54, 251], cozinhas: [59, 252], estrada: [56, 250], salao: [65, 251], leito: [60, 253] };
export const NOME_FORA: Record<Fora, string> = { taverna: 'A taverna do porto', quartel: 'A cantina do quartel', cozinhas: 'As cozinhas do palácio', estrada: 'A estrada', salao: 'O salão dos senhores', leito: 'O quarto do soberano' };
const LUZES_FORA: Record<Fora, [number, number, number][]> = {
  taverna: [[97, 121, 13], [56, 104, 8], [148, 173, 8], [108, 161, 7]],
  quartel: [[49, 135, 16], [41, 180, 7], [120, 187, 7]],
  cozinhas: [[42, 137, 16], [124, 119, 9], [86, 177, 9]],
  estrada: [[102, 155, 12]],
  salao: [[49, 156, 16], [162, 140, 8], [91, 172, 8], [104, 199, 7]],
  leito: [[65, 160, 13], [145, 156, 7], [41, 125, 6]],
};
/** Uma cena de fora (ou um cômodo, para a pergunta do herdeiro no quarto). */
export function cenaDeFora(amb: Fora | Sala, w: World | null, legenda = ''): string {
  if (!(amb in IMG_FORA)) return cena(amb as Sala, w, legenda, false);
  const f = amb as Fora, [y0, y1] = FAIXA_FORA[f], h = y1 - y0;
  const camadas: string[] = [];
  // o estandarte ao pé do leito leva o brasão de quem reina (o desenho original tem o trigo de Teodoro)
  if (f === 'leito' && brasaoId(w) !== 'trigo') {
    const [bw, bh] = TAM.p;
    camadas.push(`<i class="cena-l pano" style="left:${pc(150, W)};top:${pc(105, H)};width:${pc(16, W)};height:${pc(42, H)}"></i>`);
    camadas.push(`<img class="cena-l" alt="" src="${escudo(brasaoId(w), 'p')}" style="left:${pc(151, W)};top:${pc(114, H)};width:${pc(bw, W)};height:${pc(bh, H)}">`);
  }
  if (f === 'estrada') { const [bw, bh] = TAM.mini; camadas.push(`<img class="cena-l" alt="" src="${escudo(brasaoId(w), 'mini')}" style="left:${pc(46, W)};top:${pc(122, H)};width:${pc(bw, W)};height:${pc(bh, H)}">`); }
  LUZES_FORA[f].forEach(([x, y, r], i) => {
    camadas.push(`<i class="luz" style="left:${pc(x - r, W)};top:${pc(y - r, H)};width:${pc(2 * r, W)};height:${pc(2 * r, H)};animation-delay:-${(i * 0.37) % 1.3}s;animation-duration:${1.1 + (i % 3) * 0.35}s"></i>`);
  });
  return `<figure class="cena cena-fora" aria-label="${NOME_FORA[f]}"><div class="cena-box" style="aspect-ratio:${W}/${h}">
    <div class="cena-in" style="top:${pc(-y0, h)};height:${pc(H, h)}"><img class="cena-base" alt="" src="${IMG_FORA[f]}">${camadas.join('')}</div></div>
    ${legenda ? `<figcaption>${legenda}</figcaption>` : ''}</figure>`;
}
