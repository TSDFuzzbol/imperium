// As cartas do rei antigo em doses (PROPOSTA de 29/11/2026).
// A Tia Brásia entrega uma carta por vez, quando acha que chegou a hora. A próxima só vem depois que a anterior foi lida.
// Ler é receber a Brásia (gasta um lugar da semana). A leitura entra na Crônica e muda o que o soberano sabe.
import { CARTAS, LACO_CARTA } from '../../data/cartas';
import { chron, fact } from '../core';
import type { World } from '../types';
import { GESTURES, SECRET_OTAVIANO, gone, knows, lembrar } from './elenco';

const key = (n: number) => `carta:${n}`;
/** Quantas cartas o soberano já leu. */
export function cartasLidas(w: World) {
  return CARTAS.filter((c) => knows(w, key(c.n))).length;
}
/** A próxima carta, se a Brásia já acha que chegou a hora. */
export function proximaCarta(w: World) {
  const c = CARTAS[cartasLidas(w)];
  if (!c || w.day < c.minDay) return null;
  return c;
}

/** A carta com a lembrança do laço que o jogador escolheu na criação. */
export function cartaText(w: World, t: string) {
  return t.replace('{laco}', LACO_CARTA[w.sovereign.laco] ?? '');
}

for (const c of CARTAS) {
  GESTURES[`carta:${c.n}`] = {
    cost: 0,
    apply: (w) => {
      w.people.brasia.known.push(key(c.n));
      const text = cartaText(w, c.text);
      const who = gone(w, 'brasia') ? 'rosalva' : 'brasia';
      const f = lembrar(w, who, { id: key(c.n), label: `Você leu a carta ${c.n} de Teodoro diante dela`, weight: 2 }, false);
      const s = fact(w, `carta:teodoro:${c.n}`, `Carta de Teodoro III (${c.n} de ${CARTAS.length})`, [
        { label: who === 'brasia' ? 'Guardada pela Tia Brásia desde a morte do rei' : 'Guardada pela Tia Brásia, entregue pela Muda', ref: f },
        { label: 'A letra é dele. O que ela diz, só ele sabia.' },
      ], { source: 'Teodoro III', text });
      chron(w, { kind: 'reinado', weight: 4, fact: s, title: `Carta de Teodoro III (${c.n} de ${CARTAS.length})`, text });
      // o que a carta muda no que o soberano sabe
      if (c.n === 3 && !knows(w, SECRET_OTAVIANO)) w.people.brasia.known.push(SECRET_OTAVIANO);
      if (c.n === 4) for (const id of ['rosalva', 'pardal', 'bento'] as const) lembrar(w, id, { id: 'cartas', label: 'Soube que Teodoro escolheu alguém de baixo só porque gostava dele', weight: 3 }, false);
    },
  };
}
