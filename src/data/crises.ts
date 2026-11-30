// Crises com rosto: quem fala por cada crise em cada província (PROPOSTA de 30/11/2026).
// Só dados: as regras ficam em src/engine/systems/crises.ts.
import type { Dispatch, PersonId, ProvId } from '../engine/types';

export type CriseTipo = 'fome' | 'desordem' | 'guarnicao';

export interface Rosto { person?: PersonId; nome: string; papel: string; face: Dispatch['face'] }

/** Quem fala por uma crise: alguém do elenco quando houver, senão uma pessoa da província. */
export const ROSTOS: Record<ProvId, Partial<Record<CriseTipo, Rosto>> & { povo: Rosto; capitao: Rosto }> = {
  valtheris: {
    fome: { person: 'brasia', nome: 'Tia Brásia', papel: 'Cozinheira do castelo', face: 'campones' },
    desordem: { person: 'pardal', nome: 'Pardal', papel: 'Menino de recados do castelo', face: 'campones' },
    povo: { nome: 'Ivo Taramela', papel: 'Padeiro da Rua do Forno', face: 'campones' },
    capitao: { nome: 'Capitã Lúcia Brenn', papel: 'Comandante da guarda de Valtheris', face: 'soldado' },
  },
  altamar: {
    desordem: { person: 'teseu', nome: 'Teseu Marravel', papel: 'Mestre dos armadores', face: 'mercador' },
    povo: { nome: 'Marta Salvaterra', papel: 'Remendeira de redes no cais', face: 'campones' },
    capitao: { nome: 'Capitão Odo Ferrante', papel: 'Comandante do forte do porto', face: 'soldado' },
  },
  veyra: {
    fome: { person: 'bento', nome: 'Bento Cardo', papel: 'Camponês de Três Moinhos', face: 'campones' },
    desordem: { person: 'isaura', nome: 'Isaura Penhalva', papel: 'Intendente de Veyra', face: 'intendente' },
    povo: { nome: 'Rui Pedregal', papel: 'Moleiro de Veyra', face: 'campones' },
    capitao: { nome: 'Capitão Gil Andrade', papel: 'Comandante da guarda de Veyra', face: 'soldado' },
  },
  dornhelm: {
    povo: { nome: 'Joana Ferraz', papel: 'Mineira de Dornhelm', face: 'campones' },
    capitao: { nome: 'Capitão Bruno Escarpa', papel: 'Comandante da guarda de Dornhelm', face: 'soldado' },
  },
  caldris: {
    povo: { nome: 'Aurélio Tear', papel: 'Mestre tecelão de Caldris', face: 'mercador' },
    capitao: { nome: 'Capitã Ines Valada', papel: 'Comandante da guarda de Caldris', face: 'soldado' },
  },
  merovan: {
    desordem: { person: 'lisandro', nome: 'Lisandro Quell', papel: 'Banqueiro da Liga', face: 'mercador' },
    povo: { nome: 'Celeste Rodalva', papel: 'Estalajadeira da estrada de Merovan', face: 'campones' },
    capitao: { nome: 'Capitão Ernesto Lume', papel: 'Comandante dos pedágios', face: 'soldado' },
  },
  rhovan: {
    desordem: { person: 'ulric', nome: 'Ulric Daskar', papel: 'Capitão da guarnição de Rhovan', face: 'soldado' },
    guarnicao: { person: 'ulric', nome: 'Ulric Daskar', papel: 'Capitão da guarnição de Rhovan', face: 'soldado' },
    povo: { nome: 'Ilda Morrow', papel: 'Padeira de Rhovan', face: 'campones' },
    capitao: { nome: 'Ulric Daskar', papel: 'Capitão da guarnição de Rhovan', face: 'soldado', person: 'ulric' },
  },
  esteren: {
    fome: { person: 'clemencia', nome: 'Madre Clemência de Vey', papel: 'Voz da Ordem da Fé', face: 'clerigo' },
    povo: { nome: 'Frei Anselmo', papel: 'Pároco de Esteren', face: 'clerigo' },
    capitao: { nome: 'Capitão Tadeu Morro', papel: 'Comandante da guarda de Esteren', face: 'soldado' },
  },
};

export const CRISE_NOME: Record<CriseTipo, [string, string, string]> = {
  fome: ['Fome em {p}', 'O pão vira briga em {p}', 'Fome negra em {p}'],
  desordem: ['Motins em {p}', '{P} em revolta', '{P} fora do controle da coroa'],
  guarnicao: ['A guarda de {p} desanima', 'Soldados desertam em {p}', 'A guarnição de {p} se desfaz'],
};

/** O que o rosto diz em cada etapa. {n} = número da crise (fome em %, moral em %, meses). */
export const CRISE_FALA: Record<CriseTipo, [string[], string[], string[]]> = {
  fome: [
    ['Ainda não é fome de morrer, Majestade. É fome de cortar a fatia. Mas {n} de cada cem já cortam.', 'As crianças pedem pão duas vezes. Na segunda, a gente finge que não ouviu. São {n} de cada cem casas assim.'],
    ['Brigaram na porta do moinho por um saco. {n} de cada cem não comem o que precisam. Isso não é mais conversa de mãe.', 'Já tem gente comendo a semente do ano que vem. {n} de cada cem passam fome. O que vamos plantar?'],
    ['Enterramos gente toda semana. {n} de cada cem passam fome. Não venho pedir, Majestade. Venho contar.', 'As paróquias não têm mais onde pôr os mortos. {n} de cada cem passam fome, e quem pode, vai embora.'],
  ],
  desordem: [
    ['Quebraram a janela do coletor. Ninguém viu quem foi, e todo mundo sabe.', 'Tem reunião nas tavernas toda noite. Ainda é só conversa, mas a conversa está alta.'],
    ['A cidade fechou as portas para os homens da coroa. Imposto não entra, ordem não sai.', 'Puseram fogo no celeiro do intendente. Dizem que o rei não manda em quem não come.'],
    ['Faz {n} meses que a coroa não manda aqui. Já tem quem cobre imposto em nome de outro.', 'Os líderes da revolta já nomearam juiz. Se ninguém vier, Majestade, logo não vão precisar de rei.'],
  ],
  guarnicao: [
    ['A moral está em {n} de cem. Os homens cumprem a ordem, mas devagar. Muito devagar.', 'Os homens jogam dados no lugar de treinar. A moral está em {n} de cem.'],
    ['Três sumiram esta semana, Majestade, com cavalo e tudo. A moral está em {n} de cem.', 'Os sargentos já não dormem: vigiam os próprios homens. A moral está em {n} de cem.'],
    ['Não é mais guarnição, Majestade. É meia dúzia de fiéis e um portão aberto. A moral está em {n} de cem.', 'Os que ficaram vendem a armadura para comer. A moral está em {n} de cem.'],
  ],
};
