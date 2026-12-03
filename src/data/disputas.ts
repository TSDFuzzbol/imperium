// Disputas: dois lados querem a mesma coisa (PROPOSTA de 03/12/2026; Tales: "sinto que as escolhas n mudam nada").
// Não dá para atender os dois: quem recebe gosta, quem perde lembra. O soberano pode prometer aos dois,
// mas a hora de cumprir chega e um deles vai ouvir que a palavra do rei foi quebrada.
// Só dados: as regras ficam em src/engine/systems/disputas.ts.
import type { Dispatch, GroupId, ProvId, World } from '../engine/types';

export interface Lado {
  g: GroupId;
  /** O botão de dar a coisa a este lado. */
  da: string;
  /** O que este lado diz na sala (vai para o texto do cartão). */
  fala: string;
}

export interface Disputa {
  id: string;
  prov: ProvId;
  face: Dispatch['face'];
  who: string; // quem está na sala (os dois lados)
  title: string;
  coisa: string; // com artigo: "o cais novo"
  intro: string; // a primeira frase do cartão, antes das falas
  a: Lado;
  b: Lado;
  /** Na hora de cumprir: quanto custa dar um jeito de atender os dois de verdade. */
  dividir: number;
  dividirLabel: string;
  quando?: (w: World) => boolean;
}

export const DISPUTAS: Disputa[] = [
  {
    id: 'cais', prov: 'altamar', face: 'mercador', who: 'A Liga e a Casa Avarenne, juntas na sala',
    title: 'Dois donos para o cais novo', coisa: 'o cais novo de Altamar',
    intro: 'O cais novo de Altamar ficou pronto e já tem dois donos.',
    a: { g: 'liga', da: 'Dar o cais à Liga, sem taxa', fala: 'O procurador da Liga: "Cais livre traz navio de fora. Navio traz imposto para a coroa."' },
    b: { g: 'casa:avarenne', da: 'Dar o cais à Casa Avarenne', fala: 'O senhor de Avarenne: "Altamar é nossa há duzentos anos. Quem ancora aqui paga a quem cuida do porto."' },
    dividir: 6000, dividirLabel: 'Construir um segundo cais',
  },
  {
    id: 'veio', prov: 'dornhelm', face: 'campones', who: 'A Casa Dorn e os mineiros de Dornhelm',
    title: 'O veio novo de ferro', coisa: 'o veio novo de ferro',
    intro: 'Acharam um veio de ferro na encosta norte de Dornhelm.',
    a: { g: 'casa:dorn', da: 'Dar a concessão à Casa Dorn', fala: 'O feitor da Casa Dorn: "A encosta é da Casa. O ferro também."' },
    b: { g: 'povo:dornhelm', da: 'Deixar os mineiros lavrarem livre', fala: 'Joana Ferraz, mineira: "Quem desce no buraco somos nós. Deixa a gente lavrar e pagar o dízimo ao rei."' },
    dividir: 5000, dividirLabel: 'Comprar a encosta e dividir em lotes',
  },
  {
    id: 'baldio', prov: 'veyra', face: 'campones', who: 'A Casa de Veyr e os lavradores do Rio Lento',
    title: 'Cercar ou não o baldio', coisa: 'o campo baldio do Rio Lento',
    intro: 'O campo baldio do Rio Lento sempre foi de todo mundo. Agora querem um dono.',
    a: { g: 'casa:deveyr', da: 'Deixar a Casa de Veyr cercar', fala: 'O administrador de Veyr: "Terra cercada dá o dobro de trigo. Terra de todos não dá nada."' },
    b: { g: 'povo:veyra', da: 'Manter o baldio aberto ao povo', fala: 'Um lavrador velho: "É ali que a gente põe a cabra e tira a lenha. Cercou, a gente passa fome."' },
    dividir: 4500, dividirLabel: 'Pagar a Veyr para deixar metade aberta',
  },
  {
    id: 'praca', prov: 'valtheris', face: 'clerigo', who: 'A Ordem da Fé e a Liga Mercantil',
    title: 'Uma capela ou uma bolsa na praça velha', coisa: 'o terreno da praça velha',
    intro: 'O terreno da praça velha de Valtheris é da coroa, e duas comitivas querem o mesmo chão.',
    a: { g: 'igreja', da: 'Dar o terreno à Ordem, para a capela', fala: 'O cônego: "Valtheris cresceu e não tem onde rezar. Uma capela ali é o rei rezando junto."' },
    b: { g: 'liga', da: 'Dar o terreno à Liga, para a bolsa', fala: 'O procurador da Liga: "Uma bolsa de comércio na praça põe Valtheris no mapa dos mercadores."' },
    dividir: 7000, dividirLabel: 'Comprar o terreno vizinho para o outro',
  },
  {
    id: 'forte', prov: 'rhovan', face: 'soldado', who: 'O Exército e a Casa Rhovar',
    title: 'Quem manda no Forte de Vhal', coisa: 'o comando do Forte de Vhal',
    intro: 'O velho comandante do Forte de Vhal morreu. Dois lados querem pôr o seu homem lá.',
    a: { g: 'exercito', da: 'Pôr um coronel do rei no forte', fala: 'O coronel: "O forte é da coroa. Quem manda nele responde ao rei, não a um duque."' },
    b: { g: 'casa:rhovar', da: 'Deixar o duque de Rhovar escolher', fala: 'O emissário de Rhovar: "Rhovar defende essa fronteira desde antes de existir rei em Valtheris."' },
    dividir: 6000, dividirLabel: 'Dividir o comando e pagar os dois soldos',
  },
  {
    id: 'la', prov: 'caldris', face: 'mercador', who: 'A Casa Caldran e a Casa Avarenne',
    title: 'Para onde vai a lã de Caldris', coisa: 'a lã de Caldris',
    intro: 'A tosquia foi boa em Caldris, e a lã não dá para todos.',
    a: { g: 'casa:caldran', da: 'Guardar a lã para os teares de Caldris', fala: 'O senhor de Caldran: "Lã que sai crua volta como pano caro. Que fique aqui e vire tecido."' },
    b: { g: 'casa:avarenne', da: 'Mandar a lã para os navios de Altamar', fala: 'O feitor de Avarenne: "Lá fora pagam o triplo pela lã crua. A coroa ganha no porto."' },
    dividir: 5000, dividirLabel: 'Comprar a sobra e mandar metade para cada um',
  },
  {
    id: 'mata', prov: 'esteren', face: 'campones', who: 'A Casa Esteren e o povo das aldeias',
    title: 'A Mata Funda: caça ou lenha', coisa: 'a Mata Funda',
    intro: 'A Mata Funda é a maior de Esteren, e todo inverno alguém briga por ela.',
    a: { g: 'casa:esteren', da: 'Fechar a mata para a caça da Casa', fala: 'O monteiro da Casa Esteren: "Lenhador espanta veado. A mata é para a caça da Casa, como sempre foi."' },
    b: { g: 'povo:esteren', da: 'Abrir a mata para a lenha do povo', fala: 'Uma mulher da aldeia: "Sem lenha a gente não passa o inverno. Veado não esquenta ninguém."' },
    dividir: 3500, dividirLabel: 'Pagar guardas para dividir a mata ao meio',
  },
  {
    id: 'ponte', prov: 'merovan', face: 'mercador', who: 'A Casa Merrow e a Liga Mercantil',
    title: 'O pedágio da ponte de Merovan', coisa: 'o pedágio da ponte de Merovan',
    intro: 'A ponte de Merovan é o caminho de todo o comércio do reino, e o pedágio dela é a briga mais velha de Eldoria.',
    a: { g: 'casa:merrow', da: 'Manter o pedágio da Casa Merrow', fala: 'O senhor de Merrow: "Quem conserta a ponte somos nós. Sem pedágio, ela cai."' },
    b: { g: 'liga', da: 'Acabar com o pedágio', fala: 'O procurador da Liga: "O pedágio encarece tudo, do sal ao pano. O reino inteiro paga."' },
    dividir: 6500, dividirLabel: 'Pagar a Merrow para baixar o pedágio pela metade',
  },
  {
    id: 'cadeira', prov: 'valtheris', face: 'nobre', who: 'A Casa Vaelmont e a Casa Avarenne',
    title: 'Uma cadeira vazia no Conselho', coisa: 'a cadeira vazia do Conselho',
    intro: 'Abriu uma cadeira no Conselho. Duas casas chegaram ao mesmo tempo, cada uma com o seu nome.',
    a: { g: 'casa:vaelmont', da: 'Dar a cadeira à Casa Vaelmont', fala: 'O conde de Vaelmont: "Vaelmont serviu a todos os reis de Valtheris. Seria estranho parar agora."' },
    b: { g: 'casa:avarenne', da: 'Dar a cadeira à Casa Avarenne', fala: 'A senhora de Avarenne: "O Conselho só tem gente da capital. O mar também precisa de voz."' },
    dividir: 5000, dividirLabel: 'Criar uma segunda cadeira, com salário',
  },
  {
    id: 'celeiro', prov: 'valtheris', face: 'soldado', who: 'O Exército e o povo de Valtheris',
    title: 'O grão do celeiro: soldado ou cidade', coisa: 'o grão do celeiro real',
    intro: 'O celeiro real tem grão para um só dos dois pedidos.',
    a: { g: 'exercito', da: 'Guardar o grão para a ração dos soldados', fala: 'O intendente do Exército: "Soldado com fome no inverno vira desertor na primavera."' },
    b: { g: 'povo:valtheris', da: 'Vender o grão barato na cidade', fala: 'Ivo Taramela, padeiro: "O pão subiu de novo. Se o rei soltar o celeiro, a cidade come."' },
    dividir: 5000, dividirLabel: 'Comprar mais grão e atender os dois',
  },
  {
    id: 'dizimo', prov: 'veyra', face: 'clerigo', who: 'A Ordem da Fé e os lavradores de Veyra',
    title: 'O dízimo da colheita de Veyra', coisa: 'o dízimo da colheita',
    intro: 'A Ordem quer mais dízimo para o hospício de Veyra. Os lavradores querem menos.',
    a: { g: 'igreja', da: 'Subir o dízimo para o hospício', fala: 'A irmã do hospício: "Temos doentes no chão. Um pouco mais de cada saca e ninguém dorme na terra."' },
    b: { g: 'povo:veyra', da: 'Baixar o dízimo dos lavradores', fala: 'Um lavrador: "A Ordem já leva uma saca em dez. Mais que isso e a gente não planta no ano que vem."' },
    dividir: 4000, dividirLabel: 'A coroa paga o hospício e o dízimo fica igual',
  },
  {
    id: 'estrada', prov: 'caldris', face: 'intendente', who: 'Os intendentes de Caldris e de Dornhelm',
    title: 'Por onde passa a estrada real', coisa: 'a estrada real nova',
    intro: 'A coroa tem pedra e braço para uma estrada só. Duas províncias querem que ela passe por lá.',
    a: { g: 'povo:caldris', da: 'Passar a estrada por Caldris', fala: 'O intendente de Caldris: "Por aqui ela leva a lã e o gado até a capital em metade do tempo."' },
    b: { g: 'povo:dornhelm', da: 'Passar a estrada por Dornhelm', fala: 'O intendente de Dornhelm: "Ferro é pesado. Sem estrada, as carroças quebram e o ferro fica na mina."' },
    dividir: 8000, dividirLabel: 'Fazer as duas estradas',
  },
];

export const DISPUTA: Record<string, Disputa> = Object.fromEntries(DISPUTAS.map((d) => [d.id, d]));
