// O rival de cada partida (CONFIRMADO pelo Tales em 29/11/2026: "o mais legal seria ser aleatorio qual dos reinos vai ser o rival").
// Sorteado entre os cinco vizinhos que fazem fronteira com Eldoria (Memória Mestra §9).
// A província de fronteira de cada um é a mesma de PROV_DATA.foreign (src/data/eldoria.ts).
// Qual província encosta em cada um, os lugares e os textos são PROPOSTA.
import type { ProvId } from '../engine/types';

export type RivalId = 'karsk' | 'mordane' | 'valedorn' | 'edria' | 'theryn';

export interface Rival {
  id: RivalId;
  name: string; // "Karsk"
  capital: string;
  povo: string; // como se chama a gente de lá, no plural: "os karsk"
  border: ProvId; // a província de Eldoria que encosta nele
  linha: string; // o que separa os dois: "o Dorn"
  places: [string, string, string]; // onde as incursões acontecem
  forte: string; // de onde se vigia
  tropa: string; // "cavaleiros"
  jeito: string; // uma frase sobre como esse vizinho age, para a primeira página da Crônica
}

export const RIVAIS: Record<RivalId, Rival> = {
  karsk: {
    id: 'karsk', name: 'Karsk', capital: 'Kharad', povo: 'os karsk', border: 'rhovan', linha: 'o Dorn',
    places: ['Passo de Ardan', 'Pedra do Corvo', 'Forte de Vhal'], forte: 'Forte de Vhal', tropa: 'cavaleiros',
    jeito: 'Karsk é grande, faminto e paciente. Conta fogueiras do outro lado do Dorn e espera Eldoria tropeçar.',
  },
  mordane: {
    id: 'mordane', name: 'Mordane', capital: 'Kardum', povo: 'os mordanos', border: 'dornhelm', linha: 'as Montanhas de Mord',
    places: ['Mina de Varg', 'Pedra Branca', 'Kaldheim'], forte: 'Pedra Branca', tropa: 'montanheses',
    jeito: 'Mordane desce das montanhas quando o inverno aperta. Quer o ferro de Dornhelm, e diz que sempre foi dele.',
  },
  valedorn: {
    id: 'valedorn', name: 'Valedorn', capital: 'Rethmar', povo: 'os valedornenses', border: 'caldris', linha: 'o Ilyr',
    places: ['Torvale', 'Lã Branca', 'São Orlan'], forte: 'Torvale', tropa: 'lanceiros',
    jeito: 'Valedorn tem reis velhos e memória longa. Nunca aceitou que os pastos de Caldris fiquem deste lado do Ilyr.',
  },
  edria: {
    id: 'edria', name: 'Edria', capital: 'Vespera', povo: 'os edrianos', border: 'veyra', linha: 'o Ilyr',
    places: ['Santa Eda', 'Três Moinhos', 'Veyrath'], forte: 'Santa Eda', tropa: 'cavaleiros',
    jeito: 'Edria segura a foz do Ilyr e olha rio acima para os trigais de Veyra. Em ano de fome, olha mais.',
  },
  theryn: {
    id: 'theryn', name: 'Theryn', capital: 'Orthea', povo: 'os therynos', border: 'merovan', linha: 'o Serath',
    places: ['Vado do Rei', 'Quatro Pontes', 'Estalagem Real'], forte: 'Quatro Pontes', tropa: 'lanceiros',
    jeito: 'Theryn vive das estradas que passam por Merovan e quer cobrar o pedágio dos dois lados do Serath.',
  },
};
/** "de" + a linha, com a contração do português: "do Dorn", "das Montanhas de Mord". */
export const deLinha = (r: Rival) => r.linha.replace(/^(o|a|os|as) /, (_m, art: string) => `d${art} `);
export const RIVAL_IDS = Object.keys(RIVAIS) as RivalId[];
