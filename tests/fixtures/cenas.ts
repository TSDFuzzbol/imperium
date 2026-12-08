// Ajudantes para jogar as cenas de fora nos testes (src/engine/systems/cenas.ts).
import { issue } from '../../src/engine/decrees';
import { cenaAberta } from '../../src/engine/systems/cenas';
import type { World } from '../../src/engine/types';

const naCena = (w: World, alvo: string) => issue(w, { decree: { verb: 'agenda', acao: 'cena', alvo }, publico: true });

/**
 * Joga a cena aberta até o fim (ou até a batida em que reconheceram o soberano, que fica para o teste decidir).
 * `prefere` escolhe, por batida, a opção a tocar; sem ela, toca a primeira opção sem teste de habilidade.
 */
export function jogarCena(w: World, prefere: Record<string, string> = {}, max = 12): string[] {
  const vistas: string[] = [];
  for (let i = 0; i < max; i++) {
    const v = cenaAberta(w);
    if (!v) break;
    if (v.feito) { if (naCena(w, 'continuar')) throw new Error('não continuou'); continue; }
    if (v.id === 'reconhecido') break;
    vistas.push(v.id);
    const op = prefere[v.id] ?? v.opcoes.find((o) => o.chance === undefined)?.id ?? v.opcoes[0].id;
    const e = naCena(w, op);
    if (e) throw new Error(`${v.id}/${op}: ${e}`);
  }
  return vistas;
}
