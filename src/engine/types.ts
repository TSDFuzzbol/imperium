import type { RngState } from './rng';
import type { AcaoId, AgendaState, Viagem } from './systems/agenda';
import type { Familia } from './systems/familia';
import type { Trama, TramaTipo } from './systems/tramas';
import type { Legado } from './systems/legado';
import type { Crise } from './systems/crises';
import type { Narrador } from './systems/eventos';
import type { Forasteiro } from './systems/forasteiros';
import type { Ecos } from './systems/ecos';
import type { Carta } from './systems/carta';
import type { Palavra } from './systems/disputas';
import type { Conselho, ConselhoState } from './systems/conselho';
import type { Reacao, RespostaPendente } from './systems/reacao';
import type { CargoId, CargosState } from './systems/cargos';
import type { Aperto } from './systems/aperto';
import type { CenaFora } from './systems/cenas';

export const GOODS = ['grao', 'sal', 'la', 'tecido', 'ferro', 'madeira'] as const;
export type GoodId = (typeof GOODS)[number];

export const STRATA = ['camponeses', 'artesaos', 'mercadores', 'clero', 'nobreza'] as const;
export type StratumId = (typeof STRATA)[number];

export const PROVS = ['valtheris', 'altamar', 'veyra', 'dornhelm', 'caldris', 'merovan', 'rhovan', 'esteren'] as const;
export type ProvId = (typeof PROVS)[number];

export type Sector = 'agri' | 'pesca' | 'sal' | 'pasto' | 'mina' | 'mata';

export interface Stratum {
  pop: number;
  wealth: number; // poupança em coroas
  humor: number; // -100..100 (estado, não termina o jogo)
  hunger: number; // 0..1 fração da necessidade de grão não atendida no último ciclo
  lack: number; // 0..1 carência de outros bens
  income: number; // renda do último ciclo
}

export interface Grievance {
  id: string;
  label: string;
  weight: number; // efeito atual no humor (negativo = ressentimento)
  decay: number; // fração que se perde por mês
  strata: StratumId[];
  fact?: string;
  natural?: boolean; // dor que vem da natureza (mortos de fome), não de uma escolha da coroa
}

export type UnrestLevel = 'calma' | 'tensa' | 'motins' | 'revolta';

export interface Garrison {
  soldiers: number;
  morale: number; // 0..1
  arrears: number; // coroas devidas
  monthsUnpaid: number;
}

export interface Province {
  id: ProvId;
  strata: Record<StratumId, Stratum>;
  stock: Record<GoodId, number>;
  price: Record<GoodId, number>;
  demandAvg: Record<GoodId, number>;
  taxRate: number;
  exemptUntilMonth: number; // índice de mês absoluto; -1 = sem isenção
  rain: number; // anomalia de chuva do mês (-1 seca .. +1 encharcado)
  growRain: number[]; // anomalias dos meses de crescimento deste ano
  blight: boolean; // praga no campo neste ano
  unrest: UnrestLevel;
  unrestMonths: number; // meses consecutivos abaixo do limiar
  grievances: Grievance[];
  garrison: Garrison;
  toolsMet: number; // 0..1 ferro para ferramentas atendido no último ciclo
  lastHarvestFactor: number;
  tradeIn: Record<GoodId, number>; // último ciclo
  tradeOut: Record<GoodId, number>;
  relief: number; // grão distribuído pela Coroa, ainda por consumir
  requisition: number; // grão tomado por soldados sem soldo no último ciclo
  miseria?: number; // parte do humor do povo que vem da fome, do preço do pão e da falta de bens (≤ 0, com a mesma inércia do humor); ver docs/systems/fome.md
}

export interface FactFactor {
  label: string;
  amount?: number; // contribuição com sinal, na unidade do fato
  ref?: string; // id de outro fato (o fio continua)
  note?: string;
}

/** Um nó dos Fios: um valor, num momento, com as causas que o produziram. */
export interface Fact {
  id: string;
  day: number;
  key: string;
  label: string;
  value?: number;
  unit?: string;
  text?: string;
  source?: string;
  factors: FactFactor[];
}

export interface ChronEntry {
  id: string;
  day: number;
  kind: 'clima' | 'economia' | 'povo' | 'tesouro' | 'guerra' | 'decreto' | 'politica' | 'reinado';
  title: string;
  text: string;
  prov?: ProvId;
  fact?: string;
  weight: number; // 1 menor .. 3 maior
}

export type GroupId =
  | `casa:${HouseId}`
  | 'igreja'
  | 'exercito'
  | 'liga'
  | `povo:${ProvId}`;

export type HouseId = 'vaelmont' | 'avarenne' | 'deveyr' | 'dorn' | 'caldran' | 'merrow' | 'rhovar' | 'esteren';

export type Rung = 0 | 1 | 2 | 3 | 4 | 5; // 0 aceita, 1 murmúrio, 2 recusa, 3 alternativa, 4 conspiração, 5 ruptura

export interface Group {
  id: GroupId;
  acceptance: number; // -100..100
  rung: Rung;
  rungMonths: number;
  interest: number; // componente de interesses materiais (calculado por sistema)
  memory: Grievance[]; // o que o grupo lembra do soberano
  wealth: number; // para casas e Igreja
  present: boolean; // casas: tem representante na capital
}

export interface Order {
  id: string;
  issued: number;
  arrives: number;
  target: ProvId;
  decree: Decree;
  label: string;
  done: boolean;
  /** Quem leva a ordem (src/engine/systems/execucao.ts): o cargo e quem o ocupava na assinatura ('' = vago). */
  exec?: { cargo: CargoId; quem: string; custo?: number; atrasou?: true };
}

export type Decree =
  | { verb: 'taxar'; prov: ProvId | 'reino'; rate: number }
  | { verb: 'isentar'; prov: ProvId; months: number }
  | { verb: 'tarifa'; rate: number }
  | { verb: 'pedagio'; rate: number }
  | { verb: 'comprar_grao'; prov: ProvId; qty: number }
  | { verb: 'distribuir_grao'; prov: ProvId; qty: number }
  | { verb: 'importar_grao'; qty: number }
  | { verb: 'pagar_soldo'; prov: ProvId; share: number }
  | { verb: 'enviar_tropas'; from: ProvId; to: ProvId; qty: number }
  | { verb: 'credito_liga'; accept: boolean }
  | { verb: 'doar_igreja'; amount: number }
  | { verb: 'convocar_casa'; house: HouseId }
  | { verb: 'esperar'; dispatch: string }
  | { verb: 'persuadir'; dispatch: string; check: string }
  | { verb: 'adiar'; dispatch: string }
  | { verb: 'dispensar'; dispatch: string }
  | { verb: 'gesto'; dispatch: string; gesture: string }
  | { verb: 'agenda'; acao: AcaoId; alvo?: string }
  | { verb: 'nomear'; cargo: string; quem: string }; // quem vazio: deixar o cargo vago

export interface Command {
  day: number;
  decree: Decree;
  publico: boolean;
  dispatch?: string; // resposta dada num cartão de audiência (gasta um lugar da semana)
  text?: string;
}

/** O que a pessoa que pediu a audiência guarda da resposta (PROPOSTA). */
export interface OptionMemory { label: string; weight: number; grave?: boolean; other?: PersonId }

export interface DispatchOption {
  label: string;
  decree: Decree;
  mem?: OptionMemory;
}

export interface Voice { skill: SkillId | 'memoria'; text: string }

export interface Dispatch {
  id: string;
  topic?: string;
  voices?: Voice[];
  day: number;
  expires: number;
  who: string; // papel de quem fala
  face: 'soldado' | 'mercador' | 'campones' | 'clerigo' | 'nobre' | 'tesoureiro' | 'intendente' | 'espiao';
  prov?: ProvId;
  group?: GroupId;
  title: string;
  text: string;
  options: DispatchOption[];
  fact?: string;
  urgent: boolean;
  petitioner?: string; // nome de quem traz uma petição do povo (campo opcional: saves antigos não têm)
  female?: boolean; // quem fala é mulher (gente sem nome no elenco; campo opcional)
  answered: boolean;
  tried?: string[]; // testes já tentados nesta audiência (cada um só uma vez)
  hiddenUntil?: number; // adiada: some do Salão até este dia
  postponed?: boolean; // só se adia uma vez
  rested?: boolean; // já marcou o descanso do tópico depois de encerrada
  person?: PersonId; // quem pede, com nome (elenco)
  week?: number; // semana em que chegou à sala do trono (sem: ainda na antessala)
  passed?: boolean; // ficou de fora da semana sem ser recebido
  letter?: boolean; // a pessoa não veio: mandou carta (sem fala de abertura)
  granted?: boolean; // pedido pessoal atendido (primeira opção): muda quando ele volta
  target?: string; // pedido do mundo: a província ou casa de que se fala
  amount?: number; // pedido do mundo: o valor calculado quando o pedido nasceu
  opener?: string; // a primeira frase da pessoa, escolhida pela memória dela
  memo?: { label: string; day: number; weight: number }; // a lembrança que ela trouxe ao chegar (combina com a primeira frase)
  conselho?: Conselho[]; // o que o Conselho defende, nos pedidos grandes (campo opcional)
  eco?: { acao: string; titulo: string; dia: number; bom: boolean; quem?: string }; // volta de uma escolha antiga: "Porque você…" (src/engine/systems/ecos.ts)
  motivo?: Motivo; // acontecimento que nasceu de uma escolha, do passado do soberano ou do começo da partida (campo opcional)
  aparte?: AparteNaSala; // alguém da corte assiste ao acontecimento e fala pelo que lembra do soberano (src/engine/systems/apartes.ts)
}

/** Quem da corte assiste a um acontecimento e o que diz, pelo que lembra do soberano (campo opcional). */
export interface AparteNaSala {
  quem: PersonId;
  gesto: string;
  fala: string;
  bom: boolean; // gosta (true) ou guarda mágoa (false)
  memo?: { label: string; day: number; weight: number }; // a lembrança que pesa: "Lembra: você pagou o soldo atrasado"
  viu?: number; // depois da resposta: quanto a pessoa gostou (+) ou não (-) do que viu
}

/** Por que um acontecimento chegou: o que o mundo lembrou (src/engine/systems/eventos.ts). */
export interface Motivo {
  texto: string; // "Porque você aumentou o imposto em Veyra", "Seu irmão Rui fugiu para Karsk há quinze anos"
  tipo: 'escolha' | 'passado' | 'inicio';
  bom: boolean;
  dia: number; // quando a causa aconteceu (no passado do soberano, o dia da coroação)
  fact?: string; // o Fio da causa
  /** Quando quem fala é alguém que o mundo já conhece (um forasteiro): nome, papel e rosto dele, no lugar de um nome sorteado. */
  quem?: { nome: string; fem: boolean; papel?: string; face?: Dispatch['face']; fo?: string };
}

/** O começo sorteado da partida (src/engine/systems/inicio.ts). */
export interface Inicio {
  situacoes: { id: string; prov: ProvId; fact?: string }[];
  lacos: { pessoa: PersonId; bom: boolean }[];
  rival: { temperamento: string; nome: string };
  passado: { id: string; prov: ProvId; casa?: HouseId };
  ganchos: { chuvaVeyra: number; mesesRhovan: number; cofre: number; divida: number; oferta: number; juros: number };
}

export interface Report {
  prov: ProvId;
  madeDay: number;
  arrives: number;
  source: string;
  certainty: 'visto' | 'relatorio' | 'estimativa' | 'boato';
  pop: number;
  hunger: number;
  humor: number;
  grainStock: number;
  grainMonths: number;
  grainPrice: number;
  unrest: UnrestLevel;
  soldiers: number;
  morale: number;
  facts: Record<string, string>; // chave -> id do fato
}

export const SKILLS = ['encanto', 'lingua', 'peso', 'rostos', 'teia', 'tinta', 'vela', 'mao', 'remorso', 'couro', 'aco', 'faro'] as const;
export type SkillId = (typeof SKILLS)[number];

/** Resultado de um teste ativo, para a interface mostrar. */
export interface CheckResult { id: string; day: number; skill: SkillId; chance: number; success: boolean; title: string; text: string }

export type Oficio = 'faxineiro' | 'cozinheiro' | 'cavalarico' | 'copista' | 'lavadeiro' | 'carrasco' | 'jardineiro';
export type Laco = 'riso' | 'verdade' | 'cuidado' | 'salvou';

export interface Sovereign {
  name: string;
  title: 'rei' | 'rainha';
  age: number;
  oficio: Oficio;
  origem: ProvId;
  laco: Laco;
  traits: string[];
  look: { skin: number; hair: number; hairStyle: number; beard: number; scar: boolean; build: number };
  skills?: Record<SkillId, number>; // 1..6; saves antigos não têm, e caem na base do ofício
  brasao?: string; // id em src/data/brasoes.ts; save v4+. Sem valor = 'trigo'
  nasceu?: number; // dia do nascimento (pode ser negativo); quem herda a coroa tem. Sem valor = age no dia 0
  sucedeu?: { de: string; como: 'herdeiro' | 'conjuge' | 'povo'; dia: number }; // quem reinou antes (sem valor: o escolhido de Teodoro)
}

export const PEOPLE = ['ulric', 'isaura', 'teseu', 'lisandro', 'clemencia', 'otaviano', 'brasia', 'pardal', 'rosalva', 'bento', 'vhalmar', 'ysolene'] as const;
export type PersonId = (typeof PEOPLE)[number];

/** Uma lembrança que uma pessoa guarda do soberano. */
export interface PersonMemory {
  id: string;
  day: number;
  label: string; // em segunda pessoa: "Você pagou só metade do soldo"
  weight: number; // + gratidão, - ressentimento
  grave?: boolean; // esquece muito devagar
  fact?: string;
  other?: PersonId; // quem o soberano recebeu no lugar dela
}

export interface Person {
  id: PersonId;
  memory: PersonMemory[];
  met: number; // quantas vezes esteve diante do soberano
  known: string[]; // segredos que esta pessoa já contou ao soberano
  cobrou?: number; // dia da última cobrança pelo nome de outro (campo opcional: saves antigos não têm)
  said?: string[]; // últimas falas de abertura, para não repetir (campo opcional: saves antigos não têm)
  papo?: { cap: number; soltas: string[]; assuntos?: Partial<Record<'fome' | 'rival' | 'filho', number>> }; // conversas a sós: capítulos da historinha fechados e cenas soltas já vistas (campo opcional)
}

export const SAVE_VERSION = 4;

export interface World {
  version: typeof SAVE_VERSION;
  seed: number;
  rng: RngState;
  /** Sorteios só de apresentação (vozes, estimativas). Separado para que o que aparece na sala não mude o clima nem a colheita. Criado na primeira vez que é usado. */
  rngTalk?: RngState;
  /** Como as pessoas estavam quando o jogador abriu o jogo da última vez (para "Enquanto você estava fora"). Opcional: save antigo começa do zero. */
  recapMark?: { day: number; disp: Partial<Record<PersonId, number>> };
  day: number; // dias desde o início da campanha
  sovereign: Sovereign;
  provinces: Record<ProvId, Province>;
  treasury: {
    coin: number;
    debt: number;
    interest: number; // por mês
    adminArrears: number;
    lastIncome: number;
    lastExpense: number;
    history: { month: number; coin: number; income: number; expense: number }[];
  };
  port: { tariff: number; world: Record<GoodId, number> };
  tolls: number;
  liga: { offer: null | { amount: number; rate: number; expires: number }; privilegeUntilMonth: number };
  granary: number; // celeiro real (sacas de grão em Valtheris)
  karsk: {
    troops: number; aggression: number; lastRaidMonth: number; estimate: number;
    // a ameaça que cresce (campos opcionais: saves antigos não têm)
    pressure?: number; stage?: number; stageDay?: number; tribute?: number; paid?: number; wars?: number; won?: number; truce?: number;
  }; // forças do rival da partida (o nome do campo ficou de quando era sempre Karsk)
  rival?: string; // RivalId sorteado na criação (campo opcional: saves antigos são Karsk)
  groups: Record<string, Group>;
  anointed: boolean;
  ambition?: { id: string; stage: number; streak: number; day: number; base?: number; done?: string[] }; // ambição do reinado (campo opcional: saves antigos não têm)
  pretender: number; // 0..1 quanto se fala de um pretendente
  orders: Order[];
  facts: Record<string, Fact>;
  factIndex: Record<string, string>;
  seq: number;
  chronicle: ChronEntry[];
  dispatches: Dispatch[];
  reports: Partial<Record<ProvId, Report>>;
  pendingReports: Report[];
  log: Command[];
  pauseRequest: string | null;
  lastCheck?: CheckResult;
  /** Tópico de audiência -> dia a partir do qual pode voltar a pedir audiência. */
  topicRest?: Record<string, number>;
  flows: { a: ProvId | 'mar'; b: ProvId | 'mar'; g: GoodId; qty: number }[];
  /** O elenco: gente com nome que lembra o que o soberano fez (versão 2 do save). */
  people: Record<PersonId, Person>;
  /** A agenda do rei: as tardes da semana (campo opcional: saves antigos não têm). */
  agenda?: AgendaState;
  /** Crises com rosto: abertas e as que acabaram há pouco (campo opcional: saves antigos não têm). */
  crises?: Crise[];
  /** Crises na primeira etapa há só um mês (viram crise se durarem mais um). */
  crisesQuase?: string[];
  /** O aperto do cofre: avisos, saídas tomadas e medidas que alguém tomou pelo soberano (campo opcional). */
  aperto?: Aperto;
  /** O Conselho: decisões esperando veredito e o placar de acertos (campo opcional). */
  conselho?: ConselhoState;
  /** O que aconteceu na última ação da agenda, para a tela mostrar. */
  lastAgenda?: { day: number; acao: AcaoId; text: string };
  /** Como a pessoa reagiu à última resposta, para a tela mostrar na hora (campo opcional: saves antigos não têm). */
  reacao?: Reacao;
  /** Resposta dada há pouco, esperando o decreto terminar para virar `reacao` (vive só durante uma ação). */
  resposta?: RespostaPendente;
  /** A viagem longa do soberano, a atual ou a última (campo opcional: saves antigos não têm). */
  viagem?: Viagem;
  /** Namoro, casamento e (depois) filhos do soberano (campo opcional: saves antigos não têm). */
  familia?: Familia;
  /** A trama da corte aberta ou a última (campo opcional: saves antigos não têm). */
  trama?: Trama;
  /** As tramas que já acabaram nesta partida: o mesmo líder com o mesmo objetivo não volta (campo opcional). */
  tramasFeitas?: { lider: PersonId; tipo: TramaTipo; dia: number; como: string }[];
  rngTrama?: RngState; // sorteios das tramas (criado na primeira vez)
  legado?: Legado; // reinados que acabaram, quem herda, regência (campo opcional: saves antigos não têm)
  /** O narrador dos acontecimentos: tensão, fila e o que já aconteceu (campo opcional: saves antigos começam do zero). */
  narrador?: Narrador;
  /** O que a semente sorteou no começo desta partida (campo opcional: saves antigos não têm). */
  inicio?: Inicio;
  /** Sorteios do narrador, separados para não mudar clima, colheita nem rival (criado na primeira vez). */
  rngEv?: RngState;
  /** Forasteiros desta partida, montados de peças (campo opcional: saves antigos ganham na primeira vez). */
  forasteiros?: Forasteiro[];
  peticoesVistas?: Record<string, number>;
  /** Casos que já pediram audiência nesta partida (chave → dia): caso visto não volta (Tales, 08/12/2026). */
  casos?: Record<string, number>; // id da petição → último dia em que chegou (a lista de cartões só guarda 40 dias)
  /** Sorteios dos forasteiros (criado na primeira vez). */
  rngGente?: RngState;
  /** Ecos das escolhas: sementes esperando, o que já voltou e quando cada pessoa agiu (campo opcional). */
  ecos?: Ecos;
  rngEco?: RngState; // sorteios dos ecos (criado na primeira vez)
  cenaFora?: CenaFora; // a cena de fora aberta ou a última: disfarce, viagem, pergunta do herdeiro (systems/cenas.ts; campo opcional)
  cenasVistas?: Record<string, number>; // batida → último dia em que foi jogada (para não repetir logo)
  carta?: Carta; // a carta do escrivão do último mês (src/engine/systems/carta.ts; campo opcional)
  rngDilema?: RngState; // sorteios das cobranças do outro lado (criado na primeira vez)
  palavra?: Palavra; // disputas, promessas e palavras quebradas (src/engine/systems/disputas.ts; campo opcional)
  rngPalavra?: RngState; // sorteios das disputas (criado na primeira vez)
  rngClima?: RngState; // chuva e praga: fluxo próprio, para a corte não mudar o tempo
  /** Cargos do Conselho Real e da casa do rei: quem ocupa, desde quando e a gente nova que pede para servir (campo opcional: saves antigos ganham na primeira vez). */
  cargos?: CargosState;
  rngCargos?: RngState; // sorteios da gente nova (criado na primeira vez)
  rngOrdens?: RngState; // sorteios de quem cumpre as ordens (criado na primeira vez)
  /** A semana da sala do trono (versão 3 do save): quem já foi recebido. */
  week: { index: number; received: string[] };
}
