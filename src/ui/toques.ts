// Cômodos que respondem ao toque (PROPOSTA de 12/12/2026). Cada cômodo tem cantos que o soberano pode tocar:
// a fila chama a próxima audiência, a mesa do mapa leva ao mapa, o baú faz barulho de moeda e conta o cofre,
// o cão de Teodoro resmunga. As falas são só de ambiente: não mudam o mundo e não contam o futuro.
import type { World } from '../engine/types';
import { dateOf } from '../engine/core';
import { n0 } from './fmt';
import type { Som } from './som';
import type { Sala } from './salas';

/** Retângulo na grade de 180x320 do cômodo. */
export interface Toque { id: string; nome: string; x: number; y: number; w: number; h: number; som?: Som; ir?: 'audiencia' | 'mapa' | 'decreto' | 'livro' | 'cronica' | 'agenda' | 'familia' }

export const TOQUES: Record<Sala, Toque[]> = {
  trono: [
    { id: 'fila', nome: 'A fila no tapete', x: 12, y: 150, w: 70, h: 80, ir: 'audiencia' },
    { id: 'trono', nome: 'O trono', x: 98, y: 105, w: 26, h: 48, som: 'madeira' },
    { id: 'guarda', nome: 'O guarda', x: 131, y: 130, w: 22, h: 44, som: 'madeira' },
    { id: 'janela', nome: 'A janela', x: 30, y: 72, w: 26, h: 62 },
  ],
  gabinete: [
    { id: 'mesa', nome: 'A mesa dos decretos', x: 46, y: 152, w: 56, h: 34, som: 'pagina', ir: 'decreto' },
    { id: 'cao', nome: 'O cão de Teodoro', x: 80, y: 212, w: 40, h: 26, som: 'latido' },
    { id: 'lareira', nome: 'A lareira', x: 140, y: 145, w: 34, h: 44, som: 'fogo' },
    { id: 'janela', nome: 'A janela', x: 22, y: 76, w: 24, h: 68 },
  ],
  guerra: [
    { id: 'mapa', nome: 'O mapa de Eldoria', x: 58, y: 150, w: 82, h: 44, som: 'pagina', ir: 'mapa' },
    { id: 'armadura', nome: 'A armadura', x: 122, y: 105, w: 22, h: 52, som: 'madeira' },
    { id: 'escudos', nome: 'Os escudos', x: 10, y: 150, w: 30, h: 30, som: 'madeira' },
  ],
  tesouraria: [
    { id: 'bau', nome: 'Os baús', x: 88, y: 98, w: 36, h: 30, som: 'moedas' },
    { id: 'bau2', nome: 'O baú da porta', x: 16, y: 170, w: 32, h: 26, som: 'moedas' },
    { id: 'livro', nome: 'O livro de contas', x: 84, y: 158, w: 46, h: 28, som: 'pagina', ir: 'livro' },
    { id: 'guarda', nome: 'O guarda do cofre', x: 18, y: 118, w: 22, h: 42, som: 'madeira' },
  ],
  biblioteca: [
    { id: 'livro', nome: 'O livro aberto', x: 102, y: 158, w: 42, h: 36, som: 'pagina', ir: 'cronica' },
    { id: 'estantes', nome: 'As estantes', x: 14, y: 40, w: 70, h: 120, som: 'pagina' },
    { id: 'janela', nome: 'A janela', x: 140, y: 75, w: 26, h: 85 },
  ],
  quarto: [
    { id: 'cama', nome: 'A cama', x: 100, y: 100, w: 70, h: 80, som: 'madeira', ir: 'familia' },
    { id: 'lareira', nome: 'A lareira', x: 22, y: 140, w: 26, h: 40, som: 'fogo' },
    { id: 'janela', nome: 'A janela', x: 74, y: 66, w: 22, h: 60 },
  ],
};

const ESTACAO = (w: World) => {
  const m = dateOf(w.day).month;
  return m === 12 || m <= 2 ? 'inverno' : m <= 5 ? 'primavera' : m <= 8 ? 'verao' : 'outono';
};
export type Estacao = 'inverno' | 'primavera' | 'verao' | 'outono';
export function estacao(w: World): Estacao { return ESTACAO(w) as Estacao; }

const JANELA: Record<Estacao, string[]> = {
  inverno: ['Neva sobre Valtheris. Os telhados ficaram brancos e a fumaça sobe reta das chaminés.', 'O vidro está gelado. Lá embaixo, alguém varre a neve da porta da padaria.'],
  primavera: ['As andorinhas voltaram para os beirais do castelo.', 'Lá fora, carroças de lenha e de lã entram pelo portão da cidade.'],
  verao: ['O sol bate forte no pátio. Os cavalos da guarda bebem no cocho.', 'Cheiro de feno lá fora. Os campos perto da muralha já estão amarelos.'],
  outono: ['Folhas secas rodam no pátio. As carroças da colheita fazem fila no portão.', 'Chove fino em Valtheris. A cidade está cinza e calada.'],
};

const FALAS: Record<string, string[]> = {
  'trono:trono': ['O trono range quando você se senta. Teodoro dizia que era a madeira reclamando do peso.', 'O veludo do assento ainda tem a marca de quem sentou aqui por quarenta anos.', 'Daqui de cima, a sala parece maior. E mais silenciosa.'],
  'trono:guarda': ['O guarda endireita a lança e olha para a frente, sem piscar.', '"Nada de novo na porta, Majestade."', 'O guarda boceja, percebe que você viu e fica vermelho.'],
  'gabinete:cao': ['O cão de Teodoro abre um olho, vê que é você e abana o rabo duas vezes.', 'O cão velho suspira e muda de lado. Não pretende levantar.', 'Ele cheira a sua mão, como fazia com o antigo rei. Depois volta a dormir.'],
  'gabinete:lareira': ['A lenha estala. O calor chega até a mesa.', 'Alguém deixou um papel queimando pela metade na lareira. Não dá mais para ler.'],
  'gabinete:janela': ['Da janela do gabinete se vê o pátio inteiro: quem chega, quem sai, quem fica conversando no canto.'],
  'guerra:armadura': ['A armadura de Teodoro. Tem um amassado no peito que ninguém sabe explicar.', 'A viseira está emperrada. O ferreiro diz que é ferrugem; os guardas dizem que é teimosia.'],
  'guerra:escudos': ['Os escudos das casas que lutaram por Eldoria. Alguns estão rachados.'],
  'tesouraria:guarda': ['O guarda do cofre conta as chaves no cinto, uma por uma.', '"Ninguém entra sem a sua ordem, Majestade. Nem o tesoureiro."'],
  'biblioteca:estantes': ['Poeira e couro velho. Metade destes livros ninguém abre há anos.', 'Entre dois livros de leis, alguém esqueceu uma carta de amor sem nome.', 'Um volume sobre as guerras de 1390 está com as páginas do fim arrancadas.'],
  'quarto:lareira': ['O fogo está baixo. Ninguém entra no quarto do soberano sem chamar, nem para pôr lenha.'],
};

/** O que aparece no balãozinho quando o soberano toca um canto do cômodo. */
export function falaDoToque(w: World, sala: Sala, id: string, vez: number): string {
  if (id === 'janela') { const xs = JANELA[estacao(w)]; return xs[vez % xs.length]; }
  if (sala === 'tesouraria' && (id === 'bau' || id === 'bau2')) {
    const c = w.treasury.coin;
    const como = c >= 120000 ? 'Os baús pesam. Dá para ouvir as moedas escorregando lá dentro.' : c >= 60000 ? 'Os baús estão pela metade.' : c >= 20000 ? 'O baú grande ecoa quando você bate na tampa.' : 'Quase nada lá dentro. O tesoureiro desvia o olhar.';
    return `${como} No cofre: ${n0(c)} coroas.`;
  }
  if (sala === 'trono' && id === 'fila') return 'Ninguém espera no tapete agora.';
  if (sala === 'quarto' && id === 'cama') return w.familia?.conjuge ? 'A cama está feita. Um lado sempre mais amassado que o outro.' : 'Cama grande demais para uma pessoa só.';
  const xs = FALAS[`${sala}:${id}`];
  return xs ? xs[vez % xs.length] : '';
}
