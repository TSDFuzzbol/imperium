// Petições do povo (PROPOSTA de 29/11/2026). Casos pequenos de gente comum, com nome e província,
// para a sala do trono ter gente bastante para escolher com 5 lugares por semana.
// Só dados: as regras ficam em src/engine/systems/peticoes.ts. {nome} e {prov} são trocados na hora.
import type { Dispatch, GroupId } from '../engine/types';

export interface PeticaoOpcao {
  label: string;
  cost?: number; // coroas que saem do cofre
  gain?: number; // coroas que entram
  grain?: number; // sacas que saem (negativo) ou entram no celeiro
  povo: number; // o que o povo da província lembra (entra no humor)
  povoLabel: string;
  groups?: [GroupId, string, number][]; // outros grupos que lembram
  chron?: string; // linha da Crônica, quando o caso vira história
}
/** O que está acontecendo na província de quem pede (calculado em src/engine/systems/peticoes.ts). */
export type Situacao = 'saque' | 'fome' | 'caro' | 'soldo' | 'fronteira' | 'irado' | 'farto';

export interface Peticao {
  id: string;
  quando?: Situacao; // só chega de uma província nessa situação (e chega antes das outras)
  nao?: Situacao[]; // não chega de uma província nessas situações (o texto não faria sentido)
  familia?: 'obra' | 'lei' | 'esmola'; // casos parecidos não chegam colados (pausa em src/engine/systems/peticoes.ts)
  tema?: string; // id do acontecimento do narrador com o mesmo assunto (sem isso, vale o próprio id)
  face: Dispatch['face'];
  who: string; // papel de quem pede
  /** Quem pede é mulher (true), homem (false) ou tanto faz (sem o campo): o nome, o retrato e a reação seguem o papel. */
  fem?: boolean;
  title: string;
  text: string;
  options: PeticaoOpcao[]; // a última opção "não pode agora" é posta pelo motor
}

/** Nomes de quem pede. Os femininos estão em NOMES_F (o nome segue o papel: viúva, mãe, pai de noiva). */
export const NOMES = ['Joana', 'Martim', 'Bertolina', 'Afonso', 'Guida', 'Tomé', 'Leonor', 'Bráulio', 'Inês', 'Gaspar', 'Ilda', 'Simão', 'Marta', 'Rufino', 'Clara', 'Anselmo', 'Dália', 'Vasco', 'Odete', 'Cosme'];
export const NOMES_F = new Set(['Joana', 'Bertolina', 'Guida', 'Leonor', 'Inês', 'Ilda', 'Marta', 'Clara', 'Dália', 'Odete']);
export const SOBRENOMES = ['do Moinho', 'da Ponte', 'Ferreira', 'Carvalhal', 'da Ribeira', 'Pedreira', 'do Vau', 'Trigueiro', 'da Fonte', 'Lameiro'];

export const PETICOES: Peticao[] = [
  {
    id: 'terra', face: 'campones', who: 'Lavrador', fem: false,
    title: '{nome} briga pela cerca do vizinho',
    text: '"O vizinho mudou a cerca três passos para o meu lado, Majestade. Três passos de trigo. O juiz de {prov} é primo dele."',
    options: [
      { label: 'Mandar medir a terra de novo (300)', cost: 300, povo: 3, povoLabel: 'O rei mandou medir a terra de um lavrador' },
      { label: 'Dizer que o juiz decide', povo: -1, povoLabel: 'O rei deixou o primo do juiz ganhar' },
    ],
  },
  {
    id: 'viuva', familia: 'esmola', face: 'campones', who: 'Viúva', fem: true,
    title: '{nome} ficou viúva e sem nada',
    text: '"Meu marido morreu na pedreira de {prov}. O dono diz que a culpa foi dele. Tenho quatro bocas em casa."',
    options: [
      { label: 'Dar uma pensão (400)', cost: 400, povo: 4, povoLabel: 'O rei deu pensão a uma viúva' },
      { label: 'Obrigar o dono da pedreira a pagar', povo: 3, povoLabel: 'O rei fez o patrão pagar a viúva', groups: [['liga', 'O soberano obrigou um dono de pedreira a pagar', -1]] },
      { label: 'Dizer que a coroa não pode', povo: -2, povoLabel: 'O rei deixou uma viúva sem nada' },
    ],
  },
  {
    id: 'ladrao', familia: 'lei', face: 'soldado', who: 'Guarda da vila', fem: false,
    title: 'Pegaram {nome} roubando um cavalo',
    text: '"Pegamos {nome} com o cavalo do moleiro em {prov}. Diz que era para levar a mãe doente ao mosteiro. A lei manda cortar a mão."',
    options: [
      { label: 'Cumprir a lei', povo: -2, povoLabel: 'O rei mandou cortar a mão de um ladrão de cavalo', groups: [['exercito', 'O soberano cumpre a lei', 1]], chron: 'Em {prov}, {nome} perdeu a mão por um cavalo. A praça ficou em silêncio.' },
      { label: 'Perdoar e mandar devolver o cavalo', povo: 3, povoLabel: 'O rei perdoou um ladrão que levava a mãe doente', groups: [['igreja', 'O soberano teve misericórdia', 1]] },
      { label: 'Trabalho forçado por um mês', povo: 1, povoLabel: 'O rei trocou a mão por trabalho' },
    ],
  },
  {
    id: 'ponte', familia: 'obra', face: 'campones', who: 'Gente da aldeia',
    title: 'A ponte de {prov} caiu',
    text: '"A ponte velha caiu com a cheia. Agora a feira fica do outro lado do rio, e o barqueiro cobra o dobro."',
    options: [
      { label: 'Pagar a ponte nova (1.200)', cost: 1200, povo: 5, povoLabel: 'O rei fez a ponte nova', chron: 'O rei pagou a ponte nova de {prov}. O povo já chama de ponte do rei.' },
      { label: 'Mandar a aldeia fazer com as próprias mãos', povo: -1, povoLabel: 'O rei mandou a aldeia fazer a própria ponte' },
    ],
  },
  {
    id: 'casamento', face: 'campones', who: 'Pai de noiva', fem: false,
    title: '{nome} pede a bênção do rei para a filha',
    text: '"Minha filha casa no domingo, Majestade. Uma palavra sua e ninguém em {prov} vai esquecer esse casamento."',
    options: [
      { label: 'Mandar um presente e a bênção (150)', cost: 150, povo: 3, povoLabel: 'O rei abençoou um casamento de gente simples' },
      { label: 'Ir pessoalmente ao casamento', povo: 5, povoLabel: 'O rei dançou num casamento de aldeia', groups: [['casa:vaelmont', 'O plebeu foi dançar com camponeses', -1]], chron: 'O soberano apareceu sem aviso no casamento da filha de {nome}, em {prov}, e dançou até a vela acabar.' },
    ],
  },
  {
    id: 'moinho', face: 'mercador', who: 'Moleiro', fem: false,
    title: 'O moleiro {nome} quer cobrar mais',
    text: '"O grão subiu, a pedra gastou e o rio baixou. Peço licença para cobrar um quinto a mais na moagem em {prov}."',
    options: [
      { label: 'Dar a licença', gain: 200, povo: -3, povoLabel: 'O rei deixou o moleiro cobrar mais', groups: [['liga', 'O soberano entende de custos', 1]] },
      { label: 'Negar', povo: 2, povoLabel: 'O rei não deixou subir a moagem' },
    ],
  },
  {
    id: 'febre', face: 'clerigo', who: 'Irmã do hospital', fem: true,
    title: 'Febre num bairro de {prov}',
    text: '"Doze casas com febre na rua dos curtumes. Faltam lençóis, caldo e gente que não tenha medo de entrar."',
    options: [
      { label: 'Mandar lençóis e caldo (500)', cost: 500, povo: 4, povoLabel: 'O rei mandou socorro à rua da febre', groups: [['igreja', 'O soberano socorreu os doentes', 2]] },
      { label: 'Fechar a rua até a febre passar', povo: -2, povoLabel: 'O rei fechou a rua da febre com as pessoas dentro' },
    ],
  },
  {
    id: 'lobo', face: 'campones', who: 'Pastor', fem: false,
    title: 'Lobos em {prov}',
    text: '"Os lobos desceram do monte. Levaram onze ovelhas em duas semanas. {nome} perdeu tudo o que tinha."',
    options: [
      { label: 'Pagar por cada pele de lobo (400)', cost: 400, povo: 3, povoLabel: 'O rei pagou pelos lobos' },
      { label: 'Mandar soldados caçar', povo: 3, povoLabel: 'O rei mandou soldados atrás dos lobos', groups: [['exercito', 'Mandaram a gente caçar lobo', -1]] },
      { label: 'Dizer que lobo é coisa de pastor', povo: -2, povoLabel: 'O rei deixou os pastores sozinhos com os lobos' },
    ],
  },
  {
    id: 'divida', familia: 'esmola', face: 'campones', who: 'Devedor', fem: false,
    title: '{nome} vai perder a casa por uma dívida',
    text: '"Devo 250 coroas a um agiota de {prov}. Ele quer a casa onde meu avô nasceu. Eu pago, Majestade, só preciso de tempo."',
    options: [
      { label: 'Pagar a dívida (250)', cost: 250, povo: 3, povoLabel: 'O rei pagou a dívida de um pobre' },
      { label: 'Mandar o agiota esperar um ano', povo: 3, povoLabel: 'O rei mandou o agiota esperar', groups: [['liga', 'O soberano mexeu num contrato', -2]] },
      { label: 'Dívida é dívida', povo: -2, povoLabel: 'O rei deixou o agiota levar a casa', groups: [['liga', 'O soberano respeita contratos', 1]] },
    ],
  },
  {
    id: 'aprendiz', face: 'campones', who: 'Mãe', fem: true,
    title: '{nome} quer o filho na guilda',
    text: '"Meu filho tem mão de ferreiro, mas a guilda de {prov} só aceita filho de mestre. Uma carta sua abre a porta."',
    options: [
      { label: 'Escrever a carta', povo: 2, povoLabel: 'O rei pôs um filho de pobre na guilda', groups: [['liga', 'O soberano se meteu nas guildas', -1]] },
      { label: 'Respeitar a regra da guilda', povo: -1, povoLabel: 'O rei deixou a guilda fechada aos pobres' },
    ],
  },
  {
    id: 'colheita', tema: 'granizo', face: 'campones', who: 'Lavradores',
    title: 'Granizo nos campos de {prov}',
    text: '"O granizo deitou o trigo de três aldeias. Se a coroa mandar semente, a gente planta de novo antes do frio."',
    options: [
      { label: 'Mandar 300 sacas do celeiro', grain: -300, povo: 5, povoLabel: 'O rei mandou semente depois do granizo' },
      { label: 'Perdoar o imposto dessas aldeias (600)', cost: 600, povo: 4, povoLabel: 'O rei perdoou o imposto das aldeias do granizo' },
      { label: 'Dizer que o celeiro é do reino todo', povo: -2, povoLabel: 'O rei não ajudou depois do granizo' },
    ],
  },
  {
    id: 'soldado', familia: 'esmola', face: 'soldado', who: 'Soldado velho', fem: false,
    title: '{nome} serviu 20 anos e quer uma terra',
    text: '"Vinte anos de Dorn, Majestade, e duas cicatrizes. Teodoro prometia um pedaço de terra a quem voltava. Eu voltei."',
    options: [
      { label: 'Dar a terra prometida (300)', cost: 300, povo: 2, povoLabel: 'O rei cumpriu a promessa a um soldado velho', groups: [['exercito', 'O soberano cumpre o que Teodoro prometia', 3]] },
      { label: 'Dizer que a promessa era de Teodoro', povo: -1, povoLabel: 'O rei não cumpriu a promessa de Teodoro', groups: [['exercito', 'A promessa morreu com Teodoro', -3]] },
    ],
  },
  {
    id: 'poco', familia: 'obra', face: 'campones', who: 'Gente da aldeia',
    title: 'O poço de {prov} secou',
    text: '"O poço da praça secou e a água do rio está turva. As crianças de {prov} já estão com dor de barriga."',
    options: [
      { label: 'Pagar um poço novo (600)', cost: 600, povo: 4, povoLabel: 'O rei pagou o poço novo' },
      { label: 'Mandar ferver a água do rio', povo: 0, povoLabel: 'O rei mandou ferver a água do rio' },
    ],
  },
  {
    id: 'bruxa', face: 'clerigo', who: 'Padre da paróquia', fem: false,
    title: 'Acusam {nome} de bruxaria',
    text: '"A vaca do ferreiro morreu e o povo de {prov} diz que foi {nome}, a curandeira. Querem queimar a cabana dela."',
    options: [
      { label: 'Proteger a curandeira', povo: -1, povoLabel: 'O rei protegeu uma curandeira acusada', groups: [['igreja', 'O soberano protege quem a Ordem suspeita', -2]] },
      { label: 'Entregar o caso à Ordem', povo: 1, povoLabel: 'O rei entregou a curandeira à Ordem', groups: [['igreja', 'O soberano respeita o juízo da Ordem', 2]] },
      { label: 'Mandar um juiz ouvir as duas partes (200)', cost: 200, povo: 2, povoLabel: 'O rei mandou um juiz ouvir a curandeira e o ferreiro' },
    ],
  },
  {
    id: 'feira', familia: 'obra', face: 'mercador', who: 'Mercadores da vila',
    title: '{prov} quer uma feira nova',
    text: '"Com uma feira por mês, os mercadores de fora param aqui. Só precisamos da licença da coroa e de um pouco para as barracas."',
    options: [
      { label: 'Dar licença e barracas (500)', cost: 500, povo: 3, povoLabel: 'O rei deu uma feira à vila', groups: [['liga', 'O soberano abre mercados', 1]] },
      { label: 'Só a licença', povo: 1, povoLabel: 'O rei deu a licença da feira, sem ajuda' },
    ],
  },
  {
    id: 'desertor', familia: 'lei', face: 'soldado', who: 'Sargento', fem: false,
    title: 'Pegaram {nome}, desertor',
    text: '"{nome} fugiu da guarnição de {prov} para ver a mulher parir. Voltou sozinho três dias depois. O regulamento manda enforcar."',
    options: [
      { label: 'Cumprir o regulamento', povo: -3, povoLabel: 'O rei enforcou um soldado que foi ver o filho nascer', groups: [['exercito', 'Disciplina é disciplina', 2]], chron: 'Em {prov}, {nome} foi enforcado por deserção. Tinha voltado sozinho.' },
      { label: 'Perdoar, porque ele voltou', povo: 3, povoLabel: 'O rei perdoou um soldado que voltou sozinho', groups: [['exercito', 'Agora qualquer um foge e volta', -2]] },
      { label: 'Trocar a forca por um mês de prisão', povo: 1, povoLabel: 'O rei trocou a forca por prisão', groups: [['exercito', 'O soberano pesa a lei', 0.5]] },
    ],
  },
  {
    id: 'escola', familia: 'obra', face: 'clerigo', who: 'Irmão leigo', fem: false,
    title: 'Uma escola para as crianças de {prov}',
    text: '"Tenho sala, tenho giz e tenho paciência. Falta pão para as crianças que vêm aprender em vez de ir para o campo."',
    options: [
      { label: 'Pagar o pão das crianças (350)', cost: 350, povo: 3, povoLabel: 'O rei pagou a escola das crianças', groups: [['igreja', 'O soberano ensina os pobres', 1]] },
      { label: 'Dizer que lugar de criança é o campo', povo: -1, povoLabel: 'O rei não quis escola para os pobres' },
    ],
  },
  {
    id: 'herdeiros', face: 'campones', who: 'Irmãos',
    title: 'Os filhos de {nome} brigam pela herança',
    text: '"Nosso pai morreu sem testamento. O mais velho quer tudo, os três mais novos não querem nada dividido em migalhas. Em {prov}, ninguém se fala mais."',
    options: [
      { label: 'Tudo para o mais velho, como manda o costume', povo: -1, povoLabel: 'O rei deu a herança ao filho mais velho', groups: [['casa:vaelmont', 'O soberano respeita o costume', 1]] },
      { label: 'Dividir em partes iguais', povo: 2, povoLabel: 'O rei dividiu uma herança em partes iguais' },
    ],
  },
  {
    id: 'incendio', familia: 'obra', face: 'campones', who: 'Gente da rua',
    title: 'Incêndio numa rua de {prov}',
    text: '"Pegou fogo na padaria e levou nove casas. Ninguém morreu, graças à Ordem. Mas tem família dormindo na praça."',
    options: [
      { label: 'Pagar madeira e telhas (900)', cost: 900, povo: 5, povoLabel: 'O rei reconstruiu a rua que pegou fogo' },
      { label: 'Abrir o celeiro para quem perdeu tudo (200 sacas)', grain: -200, povo: 3, povoLabel: 'O rei deu grão a quem perdeu a casa no fogo' },
      { label: 'Dizer que o padeiro paga', povo: -2, povoLabel: 'O rei mandou o padeiro pagar o incêndio sozinho' },
    ],
  },
  {
    id: 'peso', familia: 'lei', face: 'mercador', who: 'Fiscal do mercado', fem: false,
    title: 'Balança falsa no mercado de {prov}',
    text: '"O vendedor de sal {nome} usava pedra oca na balança. Roubou um pouco de cada um durante anos. O povo quer a cabeça dele."',
    options: [
      { label: 'Multa pesada e balança quebrada na praça', gain: 300, povo: 3, povoLabel: 'O rei multou o vendedor da balança falsa' },
      { label: 'Expulsar ele de {prov}', povo: 2, povoLabel: 'O rei expulsou o vendedor da balança falsa' },
      { label: 'Uma advertência', povo: -2, povoLabel: 'O rei passou a mão na cabeça do vendedor ladrão', groups: [['liga', 'O soberano não persegue mercadores', 1]] },
    ],
  },
  {
    id: 'orfaos', familia: 'obra', face: 'clerigo', who: 'Madre do orfanato', fem: true,
    title: 'O orfanato de {prov} está cheio',
    text: '"Trinta e duas crianças e camas para vinte. No inverno, elas dormem de três em três para não passar frio."',
    options: [
      { label: 'Pagar camas e cobertores (450)', cost: 450, povo: 3, povoLabel: 'O rei deu camas ao orfanato', groups: [['igreja', 'O soberano cuida dos órfãos', 2]] },
      { label: 'Mandar os maiores para aprender um ofício', povo: 1, povoLabel: 'O rei mandou os órfãos maiores aprender ofício' },
    ],
  },
  {
    id: 'cacada', familia: 'lei', face: 'campones', who: 'Caçador', fem: false,
    title: '{nome} caçou na mata do duque',
    text: '"Matei um cervo na mata da casa nobre de {prov}. Minha família não comia carne desde a primavera. O guarda-caça quer me ver no tronco."',
    options: [
      { label: 'Perdoar o caçador', povo: 3, povoLabel: 'O rei perdoou um caçador pobre', groups: [['casa:esteren', 'O plebeu perdoa quem caça na nossa mata', -2]] },
      { label: 'Tronco por um dia, como manda a lei', povo: -1, povoLabel: 'O rei mandou um caçador pobre ao tronco', groups: [['casa:esteren', 'O soberano respeita nossas matas', 1]] },
    ],
  },
  {
    id: 'estrada', face: 'mercador', who: 'Carreteiros',
    title: 'Salteadores na estrada de {prov}',
    text: '"Três carroças roubadas este mês na curva do bosque. Os carreteiros já não passam por lá, e o sal chega mais caro."',
    options: [
      { label: 'Mandar uma patrulha da guarnição', povo: 3, povoLabel: 'O rei mandou patrulha contra os salteadores', groups: [['liga', 'O soberano protege as estradas', 2], ['exercito', 'Mais estrada para patrulhar', -1]] },
      { label: 'Pagar uma recompensa pelos salteadores (500)', cost: 500, povo: 2, povoLabel: 'O rei pôs preço na cabeça dos salteadores' },
      { label: 'Dizer que cada um cuide da sua carroça', povo: -2, povoLabel: 'O rei deixou a estrada com os salteadores', groups: [['liga', 'As estradas do plebeu não são seguras', -2]] },
    ],
  },
  {
    id: 'promessa', nao: ['fome', 'caro'], face: 'campones', who: 'Romeiro', fem: false,
    title: '{nome} fez uma promessa pelo rei',
    text: '"Quando o senhor foi coroado, prometi ir a pé de {prov} até Valtheris se o pão não faltasse. Não faltou. Vim pagar a promessa e ver o seu rosto."',
    options: [
      { label: 'Receber o romeiro e dar de comer', povo: 3, povoLabel: 'O rei recebeu um romeiro que andou até a capital' },
      { label: 'Agradecer e mandar uma moeda (50)', cost: 50, povo: 2, povoLabel: 'O rei mandou uma moeda ao romeiro' },
    ],
  },
  // ---------- casos que só aparecem com a província numa situação (PROPOSTA de 30/11/2026) ----------
  {
    id: 'padeira', quando: 'caro', face: 'mercador', who: 'Padeira', fem: true,
    title: '{nome} não consegue mais vender pão',
    text: '"O trigo subiu tanto em {prov} que o pão que eu vendo ninguém compra, e o que eu não vendo eu não pago. Abra o celeiro real, Majestade, nem que seja um pouco."',
    options: [
      { label: 'Vender 1.500 sacas do celeiro a preço justo', grain: -1500, gain: 1200, povo: 4, povoLabel: 'O rei abriu o celeiro quando o pão subiu', groups: [['liga', 'O soberano derrubou o preço do trigo', -1]] },
      { label: 'Dar farinha do palácio para o mês dela (150)', cost: 150, povo: 2, povoLabel: 'O rei deu farinha a uma padeira' },
      { label: 'Dizer que o preço cai sozinho', povo: -2, povoLabel: 'O rei deixou o pão caro' },
    ],
  },
  {
    id: 'maefome', familia: 'esmola', quando: 'fome', face: 'campones', who: 'Mãe', fem: true,
    title: '{nome} veio a pé pedir pão',
    text: '"Tenho quatro filhos, Majestade, e em {prov} já se come uma vez por dia. Não peço moeda. Peço pão, e que alguém em Valtheris saiba que a gente existe."',
    options: [
      { label: 'Mandar 500 sacas do celeiro para a aldeia dela', grain: -500, povo: 5, povoLabel: 'O rei mandou pão quando faltou', chron: 'Uma mãe de {prov} andou até Valtheris pedindo pão. Voltou com uma carroça de trigo atrás dela.' },
      { label: 'Dar comida a ela e aos filhos (80)', cost: 80, povo: 2, povoLabel: 'O rei deu de comer a uma mãe com fome' },
      { label: 'Dizer que a coroa está vendo o que fazer', povo: -3, povoLabel: 'O rei mandou embora uma mãe com fome' },
    ],
  },
  {
    id: 'saqueados', quando: 'saque', face: 'campones', who: 'Aldeões',
    title: 'Aldeões saqueados por {rival}',
    text: '"Os {tropa} de {rival} queimaram nossos paióis e levaram as cabras. Não sobrou semente para plantar. Se a coroa não ajudar, a aldeia vai embora para a cidade."',
    options: [
      { label: 'Dar semente e telhas (800)', cost: 800, povo: 5, povoLabel: 'O rei reergueu as aldeias saqueadas', groups: [['exercito', 'A coroa cuida de quem a fronteira não protegeu', 1]] },
      { label: 'Perdoar os impostos da aldeia por um ano', povo: 3, povoLabel: 'O rei perdoou o imposto dos saqueados' },
      { label: 'Dizer que a guerra é assim', povo: -4, povoLabel: 'O rei deu as costas aos saqueados' },
    ],
  },
  {
    id: 'palicada', familia: 'obra', quando: 'fronteira', face: 'campones', who: 'Gente da fronteira',
    title: 'A aldeia de {nome} quer uma paliçada',
    text: '"Moramos a meio dia do outro lado {linha}. Todo mundo em {prov} olha para lá antes de dormir. Uma paliçada de madeira, Majestade, e a gente mesmo vigia."',
    options: [
      { label: 'Pagar a madeira e os carpinteiros (600)', cost: 600, povo: 4, povoLabel: 'O rei cercou as aldeias da fronteira' },
      { label: 'Prometer que a guarnição protege', povo: 1, povoLabel: 'O rei disse que a guarnição protege', groups: [['exercito', 'O soberano confia em nós', 1]] },
      { label: 'Dizer que paliçada não segura exército', povo: -2, povoLabel: 'O rei não quis cercar a fronteira' },
    ],
  },
  {
    id: 'mulhersoldado', familia: 'esmola', quando: 'soldo', face: 'campones', who: 'Mulher de soldado', fem: true,
    title: '{nome}, mulher de soldado, sem o soldo do marido',
    text: '"Meu marido está na guarnição de {prov} e faz meses que não vê uma moeda. Eu compro fiado, e o fiado acabou."',
    options: [
      { label: 'Pagar o soldo atrasado dele (60)', cost: 60, povo: 2, povoLabel: 'O rei pagou o soldo de um soldado', groups: [['exercito', 'O soberano pagou um dos nossos com a mão dele', 2]] },
      { label: 'Dizer que o soldo de todos vem em breve', povo: -1, povoLabel: 'O rei prometeu soldo de novo', groups: [['exercito', 'Promessa de soldo, de novo', -1]] },
    ],
  },
  {
    id: 'colheita', quando: 'farto', face: 'campones', who: 'Lavradores',
    title: '{prov} convida o rei para a festa da colheita',
    text: '"O ano foi bom, Majestade. Tem trigo no paiol e cerveja no barril. A festa da colheita é no domingo, e o povo de {prov} queria ver a coroa dançar."',
    options: [
      { label: 'Mandar vinho e músicos (300)', cost: 300, povo: 4, povoLabel: 'O rei mandou vinho para a festa da colheita' },
      { label: 'Mandar uma bênção e agradecer', povo: 1, povoLabel: 'O rei agradeceu a colheita' },
    ],
  },
];

/** Uma frase que quem pede acrescenta sobre a província, quando ela está numa dessas situações (3 jeitos de dizer cada uma). */
export const CONTEXTO: Record<Situacao, string[]> = {
  saque: ['E desde que {rival} passou por lá, ninguém dorme direito.', 'O senhor sabe que {rival} queimou aldeias perto da gente, não sabe?', 'Depois do saque, até o padre de {prov} dorme de porta trancada.'],
  fome: ['E não é só isso: lá em casa já se come uma vez por dia.', 'Em {prov} as crianças estão magras, Majestade.', 'Lá em {prov} já tem gente comendo o grão da semeadura.'],
  caro: ['E o pão em {prov} está pela hora da morte.', 'Com o trigo do preço que está, qualquer moeda faz falta.', 'Em {prov}, um pão custa o que custavam dois no ano passado.'],
  soldo: ['Até os soldados de {prov} andam comprando fiado, sem soldo.', 'Os soldados da guarnição pedem pão nas portas.', 'Em {prov} dizem que a coroa esqueceu de pagar os soldados.'],
  fronteira: ['E todo mundo em {prov} olha para o outro lado {linha} antes de dormir.', 'Com {rival} do outro lado, ninguém em {prov} planta sossegado.', 'Em {prov} já tem família com a trouxa pronta, por causa de {rival}.'],
  irado: ['E digo com respeito: em {prov} já falam mal da coroa nas tavernas.', 'Não sou eu que digo, mas em {prov} o povo anda bravo com a coroa.', 'Em {prov} rasgaram o último edital da coroa na praça.'],
  farto: ['Ao menos o ano foi bom e o paiol está cheio.', 'Graças aos céus, este ano não falta pão em {prov}.', 'Em {prov} o povo anda contente, e por isso vim confiante.'],
};
