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
    ['Ainda ninguém morre de fome, Majestade, mas as famílias já comem menos. {n} de cada cem casas já diminuíram a comida.', 'As crianças pedem mais pão, e não tem. A gente finge que não ouviu. São {n} de cada cem casas assim.'],
    ['Brigaram na porta do moinho por um saco de farinha. {n} de cada cem não comem o que precisam. A coisa está ficando séria.', 'Já tem gente comendo a semente do ano que vem. {n} de cada cem passam fome. O que vamos plantar?'],
    ['Enterramos gente toda semana. {n} de cada cem passam fome. Não venho pedir, Majestade. Venho contar.', 'As paróquias não têm mais onde pôr os mortos. {n} de cada cem passam fome, e quem pode, vai embora.'],
  ],
  desordem: [
    ['Quebraram a janela do coletor de impostos. Ninguém diz quem foi, mas todo mundo sabe. O povo está com raiva da coroa.', 'Tem reunião nas tavernas toda noite. Ainda é só conversa, mas a conversa está alta.'],
    ['A cidade fechou as portas para os homens da coroa. Ninguém paga imposto e ninguém obedece mais.', 'Puseram fogo no celeiro do intendente. Dizem que o rei não manda em quem não come.'],
    ['Faz {n} meses que a coroa não manda aqui. Já tem quem cobre imposto em nome de outro.', 'Os líderes da revolta já nomearam juiz. Se ninguém vier, Majestade, logo não vão precisar de rei.'],
  ],
  guarnicao: [
    ['A moral está em {n} de cem. Os homens cumprem a ordem, mas devagar. Muito devagar.', 'Os homens jogam dados no lugar de treinar. A moral está em {n} de cem.'],
    ['Três sumiram esta semana, Majestade, com cavalo e tudo. A moral está em {n} de cem.', 'Os sargentos já não dormem: vigiam os próprios homens. A moral está em {n} de cem.'],
    ['Quase não sobrou guarnição, Majestade: meia dúzia de soldados fiéis e um portão sem guarda. A moral está em {n} de cem.', 'Os que ficaram vendem a armadura para comer. A moral está em {n} de cem.'],
  ],
};

// ---------- reação na hora (PROPOSTA de 08/12/2026) ----------
// Quem fala pela crise reage logo que a coroa responde, como nas audiências. Só depois da escolha: nada aqui
// aparece no botão. "{p}" é a província. O que vem entre parênteses no começo é gesto, não fala.

/** O que a coroa fez pela crise, do jeito que quem fala por ela enxerga. */
export type AcaoCrise = 'grao' | 'isentar' | 'importar' | 'tropas' | 'soldo' | 'visita' | 'praca';

/** A primeira resposta da coroa a esta crise. */
export const REACAO_CRISE: Record<AcaoCrise, string[]> = {
  grao: [
    '(fecha os olhos um instante) Sacas do celeiro real. Vou mandar avisar as panelas de {p}.',
    'Grão de verdade, Majestade? Então hoje à noite alguém em {p} dorme de barriga cheia.',
    '(conta nos dedos, perde a conta, ri) Vai dar para muita casa. Obrigado.',
  ],
  isentar: [
    'Três meses sem o coletor na porta. Em {p}, isso é quase uma festa.',
    '(solta o ar devagar) O que ia para o imposto vai para o pão. Vou dizer isso lá.',
    'Ninguém em {p} vai acreditar até o coletor não aparecer. Mas eu acredito.',
  ],
  importar: [
    'Navio com grão, Majestade? Vou ficar de olho no porto como quem espera filho.',
    '(olha para a janela, para os lados do mar) Que o vento ajude. Obrigado por mandar buscar.',
    'Grão de fora. Caro, eu sei. Mas fome sai mais caro.',
  ],
  tropas: [
    '(fica sério) Soldados a caminho de {p}. A rua vai ficar quieta, pelo menos por uns dias.',
    'Mais lanças em {p}. Vou avisar quem precisa saber.',
    '(endireita os ombros) Entendido, Majestade. Vamos receber os homens.',
  ],
  soldo: [
    'O soldo atrasado! Os homens vão contar as moedas duas vezes, só pelo gosto.',
    '(bate no peito) Guarnição paga é guarnição de pé, Majestade.',
    'Vou levar a notícia antes do baú. Eles merecem ouvir primeiro.',
  ],
  visita: [
    'O senhor vem em pessoa? (alisa a roupa, sem perceber) Vou preparar {p} para receber.',
    'Em {p} ninguém viu um soberano de perto em anos. Vão sair todos na estrada.',
    '(arregala os olhos) Em pessoa, Majestade? Isso vale mais que muito decreto.',
  ],
  praca: [
    'Na praça, Majestade, no meio do povo? (sorri de canto) Vão falar disso a semana inteira.',
    '(olha pela janela, para a cidade) Gente que vê o soberano de perto reclama mais baixo.',
  ],
};

/** A coroa já tinha ajudado nesta crise e ajuda de novo. */
export const REACAO_CRISE_DE_NOVO = [
  'Mais isso, Majestade? Vou dizer lá embaixo que a coroa não esqueceu de {p}.',
  '(assente devagar) Não acabou ainda. Mas ajuda.',
  'De novo a coroa. Em {p} já tem gente que acredita.',
];

/** A coroa ficou parada até a crise piorar, e só agora age: quem fala por ela estranha. */
export const REACAO_CRISE_TARDE = [
  '(demora a responder) Agora, Majestade? Bom. Antes tarde.',
  'Eu já tinha deixado de esperar. (pigarreia) Obrigado, mesmo assim.',
  '(olha bem para o senhor, como quem confere) {p} vai querer saber por que demorou.',
];
