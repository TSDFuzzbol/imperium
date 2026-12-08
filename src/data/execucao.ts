// Quem cumpre as ordens do rei: o jeito escondido de cada pessoa de executar o que o soberano manda
// (Memória Mestra 5.3: "alguém precisa executá-la, e essa pessoa pode cumprir, atrasar, distorcer ou sabotar").
// Pedido do Tales em 08/12/2026 ("pode fazer todas", sobre "quem ocupa o cargo age por você").
// Tudo aqui é PROPOSTA: quem tem qual índole, os textos e as categorias. Só dados: as regras ficam em
// src/engine/systems/execucao.ts.
import type { PersonId } from '../engine/types';
import type { CargoId } from './cargos';

/**
 * Como a pessoa cumpre uma ordem quando algo sai do trilho (o jogador nunca vê isto escrito):
 * - reto: cumpre à risca; quando falha, é por conferir demais (atrasa).
 * - lento: perde a ordem embaixo de outros papéis (atrasa mais vezes).
 * - mao_leve: parte do dinheiro, do grão ou dos homens some no caminho.
 * - duro: cumpre com força a mais; o povo ou a casa guarda a raiva.
 * - puxa: cumpre, mas cuida primeiro dos seus; a gratidão vai para a pessoa e para o grupo dela.
 */
export type Indole = 'reto' | 'lento' | 'mao_leve' | 'duro' | 'puxa';

export const INDOLE: Record<PersonId, Indole> = {
  ulric: 'reto',
  isaura: 'reto',
  teseu: 'puxa', // os armadores de Altamar primeiro
  lisandro: 'mao_leve', // a Liga sempre fica com a sua parte
  clemencia: 'puxa', // a Ordem primeiro
  otaviano: 'mao_leve', // as dívidas com a Liga não se pagam sozinhas
  brasia: 'reto',
  pardal: 'lento', // é um menino
  rosalva: 'reto',
  bento: 'lento', // nunca viu tanto papel
  vhalmar: 'duro',
  ysolene: 'puxa', // a Casa Vaelmont primeiro
};

/** Forasteiros: o ofício diz o jeito (sem ofício na lista: reto). */
export const INDOLE_OFICIO: Record<string, Indole> = {
  alquimista: 'lento', trovador: 'lento', mercenario: 'duro', espadachim: 'duro', cacador: 'duro',
  contrabandista: 'mao_leve', domador: 'lento', astrologo: 'lento', inventor: 'lento', fidalgo: 'puxa',
};

/** Gente nova que pede para servir: a índole sai da semente (de cada 20: 12 retos, 3 lentos, 3 mãos leves, 2 duros). */
export const INDOLE_NOVOS: Indole[] = ['reto', 'reto', 'reto', 'reto', 'reto', 'reto', 'reto', 'reto', 'reto', 'reto', 'reto', 'reto', 'lento', 'lento', 'lento', 'mao_leve', 'mao_leve', 'mao_leve', 'duro', 'duro'];

/** De que tipo é a ordem: decide quem a leva e o que pode dar errado. */
export type Categoria = 'imposto' | 'soldo' | 'grao' | 'tropas' | 'igreja' | 'casa';

/** Quem leva cada tipo de ordem (PROPOSTA). */
export const QUEM_LEVA: Record<Categoria, CargoId> = {
  imposto: 'tesoureiro',
  soldo: 'tesoureiro',
  grao: 'intendente',
  tropas: 'marechal',
  igreja: 'confessor',
  casa: 'primeiro',
};

// Textos. {Nome}/{nome}: quem levou a ordem ("Otaviano Lume"); {cargo}: o cargo em minúsculas; {ordem}: a ordem
// em minúsculas; {prov}: o destino; {falta}: o que sumiu; {grupo}: o grupo de quem levou; {casa}: a casa convocada.
export const TXT = {
  atrasou: {
    reto: '{Nome} segurou a ordem por alguns dias para conferir cada detalhe. A ordem de {ordem} só agora seguiu viagem.',
    lento: 'A ordem de {ordem} ficou dias na mesa de {nome}, embaixo de outros papéis. Alguém achou, e só agora ela seguiu viagem.',
    outro: '{Nome} diz que faltou gente, faltou carroça e faltou tempo. A ordem de {ordem} atrasou.',
    vago: 'Sem ninguém no cargo de {cargo}, a ordem de {ordem} passou de mesa em mesa até um escrivão assumir. Chega com atraso.',
  },
  desviou: {
    soldo: 'A prata chegou a {prov} mais leve do que saiu de Valtheris. Os soldados contam que faltam umas {falta} coroas, e ninguém sabe dizer onde ficaram.',
    grao: 'Das sacas que deviam chegar, umas {falta} sumiram no caminho. Os carroceiros juram que saíram cheios.',
    tropas: 'Dos soldados mandados a {prov}, {falta} não chegaram. Dizem que compraram a dispensa no caminho.',
    igreja: 'A Ordem agradeceu a doação, mas o abade contou {falta} coroas a menos do que o trono prometeu.',
    imposto: 'A primeira coleta depois da ordem voltou mais leve: {falta} coroas a menos no cofre, e nenhuma conta explica.',
  },
  /** Quando há um mestre dos segredos que dá conta, ele segue o rastro. */
  rastro: '{Segredos} seguiu o rastro, e ele leva a {nome}.',
  excesso: {
    imposto: 'Os fiscais de {nome} cobraram a ordem em {prov} com soldados na porta. O dinheiro veio, e a raiva também.',
    tropas: 'As tropas de {nome} entraram em {prov} como quem entra em terra inimiga. Ninguém morreu, mas ninguém esquece.',
    casa: 'A convocação escrita por {nome} soou como ameaça. A {casa} não gostou do tom.',
    grao: 'Na distribuição de {nome}, os soldados guardaram as filas a pauladas. O pão chegou, mas chegou com medo.',
  },
  puxou: '{Nome} cumpriu a ordem de {ordem}, mas cuidou primeiro de {grupo}. Muita gente agradece a {nome}, e não ao trono.',
  engavetou: 'A ordem de {ordem} morreu na mesa de {nome}, que guarda mágoa do soberano e não mexeu um dedo.',
  bem: {
    soldo: '{Nome} levou a prata em pessoa e pagou cada soldado de {prov} pelo nome. Nos quartéis, falam disso.',
    grao: '{Nome} escolheu as estradas boas e não perdeu uma saca. Em {prov}, as filas andaram rápido.',
    tropas: '{Nome} conduziu as tropas sem deixar ninguém para trás. Chegaram a {prov} de cabeça erguida.',
    imposto: '{Nome} mandou os fiscais com a ordem escrita e explicada. Em {prov}, reclamam menos do que se esperava.',
    igreja: '{Nome} entregou a doação numa missa, diante de todos. Nos mosteiros, falam do gesto.',
    casa: '{Nome} escreveu a convocação com as palavras certas. A {casa} entendeu como honra.',
  },
} as const;
