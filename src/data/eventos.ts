// O baralho de acontecimentos (PROPOSTA de 02/12/2026, pedido do Tales: "o jogo tem q ser randomico...
// ter uma base de coisas que pode acontecer (quanto mais melhor)... dinamico, como o rimworld").
// Só dados: quem escolhe o que acontece e quando é o narrador (src/engine/systems/eventos.ts).
// Textos: {nome} quem traz a notícia, {prov} a província, {rival}/{povo}/{linha}/{tropa}/{capital} o rival da partida,
// {casa} a casa nobre da província. "o senhor" vira "a senhora" sozinho quando quem reina é rainha.
// Todos os números são PROPOSTA de calibração.
import type { Dispatch, GoodId, GroupId, PersonId, ProvId, World } from '../engine/types';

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
}

/** Uma resposta. Com `risco`, o resultado depende da sorte, e a chance aparece antes (regra do Tales). */
export interface Opcao extends Efeito {
  label: string;
  risco?: { pct: number; sim: Efeito & { texto: string }; nao: Efeito & { texto: string } };
}

export type Tom = 'bom' | 'ruim' | 'misto';

export interface Evento {
  id: string;
  tom: Tom; // o narrador dosa: depois de um golpe vem calmaria ou coisa boa
  peso: number; // chance relativa de ser escolhido (cada partida embaralha um pouco)
  unico?: true; // no máximo uma vez por partida
  pausa?: number; // dias até poder voltar (padrão 240)
  desde?: number; // dia mínimo da partida
  cadeia?: true; // só chega como continuação de outro
  meses?: number[]; // só nesses meses do ano (1..12)
  onde?: (w: World, prov: ProvId) => boolean; // em quais províncias pode acontecer
  quando?: (w: World) => boolean; // condição do reino inteiro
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
    text: '"Pintei duques, bispos e um cachorro de raça muito importante, Majestade. Sou {nome}. Quero pintar o soberano novo de Eldoria, do jeito que for: no trono, a cavalo ou com a vassoura de antes."',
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
    text: '"Majestade, a bandeira do lobo cinzento apareceu do outro lado {linha}. A capitã mandou um recado: que o senhor devia ter pago."',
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
];

export const EVENTO: Record<string, Evento> = Object.fromEntries(EVENTOS.map((e) => [e.id, e]));

/** Nomes de quem traz as notícias (PROPOSTA). Juntos com os sobrenomes, dão centenas de pessoas diferentes. */
export const PRENOMES_F = ['Joana', 'Bertolina', 'Guida', 'Leonor', 'Inês', 'Ilda', 'Marta', 'Clara', 'Dália', 'Odete', 'Firmina', 'Iolanda', 'Teodora', 'Amélia', 'Benvinda', 'Celestina', 'Gertrudes', 'Rosaura', 'Zulmira', 'Hermínia'];
export const PRENOMES_M = ['Martim', 'Afonso', 'Tomé', 'Bráulio', 'Gaspar', 'Simão', 'Rufino', 'Anselmo', 'Vasco', 'Cosme', 'Baltasar', 'Crispim', 'Lourenço', 'Fradique', 'Tibúrcio', 'Damião', 'Elói', 'Quirino', 'Abílio', 'Policarpo'];
export const APELIDOS = ['do Moinho', 'da Ponte', 'Ferreira', 'Carvalhal', 'da Ribeira', 'Pedreira', 'do Vau', 'Trigueiro', 'da Fonte', 'Lameiro',
  'Sete-Dedos', 'Barbaruiva', 'do Outeiro', 'Cabrita', 'Valadares', 'Meia-Légua', 'das Neves', 'Torrão', 'Pé-de-Vento', 'Cardoso'];
