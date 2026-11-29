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
import { escudo } from './escudos';

export type Sala = 'trono' | 'gabinete' | 'guerra' | 'tesouraria' | 'biblioteca' | 'quarto';
const IMG: Record<Sala, string> = { trono, gabinete, guerra, tesouraria, biblioteca, quarto };
const W = 180, H = 320;

// Faixa de cada cômodo que aparece no topo da tela (linhas da grade de 180x320). PROPOSTA de enquadramento.
const FAIXA: Record<Sala, [number, number]> = {
  trono: [44, 196], gabinete: [52, 204], guerra: [66, 218], tesouraria: [52, 204], biblioteca: [42, 194], quarto: [52, 204],
};
// Nome do cômodo, para leitores de tela e para o rótulo da cena.
export const NOME_SALA: Record<Sala, string> = {
  trono: 'Sala do trono', gabinete: 'Gabinete', guerra: 'Sala de guerra', tesouraria: 'Tesouraria', biblioteca: 'Biblioteca', quarto: 'Quarto',
};
const TAM: Record<string, [number, number]> = { m: [22, 30], p: [14, 20], mini: [7, 10] };

const pc = (v: number, total: number) => `${((v / total) * 100).toFixed(3)}%`;

/** Brasão do soberano; enquanto a criação não grava a escolha, vale o padrão. */
export function brasaoId(w: World | null): string {
  return brasaoDe((w?.sovereign as { brasao?: string } | undefined)?.brasao).id;
}

/** O soberano tem um bebê? (a família ainda não existe no motor: por enquanto, nunca.) */
function temBebe(w: World | null): boolean {
  const f = (w?.sovereign as { filhos?: { idade: number }[] } | undefined)?.filhos;
  return !!f?.some((c) => c.idade < 2);
}

export function cena(sala: Sala, w: World | null, legenda = ''): string {
  const [y0, y1] = FAIXA[sala];
  const h = y1 - y0;
  const id = brasaoId(w);
  const camadas: string[] = [];
  for (const e of (EST as Record<string, { x: number; y: number; tam: string }[]>)[sala] ?? []) {
    const [bw, bh] = TAM[e.tam];
    camadas.push(`<img class="cena-l" alt="" src="${escudo(id, e.tam)}" style="left:${pc(e.x, W)};top:${pc(e.y, H)};width:${pc(bw, W)};height:${pc(bh, H)}">`);
  }
  if (sala === 'quarto' && temBebe(w)) camadas.push(`<img class="cena-l" alt="" src="${berco}" style="left:${pc(100, W)};top:${pc(188, H)};width:${pc(60, W)};height:${pc(48, H)}">`);
  return `<figure class="cena" style="aspect-ratio:${W}/${h}" aria-label="${NOME_SALA[sala]}">
    <div class="cena-in" style="top:${pc(-y0, h)};height:${pc(H, h)}"><img class="cena-base" alt="" src="${IMG[sala]}">${camadas.join('')}</div>
    ${legenda ? `<figcaption>${legenda}</figcaption>` : ''}</figure>`;
}
