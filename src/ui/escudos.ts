// Gerado à mão a partir de assets/brasoes/: cada brasão em 4 tamanhos (g 36x50, m 22x30, p 14x20, mini 7x10).

import trigo_g from '../../assets/brasoes/trigo.png';
import trigo_m from '../../assets/brasoes/trigo-m.png';
import trigo_p from '../../assets/brasoes/trigo-p.png';
import trigo_mini from '../../assets/brasoes/trigo-mini.png';
import arado_g from '../../assets/brasoes/arado.png';
import arado_m from '../../assets/brasoes/arado-m.png';
import arado_p from '../../assets/brasoes/arado-p.png';
import arado_mini from '../../assets/brasoes/arado-mini.png';
import torre_g from '../../assets/brasoes/torre.png';
import torre_m from '../../assets/brasoes/torre-m.png';
import torre_p from '../../assets/brasoes/torre-p.png';
import torre_mini from '../../assets/brasoes/torre-mini.png';
import mao_g from '../../assets/brasoes/mao.png';
import mao_m from '../../assets/brasoes/mao-m.png';
import mao_p from '../../assets/brasoes/mao-p.png';
import mao_mini from '../../assets/brasoes/mao-mini.png';
import carvalho_g from '../../assets/brasoes/carvalho.png';
import carvalho_m from '../../assets/brasoes/carvalho-m.png';
import carvalho_p from '../../assets/brasoes/carvalho-p.png';
import carvalho_mini from '../../assets/brasoes/carvalho-mini.png';
import vassoura_g from '../../assets/brasoes/vassoura.png';
import vassoura_m from '../../assets/brasoes/vassoura-m.png';
import vassoura_p from '../../assets/brasoes/vassoura-p.png';
import vassoura_mini from '../../assets/brasoes/vassoura-mini.png';
import concha_g from '../../assets/brasoes/concha.png';
import concha_m from '../../assets/brasoes/concha-m.png';
import concha_p from '../../assets/brasoes/concha-p.png';
import concha_mini from '../../assets/brasoes/concha-mini.png';
import ferradura_g from '../../assets/brasoes/ferradura.png';
import ferradura_m from '../../assets/brasoes/ferradura-m.png';
import ferradura_p from '../../assets/brasoes/ferradura-p.png';
import ferradura_mini from '../../assets/brasoes/ferradura-mini.png';
import pena_g from '../../assets/brasoes/pena.png';
import pena_m from '../../assets/brasoes/pena-m.png';
import pena_p from '../../assets/brasoes/pena-p.png';
import pena_mini from '../../assets/brasoes/pena-mini.png';
import tina_g from '../../assets/brasoes/tina.png';
import tina_m from '../../assets/brasoes/tina-m.png';
import tina_p from '../../assets/brasoes/tina-p.png';
import tina_mini from '../../assets/brasoes/tina-mini.png';
import vela_g from '../../assets/brasoes/vela.png';
import vela_m from '../../assets/brasoes/vela-m.png';
import vela_p from '../../assets/brasoes/vela-p.png';
import vela_mini from '../../assets/brasoes/vela-mini.png';
import remendada_g from '../../assets/brasoes/remendada.png';
import remendada_m from '../../assets/brasoes/remendada-m.png';
import remendada_p from '../../assets/brasoes/remendada-p.png';
import remendada_mini from '../../assets/brasoes/remendada-mini.png';

const E: Record<string, Record<string, string>> = {
  trigo: { g: trigo_g, m: trigo_m, p: trigo_p, mini: trigo_mini },
  arado: { g: arado_g, m: arado_m, p: arado_p, mini: arado_mini },
  torre: { g: torre_g, m: torre_m, p: torre_p, mini: torre_mini },
  mao: { g: mao_g, m: mao_m, p: mao_p, mini: mao_mini },
  carvalho: { g: carvalho_g, m: carvalho_m, p: carvalho_p, mini: carvalho_mini },
  vassoura: { g: vassoura_g, m: vassoura_m, p: vassoura_p, mini: vassoura_mini },
  concha: { g: concha_g, m: concha_m, p: concha_p, mini: concha_mini },
  ferradura: { g: ferradura_g, m: ferradura_m, p: ferradura_p, mini: ferradura_mini },
  pena: { g: pena_g, m: pena_m, p: pena_p, mini: pena_mini },
  tina: { g: tina_g, m: tina_m, p: tina_p, mini: tina_mini },
  vela: { g: vela_g, m: vela_m, p: vela_p, mini: vela_mini },
  remendada: { g: remendada_g, m: remendada_m, p: remendada_p, mini: remendada_mini },
};

/** Imagem do brasão `id` no tamanho `tam` ('g', 'm', 'p' ou 'mini'). Id desconhecido vira o padrão. */
export function escudo(id: string, tam: string): string { return (E[id] ?? E.trigo)[tam] ?? E.trigo.p; }
