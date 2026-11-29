// Imagens dos brasões (arte em assets/brasoes/), embutidas pelo build. g = 36x50, m = 22x30, p = 14x20.
import trigo_g from '../../assets/brasoes/trigo.png';
import trigo_m from '../../assets/brasoes/trigo-m.png';
import trigo_p from '../../assets/brasoes/trigo-p.png';
import arado_g from '../../assets/brasoes/arado.png';
import arado_m from '../../assets/brasoes/arado-m.png';
import arado_p from '../../assets/brasoes/arado-p.png';
import torre_g from '../../assets/brasoes/torre.png';
import torre_m from '../../assets/brasoes/torre-m.png';
import torre_p from '../../assets/brasoes/torre-p.png';
import mao_g from '../../assets/brasoes/mao.png';
import mao_m from '../../assets/brasoes/mao-m.png';
import mao_p from '../../assets/brasoes/mao-p.png';
import carvalho_g from '../../assets/brasoes/carvalho.png';
import carvalho_m from '../../assets/brasoes/carvalho-m.png';
import carvalho_p from '../../assets/brasoes/carvalho-p.png';
import vassoura_g from '../../assets/brasoes/vassoura.png';
import vassoura_m from '../../assets/brasoes/vassoura-m.png';
import vassoura_p from '../../assets/brasoes/vassoura-p.png';
import concha_g from '../../assets/brasoes/concha.png';
import concha_m from '../../assets/brasoes/concha-m.png';
import concha_p from '../../assets/brasoes/concha-p.png';
import ferradura_g from '../../assets/brasoes/ferradura.png';
import ferradura_m from '../../assets/brasoes/ferradura-m.png';
import ferradura_p from '../../assets/brasoes/ferradura-p.png';
import pena_g from '../../assets/brasoes/pena.png';
import pena_m from '../../assets/brasoes/pena-m.png';
import pena_p from '../../assets/brasoes/pena-p.png';
import tina_g from '../../assets/brasoes/tina.png';
import tina_m from '../../assets/brasoes/tina-m.png';
import tina_p from '../../assets/brasoes/tina-p.png';
import vela_g from '../../assets/brasoes/vela.png';
import vela_m from '../../assets/brasoes/vela-m.png';
import vela_p from '../../assets/brasoes/vela-p.png';
import remendada_g from '../../assets/brasoes/remendada.png';
import remendada_m from '../../assets/brasoes/remendada-m.png';
import remendada_p from '../../assets/brasoes/remendada-p.png';

export const BRASAO_IMG: Record<string, { g: string; m: string; p: string }> = {
  trigo: { g: trigo_g, m: trigo_m, p: trigo_p },
  arado: { g: arado_g, m: arado_m, p: arado_p },
  torre: { g: torre_g, m: torre_m, p: torre_p },
  mao: { g: mao_g, m: mao_m, p: mao_p },
  carvalho: { g: carvalho_g, m: carvalho_m, p: carvalho_p },
  vassoura: { g: vassoura_g, m: vassoura_m, p: vassoura_p },
  concha: { g: concha_g, m: concha_m, p: concha_p },
  ferradura: { g: ferradura_g, m: ferradura_m, p: ferradura_p },
  pena: { g: pena_g, m: pena_m, p: pena_p },
  tina: { g: tina_g, m: tina_m, p: tina_p },
  vela: { g: vela_g, m: vela_m, p: vela_p },
  remendada: { g: remendada_g, m: remendada_m, p: remendada_p },
};
