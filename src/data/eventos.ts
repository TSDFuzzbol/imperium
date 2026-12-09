// O baralho de acontecimentos (PROPOSTA de 02/12/2026, pedido do Tales: "o jogo tem q ser randomico...
// ter uma base de coisas que pode acontecer (quanto mais melhor)... dinamico, como o rimworld").
// Só dados: quem escolhe o que acontece e quando é o narrador (src/engine/systems/eventos.ts).
// Textos: {nome} quem traz a notícia, {prov} a província, {rival}/{povo}/{linha}/{tropa}/{capital} o rival da partida,
// {casa} a casa nobre da província. "o senhor" vira "a senhora" sozinho quando quem reina é rainha.
// Todos os números são PROPOSTA de calibração.
import type { Dispatch, GoodId, GroupId, Motivo, PersonId, ProvId, World } from '../engine/types';
import { EVENTOS_MEMORIA } from './eventos-memoria';
import { EVENTOS_CORTE } from './eventos-corte';
import { EVENTOS_PASSADO } from './eventos-passado';

/** O que o acontecimento faz com o mundo. Tudo é estado de verdade, que outros sistemas leem. */
export interface Efeito {
  cost?: number; // coroas que saem do cofre (a opção some se o cofre não tiver)
  gain?: number; // coroas que entram
  grain?: number; // sacas que entram (+) ou saem (-) do celeiro real
  estoque?: [GoodId, number][]; // fração somada ao estoque da província (-0,3 = perde 30%)
  povo?: number; // o que o povo da província lembra (entra no humor)
  povoLabel?: string;
  grupos?: [GroupId | 'casa', string, number][]; // 'casa' = a casa nobre da província
  moral?: number; // moral da guarnição da província
  soldados?: number; // soldados que entram (+) ou se perdem (-) na guarnição da província
  mortos?: number; // fração dos camponeses da província que morre (raro, sempre pequeno)
  rival?: number; // pressão do rival da partida (0..1)
  pessoa?: [PersonId, string, number]; // alguém do elenco lembra
  chron?: string; // linha da Crônica
  segue?: { id: string; dias: [number, number] }; // continuação: outro acontecimento, meses depois
  prep?: true; // num sinal: prepara a província e o golpe chega mais fraco
  forasteiro?: [string, number]; // o forasteiro de quem o acontecimento fala lembra (motivo com quem.fo)
  acolher?: true; // o forasteiro de quem o acontecimento fala volta para a corte
}

/** Uma resposta. Com `risco`, o resultado depende da sorte, e a chance aparece antes (regra do Tales). */
export interface Opcao extends Efeito {
  label: string;
  /** Opção "fazer as duas": de quais opções ela junta (para aparecer logo depois delas no cartão). */
  junta?: [number, number];
  risco?: { pct: number; sim: Efeito & { texto: string }; nao: Efeito & { texto: string } };
}

export type Tom = 'bom' | 'ruim' | 'misto';

export interface Evento {
  id: string;
  tom: Tom; // o narrador dosa: depois de um golpe vem calmaria ou coisa boa
  peso: number; // chance relativa de ser escolhido (cada partida embaralha um pouco)
  unico?: true; // no máximo uma vez por partida (desde 08/12/2026 vale para todos; o campo fica como marca)
  pausa?: number; // sem uso desde 08/12/2026: acontecimento visto não volta
  desde?: number; // dia mínimo da partida
  cadeia?: true; // só chega como continuação de outro
  meses?: number[]; // só nesses meses do ano (1..12)
  onde?: (w: World, prov: ProvId) => boolean; // em quais províncias pode acontecer
  quando?: (w: World) => boolean; // condição do reino inteiro
  /** Só entra no baralho quando o mundo lembra de alguma coisa (src/data/eventos-memoria.ts); devolve o porquê. */
  motivo?: (w: World, prov: ProvId) => Motivo | null;
  /** Numa continuação do passado do soberano: a faixa "Do seu passado" com o capítulo anterior (sem isto, repete a do começo). */
  porque?: string;
  nomeFixo?: string; // quem fala tem nome certo ("Rui", "Mestre Gil"), não sorteado
  outraPessoa?: true; // numa continuação, quem fala é outra pessoa
  face: Dispatch['face'];
  papel: string; // quem traz a notícia; 'Lavrador|Lavradora' = forma masculina|feminina
  genero?: 'f' | 'm'; // quando o texto já diz ("minha mulher", "Irmã"); sem isso, sorteado
  title: string;
  text: string;
  urgente?: true;
  /** Desastre anunciado: primeiro chega o sinal, com tempo para preparar; o golpe vem depois. */
  sinal?: { dias: [number, number]; title: string; text: string; options: Opcao[] };
  golpe?: Efeito & { prepText: string }; // o que o desastre faz sozinho ao chegar (bem menos se preparado)
  options: Opcao[];
}

// ---------- condições usadas por vários ----------
const setor = (s: 'agri' | 'pesca' | 'sal' | 'pasto' | 'mina' | 'mata', min = 0.3) => (_w: World, p: ProvId) => (SETORES[p][s] ?? 0) >= min;
// cópia mínima dos setores (src/data/eldoria.ts), para não puxar o arquivo inteiro aqui
const SETORES: Record<ProvId, Partial<Record<string, number>>> = {
  valtheris: { agri: 0.85, pasto: 0.1, mata: 0.05 }, altamar: { agri: 0.4, pesca: 0.3, sal: 0.15, pasto: 0.15 },
  veyra: { agri: 0.92, pasto: 0.08 }, dornhelm: { agri: 0.45, mina: 0.45, mata: 0.1 }, caldris: { agri: 0.42, pasto: 0.53, mata: 0.05 },
  merovan: { agri: 0.75, pasto: 0.15, mata: 0.1 }, rhovan: { agri: 0.7, pasto: 0.2, mata: 0.1 }, esteren: { agri: 0.4, mata: 0.5, pasto: 0.1 },
};
const so = (...ps: ProvId[]) => (_w: World, p: ProvId) => ps.includes(p);
const fronteira = (w: World, p: ProvId) => p === RIVAL_BORDER[(w.rival ?? 'karsk') as keyof typeof RIVAL_BORDER];
const RIVAL_BORDER = { karsk: 'rhovan', mordane: 'dornhelm', valedorn: 'caldris', edria: 'veyra', theryn: 'merovan' } as const;
const cofre = (n: number) => (w: World) => w.treasury.coin >= n;
const fome = (w: World, p: ProvId) => w.provinces[p].strata.camponeses.hunger >= 0.05;
const farto = (w: World, p: ProvId) => w.provinces[p].stock.grao >= w.provinces[p].demandAvg.grao * 4;
const nada = (label: string, extra: Efeito = {}): Opcao => ({ label, ...extra });

export const EVENTOS: Evento[] = [
  // ===================== BONS =====================
  {
    id: 'veio-prata', tom: 'bom', peso: 3, unico: true, desde: 60, onde: setor('mina'),
    face: 'campones', papel: 'Mineira de {prov}', genero: 'f',
    title: 'Prata nas galerias de {prov}',
    text: '"Majestade, eu bati a picareta e a pedra brilhou. {nome}, da galeria funda. Os velhos dizem que é veio de prata, e dos grossos."',
    options: [
      { label: 'A mina fica com a coroa (2.000 para abrir)', cost: 2000, grupos: [['casa', 'O soberano tomou a prata da nossa terra', -3]], chron: 'A coroa mandou escorar a galeria nova de {prov} e pôs guardas na boca da mina.', segue: { id: 'prata-rende', dias: [60, 100] } },
      { label: 'Arrendar à Liga (entram 3.500)', gain: 3500, grupos: [['liga', 'O soberano nos arrendou a prata de {prov}', 4]], povo: -1, povoLabel: 'A prata da terra foi para os banqueiros' },
      { label: 'Deixar a prata para os mineiros', povo: 5, povoLabel: 'O rei deixou a prata para quem cavou', grupos: [['casa', 'Mineiros ricos não obedecem a ninguém', -2]], chron: 'Em {prov}, os mineiros brindaram ao rei com a primeira prata. Alguns compraram botas pela primeira vez na vida.' },
    ],
  },
  {
    id: 'prata-rende', tom: 'bom', peso: 1, cadeia: true,
    face: 'tesoureiro', papel: 'Mestre da mina de {prov}', genero: 'm',
    title: 'Os primeiros lingotes de {prov}',
    text: '"Majestade, a galeria rendeu. Doze lingotes no primeiro mês, e o veio continua. A pergunta é o que fazer com a primeira leva."',
    options: [
      { label: 'Tudo para o cofre (entram 7.000)', gain: 7000, povo: -1, povoLabel: 'A prata de {prov} foi toda para Valtheris' },
      { label: 'Metade para o cofre, metade em pão para a cidade', gain: 3500, povo: 5, povoLabel: 'O rei dividiu a prata com a cidade', chron: 'Em {prov}, a coroa trocou metade da primeira prata por pão. A fila na padaria virou festa.' },
      { label: 'Cunhar uma moeda nova com o rosto do soberano', gain: 5000, grupos: [['liga', 'Moeda nova de prata boa', 3]], chron: 'Saiu da casa da moeda a primeira coroa de prata de {prov}, com o rosto do soberano. Dizem que ficou parecido.' },
    ],
  },
  {
    id: 'colheita-farta', tom: 'bom', peso: 4, meses: [8, 9, 10], onde: (w, p) => setor('agri', 0.6)(w, p) && !fome(w, p),
    face: 'campones', papel: 'Lavrador de {prov}|Lavradora de {prov}',
    title: '{prov} colhe como há anos não colhia',
    text: '"Majestade, os celeiros de {prov} não fecham a porta de tão cheios. Eu sou {nome}, e nunca vi espiga assim. O preço vai despencar."',
    golpe: { estoque: [['grao', 0.25]], prepText: '' },
    options: [
      { label: 'Comprar o excedente para o celeiro real (2.500)', cost: 2500, grain: 9000, povo: 2, povoLabel: 'O rei comprou o grão que sobrava', chron: 'As carroças de {prov} levaram o excedente para o celeiro real. Para o inverno, dizem os velhos.' },
      { label: 'Fazer uma festa da colheita (700)', cost: 700, povo: 5, povoLabel: 'O rei deu festa na colheita', grupos: [['igreja', 'O soberano agradeceu aos céus pela colheita', 2]], chron: 'Teve festa em {prov}: pão de graça, dança na praça e um porco assado que alimentou três aldeias.' },
      nada('Deixar o mercado resolver', { povo: 1, povoLabel: 'O pão ficou barato' }),
    ],
  },
  {
    id: 'feira-grande', tom: 'bom', peso: 3, pausa: 360, onde: so('merovan', 'altamar', 'valtheris', 'caldris'),
    face: 'mercador', papel: 'Mestre da feira de {prov}|Mestra da feira de {prov}',
    title: 'A feira de {prov} atrai gente de longe',
    text: '"Mercadores de cinco reinos armaram tenda em {prov}, Majestade. Tem até um homem que vende papagaio que xinga. A feira dura um mês. Quanto a coroa quer dela?"',
    options: [
      { label: 'Cobrar a taxa de tenda (entram 2.000)', gain: 2000, grupos: [['liga', 'O soberano cobrou caro na feira', -2]] },
      { label: 'Feira livre de taxas', povo: 2, povoLabel: 'A feira foi livre', grupos: [['liga', 'O soberano deixou a feira livre', 4]], estoque: [['tecido', 0.1], ['sal', 0.1]] },
      { label: 'Ir à feira em pessoa', povo: 4, povoLabel: 'O rei passeou na feira como gente comum', chron: 'O soberano andou pela feira de {prov} comendo castanha assada. Comprou um lenço e regateou o preço, para espanto de todos.' },
    ],
  },
  {
    id: 'peregrinos', tom: 'bom', peso: 3, onde: so('esteren', 'valtheris', 'veyra'),
    face: 'clerigo', papel: 'Irmã da Ordem em {prov}', genero: 'f',
    title: 'Peregrinos chegam a {prov}',
    text: '"Mil e duzentos peregrinos, Majestade, a caminho do santuário. Cantam a noite inteira e comem como cavalos. Sou a irmã {nome}. A Ordem pede que a coroa ajude."',
    options: [
      { label: 'Dar abrigo e pão (600)', cost: 600, grupos: [['igreja', 'O soberano abrigou os peregrinos', 5]], povo: 1, povoLabel: 'A cidade encheu de gente e de moeda' },
      { label: 'Cobrar pedágio dos peregrinos (entram 900)', gain: 900, grupos: [['igreja', 'O soberano cobrou pedágio de quem reza', -5]] },
      { label: 'Escoltar a procissão com a guarda', moral: 0.03, grupos: [['igreja', 'A guarda real escoltou os fiéis', 3]], chron: 'Soldados da coroa escoltaram os peregrinos até o santuário. Um sargento saiu da procissão jurando que nunca mais diria palavrão.' },
    ],
  },
  {
    id: 'navio-estrangeiro', tom: 'bom', peso: 2, pausa: 360, onde: so('altamar'),
    face: 'mercador', papel: 'Capitão estrangeiro|Capitã estrangeira',
    title: 'Um navio de velas roxas no porto',
    text: '"Viemos de além do Mar de Sal, rei de Eldoria. Trazemos pimenta, seda e um bicho de pescoço comprido que não cabe no porão. Meu nome aqui é {nome}. Queremos licença para vender."',
    options: [
      { label: 'Comprar a carga para a corte (1.500)', cost: 1500, grupos: [['casa', 'Seda estrangeira na corte', 3]], segue: { id: 'especiarias-moda', dias: [40, 80] } },
      { label: 'Licença com tarifa dobrada (entram 1.800)', gain: 1800, grupos: [['liga', 'Concorrência estrangeira, mas taxada', 1]] },
      { label: 'Mandar o navio embora', grupos: [['liga', 'O soberano protegeu os mercadores da terra', 3]], chron: 'O navio de velas roxas saiu de Altamar sem vender nada. O bicho de pescoço comprido olhou para o cais até sumir.' },
    ],
  },
  {
    id: 'especiarias-moda', tom: 'misto', peso: 1, cadeia: true,
    face: 'nobre', papel: 'Dama da corte', genero: 'f',
    title: 'A corte enlouqueceu com a pimenta',
    text: '"Majestade, depois da carga do navio roxo, todo nobre quer pimenta na sopa e seda no pescoço. Os mercadores de Altamar querem montar uma rota. Sou {nome}, e confesso que também quero."',
    options: [
      { label: 'Financiar a rota (3.000)', cost: 3000, grupos: [['liga', 'A coroa abriu uma rota nova', 5]], segue: { id: 'rota-volta', dias: [120, 200] } },
      { label: 'Proibir o luxo estrangeiro', grupos: [['casa', 'O plebeu proibiu a seda', -3]], povo: 2, povoLabel: 'O rei não gosta de luxo' },
      nada('Deixar a moda passar sozinha'),
    ],
  },
  {
    id: 'rota-volta', tom: 'bom', peso: 1, cadeia: true,
    face: 'mercador', papel: 'Armador de Altamar|Armadora de Altamar',
    title: 'A rota do Mar de Sal deu lucro',
    text: '"Voltaram os três navios, Majestade. Dois cheios, um meio afundado, mas cheio também. A parte da coroa está aqui."',
    options: [
      { label: 'Receber a parte da coroa (entram 7.500)', gain: 7500, grupos: [['liga', 'A rota da coroa deu certo', 3]], chron: 'A rota do Mar de Sal voltou com pimenta, seda e um papagaio que só fala a língua de lá.' },
      { label: 'Reinvestir tudo em mais navios', grupos: [['liga', 'O soberano aposta no mar', 6]], estoque: [['tecido', 0.2]], povo: 2, povoLabel: 'O porto tem trabalho de sobra' },
    ],
  },
  {
    id: 'desertores', tom: 'bom', peso: 2, pausa: 300, desde: 90, onde: fronteira,
    face: 'soldado', papel: 'Desertor de {rival}', genero: 'm',
    title: 'Soldados de {rival} pedem abrigo',
    text: '"Trinta homens, rei de Eldoria. Atravessamos {linha} à noite. Em {capital} não pagam soldo há meio ano. Eu sou {nome}. A gente luta, se o senhor der pão."',
    options: [
      { label: 'Aceitar na guarnição', soldados: 30, rival: 0.03, grupos: [['exercito', 'Estrangeiros nas nossas fileiras', -1]], chron: 'Trinta desertores de {rival} vestiram as cores de Eldoria em {prov}. Os sargentos ainda desconfiam.' },
      { label: 'Interrogar e mandar para longe', risco: { pct: 60, sim: { texto: 'Contaram onde {rival} guarda as provisões. A fronteira respira.', rival: -0.05 }, nao: { texto: 'Mentiram tudo. Eram espiões, e fugiram de volta.', rival: 0.02 } } },
      { label: 'Devolver a {rival} como gesto de paz', rival: -0.04, grupos: [['exercito', 'O soberano entregou homens para a forca', -2]] },
    ],
  },
  {
    id: 'heranca-sem-dono', tom: 'bom', peso: 3, pausa: 400,
    face: 'intendente', papel: 'Escrivão de {prov}', genero: 'm',
    title: 'Um mercador morreu sem herdeiros',
    text: '"O velho Abelardo, de {prov}, morreu dormindo e sem filho nenhum, Majestade. Deixou um baú. Pela lei antiga, o que não tem dono é da coroa. Eu sou {nome}, o escrivão que contou as moedas."',
    options: [
      { label: 'O baú vai para o cofre (entram 4.000)', gain: 4000, grupos: [['liga', 'A coroa avança sobre fortunas', -3]] },
      { label: 'Doar ao hospício de {prov}', povo: 4, povoLabel: 'O rei deu a herança aos doentes', grupos: [['igreja', 'A herança foi para o hospício', 4]] },
      { label: 'Procurar algum parente (200)', cost: 200, segue: { id: 'herdeiro-aparece', dias: [30, 70] } },
    ],
  },
  {
    id: 'herdeiro-aparece', tom: 'misto', peso: 1, cadeia: true,
    face: 'campones', papel: 'Sobrinha de Abelardo', genero: 'f',
    title: 'Apareceu uma herdeira',
    text: '"Majestade, eu sou {nome}, sobrinha do Abelardo. Eu vendia ovo na estrada. Disseram que o senhor mandou procurar parente. Eu nem sabia que o tio tinha baú."',
    options: [
      { label: 'Entregar a herança a ela', povo: 4, povoLabel: 'O rei procurou a herdeira e deu tudo a ela', grupos: [['liga', 'O soberano respeita a herança', 3]], chron: 'A vendedora de ovos de {prov} herdou o baú do tio. Comprou um galinheiro, uma carroça e um chapéu enorme.' },
      { label: 'Exigir prova do parentesco', risco: { pct: 50, sim: { texto: 'Ela trouxe a certidão da paróquia. Era sobrinha mesmo, e ficou grata pela seriedade.', povo: 2, povoLabel: 'O rei foi justo com a herança' }, nao: { texto: 'Não tinha prova. A herança ficou com a coroa, e a cidade falou mal.', gain: 4000, povo: -2, povoLabel: 'O rei ficou com a herança da moça' } } },
    ],
  },
  {
    id: 'gemeos-nobres', tom: 'bom', peso: 2, pausa: 360,
    face: 'nobre', papel: 'Mordomo da {casa}', genero: 'm',
    title: 'Gêmeos na {casa}',
    text: '"A senhora da {casa} deu à luz gêmeos, Majestade. Dois meninos, e já brigam pelo mesmo peito. A casa espera saber se o soberano mandará lembrança."',
    options: [
      { label: 'Mandar um presente de ouro (500)', cost: 500, grupos: [['casa', 'O soberano honrou nossos herdeiros', 6]] },
      { label: 'Ser padrinho de um dos meninos', grupos: [['casa', 'O soberano é padrinho de um herdeiro nosso', 8], ['igreja', 'Um batizado com o soberano', 1]], chron: 'O soberano segurou um dos gêmeos da {casa} na pia do batismo. O outro chorou de inveja.' },
      nada('Mandar só os cumprimentos de praxe', { grupos: [['casa', 'O soberano mal notou nossos herdeiros', -2]] }),
    ],
  },
  {
    id: 'prodigio', tom: 'bom', peso: 2, unico: true, desde: 30,
    face: 'campones', papel: 'Mãe de {prov}', genero: 'f',
    title: 'Uma menina que conta mais rápido que o tesoureiro',
    text: '"Majestade, minha filha tem nove anos e faz conta de cabeça que o cobrador de impostos não acompanha. Eu sou {nome}. O padre diz que é dom. O vizinho diz que é coisa ruim."',
    options: [
      { label: 'Levar a menina para estudar na corte (300)', cost: 300, povo: 3, povoLabel: 'O rei deu estudo a uma filha de camponês', segue: { id: 'prodigio-cresce', dias: [300, 420] } },
      { label: 'Dar uma bolsa à família (150)', cost: 150, povo: 2, povoLabel: 'O rei ajudou uma família de {prov}' },
      nada('Dizer que é só uma menina esperta'),
    ],
  },
  {
    id: 'prodigio-cresce', tom: 'bom', peso: 1, cadeia: true,
    face: 'intendente', papel: 'A menina prodígio, já crescida', genero: 'f',
    title: 'A menina de {prov} achou um erro nas contas',
    text: '"Majestade, lembra de mim? A menina de {prov}. Estudei os livros do tesouro. Tem um erro que se repete há vinte anos, e alguém ganha com ele."',
    options: [
      { label: 'Mandar corrigir as contas', gain: 5000, grupos: [['liga', 'Alguém da Liga perdeu uma mina de ouro', -2]], pessoa: ['otaviano', 'Uma menina achou erro nas contas dele', -3], chron: 'A menina de {prov} achou um erro de vinte anos nos livros do tesouro. O cofre ganhou 5.000 coroas, e alguém perdeu o sono.' },
      { label: 'Fazer dela escrivã do tesouro', gain: 2500, povo: 3, povoLabel: 'Uma filha do povo é escrivã do rei', pessoa: ['otaviano', 'Você pôs uma menina para vigiar as contas dele', -5] },
    ],
  },
  {
    id: 'pintor', tom: 'bom', peso: 2, pausa: 500, desde: 45,
    face: 'mercador', papel: 'Pintor viajante|Pintora viajante',
    title: 'Um pintor quer o retrato real',
    text: '"Pintei duques, bispos e um cachorro de raça muito importante, Majestade. Sou {nome}. Quero pintar o soberano novo de Eldoria, do jeito que for: no trono, a cavalo ou com as roupas de criado de antes."',
    options: [
      { label: 'No trono, com a coroa (800)', cost: 800, grupos: [['casa', 'O retrato dá ares de rei de verdade', 3]], chron: 'O retrato do soberano no trono foi pendurado no salão. A coroa saiu um pouco maior do que é.' },
      { label: 'Com as roupas do ofício antigo (300)', cost: 300, povo: 4, povoLabel: 'O rei se deixou pintar como um de nós', grupos: [['casa', 'Um rei pintado como criado', -2]], chron: 'O retrato do soberano com as roupas do ofício antigo foi copiado em gravuras. Vende muito nas feiras.' },
      nada('Dispensar o pintor'),
    ],
  },
  {
    id: 'chuva-certa', tom: 'bom', peso: 2, meses: [4, 5, 6], onde: setor('agri', 0.5),
    face: 'clerigo', papel: 'Padre de {prov}', genero: 'm',
    title: 'Chuva mansa em {prov}',
    text: '"Choveu três noites seguidas em {prov}, Majestade, sem granizo e sem enchente. O povo diz que é sinal de que o céu gosta do rei novo. Eu sou o padre {nome} e não vou desmentir."',
    golpe: { estoque: [['grao', 0.08]], prepText: '' },
    options: [
      { label: 'Mandar rezar uma missa de graças (200)', cost: 200, grupos: [['igreja', 'O soberano agradeceu a chuva', 3]], povo: 2, povoLabel: 'O céu gosta do rei' },
      nada('Agradecer e seguir o trabalho', { povo: 1, povoLabel: 'Ano de chuva boa' }),
    ],
  },
  {
    id: 'cavalo-premio', tom: 'bom', peso: 2, pausa: 400, onde: setor('pasto', 0.15),
    face: 'campones', papel: 'Criador de cavalos de {prov}|Criadora de cavalos de {prov}',
    title: 'O potro mais rápido de Eldoria',
    text: '"Majestade, nasceu na minha baia um potro preto que corre mais que o vento de março. {nome}, de {prov}. Os Rhovar já ofereceram ouro, mas eu queria que fosse do rei."',
    options: [
      { label: 'Comprar o potro para a guarda (400)', cost: 400, moral: 0.04, grupos: [['exercito', 'Cavalo de rei para a guarda', 2]] },
      { label: 'Recusar e deixar vender aos Rhovar', grupos: [['casa:rhovar', 'Compramos o potro mais rápido do reino', 2]], gain: 0 },
      { label: 'Dar ao criador um título de mestre', povo: 3, povoLabel: 'Um criador da terra virou mestre do rei', chron: 'O criador de {prov} ganhou o título de mestre dos cavalos do rei. Bordou na camisa.' },
    ],
  },

  // ===================== RUINS (quase todos avisam antes) =====================
  {
    id: 'gafanhotos', tom: 'ruim', peso: 3, pausa: 500, meses: [5, 6, 7, 8], onde: setor('agri', 0.6),
    face: 'campones', papel: 'Lavrador de {prov}|Lavradora de {prov}',
    title: 'Os gafanhotos desceram em {prov}',
    text: '"Comeram tudo, Majestade. Folha, espiga, até o chapéu do espantalho. Eu sou {nome}. O que fazemos agora?"',
    sinal: {
      dias: [18, 30], title: 'Uma nuvem escura ao sul de {prov}',
      text: '"Majestade, os pastores viram uma nuvem que zumbe ao sul de {prov}. Os velhos dizem que é gafanhoto, e que em três ou quatro semanas chega aos trigais. Sou {nome}. Dá tempo de fazer alguma coisa."',
      options: [
        { label: 'Queimar faixas de mato e colher o que der (900)', cost: 900, prep: true, povo: 2, povoLabel: 'O rei ouviu o aviso dos gafanhotos', chron: 'Em {prov}, os lavradores colheram o trigo verde e queimaram faixas de mato à espera dos gafanhotos.' },
        { label: 'Pedir à Ordem que reze pelos campos', grupos: [['igreja', 'O soberano pediu orações pelos campos', 3]] },
        nada('Esperar para ver se a nuvem vem mesmo'),
      ],
    },
    golpe: { estoque: [['grao', -0.35]], povo: -3, povoLabel: 'Os gafanhotos comeram a colheita', prepText: 'Graças ao trigo colhido cedo, o estrago foi menor.' },
    options: [
      { label: 'Mandar grão do celeiro real (5.000 sacas)', grain: -5000, estoque: [['grao', 0.12]], povo: 5, povoLabel: 'O rei mandou grão depois dos gafanhotos' },
      { label: 'Isentar a aldeia do dízimo da coroa (perde 1.500)', cost: 1500, povo: 3, povoLabel: 'O rei perdoou o imposto depois da praga' },
      nada('Dizer que a terra se recupera', { povo: -2, povoLabel: 'O rei não mandou nada depois da praga' }),
    ],
  },
  {
    id: 'incendio', tom: 'ruim', peso: 3, pausa: 360, onde: so('altamar', 'valtheris', 'merovan'),
    face: 'soldado', papel: 'Capitão dos bombeiros de {prov}|Capitã dos bombeiros de {prov}',
    title: 'Fogo nos armazéns de {prov}',
    text: '"Queimou a rua dos armazéns inteira, Majestade. Tecido, madeira, sal. Ninguém morreu, graças a uma corrente de baldes que foi até o rio. Sou {nome}. O povo quer saber quem pôs fogo."',
    urgente: true,
    golpe: { estoque: [['tecido', -0.3], ['madeira', -0.3], ['sal', -0.15]], povo: -2, povoLabel: 'O fogo levou o trabalho de muita gente', prepText: '' },
    options: [
      { label: 'Reconstruir com dinheiro da coroa (3.000)', cost: 3000, povo: 5, povoLabel: 'O rei reconstruiu os armazéns', grupos: [['liga', 'A coroa reconstruiu os armazéns', 3]] },
      { label: 'Investigar quem pôs o fogo', risco: { pct: 55, sim: { texto: 'Foi um comerciante endividado, para não pagar o que devia. Foi preso, e os bens dele cobriram parte do prejuízo.', gain: 1500, povo: 3, povoLabel: 'O rei achou o incendiário' }, nao: { texto: 'Ninguém achou nada. O boato é que foi gente do palácio.', povo: -2, povoLabel: 'O incêndio ficou sem culpado' } } },
      nada('Os donos dos armazéns que se virem', { grupos: [['liga', 'A coroa nos deixou nas cinzas', -4]] }),
    ],
  },
  {
    id: 'peste-gado', tom: 'ruim', peso: 3, pausa: 500, onde: setor('pasto', 0.15),
    face: 'campones', papel: 'Pastor de {prov}|Pastora de {prov}',
    title: 'A tosse do gado se espalhou em {prov}',
    text: '"Majestade, as ovelhas caem uma atrás da outra. Sou {nome}, e cuido de ovelha desde criança. Nunca vi assim. A lã deste ano foi junto."',
    sinal: {
      dias: [15, 25], title: 'Gado tossindo em {prov}',
      text: '"Majestade, três rebanhos de {prov} estão tossindo. Se for a tosse ruim, pega tudo em duas semanas. Sou {nome}. Tem quem diga para abater os doentes já."',
      options: [
        { label: 'Pagar o abate dos doentes (700)', cost: 700, prep: true, povo: 1, povoLabel: 'O rei pagou pelo gado abatido' },
        { label: 'Mandar o físico real olhar os rebanhos (300)', cost: 300, risco: { pct: 50, sim: { texto: 'O físico separou os doentes a tempo. A peste vai pegar menos.', prep: true }, nao: { texto: 'O físico não entende de ovelha. Voltou com lama até o joelho e sem resposta.' } } },
        nada('Pode ser só um resfriado'),
      ],
    },
    golpe: { estoque: [['la', -0.35]], povo: -3, povoLabel: 'A peste levou o gado', prepText: 'Com os doentes abatidos cedo, metade dos rebanhos escapou.' },
    options: [
      { label: 'Comprar ovelhas novas para os pastores (1.800)', cost: 1800, povo: 5, povoLabel: 'O rei deu ovelhas novas aos pastores' },
      { label: 'Emprestar sem juros aos pastores (800)', cost: 800, povo: 3, povoLabel: 'O rei emprestou sem juros', segue: { id: 'pastores-pagam', dias: [200, 300] } },
      nada('É a vida do campo', { povo: -2, povoLabel: 'O rei não ajudou os pastores' }),
    ],
  },
  {
    id: 'pastores-pagam', tom: 'bom', peso: 1, cadeia: true,
    face: 'campones', papel: 'Pastor de {prov}', genero: 'm',
    title: 'Os pastores de {prov} vieram pagar',
    text: '"Majestade, os rebanhos voltaram, e a gente prometeu. Está aqui o empréstimo, moeda por moeda. E uma manta de lã, que a minha mulher teceu para o senhor."',
    options: [
      { label: 'Receber o pagamento (entram 900)', gain: 900, povo: 2, povoLabel: 'O rei confiou nos pastores, e eles pagaram' },
      { label: 'Perdoar a dívida e aceitar só a manta', povo: 6, povoLabel: 'O rei perdoou a dívida dos pastores', chron: 'O soberano perdoou o empréstimo dos pastores de {prov} e ficou com a manta. Usa no inverno, dizem os criados.' },
    ],
  },
  {
    id: 'febre', tom: 'ruim', peso: 2, pausa: 600, desde: 120,
    face: 'clerigo', papel: 'Irmã enfermeira de {prov}', genero: 'f',
    title: 'Febre dos pântanos em {prov}',
    text: '"A febre pegou os bairros baixos de {prov}, Majestade. Já enterramos gente. Sou a irmã {nome}. Precisamos de mãos, de lençol limpo e de alguém que mande."',
    urgente: true,
    sinal: {
      dias: [12, 20], title: 'Mosquito demais em {prov}',
      text: '"Majestade, o verão foi úmido e os pântanos de {prov} estão fervendo de mosquito. Em ano assim vem febre. Sou a irmã {nome}. Se drenarmos as valas agora, salvamos gente."',
      options: [
        { label: 'Drenar as valas (1.200)', cost: 1200, prep: true, povo: 2, povoLabel: 'O rei drenou as valas antes da febre' },
        { label: 'Distribuir mosquiteiro aos pobres (500)', cost: 500, risco: { pct: 60, sim: { texto: 'Os mosquiteiros chegaram a tempo. A febre vai pegar menos gente.', prep: true }, nao: { texto: 'Os mosquiteiros viraram rede de pesca no mercado.' } } },
        nada('Febre de verão sempre houve'),
      ],
    },
    golpe: { mortos: 0.0025, povo: -4, povoLabel: 'A febre levou gente', prepText: 'Com as valas drenadas, a febre ficou nos bairros mais baixos.' },
    options: [
      { label: 'Mandar os físicos da corte (1.500)', cost: 1500, povo: 5, povoLabel: 'O rei mandou os físicos dele', grupos: [['casa:vaelmont', 'Os físicos da corte foram cuidar de pobres', -2]] },
      { label: 'Fechar a cidade em quarentena', povo: -2, povoLabel: 'O rei fechou a cidade', grupos: [['liga', 'A quarentena parou o comércio', -4]], estoque: [['grao', -0.05]], chron: 'Ninguém entrou nem saiu de {prov} por um mês. A febre parou na muralha, e o comércio também.' },
      { label: 'Deixar a Ordem cuidar (400)', cost: 400, grupos: [['igreja', 'O soberano confiou a febre à Ordem', 4]], povo: 1, povoLabel: 'As irmãs cuidaram dos doentes' },
    ],
  },
  {
    id: 'lobo', tom: 'ruim', peso: 3, pausa: 400, onde: setor('mata', 0.1),
    face: 'campones', papel: 'Caçador de {prov}|Caçadora de {prov}',
    title: 'Uma fera nas matas de {prov}',
    text: '"É lobo, Majestade, mas do tamanho de um bezerro. Já levou dezoito ovelhas e um menino quase. Ninguém sai depois do sino. Sou {nome}, e cacei a vida inteira. Esse eu não pego sozinho."',
    options: [
      { label: 'Caçada real, com a guarda', risco: { pct: 65, sim: { texto: 'A guarda encurralou a fera num barranco. A pele está pendurada na praça.', povo: 5, povoLabel: 'O rei matou a fera', moral: 0.04 }, nao: { texto: 'A fera escapou e feriu dois soldados. Voltou a aparecer na semana seguinte.', povo: -1, povoLabel: 'Nem a guarda do rei pegou a fera', moral: -0.04, soldados: -2 } } },
      { label: 'Pôr uma recompensa pela cabeça (400)', cost: 400, povo: 3, povoLabel: 'O rei pôs prêmio pela fera', chron: 'Três irmãos lenhadores de {prov} levaram a cabeça da fera e o prêmio do rei. Contam a história até hoje, cada vez maior.' },
      nada('Os caçadores da terra que resolvam', { povo: -2, povoLabel: 'O rei não ligou para a fera', estoque: [['la', -0.05]] }),
    ],
  },
  {
    id: 'bandidos', tom: 'ruim', peso: 3, pausa: 300, onde: so('merovan', 'caldris', 'esteren', 'veyra', 'dornhelm'),
    face: 'mercador', papel: 'Carroceiro de {prov}|Carroceira de {prov}',
    title: 'Bandidos nas estradas de {prov}',
    text: '"Majestade, levaram minha carroça, meu burro e minhas botas. Sou {nome}. São uns vinte, e o chefe usa um chapéu de pena roubado de um bispo. Ninguém viaja mais sem escolta."',
    options: [
      { label: 'Mandar a guarnição limpar a estrada', moral: -0.03, povo: 3, povoLabel: 'O rei mandou limpar as estradas', grupos: [['liga', 'As estradas voltaram a ser seguras', 3]] },
      { label: 'Pagar escolta para as caravanas (1.000)', cost: 1000, grupos: [['liga', 'A coroa paga a escolta das caravanas', 4]] },
      nada('Bandido sempre houve', { grupos: [['liga', 'O soberano largou as estradas', -3]], povo: -2, povoLabel: 'As estradas ficaram sem lei', segue: { id: 'bandido-lenda', dias: [60, 120] } }),
    ],
  },
  {
    id: 'bandido-lenda', tom: 'misto', peso: 1, cadeia: true,
    face: 'espiao', papel: 'O chefe dos bandidos', genero: 'm',
    title: 'O Chapéu de Pena pede audiência',
    text: '"Ninguém me caçou, então eu vim. Dizem que roubo dos ricos. Na verdade, roubo de quem passa. Mas o povo me adora. Proponho um trato, Majestade: perdão para os meus vinte, e a gente vira guarda da estrada."',
    options: [
      { label: 'Aceitar o trato', soldados: 20, povo: 3, povoLabel: 'O rei perdoou o Chapéu de Pena', grupos: [['exercito', 'Bandidos de farda', -3], ['liga', 'O ladrão virou guarda', -2]], chron: 'O Chapéu de Pena e seus vinte homens juraram servir à coroa. Na estrada de {prov}, agora quem cobra pedágio é ele, mas em nome do rei.' },
      { label: 'Prender ali mesmo', risco: { pct: 70, sim: { texto: 'A guarda fechou as portas. O Chapéu de Pena está na torre, e o chapéu, num museu.', grupos: [['liga', 'O bandido foi preso', 4]], povo: -1, povoLabel: 'Prenderam o Chapéu de Pena' }, nao: { texto: 'Ele pulou a janela e sumiu. Agora é lenda, e zomba do rei nas tavernas.', povo: -2, povoLabel: 'O Chapéu de Pena enganou o rei' } } },
      { label: 'Mandar embora com um aviso', grupos: [['liga', 'O soberano deixou o bandido sair', -3]] },
    ],
  },
  {
    id: 'enchente', tom: 'ruim', peso: 2, pausa: 500, meses: [1, 2, 3, 11, 12], onde: so('veyra', 'caldris', 'merovan'),
    face: 'intendente', papel: 'Mestre das águas de {prov}|Mestra das águas de {prov}',
    title: 'O rio saiu do leito em {prov}',
    text: '"A água entrou nas casas até a altura da janela, Majestade. Perdemos sementes, celeiros e uma ponte. Sou {nome}. O povo está nos telhados."',
    urgente: true,
    sinal: {
      dias: [10, 20], title: 'O rio está subindo em {prov}',
      text: '"Majestade, o rio sobe um palmo por dia em {prov}, e as neves da serra ainda nem derreteram. Sou {nome}, e conheço este rio. Se reforçarmos os diques agora, segura."',
      options: [
        { label: 'Reforçar os diques (1.500)', cost: 1500, prep: true, povo: 2, povoLabel: 'O rei reforçou os diques' },
        { label: 'Tirar o grão dos celeiros baixos', prep: true, estoque: [['grao', -0.03]] },
        nada('Esse rio sempre sobe e desce'),
      ],
    },
    golpe: { estoque: [['grao', -0.2]], povo: -3, povoLabel: 'A enchente levou casas e grão', prepText: 'Os diques seguraram o pior.' },
    options: [
      { label: 'Abrigo e comida para os desabrigados (1.200)', cost: 1200, povo: 5, povoLabel: 'O rei abrigou quem perdeu a casa' },
      { label: 'Mandar soldados ajudar', moral: -0.02, povo: 4, povoLabel: 'Os soldados do rei tiraram gente da água', grupos: [['exercito', 'Soldado não é barqueiro', -1]] },
      nada('A água baixa sozinha', { povo: -3, povoLabel: 'O rei deixou o povo nos telhados' }),
    ],
  },
  {
    id: 'desabamento', tom: 'ruim', peso: 2, pausa: 500, onde: setor('mina'),
    face: 'campones', papel: 'Mineiro de {prov}|Mineira de {prov}',
    title: 'Desabou uma galeria em {prov}',
    text: '"A galeria do Corvo desceu, Majestade. Onze homens lá embaixo. Tiramos oito. Sou {nome}. Os outros três a gente ainda ouve batendo na pedra."',
    urgente: true,
    golpe: { estoque: [['ferro', -0.2]], prepText: '' },
    options: [
      { label: 'Mandar engenheiros e escoras (900)', cost: 900, risco: { pct: 70, sim: { texto: 'Tiraram os três vivos, cobertos de pó e pedindo cerveja.', povo: 6, povoLabel: 'O rei salvou os mineiros' }, nao: { texto: 'Chegaram tarde. O rei pagou o enterro dos três.', povo: 2, povoLabel: 'O rei tentou salvar os mineiros' } } },
      { label: 'Pensão para as famílias (600)', cost: 600, povo: 3, povoLabel: 'O rei deu pensão às viúvas da mina' },
      nada('Reabrir a mina logo, o ferro não pode parar', { povo: -4, povoLabel: 'O rei mandou voltar à mina sem escora', estoque: [['ferro', 0.15]] }),
    ],
  },
  {
    id: 'espiao', tom: 'ruim', peso: 2, pausa: 360, desde: 120,
    face: 'espiao', papel: 'Capitã da guarda do palácio', genero: 'f',
    title: 'Um espião de {rival} no palácio',
    text: '"Pegamos o novo copeiro copiando cartas do Conselho, Majestade. Ele fala com sotaque de {capital} quando bebe. Sou {nome}. O que fazemos com ele?"',
    options: [
      { label: 'Enforcar na praça', rival: 0.05, povo: 2, povoLabel: 'O rei enforcou um espião', grupos: [['exercito', 'O soberano não perdoa espiões', 3]] },
      { label: 'Trocar por prisioneiros nossos em {rival}', rival: -0.03, moral: 0.03, chron: 'O espião de {rival} foi trocado na ponte por quatro soldados de Eldoria. Os quatro voltaram magros e cantando.' },
      { label: 'Virar o espião contra {rival}', risco: { pct: 50, sim: { texto: 'O copeiro agora manda cartas falsas para {capital}. {rival} anda confuso.', rival: -0.07 }, nao: { texto: 'Era agente duplo de verdade. Fugiu com uma cópia das contas da coroa.', rival: 0.04, cost: 0 } } },
    ],
  },
  {
    id: 'falsificador', tom: 'ruim', peso: 2, pausa: 500, desde: 60,
    face: 'tesoureiro', papel: 'Cambista de {prov}',
    title: 'Coroas falsas no mercado',
    text: '"Majestade, mordi esta moeda e ela entortou. É chumbo pintado. Tem saco disso circulando em {prov}. Sou {nome}, cambista há trinta anos. O povo já desconfia de toda moeda."',
    options: [
      { label: 'Caçar o falsificador (600)', cost: 600, risco: { pct: 60, sim: { texto: 'Acharam a oficina num porão, com o molde e três sacos de moedas. O dono vai cunhar pedra na pedreira.', gain: 800, grupos: [['liga', 'A moeda voltou a ser confiável', 4]] }, nao: { texto: 'O falsificador mudou de cidade. As moedas falsas continuam.', grupos: [['liga', 'A moeda do rei não vale o que diz', -3]] } } },
      { label: 'Recunhar a moeda com marca nova (2.500)', cost: 2500, grupos: [['liga', 'Moeda nova, difícil de falsificar', 5]] },
      nada('Moeda falsa sempre houve', { grupos: [['liga', 'O soberano não protege a moeda', -4]], povo: -1, povoLabel: 'Ninguém confia na moeda' }),
    ],
  },
  {
    id: 'inverno-duro', tom: 'ruim', peso: 3, pausa: 300, meses: [12, 1, 2], onde: so('rhovan', 'dornhelm', 'esteren', 'caldris'),
    face: 'campones', papel: 'Lenhador de {prov}|Lenhadora de {prov}',
    title: 'O inverno mais frio em vinte anos',
    text: '"O rio congelou tão fundo que passa carroça por cima, Majestade. A lenha acabou, e os velhos não acordam de manhã. Sou {nome}. O bosque do rei está ali, cheio de árvore caída."',
    golpe: { estoque: [['madeira', -0.25]], mortos: 0.0008, povo: -2, povoLabel: 'O frio levou gente', prepText: '' },
    options: [
      { label: 'Abrir o bosque real para lenha', povo: 5, povoLabel: 'O rei abriu o bosque para o povo', grupos: [['casa', 'O plebeu deu nosso bosque aos camponeses', -3]] },
      { label: 'Distribuir grão do celeiro (3.000 sacas)', grain: -3000, estoque: [['grao', 0.06]], povo: 4, povoLabel: 'O rei mandou grão no inverno' },
      nada('Inverno passa', { povo: -3, povoLabel: 'O rei deixou o povo no frio' }),
    ],
  },
  {
    id: 'tempestade', tom: 'ruim', peso: 2, pausa: 400, onde: so('altamar'),
    face: 'campones', papel: 'Remendeira de redes', genero: 'f',
    title: 'A tempestade engoliu barcos de Altamar',
    text: '"Nove barcos não voltaram, Majestade. Meu marido estava num. Sou {nome}. Os outros barcos têm medo de sair, e sem peixe não tem jantar no porto."',
    golpe: { estoque: [['sal', -0.1]], povo: -2, povoLabel: 'O mar levou os pescadores', prepText: '' },
    options: [
      { label: 'Pensão para as viúvas (700)', cost: 700, povo: 5, povoLabel: 'O rei deu pensão às viúvas do mar' },
      { label: 'Construir um farol novo (2.500)', cost: 2500, povo: 3, povoLabel: 'O rei mandou erguer um farol', grupos: [['liga', 'Farol novo, navios seguros', 4]], chron: 'Começou a obra do farol novo de Altamar. A remendeira {nome} pediu que tivesse o nome do marido. A coroa deixou.' },
      nada('O mar dá e o mar tira', { povo: -2, povoLabel: 'O rei não ligou para os afogados' }),
    ],
  },
  {
    id: 'ponte', tom: 'ruim', peso: 2, pausa: 500, onde: so('merovan', 'caldris', 'veyra', 'valtheris'),
    face: 'mercador', papel: 'Mestre carroceiro de {prov}|Mestra carroceira de {prov}',
    title: 'Caiu a ponte grande de {prov}',
    text: '"A ponte de pedra do avô do Teodoro caiu, Majestade. De madrugada, graças aos céus. As carroças agora dão três dias de volta. Sou {nome}. O preço de tudo já subiu."',
    golpe: { estoque: [['grao', -0.06], ['tecido', -0.08]], prepText: '' },
    options: [
      { label: 'Reconstruir em pedra (3.000)', cost: 3000, povo: 4, povoLabel: 'O rei reconstruiu a ponte', grupos: [['liga', 'A ponte voltou', 4]] },
      { label: 'Ponte de madeira, provisória (900)', cost: 900, risco: { pct: 75, sim: { texto: 'A ponte de madeira aguentou. Range, mas aguenta.', grupos: [['liga', 'Pelo menos tem ponte', 2]] }, nao: { texto: 'A ponte de madeira caiu com a primeira carroça de ferro. Ninguém morreu, mas todos riram.', povo: -2, povoLabel: 'A ponte do rei caiu de novo' } } },
      { label: 'Cobrar a obra da {casa}', grupos: [['casa', 'O soberano nos mandou pagar a ponte', -5]], povo: 2, povoLabel: 'O rei fez os nobres pagarem a ponte' },
    ],
  },

  // ===================== MISTOS (escolha difícil, nem bom nem ruim) =====================
  {
    id: 'cometa', tom: 'misto', peso: 2, unico: true, desde: 40,
    face: 'clerigo', papel: 'Astrônomo da Ordem', genero: 'm',
    title: 'Um cometa cruza o céu de Eldoria',
    text: '"Majestade, a estrela de cauda aparece toda noite, e cada um diz uma coisa. A Ordem diz que é bênção. As tavernas dizem que é fim de reinado. Eu sou o irmão {nome} e só sei que é bonito."',
    options: [
      { label: 'Proclamar que é sinal de bom reinado', grupos: [['igreja', 'O soberano leu bem o céu', 3]], povo: 3, povoLabel: 'O cometa anuncia um bom rei' },
      { label: 'Pagar o astrônomo para estudar o cometa (400)', cost: 400, segue: { id: 'astronomo', dias: [50, 90] } },
      nada('Não dizer nada', { povo: -1, povoLabel: 'O rei ficou calado diante do cometa' }),
    ],
  },
  {
    id: 'astronomo', tom: 'bom', peso: 1, cadeia: true,
    face: 'clerigo', papel: 'Astrônomo da Ordem', genero: 'm',
    title: 'O astrônomo fez as contas',
    text: '"Majestade, o cometa volta a cada setenta e seis anos. Achei nos livros: na última vez, o povo achou que era o fim do mundo e queimou um celeiro. Desta vez eu posso explicar na praça, se o senhor quiser."',
    options: [
      { label: 'Explicar na praça, com o selo do rei', povo: 2, povoLabel: 'O rei explicou o cometa', grupos: [['igreja', 'Um irmão da Ordem ensinou o povo', 2]], chron: 'O irmão astrônomo explicou o cometa na praça de Valtheris, com uma laranja e uma vela. O povo aplaudiu sem entender muito.' },
      { label: 'Guardar a descoberta na biblioteca real', grupos: [['casa:vaelmont', 'O soberano coleciona saber', 1]] },
    ],
  },
  {
    id: 'embaixada', tom: 'misto', peso: 2, pausa: 500, desde: 90,
    face: 'nobre', papel: 'Embaixadora de Aurel', genero: 'f',
    title: 'Aurel propõe um tratado de comércio',
    text: '"Rei de Eldoria, Aurel compra lã e vende vinho. Propomos tarifa baixa dos dois lados por dez anos. {rival} não vai gostar, mas {rival} não gosta de nada. Sou {nome}, e trouxe o vinho para a prova."',
    options: [
      { label: 'Assinar o tratado', estoque: [['la', -0.08]], gain: 1500, grupos: [['liga', 'Tratado com Aurel', 5]], rival: 0.02 },
      { label: 'Assinar só se Aurel ajudar contra {rival}', risco: { pct: 40, sim: { texto: 'Aurel aceitou. Navios de Aurel vão aparecer na costa de {rival} de vez em quando.', rival: -0.06, grupos: [['liga', 'Tratado com Aurel', 3]] }, nao: { texto: 'A embaixadora riu, terminou o vinho e foi embora.', grupos: [['liga', 'Perdemos o tratado com Aurel', -2]] } } },
      { label: 'Recusar com cortesia', grupos: [['casa:caldran', 'A lã de Caldris continua cara', 2]] },
    ],
  },
  {
    id: 'pregador', tom: 'misto', peso: 2, pausa: 400, desde: 60,
    face: 'clerigo', papel: 'Pregador descalço', genero: 'm',
    title: 'Um pregador descalço enche as praças de {prov}',
    text: '"A Ordem engorda e o povo emagrece! Sou {nome}, não tenho sapato e não preciso. Vim dizer ao rei o que digo na praça: que a fé não se vende."',
    options: [
      { label: 'Prender por heresia', grupos: [['igreja', 'O soberano calou o herege', 5]], povo: -3, povoLabel: 'O rei prendeu quem falava pelo povo' },
      { label: 'Deixar pregar', grupos: [['igreja', 'O soberano deixa o herege falar', -5]], povo: 3, povoLabel: 'O rei deixou o pregador falar' },
      { label: 'Chamar a Madre para um debate público', risco: { pct: 50, sim: { texto: 'A Madre respondeu com tanta calma que o pregador acabou rindo junto com a praça. Saíram os dois tomando caldo.', grupos: [['igreja', 'A Madre venceu o debate', 3]], povo: 2, povoLabel: 'Foi bonito o debate na praça' }, nao: { texto: 'O pregador ganhou a praça. A Madre saiu vaiada.', grupos: [['igreja', 'O soberano expôs a Ordem ao ridículo', -4]], pessoa: ['clemencia', 'Você a jogou num debate com um herege', -4] } } },
    ],
  },
  {
    id: 'bruxa', tom: 'misto', peso: 2, pausa: 400,
    face: 'campones', papel: 'Curandeira de {prov}', genero: 'f',
    title: 'Uma aldeia de {prov} acusa a curandeira de bruxa',
    text: '"Eles dizem que eu seco a vaca do vizinho, Majestade. Eu só faço chá de casca. Sou {nome}. Querem me pôr na fogueira domingo."',
    urgente: true,
    options: [
      { label: 'Julgamento justo diante do juiz do rei', grupos: [['igreja', 'O soberano tirou um caso de fé da Ordem', -2]], povo: 1, povoLabel: 'O rei mandou julgar com prova', chron: 'O juiz do rei ouviu a aldeia inteira. A única prova era uma vaca seca, que estava prenha. A curandeira voltou para casa.' },
      { label: 'Entregar à Ordem', grupos: [['igreja', 'O soberano respeita a Ordem', 3]], povo: -1, povoLabel: 'O rei lavou as mãos' },
      { label: 'Trazer a curandeira para a corte', povo: -1, povoLabel: 'O rei protegeu a bruxa', grupos: [['igreja', 'Uma bruxa no palácio', -3]], segue: { id: 'curandeira', dias: [90, 180] } },
    ],
  },
  {
    id: 'curandeira', tom: 'bom', peso: 1, cadeia: true,
    face: 'campones', papel: 'A curandeira da corte', genero: 'f',
    title: 'A curandeira tem um chá para a febre',
    text: '"Majestade, o senhor me tirou da fogueira, e eu não esqueci. Meu chá de casca de salgueiro baixa a febre das crianças. Os físicos riem. Deixe eu mostrar."',
    options: [
      { label: 'Deixar ela tratar o hospício de Valtheris', risco: { pct: 70, sim: { texto: 'A febre das crianças baixou em dois dias. Os físicos pararam de rir e pediram a receita.', povo: 5, povoLabel: 'A curandeira do rei cura as crianças' }, nao: { texto: 'O chá não fez nada, e as freiras reclamaram do cheiro.', grupos: [['igreja', 'Bruxaria no hospício', -2]] } } },
      { label: 'Agradecer e deixar ela voltar para a aldeia', povo: 2, povoLabel: 'A curandeira voltou para casa em paz' },
    ],
  },
  {
    id: 'ruina', tom: 'misto', peso: 2, unico: true, desde: 50, onde: so('esteren', 'dornhelm', 'caldris', 'rhovan'),
    face: 'campones', papel: 'Pastor de {prov}|Pastora de {prov}',
    title: 'Uma porta de pedra no morro de {prov}',
    text: '"A chuva lavou o morro e apareceu uma porta, Majestade. Pedra lisa, com letras que ninguém lê. Sou {nome}. Minhas cabras não chegam perto, e cabra chega perto de tudo."',
    options: [
      { label: 'Mandar estudiosos abrir com cuidado (700)', cost: 700, segue: { id: 'ruina-dentro', dias: [45, 90] } },
      { label: 'Selar a porta, como a Ordem pede', grupos: [['igreja', 'O soberano respeitou o que é antigo', 3]] },
      { label: 'Arrombar e ver o que tem (precisa de soldados)', risco: { pct: 50, sim: { texto: 'Lá dentro havia um tesouro de moedas antigas, de antes de Eldoria ter nome.', gain: 4500, grupos: [['igreja', 'O soberano saqueou um túmulo', -3]] }, nao: { texto: 'O teto desceu. Dois soldados se feriram, e a porta está perdida sob o morro.', soldados: -2, moral: -0.03, grupos: [['igreja', 'O soberano profanou o que é antigo', -3]] } } },
    ],
  },
  {
    id: 'ruina-dentro', tom: 'bom', peso: 1, cadeia: true,
    face: 'intendente', papel: 'Estudioso da biblioteca real|Estudiosa da biblioteca real',
    title: 'O que havia atrás da porta de pedra',
    text: '"Majestade, era uma biblioteca, de gente que viveu aqui antes de Eldoria. Mapas das minas, receitas de colheita, e um livro inteiro sobre um rei que também foi criado antes de ser rei."',
    options: [
      { label: 'Usar os mapas das minas', estoque: [['ferro', 0.3]], gain: 2000, chron: 'Os mapas antigos de {prov} mostravam veios de ferro esquecidos. A coroa mandou cavar.' },
      { label: 'Copiar o livro do rei criado e espalhar', povo: 4, povoLabel: 'Já houve um rei como este', grupos: [['casa', 'Histórias para dar razão ao plebeu', -2]], chron: 'O livro antigo do rei que foi criado foi copiado e lido nas tavernas. Muita gente chorou na parte final.' },
      { label: 'Dar tudo à Ordem guardar', grupos: [['igreja', 'O saber antigo está com a Ordem', 5]] },
    ],
  },
  {
    id: 'mercenarios', tom: 'misto', peso: 2, pausa: 500, desde: 120,
    face: 'soldado', papel: 'Capitã de mercenários', genero: 'f',
    title: 'A Companhia do Lobo Cinzento oferece espadas',
    text: '"Trezentas lanças, Majestade, e nenhuma pergunta. Sou {nome}. Servimos a quem paga primeiro. {rival} também está perguntando o nosso preço."',
    options: [
      { label: 'Contratar por uma estação (3.500)', cost: 3500, soldados: 300, rival: -0.04, grupos: [['exercito', 'Mercenários ganham mais que nós', -3]] },
      { label: 'Pagar só para não lutarem por {rival} (1.200)', cost: 1200, chron: 'A Companhia do Lobo Cinzento recebeu da coroa para ficar parada. Passaram a estação bebendo em {prov}.' },
      nada('Mandar embora', { segue: { id: 'mercenarios-rival', dias: [30, 60] } }),
    ],
  },
  {
    id: 'mercenarios-rival', tom: 'ruim', peso: 1, cadeia: true,
    face: 'soldado', papel: 'Batedor da fronteira|Batedora da fronteira',
    title: 'O Lobo Cinzento agora serve a {rival}',
    text: '"Majestade, a bandeira do lobo cinzento apareceu do outro lado {linha}. A capitã mandou um recado: o senhor devia ter pago a eles quando teve a chance."',
    golpe: { rival: 0.05, prepText: '' },
    options: [
      { label: 'Reforçar a fronteira com a guarda da capital', moral: 0.03, grupos: [['exercito', 'O soberano reforçou a fronteira', 2]] },
      { label: 'Oferecer o dobro para trocarem de lado (5.000)', cost: 5000, rival: -0.07, chron: 'A Companhia do Lobo Cinzento trocou de lado no meio da noite, levando os cavalos de {rival} junto.' },
      nada('Aguentar', {}),
    ],
  },
  {
    id: 'torneio', tom: 'misto', peso: 2, pausa: 400, desde: 90, quando: cofre(4000),
    face: 'nobre', papel: 'Arauto das casas nobres', genero: 'm',
    title: 'As casas pedem um torneio',
    text: '"Majestade, faz três anos que Eldoria não vê uma justa. Os jovens das casas enferrujam, e o povo quer festa. Sou {nome}, arauto. As casas pagam os cavalos, se a coroa pagar o resto."',
    options: [
      { label: 'Fazer o torneio (2.500)', cost: 2500, grupos: [['casa:vaelmont', 'Teve torneio', 4], ['casa:rhovar', 'Teve torneio', 4], ['casa:avarenne', 'Teve torneio', 3]], povo: 3, povoLabel: 'Teve torneio na capital', chron: 'O torneio de Valtheris teve justa, arco e uma briga de taverna que entrou para a história. Um filho dos Rhovar venceu.' },
      { label: 'Um torneio do povo, de arco e corrida (800)', cost: 800, povo: 5, povoLabel: 'O rei fez torneio para o povo', grupos: [['casa:vaelmont', 'Torneio de camponês', -2]] },
      nada('Não há dinheiro para festa', { grupos: [['casa:vaelmont', 'O soberano é avarento', -2], ['casa:rhovar', 'O soberano é avarento', -2]] }),
    ],
  },
  {
    id: 'profeta', tom: 'misto', peso: 2, pausa: 500, desde: 100,
    face: 'campones', papel: 'Profeta de rua',
    title: 'Um profeta anuncia a queda do rei',
    text: '"Eu vi, Majestade! Vi a coroa rolando na lama e um corvo em cima dela. Sou {nome}, e nunca errei. Bom, errei uma vez. Duas."',
    options: [
      { label: 'Prender o profeta', povo: -2, povoLabel: 'O rei tem medo de profecia' },
      { label: 'Convidar o profeta para jantar', risco: { pct: 60, sim: { texto: 'No terceiro copo, o profeta "viu de novo": a coroa estava na lama, mas o rei a pegava e limpava. Espalhou a versão nova pela cidade.', povo: 3, povoLabel: 'O profeta mudou a profecia' }, nao: { texto: 'O profeta comeu tudo, bebeu tudo e saiu gritando que o rei tentou comprá-lo.', povo: -2, povoLabel: 'O rei tentou comprar o profeta' } } },
      nada('Rir e deixar falar', { povo: 1, povoLabel: 'O rei riu do profeta' }),
    ],
  },
  {
    id: 'padrinho', tom: 'bom', peso: 2, pausa: 360,
    face: 'campones', papel: 'Noivo de {prov}', genero: 'm',
    title: 'Um casal de {prov} quer o rei de padrinho',
    text: '"Majestade, eu sou {nome}, ferreiro, e vou casar com a filha do moleiro. A gente sabe que é ousadia. Mas o senhor também veio de baixo. Quer ser nosso padrinho?"',
    options: [
      { label: 'Aceitar e mandar um presente (150)', cost: 150, povo: 4, povoLabel: 'O rei foi padrinho de gente simples', chron: 'O soberano foi padrinho de casamento de um ferreiro de {prov}. Dançou com a noiva e pisou no pé dela duas vezes.' },
      { label: 'Mandar um presente, sem ir', cost: 150, povo: 2, povoLabel: 'O rei mandou presente ao casamento' },
      nada('Recusar com gentileza'),
    ],
  },
  {
    id: 'urso-presente', tom: 'misto', peso: 2, unico: true, desde: 60,
    face: 'nobre', papel: 'Enviado de {rival}|Enviada de {rival}',
    title: '{rival} mandou um urso de presente',
    text: '"O soberano de {capital} manda este urso como sinal de respeito, rei de Eldoria. Ele come quarenta quilos por dia e não gosta de música. Sou {nome}. Recusar seria uma ofensa."',
    options: [
      { label: 'Aceitar o urso com honra (300 por ano de comida)', cost: 300, rival: -0.03, chron: 'O urso de {rival} ganhou um pátio no castelo. O Pardal deu a ele o nome de Conselheiro.' },
      { label: 'Mandar de volta um presente maior (1.000)', cost: 1000, rival: -0.05, grupos: [['casa', 'Gastando com o inimigo', -1]] },
      { label: 'Recusar o urso', rival: 0.04, povo: 1, povoLabel: 'O rei não aceita presente do inimigo' },
    ],
  },
  {
    id: 'contrabando', tom: 'misto', peso: 2, pausa: 400, onde: so('altamar', 'merovan', 'rhovan'),
    face: 'soldado', papel: 'Fiscal da coroa em {prov}',
    title: 'Contrabando de sal em {prov}',
    text: '"Majestade, achamos um porão cheio de sal sem selo da coroa, e o dono é cunhado de meia cidade. Sou {nome}, fiscal. Se eu prender, o comércio para. Se eu soltar, ninguém mais paga imposto."',
    options: [
      { label: 'Prender e confiscar (entram 1.500)', gain: 1500, grupos: [['liga', 'A coroa confiscou um porão inteiro', -3]], povo: -1, povoLabel: 'O comércio parou um dia' },
      { label: 'Multa pesada e soltar (entram 800)', gain: 800, grupos: [['liga', 'Multa justa', 1]] },
      nada('Fazer vista grossa', { estoque: [['sal', 0.1]], grupos: [['liga', 'O soberano não fiscaliza', 2]] }),
    ],
  },
  {
    id: 'duelo', tom: 'misto', peso: 2, pausa: 400, desde: 60,
    face: 'nobre', papel: 'Escudeiro de um jovem nobre', genero: 'm',
    title: 'Dois jovens nobres marcaram duelo',
    text: '"Um Vaelmont chamou um Rhovar de pé-de-lama, Majestade, e o Rhovar respondeu com a luva. Amanhã, ao nascer do sol, no Campo dos Corvos. Sou {nome}. Só o rei pode parar isso."',
    urgente: true,
    options: [
      { label: 'Proibir o duelo por decreto', grupos: [['casa:vaelmont', 'O soberano proibiu a honra', -2], ['casa:rhovar', 'O soberano proibiu a honra', -2]], povo: 1, povoLabel: 'O rei não deixa nobre se matar à toa' },
      { label: 'Ir pessoalmente fazer as pazes', risco: { pct: 55, sim: { texto: 'Os dois apertaram as mãos diante do soberano e saíram para beber. Viraram amigos, o que é ainda mais perigoso.', grupos: [['casa:vaelmont', 'O soberano resolveu com honra', 3], ['casa:rhovar', 'O soberano resolveu com honra', 3]] }, nao: { texto: 'O Vaelmont se recusou na frente de todos. O duelo foi adiado, não cancelado.', grupos: [['casa:vaelmont', 'O soberano se meteu em assunto de honra', -2]] } } },
      nada('Deixar a honra resolver', { grupos: [['casa:rhovar', 'O Rhovar venceu o duelo', 3], ['casa:vaelmont', 'Um Vaelmont foi ferido em duelo', -4]], chron: 'No Campo dos Corvos, o jovem Rhovar feriu o Vaelmont no braço. A Dama Vaelmont não aparece na corte há uma semana.' }),
    ],
  },
  {
    id: 'fome-saqueadores', tom: 'ruim', peso: 3, pausa: 200, onde: fome,
    face: 'mercador', papel: 'Dono de celeiro de {prov}|Dona de celeiro de {prov}',
    title: 'Famintos saquearam um celeiro em {prov}',
    text: '"Arrombaram a porta de noite, Majestade, mulheres e crianças na frente. Levaram tudo. Sou {nome}. Não sei se chamo isso de crime ou de fome."',
    golpe: { estoque: [['grao', -0.05]], prepText: '' },
    options: [
      { label: 'Pagar o dono e perdoar os famintos (800)', cost: 800, povo: 5, povoLabel: 'O rei perdoou quem roubou por fome', grupos: [['liga', 'A coroa pagou o prejuízo', 1]] },
      { label: 'Punir os cabeças do saque', povo: -4, povoLabel: 'O rei puniu gente com fome', grupos: [['liga', 'A lei foi cumprida', 3]] },
      { label: 'Mandar grão do celeiro real (4.000 sacas)', grain: -4000, estoque: [['grao', 0.1]], povo: 4, povoLabel: 'O rei mandou grão para quem tinha fome' },
    ],
  },
  {
    id: 'mercador-generoso', tom: 'bom', peso: 2, pausa: 400, onde: farto,
    face: 'mercador', papel: 'Mercador de grão de {prov}|Mercadora de grão de {prov}',
    title: 'Um mercador oferece grão barato à coroa',
    text: '"Os armazéns de {prov} transbordam, Majestade, e o grão vai estragar. Vendo à coroa pela metade do preço, se o senhor levar logo. Sou {nome}. Não é bondade, é rato."',
    options: [
      { label: 'Comprar 8.000 sacas (1.200)', cost: 1200, grain: 8000, estoque: [['grao', -0.06]] },
      { label: 'Comprar e mandar para onde falta (1.200)', cost: 1200, grain: 4000, povo: 2, povoLabel: 'O rei comprou grão para os outros', chron: 'Carroças de {prov} saíram com grão barato da coroa para as províncias mais pobres.' },
      nada('Dispensar', {}),
    ],
  },
  // ===================== MAIS ACONTECIMENTOS (PR 3, 02/12/2026, PROPOSTA) =====================
  {
    id: 'baleia', tom: 'bom', peso: 2, pausa: 500, onde: so('altamar'),
    face: 'campones', papel: 'Pescador de Altamar|Pescadora de Altamar',
    title: 'Uma baleia encalhou na praia de Altamar',
    text: '"Do tamanho de três barcos, Majestade! A cidade inteira está na praia com faca e balde. Sou {nome}. Quem manda na baleia, o rei ou quem chegou primeiro?"',
    options: [
      { label: 'A baleia é de quem chegou primeiro', povo: 5, povoLabel: 'O rei deu a baleia ao povo', estoque: [['sal', 0.05]], chron: 'O povo de Altamar repartiu a baleia na praia. Teve óleo para as lamparinas do inverno inteiro.' },
      { label: 'O óleo vai para a coroa (entram 1.800)', gain: 1800, povo: -2, povoLabel: 'O rei tomou a baleia do povo' },
      { label: 'Metade para cada um (entram 900)', gain: 900, povo: 2, povoLabel: 'O rei dividiu a baleia' },
    ],
  },
  {
    id: 'mel-branco', tom: 'bom', peso: 2, unico: true, onde: setor('mata', 0.1),
    face: 'campones', papel: 'Apicultor de {prov}|Apicultora de {prov}',
    title: 'Mel branco nas matas de {prov}',
    text: '"Achei uma colmeia de abelha que ninguém conhece, Majestade. O mel sai branco feito leite e cura tosse. Sou {nome}. Os mercadores já farejaram."',
    options: [
      { label: 'Proteger as colmeias e vender com selo real (300)', cost: 300, segue: { id: 'mel-fama', dias: [120, 200] } },
      { label: 'Vender a colmeia à Liga (entram 1.200)', gain: 1200, grupos: [['liga', 'A Liga tem o mel branco', 3]] },
      nada('O mel é de quem achou', { povo: 3, povoLabel: 'O rei deixou o mel para quem achou' }),
    ],
  },
  {
    id: 'mel-fama', tom: 'bom', peso: 1, cadeia: true,
    face: 'mercador', papel: 'Apicultor de {prov}|Apicultora de {prov}',
    title: 'O mel branco de {prov} ficou famoso',
    text: '"Majestade, mandaram buscar o mel branco de Aurel e de {capital}! Até {rival} quer comprar. Vendo para eles também?"',
    options: [
      { label: 'Vender para todos (entram 3.500)', gain: 3500, povo: 2, povoLabel: 'O mel de {prov} é famoso' },
      { label: 'Vender para todos, menos {rival} (entram 2.000)', gain: 2000, rival: 0.01, povo: 2, povoLabel: 'O mel de {prov} é famoso' },
      { label: 'Mandar um pote de presente a {capital}', gain: 1500, rival: -0.03, chron: 'Um pote de mel branco de {prov} foi para {capital} com o selo do rei. Dizem que lá adoçou até o humor do soberano vizinho.' },
    ],
  },
  {
    id: 'poeta', tom: 'misto', peso: 2, pausa: 500, desde: 60,
    face: 'mercador', papel: 'Poeta de Valtheris|Poetisa de Valtheris',
    title: 'Um poema sobre o soberano corre as tavernas',
    text: '"Escrevi uns versos sobre o senhor, Majestade. Contam a história do criado que virou rei. Sou {nome}. Uns riem, outros choram. Queria saber se posso continuar."',
    options: [
      { label: 'Pagar uma pensão de poeta da corte (300)', cost: 300, povo: 3, povoLabel: 'O rei tem poeta próprio', chron: 'A coroa deu pensão a {nome}, que rima vassoura com coroa. Os versos agora saem com selo real.' },
      { label: 'Pedir versos mais respeitosos', povo: -1, povoLabel: 'O rei não gosta de piada', grupos: [['casa:vaelmont', 'O soberano exige respeito', 2]] },
      nada('Rir junto e deixar', { povo: 2, povoLabel: 'O rei ri de si mesmo', segue: { id: 'poeta-satira', dias: [60, 120] } }),
    ],
  },
  {
    id: 'poeta-satira', tom: 'misto', peso: 1, cadeia: true,
    face: 'nobre', papel: 'Dama da corte', genero: 'f',
    title: 'O poeta agora rima com os nobres',
    text: '"Majestade, aquele poeta que o senhor deixou solto agora faz versos sobre as casas. Ontem rimou Vaelmont com "não vale um tostão". A corte quer que o senhor faça alguma coisa."',
    options: [
      { label: 'Proteger o poeta', povo: 4, povoLabel: 'O rei deixa o poeta zombar dos nobres', grupos: [['casa:vaelmont', 'O soberano protege quem nos insulta', -4]] },
      { label: 'Mandar o poeta rimar com outra coisa', grupos: [['casa:vaelmont', 'O soberano calou o poeta', 2]], povo: -1, povoLabel: 'Calaram o poeta' },
    ],
  },
  {
    id: 'reliquia', tom: 'bom', peso: 2, unico: true, desde: 90,
    face: 'clerigo', papel: 'Prior de {prov}|Priora de {prov}',
    title: 'Uma relíquia achada em {prov}',
    text: '"Reformando a capela, achamos o osso do dedo de um santo, Majestade, numa caixinha de prata. Sou {nome}. A Ordem quer levar para Valtheris; o povo de {prov} quer que fique."',
    options: [
      { label: 'A relíquia fica em {prov}', povo: 5, povoLabel: 'A relíquia ficou na nossa capela', grupos: [['igreja', 'A relíquia ficou no interior', -2]] },
      { label: 'A relíquia vai para Valtheris', grupos: [['igreja', 'A relíquia veio para a capital', 5]], povo: -3, povoLabel: 'Levaram a nossa relíquia' },
      { label: 'Fazer uma procissão entre as duas (500)', cost: 500, grupos: [['igreja', 'A procissão da relíquia', 3]], povo: 3, povoLabel: 'A procissão passou por aqui', chron: 'A relíquia de {prov} foi a Valtheris em procissão e voltou. No caminho, três aldeias juraram ter visto milagre.' },
    ],
  },
  {
    id: 'vinho-lendario', tom: 'bom', peso: 2, pausa: 400, meses: [9, 10, 11], onde: so('merovan', 'valtheris', 'caldris'),
    face: 'mercador', papel: 'Vinhateiro de {prov}|Vinhateira de {prov}',
    title: 'A safra do século em {prov}',
    text: '"Provei o vinho novo e chorei, Majestade. Faz cinquenta anos que não sai uva assim. Sou {nome}. Trouxe um barril para o rei decidir o que fazer com o resto."',
    options: [
      { label: 'Comprar a safra para a adega real (900)', cost: 900, grupos: [['casa:rhovar', 'O vinho do soberano é o melhor de Eldoria', 3], ['casa:vaelmont', 'O vinho do soberano é o melhor de Eldoria', 2]] },
      { label: 'Vender a Aurel com selo real (entram 1.600)', gain: 1600, grupos: [['liga', 'Vinho de Eldoria em Aurel', 2]] },
      { label: 'Abrir os barris na praça', povo: 5, povoLabel: 'O rei abriu o vinho na praça', chron: 'Os barris da safra do século foram abertos na praça de {prov}. Ninguém lembra direito do resto da noite.' },
    ],
  },
  {
    id: 'cao-heroi', tom: 'bom', peso: 2, pausa: 600,
    face: 'campones', papel: 'Mãe de {prov}', genero: 'f',
    title: 'Um cão salvou uma criança no rio',
    text: '"Meu menino caiu no rio cheio, Majestade, e um cão vira-lata pulou atrás e trouxe ele pelo colarinho. Sou {nome}. A cidade quer que o rei dê uma medalha ao cão. Eu sei que é bobagem, mas eu também quero."',
    options: [
      { label: 'Dar uma medalha ao cão', povo: 4, povoLabel: 'O rei deu medalha a um cão', grupos: [['casa:vaelmont', 'Medalha para cachorro', -1]], chron: 'O cão vira-lata de {prov} ganhou medalha do rei e um nome: Valente. Agora dorme na porta da guarda.' },
      { label: 'Adotar o cão no castelo', povo: 3, povoLabel: 'O rei adotou o cão herói', chron: 'O cão que salvou uma criança em {prov} veio morar no castelo. O Pardal e o cão viraram inseparáveis.' },
      nada('Mandar os parabéns à família'),
    ],
  },
  {
    id: 'veteranos', tom: 'bom', peso: 2, pausa: 500, desde: 60,
    face: 'soldado', papel: 'Veterano das guerras de Teodoro', genero: 'm',
    title: 'Os velhos soldados de Teodoro se oferecem',
    text: '"Somos vinte e dois, Majestade, todos com mais de sessenta e menos de dez dentes. Lutamos com Teodoro. Ele gostava do senhor, e isso nos basta. Deixe a gente ensinar os meninos da guarda."',
    options: [
      { label: 'Aceitar e pagar um soldo de honra (400)', cost: 400, moral: 0.06, grupos: [['exercito', 'Os veteranos de Teodoro treinam a tropa', 4]], chron: 'Os veteranos de Teodoro voltaram ao pátio do quartel. Os recrutas reclamam dos gritos e aprendem mais rápido.' },
      { label: 'Aceitar sem soldo', moral: 0.03, grupos: [['exercito', 'Os veteranos treinam de graça', 1]] },
      nada('Agradecer e mandar descansar', { grupos: [['exercito', 'O soberano dispensou os veteranos de Teodoro', -1]] }),
    ],
  },
  {
    id: 'ourives', tom: 'misto', peso: 2, unico: true, desde: 120, quando: cofre(3000),
    face: 'mercador', papel: 'Ourives da capital',
    title: 'Um ourives propõe uma coroa nova',
    text: '"A coroa de Teodoro foi feita para a cabeça de Teodoro, Majestade. Vejo daqui que aperta. Sou {nome}. Faço uma nova, com o seu estandarte, que nenhum nobre vai olhar torto."',
    options: [
      { label: 'Encomendar a coroa nova (2.500)', cost: 2500, grupos: [['casa:vaelmont', 'O soberano tem coroa própria', 3], ['casa:rhovar', 'O soberano tem coroa própria', 2]], povo: -1, povoLabel: 'O rei gastou com coroa nova', chron: 'O soberano estreou a coroa nova, com o estandarte do reinado gravado por dentro. A de Teodoro foi guardada no tesouro.' },
      { label: 'Só ajustar a de Teodoro (200)', cost: 200, povo: 2, povoLabel: 'O rei manteve a coroa de Teodoro', pessoa: ['brasia', 'Você manteve a coroa de Teodoro', 2] },
      nada('A coroa aperta, e é bom que aperte'),
    ],
  },
  {
    id: 'ratos', tom: 'ruim', peso: 3, pausa: 400, onde: (w, p) => w.provinces[p].stock.grao > w.provinces[p].demandAvg.grao * 2,
    face: 'intendente', papel: 'Guarda dos celeiros de {prov}|Guarda dos celeiros de {prov}',
    title: 'Os ratos tomaram os celeiros de {prov}',
    text: '"Majestade, eles comem de noite e riem de dia. Perdemos um quarto do grão guardado. Sou {nome}. Gato não dá conta, e o veneno mata as galinhas."',
    sinal: {
      dias: [12, 22], title: 'Ratos demais nos celeiros de {prov}',
      text: '"Majestade, eu nunca vi tanto rato. Correm pelas vigas dos celeiros de {prov} em fila, como soldado. Sou {nome}. Se não fizermos alguma coisa agora, em três semanas eles comem metade."',
      options: [
        { label: 'Mandar trocar o grão para potes de barro (700)', cost: 700, prep: true },
        { label: 'Pagar caçadores de rato (200)', cost: 200, risco: { pct: 55, sim: { texto: 'Os caçadores de rato trouxeram sacos cheios. Os celeiros respiram.', prep: true }, nao: { texto: 'Os caçadores pegaram três ratos e um gato do vizinho.' } } },
        nada('Rato sempre teve'),
      ],
    },
    golpe: { estoque: [['grao', -0.25]], povo: -2, povoLabel: 'Os ratos comeram o grão', prepText: 'O grão nos potes de barro escapou quase todo.' },
    options: [
      { label: 'Repor do celeiro real (4.000 sacas)', grain: -4000, estoque: [['grao', 0.08]], povo: 3, povoLabel: 'O rei repôs o grão comido' },
      { label: 'Trazer gatos de Altamar (150)', cost: 150, povo: 1, povoLabel: 'Os gatos do rei chegaram', chron: 'Uma carroça de gatos de Altamar chegou a {prov}. O povo saiu à rua para ver. Os ratos, não.' },
      nada('Contar o que sobrou'),
    ],
  },
  {
    id: 'granizo', tom: 'ruim', peso: 2, pausa: 400, meses: [5, 6, 7], onde: setor('agri', 0.5),
    face: 'campones', papel: 'Lavrador de {prov}|Lavradora de {prov}',
    title: 'Granizo do tamanho de ovo em {prov}',
    text: '"Caiu pedra do céu, Majestade, do tamanho de ovo de galinha. Quebrou telha, cabeça e trigo. Sou {nome}. Os campos do vale parecem pisados por gigante."',
    golpe: { estoque: [['grao', -0.12]], povo: -2, povoLabel: 'O granizo quebrou tudo', prepText: '' },
    options: [
      { label: 'Telhas e sementes para os atingidos (900)', cost: 900, povo: 5, povoLabel: 'O rei mandou telhas e sementes' },
      { label: 'Adiar o imposto do vale (perde 600)', cost: 600, povo: 3, povoLabel: 'O rei adiou o imposto depois do granizo' },
      nada('O céu é que mandou', { povo: -2, povoLabel: 'O rei culpou o céu' }),
    ],
  },
  {
    id: 'seca-pocos', tom: 'ruim', peso: 2, pausa: 500, meses: [7, 8, 9],
    face: 'campones', papel: 'Aguadeiro de {prov}|Aguadeira de {prov}',
    title: 'Os poços de {prov} estão secando',
    text: '"Majestade, a corda do poço da praça já não alcança a água. Vendem balde de água por moeda. Sou {nome}. Os velhos lembram que da última vez teve briga de faca na fila."',
    options: [
      { label: 'Cavar poços novos (1.200)', cost: 1200, povo: 5, povoLabel: 'O rei cavou poços novos' },
      { label: 'Racionar a água com a guarda', moral: -0.02, povo: -1, povoLabel: 'A guarda vigia a fila do poço', chron: 'Em {prov}, a guarda passou a cuidar da fila do poço. Ninguém brigou, e ninguém gostou.' },
      { label: 'Contratar uma rabdomante (100)', cost: 100, risco: { pct: 45, sim: { texto: 'A rabdomante andou com a forquilha três dias e apontou um lugar. Deu água a seis palmos.', povo: 5, povoLabel: 'A forquilha achou água' }, nao: { texto: 'A forquilha apontou para a adega de um nobre. Não tinha água, mas tinha vinho, e ela sumiu com ele.', povo: -1, povoLabel: 'O rei pagou uma charlatã' } } },
    ],
  },
  {
    id: 'naufragio-grao', tom: 'ruim', peso: 2, pausa: 400, onde: so('altamar'), quando: (w) => w.granary > 0,
    face: 'mercador', papel: 'Armador de Altamar|Armadora de Altamar',
    title: 'Afundou o navio do grão',
    text: '"O Gaivota afundou na barra de Altamar, Majestade, com três mil sacas. A tripulação nadou, o grão não. Sou {nome}. Alguém vai ter que pagar."',
    golpe: { estoque: [['grao', -0.08]], prepText: '' },
    options: [
      { label: 'A coroa cobre o prejuízo (1.200)', cost: 1200, grupos: [['liga', 'A coroa cobriu o naufrágio', 4]] },
      { label: 'Mandar mergulhadores atrás do grão', risco: { pct: 40, sim: { texto: 'Os mergulhadores tiraram metade das sacas antes que o mar levasse. Grão molhado, mas grão.', estoque: [['grao', 0.04]] }, nao: { texto: 'O mar estava bravo. Os mergulhadores voltaram com uma âncora e um resfriado.' } } },
      nada('O mar é risco de quem navega', { grupos: [['liga', 'A coroa não ajudou no naufrágio', -2]] }),
    ],
  },
  {
    id: 'furto-tesouro', tom: 'ruim', peso: 2, unico: true, desde: 90, quando: cofre(5000),
    face: 'tesoureiro', papel: 'Escrivão do tesouro', genero: 'm',
    title: 'Sumiu dinheiro do tesouro do castelo',
    text: '"Majestade, contei três vezes. Faltam duas mil coroas no baú do canto, e a fechadura está inteira. Sou {nome}, e juro pela minha mãe que não fui eu."',
    golpe: { gain: -2000, prepText: '' },
    options: [
      { label: 'Investigar discretamente', segue: { id: 'furto-pista', dias: [20, 40] } },
      { label: 'Revistar todo mundo do castelo', povo: -1, povoLabel: 'O castelo inteiro foi revistado', pessoa: ['rosalva', 'Você mandou revistar até as lavadeiras', -3], risco: { pct: 40, sim: { texto: 'O dinheiro apareceu dentro de um colchão da ala dos guardas. Um sargento sumiu na mesma noite.', gain: 1500 }, nao: { texto: 'Ninguém tinha nada. Só sobrou a raiva de quem foi revistado.' } } },
      nada('Deixar para lá e trocar a fechadura (50)', { cost: 50 }),
    ],
  },
  {
    id: 'furto-pista', tom: 'misto', peso: 1, cadeia: true,
    face: 'espiao', papel: 'Capitã da guarda do palácio', genero: 'f',
    title: 'Uma pista do dinheiro sumido',
    text: '"Majestade, um ourives da Rua Torta anda trocando coroas novas demais, e sempre às quintas. Sou {nome}. Se eu seguir quem leva as moedas, chego no ladrão."',
    options: [
      { label: 'Seguir o rastro', segue: { id: 'furto-ladrao', dias: [15, 30] } },
      { label: 'Prender o ourives já', risco: { pct: 50, sim: { texto: 'O ourives contou tudo e devolveu o que ainda tinha.', gain: 1200 }, nao: { texto: 'O ourives não sabia de nada, e a guilda dos ourives ficou furiosa.', grupos: [['liga', 'O soberano prendeu um ourives à toa', -3]] } } },
    ],
  },
  {
    id: 'furto-ladrao', tom: 'misto', peso: 1, cadeia: true,
    face: 'espiao', papel: 'Capitã da guarda do palácio', genero: 'f',
    title: 'O ladrão do tesouro tem nome',
    text: '"Era o sobrinho do mordomo, Majestade. Copiou a chave num pedaço de cera. Perdeu tudo nos dados e pegou o resto. O mordomo está ali fora, chorando. O que fazemos?"',
    options: [
      { label: 'Prisão para o sobrinho, perdão para o mordomo', gain: 1000, povo: 1, povoLabel: 'O rei foi justo com o ladrão do castelo', chron: 'O ladrão do tesouro era sobrinho do mordomo do castelo. Foi para a torre; o tio, que não sabia de nada, ficou no posto.' },
      { label: 'Fazer o sobrinho trabalhar até pagar', gain: 500, povo: 2, povoLabel: 'O ladrão do castelo vai trabalhar até pagar', chron: 'O sobrinho do mordomo agora esfrega as panelas do castelo. A Tia Brásia diz que nunca teve ajudante tão rápido.' },
      { label: 'Expulsar os dois do castelo', gain: 1000, pessoa: ['brasia', 'Você mandou embora o velho mordomo', -3] },
    ],
  },
  {
    id: 'boato-morte', tom: 'ruim', peso: 2, pausa: 600, desde: 120,
    face: 'espiao', papel: 'Mensageiro de {prov}|Mensageira de {prov}',
    title: 'Em {prov}, dizem que o soberano morreu',
    text: '"Majestade, em {prov} juram que o senhor morreu e que a corte esconde. Já tem gente estocando grão e nobre fazendo conta. Sou {nome}. Eu vi o senhor vivo, e vim correndo dizer a eles que é mentira, mas ninguém acredita em mim."',
    urgente: true,
    golpe: { povo: -3, povoLabel: 'Dizem que o rei morreu', prepText: '' },
    options: [
      { label: 'Ir a {prov} se mostrar vivo (500)', cost: 500, povo: 6, povoLabel: 'O rei apareceu vivo e sorrindo', chron: 'O soberano entrou em {prov} a cavalo, devagar, acenando. O boato morreu antes dele chegar à praça.' },
      { label: 'Mandar arautos com o selo real', povo: 3, povoLabel: 'Os arautos desmentiram o boato' },
      { label: 'Descobrir quem espalhou', risco: { pct: 50, sim: { texto: 'O boato saiu de uma taverna onde um agente de {rival} pagava bebida. O agente sumiu.', rival: -0.02, povo: 2, povoLabel: 'O boato era coisa de {rival}' }, nao: { texto: 'Ninguém sabe quem começou. O boato perdeu força sozinho, mas devagar.' } } },
    ],
  },
  {
    id: 'escaramuca', tom: 'ruim', peso: 2, pausa: 300, desde: 90, onde: fronteira, quando: (w) => (w.karsk.stage ?? 0) <= 2,
    face: 'soldado', papel: 'Sargento da fronteira|Sargenta da fronteira',
    title: 'Uma patrulha de {rival} cruzou {linha}',
    text: '"Doze cavaleiros de {rival}, Majestade, do nosso lado, ao amanhecer. Trocamos flechas. Dois dos nossos feridos, um deles morto, um cavalo deles capturado. Sou {nome}. Os homens querem revidar."',
    golpe: { soldados: -1, moral: -0.03, prepText: '' },
    options: [
      { label: 'Mandar um protesto formal a {capital}', rival: -0.02, grupos: [['exercito', 'O soberano respondeu com papel', -2]] },
      { label: 'Revidar com uma patrulha nossa', risco: { pct: 60, sim: { texto: 'A patrulha de Eldoria voltou com três prisioneiros e sem nenhum ferido. Do outro lado, ficaram mais quietos.', moral: 0.05, rival: -0.02 }, nao: { texto: 'A patrulha caiu numa emboscada. Voltaram correndo, e {rival} riu.', moral: -0.04, soldados: -4, rival: 0.03 } } },
      { label: 'Pagar a família do soldado morto (200)', cost: 200, moral: 0.04, grupos: [['exercito', 'O soberano cuidou da família do soldado', 3]] },
    ],
  },
  {
    id: 'nevasca', tom: 'ruim', peso: 2, pausa: 360, meses: [12, 1, 2], onde: so('rhovan', 'dornhelm', 'esteren'),
    face: 'soldado', papel: 'Mensageiro do forte de {prov}|Mensageira do forte de {prov}',
    title: 'A neve isolou o forte de {prov}',
    text: '"A estrada sumiu debaixo de três metros de neve, Majestade. O forte de {prov} tem comida para duas semanas. Sou {nome}. Desci a serra de esqui, coisa que eu nem sabia fazer."',
    golpe: { moral: -0.04, prepText: '' },
    options: [
      { label: 'Mandar trenós com comida (600)', cost: 600, moral: 0.06, grupos: [['exercito', 'O soberano não esqueceu o forte na neve', 3]] },
      { label: 'Mandar abrir a estrada com os camponeses', povo: -2, povoLabel: 'O rei mandou abrir a neve na pá', moral: 0.03 },
      nada('Esperar o degelo', { moral: -0.05, soldados: -3, grupos: [['exercito', 'Esquecidos na neve', -3]] }),
    ],
  },
  {
    id: 'agua-ruim', tom: 'ruim', peso: 2, pausa: 500, desde: 60,
    face: 'clerigo', papel: 'Irmã enfermeira de {prov}', genero: 'f',
    title: 'A água do rio adoeceu {prov}',
    text: '"Os curtumes jogam tudo no rio, Majestade, e o povo bebe lá embaixo. Barriga, febre, criança desidratada. Sou a irmã {nome}. Os donos dos curtumes dizem que sempre foi assim."',
    golpe: { mortos: 0.0006, povo: -2, povoLabel: 'A água do rio adoeceu a gente', prepText: '' },
    options: [
      { label: 'Proibir os curtumes de jogar no rio', grupos: [['liga', 'O soberano mexeu nos curtumes', -3]], povo: 4, povoLabel: 'O rei limpou o rio' },
      { label: 'Fazer uma fonte nova acima dos curtumes (1.000)', cost: 1000, povo: 5, povoLabel: 'O rei deu água limpa' },
      nada('Mandar ferver a água', { povo: -1, povoLabel: 'O rei mandou ferver a água e só' }),
    ],
  },
  {
    id: 'greve-teceloes', tom: 'misto', peso: 2, pausa: 400, onde: so('caldris', 'valtheris'),
    face: 'campones', papel: 'Mestre tecelão de {prov}|Mestra tecelã de {prov}',
    title: 'Os tecelões de {prov} cruzaram os braços',
    text: '"Os mercadores pagam a peça pelo preço de vinte anos atrás, Majestade. Paramos os teares. Sou {nome}. Ou o rei fixa um preço justo, ou a lã apodrece no armazém."',
    golpe: { estoque: [['tecido', -0.1]], prepText: '' },
    options: [
      { label: 'Fixar um preço mínimo da peça', povo: 4, povoLabel: 'O rei fixou preço justo para os tecelões', grupos: [['liga', 'O soberano mexeu no preço do tecido', -4]] },
      { label: 'Mediar uma conversa entre os dois lados', risco: { pct: 55, sim: { texto: 'Os mercadores cederam um pouco, os tecelões também. Os teares voltaram a bater.', povo: 2, povoLabel: 'A greve acabou num acordo', grupos: [['liga', 'Um acordo razoável', 1]] }, nao: { texto: 'A conversa virou briga de cadeira voando. A greve continua.', povo: -1, povoLabel: 'A greve continua', segue: { id: 'greve-volta', dias: [30, 60] } } } },
      { label: 'Mandar a guarda reabrir as oficinas', povo: -5, povoLabel: 'O rei mandou a guarda contra os tecelões', grupos: [['liga', 'A ordem voltou às oficinas', 3]] },
    ],
  },
  {
    id: 'greve-volta', tom: 'misto', peso: 1, cadeia: true,
    face: 'campones', papel: 'Mestre tecelão de {prov}|Mestra tecelã de {prov}',
    title: 'A greve de {prov} já dura dois meses',
    text: '"Majestade, as crianças estão comendo sopa de casca. A gente não quer mais greve, quer trabalho. Mas também não quer voltar de cabeça baixa."',
    options: [
      { label: 'A coroa compra a produção de um mês (1.200)', cost: 1200, estoque: [['tecido', 0.1]], povo: 5, povoLabel: 'O rei comprou o tecido da greve' },
      { label: 'Fixar o preço mínimo agora', povo: 4, povoLabel: 'O rei fixou preço justo para os tecelões', grupos: [['liga', 'O soberano mexeu no preço do tecido', -4]] },
    ],
  },
  {
    id: 'refugiados', tom: 'misto', peso: 2, pausa: 600, desde: 120, onde: fronteira,
    face: 'campones', papel: 'Refugiada de {rival}', genero: 'f',
    title: 'Famílias de {rival} atravessam {linha}',
    text: '"Lá não tem mais pão, rei de Eldoria. Somos quatrocentos, com velho, criança e cabra. Sou {nome}. A gente trabalha em qualquer coisa. Só não manda a gente de volta."',
    options: [
      { label: 'Acolher e dar terra nos baldios', grain: -2000, povo: -1, povoLabel: 'Estrangeiros ganharam terra', rival: 0.02, segue: { id: 'refugiados-ficam', dias: [150, 250] } },
      { label: 'Dar pão e mandar seguir para Aurel (400)', cost: 400, povo: 1, povoLabel: 'O rei ajudou os refugiados a seguir caminho' },
      { label: 'Fechar a fronteira', rival: -0.02, grupos: [['igreja', 'O soberano fechou a porta a famintos', -4]] },
    ],
  },
  {
    id: 'refugiados-ficam', tom: 'bom', peso: 1, cadeia: true,
    face: 'campones', papel: 'Refugiada de {rival}', genero: 'f',
    title: 'Os refugiados de {rival} fizeram uma aldeia',
    text: '"Majestade, lembra de nós? A aldeia nova tem nome: Boa Porta. Colhemos centeio onde não nascia nada. Trouxemos o primeiro pão para o senhor."',
    options: [
      { label: 'Cobrar imposto da aldeia nova (entram 600)', gain: 600, povo: 1, povoLabel: 'Boa Porta paga imposto como todos' },
      { label: 'Isentar Boa Porta por dez anos', povo: 3, povoLabel: 'O rei protege a aldeia nova', estoque: [['grao', 0.03]], chron: 'Boa Porta, a aldeia dos refugiados de {rival}, ganhou dez anos sem imposto. Já tem igreja, forno e uma briga antiga com a aldeia vizinha.' },
    ],
  },
  {
    id: 'casamento-casas', tom: 'misto', peso: 2, pausa: 600, desde: 120,
    face: 'nobre', papel: 'Mordomo da {casa}', genero: 'm',
    title: 'A {casa} quer casar com os Rhovar',
    text: '"Majestade, a filha mais velha da {casa} e o segundo filho dos Rhovar querem casar. As duas casas pedem a bênção do soberano. Os outros nobres contam as terras que isso junta."',
    options: [
      { label: 'Abençoar o casamento', grupos: [['casa', 'O soberano abençoou a nossa aliança', 5], ['casa:rhovar', 'O soberano abençoou a aliança', 4], ['casa:vaelmont', 'Duas casas juntas demais', -3]] },
      { label: 'Abençoar e ir à festa (600)', cost: 600, grupos: [['casa', 'O soberano dançou no nosso casamento', 7], ['casa:rhovar', 'O soberano dançou no casamento', 5], ['casa:vaelmont', 'Duas casas juntas demais', -3]], chron: 'O soberano dançou no casamento da {casa} com os Rhovar. A Dama Vaelmont ficou a festa inteira sentada.' },
      { label: 'Pedir que esperem um ano', grupos: [['casa', 'O soberano atrapalhou o casamento', -4], ['casa:rhovar', 'O soberano atrapalhou o casamento', -3]] },
    ],
  },
  {
    id: 'carta-anonima', tom: 'misto', peso: 2, pausa: 500, desde: 90,
    face: 'espiao', papel: 'Mensageiro sem rosto',
    title: 'Uma carta sem assinatura acusa a {casa}',
    text: '"Deixaram esta carta debaixo da porta do Conselho, Majestade. Diz que a {casa} vende ferro escondido para {rival}. Não tem assinatura, só um desenho de corvo."',
    options: [
      { label: 'Mandar investigar em segredo', segue: { id: 'carta-verdade', dias: [30, 60] } },
      { label: 'Confrontar a casa diante da corte', grupos: [['casa', 'Acusados diante da corte sem prova', -6]], risco: { pct: 35, sim: { texto: 'O emissário da casa gaguejou e ficou vermelho. Era verdade. A casa pagou multa e jurou parar.', gain: 2000, rival: -0.02 }, nao: { texto: 'A casa trouxe os livros e não tinha nada. A carta era mentira, e a corte viu o soberano errar.', grupos: [['casa', 'O soberano nos acusou à toa', -4]] } } },
      { label: 'Queimar a carta', grupos: [['casa', 'O soberano não dá ouvido a intriga', 2]] },
    ],
  },
  {
    id: 'carta-verdade', tom: 'misto', peso: 1, cadeia: true,
    face: 'espiao', papel: 'Espião da coroa|Espiã da coroa',
    title: 'O que a carta do corvo dizia era verdade',
    text: '"Majestade, eu segui as carroças da {casa}. Saem de noite, com ferro debaixo do feno, e voltam com moeda de {capital}. Eu vi com estes olhos. Quem escreveu a carta sabia."',
    options: [
      { label: 'Confiscar as carroças e multar a casa', gain: 2500, rival: -0.03, grupos: [['casa', 'O soberano nos pegou', -6]] },
      { label: 'Deixar saber que o soberano sabe, em segredo', grupos: [['casa', 'O soberano sabe e não contou', -1]], rival: -0.02, chron: 'A {casa} recebeu um recado do soberano, sem testemunhas. As carroças de ferro pararam de sair à noite.' },
      { label: 'Usar o caminho para mandar ferro falso a {rival}', rival: -0.05, chron: 'As carroças da {casa} continuam indo a {capital}, agora levando ferro podre, por ordem do soberano.' },
    ],
  },
  {
    id: 'chuva-paga', tom: 'misto', peso: 2, pausa: 500, meses: [5, 6, 7, 8], onde: (w, p) => w.provinces[p].rain < -0.2,
    face: 'campones', papel: 'Fazedora de chuva', genero: 'f',
    title: 'Uma mulher promete chuva por dinheiro',
    text: '"Trinta coroas e um galo preto, Majestade, e em três dias chove em {prov}. Sou {nome}. Fiz chover em Valedorn, em Theryn e uma vez sem querer num casamento."',
    options: [
      { label: 'Pagar e ver (30)', cost: 30, risco: { pct: 35, sim: { texto: 'Choveu no terceiro dia. Pode ter sido sorte. O povo não acha.', estoque: [['grao', 0.04]], povo: 3, povoLabel: 'A fazedora de chuva do rei acertou' }, nao: { texto: 'Não choveu. Ela disse que o galo não era preto o bastante.', povo: -1, povoLabel: 'O rei pagou uma charlatã' } } },
      { label: 'Mandar embora e pedir à Ordem uma procissão', grupos: [['igreja', 'O soberano preferiu a procissão à bruxaria', 3]] },
      nada('Rir e oferecer um caldo', { povo: 1, povoLabel: 'O rei foi gentil com a fazedora de chuva' }),
    ],
  },
  {
    id: 'estatua-teodoro', tom: 'misto', peso: 2, unico: true, desde: 150,
    face: 'campones', papel: 'Mestre pedreiro de Valtheris|Mestra pedreira de Valtheris',
    title: 'O povo quer uma estátua de Teodoro',
    text: '"Majestade, a gente juntou moedinha na praça para uma estátua do rei Teodoro. Deu para o pé e meia canela. Sou {nome}. Se a coroa completar, fica bonita. Ele gostava do senhor, todo mundo sabe."',
    options: [
      { label: 'Completar a estátua (1.500)', cost: 1500, povo: 4, povoLabel: 'O rei completou a estátua de Teodoro', pessoa: ['brasia', 'Você ergueu a estátua de Teodoro', 4], chron: 'A estátua de Teodoro III foi erguida na praça de Valtheris. A Tia Brásia passou a tarde olhando para ela.' },
      { label: 'Uma placa simples, com o que o povo juntou', povo: 2, povoLabel: 'O rei respeitou a moedinha do povo' },
      nada('Teodoro não gostava de estátua', { pessoa: ['brasia', 'Você disse que Teodoro não gostava de estátua; ele não gostava mesmo', 1] }),
    ],
  },
  {
    id: 'aposta-lisandro', tom: 'misto', peso: 2, unico: true, desde: 120, quando: cofre(2000),
    face: 'mercador', papel: 'Banqueiro da Liga Mercantil', genero: 'm',
    title: 'Lisandro Quell propõe uma aposta',
    text: '"Só perdi uma aposta na vida, Majestade, e foi para Teodoro. Quero saber se o sucessor herdou a sorte. Mil coroas que a colheita de Veyra passa da do ano passado. O senhor aposta contra?"',
    options: [
      { label: 'Aceitar a aposta', risco: { pct: 50, sim: { texto: 'O soberano ganhou. Lisandro pagou com um sorriso torto e disse: "Herdou, sim."', gain: 1000, pessoa: ['lisandro', 'Você ganhou uma aposta dele, como Teodoro', 4] }, nao: { texto: 'O soberano perdeu. Lisandro guardou as mil coroas e disse: "Teodoro era melhor nisso."', cost: 1000, pessoa: ['lisandro', 'Você perdeu uma aposta para ele', 2] } } },
      { label: 'Recusar: rei não aposta o dinheiro do reino', pessoa: ['lisandro', 'Você recusou apostar com ele', -1], povo: 1, povoLabel: 'O rei não joga com o dinheiro do povo' },
    ],
  },
  {
    id: 'escola-ordem', tom: 'misto', peso: 2, pausa: 600, desde: 90,
    face: 'clerigo', papel: 'Irmã professora de {prov}', genero: 'f',
    title: 'A Ordem quer abrir uma escola em {prov}',
    text: '"Majestade, as crianças de {prov} não sabem ler nem o próprio nome. A Ordem tem as irmãs; falta o prédio. Sou a irmã {nome}. Ensinamos as letras e as rezas."',
    options: [
      { label: 'Pagar o prédio (1.000)', cost: 1000, grupos: [['igreja', 'O soberano deu uma escola à Ordem', 5]], povo: 3, povoLabel: 'O rei abriu escola para as crianças' },
      { label: 'Uma escola da coroa, só de letras (1.200)', cost: 1200, povo: 4, povoLabel: 'O rei abriu escola de letras', grupos: [['igreja', 'O soberano abriu escola sem a Ordem', -3]] },
      nada('Criança precisa é de trabalho', { povo: -1, povoLabel: 'O rei não quis escola' }),
    ],
  },
  {
    id: 'festa-rua', tom: 'misto', peso: 2, pausa: 300, meses: [6, 7],
    face: 'campones', papel: 'Organizador da festa de {prov}|Organizadora da festa de {prov}',
    title: 'A festa de São João de {prov} pede licença',
    text: '"Fogueira, quentão e o jogo do porco ensebado, Majestade! Sou {nome}. A guarda diz que ano passado queimou um telhado e quer proibir. O povo diz que sem festa não vive."',
    options: [
      { label: 'Liberar a festa e mandar um porco (100)', cost: 100, povo: 4, povoLabel: 'O rei mandou porco para a festa', risco: { pct: 75, sim: { texto: 'A festa foi linda e ninguém se queimou. Quase ninguém.' }, nao: { texto: 'Queimou um telhado de novo. O dono era o juiz.', povo: -1, povoLabel: 'A festa do rei queimou um telhado' } } },
      { label: 'Liberar sem fogueira', povo: 1, povoLabel: 'Festa sem fogueira não é festa' },
      nada('Proibir a festa', { povo: -3, povoLabel: 'O rei proibiu São João' }),
    ],
  },
  {
    id: 'corte-estrangeiros', tom: 'misto', peso: 2, pausa: 500, quando: (w) => (w.forasteiros ?? []).filter((f) => f.estado === 'corte').length >= 2,
    face: 'nobre', papel: 'Dama da corte', genero: 'f',
    title: 'A corte reclama de tanta gente de fora',
    text: '"Majestade, perdoe a franqueza: hoje no jantar, entre os forasteiros que o senhor acolheu, contei mais gente de fora do que nobre de Eldoria. As casas estão falando. Eu só estou repetindo, claro."',
    options: [
      { label: 'Dizer que na corte cabe quem serve bem', grupos: [['casa:vaelmont', 'O soberano prefere estrangeiros', -3]], povo: 1, povoLabel: 'O rei acolhe quem trabalha' },
      { label: 'Fazer um banquete só para as casas (700)', cost: 700, grupos: [['casa:vaelmont', 'Um banquete só nosso', 4], ['casa:rhovar', 'Um banquete só nosso', 3]] },
      nada('Agradecer a franqueza'),
    ],
  },
  {
    id: 'guarnicao-jogo', tom: 'misto', peso: 2, pausa: 400,
    face: 'soldado', papel: 'Capitão da guarda de {prov}|Capitã da guarda de {prov}',
    title: 'Os soldados de {prov} perdem o soldo no dado',
    text: '"Majestade, metade da guarnição de {prov} deve a um taverneiro que tem dado viciado. Sou {nome}. Se eu fechar a taverna, eles se revoltam; se eu deixar, desertam de vergonha."',
    options: [
      { label: 'Fechar a taverna e prender o taverneiro', moral: -0.02, povo: 1, povoLabel: 'O rei fechou a taverna do dado viciado', chron: 'O taverneiro do dado viciado de {prov} foi preso. Os soldados comemoraram, depois lembraram que não tinham mais onde beber.' },
      { label: 'Perdoar as dívidas dos soldados (400)', cost: 400, moral: 0.05, grupos: [['exercito', 'O soberano livrou os soldados do taverneiro', 3]] },
      nada('Soldado adulto sabe o que faz', { moral: -0.04 }),
    ],
  },
  {
    id: 'mapa-tesouro', tom: 'misto', peso: 2, unico: true, desde: 60,
    face: 'campones', papel: 'Neto de pirata', genero: 'm',
    title: 'Um mapa de tesouro de pirata',
    text: '"Meu avô foi pirata, Majestade, dos ruins. Antes de morrer, me deu este mapa e disse: está numa ilha que parece uma bota. Sou {nome}. Eu sozinho não tenho barco."',
    options: [
      { label: 'Mandar um barco com o neto (600)', cost: 600, risco: { pct: 40, sim: { texto: 'Na ilha que parece uma bota, debaixo de uma pedra pintada de vermelho, tinha um baú. Moedas de três reinos e uma dentadura de ouro.', gain: 5000, povo: 2, povoLabel: 'O rei achou tesouro de pirata' }, nao: { texto: 'Acharam a ilha, a pedra e um buraco vazio. Alguém chegou primeiro, e deixou um bilhete malcriado.' } } },
      { label: 'Comprar o mapa por pouco (50)', cost: 50, chron: 'O mapa do pirata está pendurado na biblioteca real. Ninguém foi atrás. Ainda.' },
      nada('Mapa de pirata é sempre falso'),
    ],
  },
];

// os que nascem da memória, do passado do soberano e do começo da partida
EVENTOS.push(...EVENTOS_MEMORIA, ...EVENTOS_CORTE, ...EVENTOS_PASSADO);

// Respostas que não se contradizem: o soberano pode fazer as duas (Tales, 09/12/2026, "pq eu n faço os dois?").
const AMBAS: Record<string, [number, number, string]> = {
  'feira-grande': [0, 2, 'Cobrar a taxa e ir à feira em pessoa'],
  peregrinos: [0, 2, 'Dar abrigo e pão e escoltar a procissão (600)'],
  incendio: [0, 1, 'Reconstruir e investigar quem pôs o fogo (3.000)'],
  'fome-saqueadores': [0, 2, 'Pagar o dono, perdoar os famintos e mandar grão (800)'],
  'cao-heroi': [0, 1, 'Dar a medalha e adotar o cão no castelo'],
  escaramuca: [0, 2, 'Protestar em {capital} e pagar a família do morto (200)'],
  'boato-morte': [1, 2, 'Mandar arautos e descobrir quem espalhou'],
  'furto-tesouro': [0, 2, 'Investigar discretamente e trocar a fechadura (50)'],
  desabamento: [0, 1, 'Mandar engenheiros e dar pensão às famílias (1.500)'],
  tempestade: [0, 1, 'Dar pensão às viúvas e construir o farol (3.200)'],
  enchente: [0, 1, 'Dar abrigo e comida e mandar soldados ajudar (1.200)'],
  febre: [0, 2, 'Mandar os físicos e pedir ajuda à Ordem (1.900)'],
  gafanhotos: [0, 1, 'Mandar grão e isentar a aldeia do dízimo (perde 1.500)'],
  bandidos: [0, 1, 'Limpar a estrada e pagar escolta (1.000)'],
  'inverno-duro': [0, 1, 'Abrir o bosque real e distribuir grão'],
  'agua-ruim': [0, 1, 'Proibir os curtumes e fazer a fonte nova (1.000)'],
  'guarnicao-jogo': [0, 1, 'Fechar a taverna e perdoar as dívidas dos soldados (400)'],
  'm-repressao-luto': [0, 1, 'Erguer a pedra e pagar pensão às famílias (1.800)'],
  'm-fome-cemiterio': [0, 1, 'Ir à missa e mandar trigo às famílias (800)'],
  'm-rosalva-ouviu': [0, 1, 'Pagar o remédio da filha de Rosalva e chamar o nobre (300)'],
  'm-ulric-baixa': [0, 1, 'Ir a Rhovan e pagar o prêmio aos homens (900)'],
  'm-pardal-meninos': [0, 1, 'Dar pão e insígnia e mandar os onze à escola (100)'],
  'm-brasia-portao': [0, 1, 'A coroa paga o caldo, e você serve uma tarde com ela (400)'],
  'm-bento-fiscal': [0, 1, 'Sentar na porteira com Bento e perdoar o imposto'],
  'm-isaura-celeiros': [0, 1, 'Mandar carroças e escrever a Isaura de próprio punho (500)'],
  'm-teseu-navio': [0, 1, 'Ir a Altamar e mandar a bandeira real (300)'],
  'm-clemencia-bencao': [0, 1, 'Ir à missa e mandar óleo e velas (300)'],
  'm-ulric-voluntarios': [0, 1, 'Mandar vinho e carne e escrever aos soldados (300)'],
  'm-vhalmar-falcao': [0, 1, 'Mandar a espada e ir caçar com o duque'],
  'f-grato': [0, 1, 'Pagar a cadeira e dar o sermão com abraço (150)'],
  'f-ciume': [0, 1, 'Sentar {nome} ao seu lado e pedir desculpas da Dama'],
  'p-amor': [0, 1, 'Pedir perdão a sós e dar a pensão (600)'],
  'p-padeiro': [0, 1, 'Pagar a conta e nomear Gil padeiro da casa real (200)'],
  'p-amor-2-convite': [0, 1, 'Ir ao casamento e levar um presente (300)'],
  'p-nobre-2-aliado': [0, 1, 'Convidar para o Conselho e agradecer em público'],
};
ambas(EVENTOS, AMBAS);
export const EVENTO: Record<string, Evento> = Object.fromEntries(EVENTOS.map((e) => [e.id, e]));

/** Nomes de quem traz as notícias (PROPOSTA). Juntos com os sobrenomes, dão centenas de pessoas diferentes. */
export const PRENOMES_F = ['Joana', 'Bertolina', 'Guida', 'Leonor', 'Inês', 'Ilda', 'Marta', 'Clara', 'Dália', 'Odete', 'Firmina', 'Iolanda', 'Teodora', 'Amélia', 'Benvinda', 'Celestina', 'Gertrudes', 'Rosaura', 'Zulmira', 'Hermínia'];
export const PRENOMES_M = ['Martim', 'Afonso', 'Tomé', 'Bráulio', 'Gaspar', 'Simão', 'Rufino', 'Anselmo', 'Vasco', 'Cosme', 'Baltasar', 'Crispim', 'Lourenço', 'Fradique', 'Tibúrcio', 'Damião', 'Elói', 'Quirino', 'Abílio', 'Policarpo'];
export const APELIDOS = ['do Moinho', 'da Ponte', 'Ferreira', 'Carvalhal', 'da Ribeira', 'Pedreira', 'do Vau', 'Trigueiro', 'da Fonte', 'Lameiro',
  'Sete-Dedos', 'Barbaruiva', 'do Outeiro', 'Cabrita', 'Valadares', 'Meia-Légua', 'das Neves', 'Torrão', 'Pé-de-Vento', 'Cardoso'];

/** Duas respostas que não se contradizem viram uma terceira: fazer as duas (Tales, 09/12/2026: "pq eu n faço os dois?").
 *  Soma custos e efeitos; a pessoa e o povo lembram das duas coisas. */
export function juntar(label: string, a: Opcao, b: Opcao): Opcao {
  const soma = (x?: number, y?: number) => (x === undefined && y === undefined ? undefined : (x ?? 0) + (y ?? 0));
  const o: Opcao = { label };
  const num = ['cost', 'gain', 'grain', 'povo', 'moral', 'soldados', 'mortos', 'rival'] as const;
  for (const k of num) { const v = soma(a[k], b[k]); if (v !== undefined) o[k] = v; }
  const est = [...(a.estoque ?? []), ...(b.estoque ?? [])]; if (est.length) o.estoque = est;
  const gr = [...(a.grupos ?? []), ...(b.grupos ?? [])]; if (gr.length) o.grupos = gr;
  if (a.povoLabel || b.povoLabel) o.povoLabel = [a.povoLabel, b.povoLabel].filter(Boolean).join(', e ');
  if (a.pessoa && b.pessoa && a.pessoa[0] === b.pessoa[0]) o.pessoa = [a.pessoa[0], `${a.pessoa[1]}, e ${b.pessoa[1].charAt(0).toLowerCase()}${b.pessoa[1].slice(1)}`, a.pessoa[2] + b.pessoa[2]];
  else if (a.pessoa || b.pessoa) o.pessoa = (a.pessoa ?? b.pessoa)!;
  if (a.chron || b.chron) o.chron = [a.chron, b.chron].filter(Boolean).join(' ');
  if (a.forasteiro || b.forasteiro) o.forasteiro = (a.forasteiro ?? b.forasteiro)!;
  if (a.risco || b.risco) o.risco = (a.risco ?? b.risco)!; // o que é certo acontece, e o que depende de sorte continua dependendo
  if (a.segue || b.segue) o.segue = (a.segue ?? b.segue)!;
  if (a.prep || b.prep) o.prep = true;
  if (a.acolher || b.acolher) o.acolher = true;
  return o;
}

/** Ordem em que as opções aparecem no cartão: a opção junta logo depois das duas que ela junta. Devolve [opção, índice original]. */
export function naOrdem<O extends Opcao>(ops: O[]): [O, number][] {
  const out: [O, number][] = [];
  ops.forEach((o, i) => { if (!o.junta) out.push([o, i]); });
  ops.forEach((o, i) => {
    if (!o.junta) return;
    const depois = out.findIndex(([, j]) => j === Math.max(...o.junta!));
    out.splice(depois + 1, 0, [o, i]);
  });
  return out;
}

/** Acrescenta as opções "fazer as duas" no fim da lista (no fim, para não mudar o número das opções de casos já abertos num salvamento).
 *  mapa: id do acontecimento -> [primeira, segunda, texto do botão]. */
export function ambas<T extends { id: string; options: Opcao[] }>(lista: T[], mapa: Record<string, [number, number, string]>): void {
  for (const e of lista) {
    const a = mapa[e.id];
    if (a) e.options.push({ ...juntar(a[2], e.options[a[0]], e.options[a[1]]), junta: [a[0], a[1]] });
  }
  for (const id of Object.keys(mapa)) if (!lista.some((e) => e.id === id)) throw new Error(`ambas: acontecimento ${id} não existe`);
}
