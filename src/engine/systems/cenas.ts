// Cenas de fora do palácio (PROPOSTA, thread "Viver o reino de dentro", 08/12/2026).
// Ideia aprovada pelo Tales em 08/12/2026 ("pode fazer todas"): sair disfarçado e viajar pelas províncias viram
// cenas jogáveis próprias, e o herdeiro pergunta sobre o que viu. Textos, regras e números abaixo são PROPOSTA.
//
// Uma cena é uma sequência curta de batidas. Cada batida mostra um lugar em pixel art, uma situação e duas a quatro
// coisas que o soberano pode fazer. Regra de imersão (ADR-0017): o botão diz só o que o soberano faz, nunca o que vai
// acontecer. A chance em % aparece só nos testes de habilidade, como no resto do jogo.
// - Disfarce: uma noite, três batidas seguidas (chegar, ouvir, um acontecimento). O que o soberano faz muda a chance
//   de ser reconhecido, que só se resolve no fim. Reconhecido, ele escolhe como sair (a saída que já existia).
// - Viagem: três batidas espalhadas pelas duas semanas fora (a estrada, o banquete da casa, a praça).
//   O herdeiro com idade pode ir junto (o jogador escolhe) e vê tudo de perto.
// - Filho: o herdeiro pergunta sobre algo que viu o soberano fazer, e a resposta forma o jeito dele.
// Só regras: a agenda abre as cenas e encaminha as escolhas (`agir('cena', opcao)`); o dia fecha o que ficou velho.
import { PROV_DATA } from '../../data/eldoria';
import { PEOPLE_DATA } from '../../data/elenco';
import { PRETENDENTES } from '../../data/pretendentes';
import { chron, clamp, fact, remember } from '../core';
import { rand } from '../rng';
import { chanceOf, SKILL_DATA, skillOf } from '../skills';
import type { CheckResult, GroupId, PersonId, ProvId, SkillId, World } from '../types';
import type { AgendaState, Lugar } from './agenda';
import { casaDoOficio, LUGAR_DATA, roupa, sairDoDisfarce } from './agenda';
import { abrirCenaRua } from './conversas';
import { gone, lembrar, quem } from './elenco';
import { afetoDe, afetoPalavra } from './familia';
import type { Filho } from './familia';
import { exemplo, perguntaPendente, responderAoFilho, temperamento } from './herdeiro';
import type { Eixo, Jeito } from './herdeiro';
import { rivalOf } from './karsk';
import { lowerHumor, lowerHunger } from './people';
import { groupName } from './politics';
import { doGrupo, registrarPista, tramaAberta } from './tramas';
import { BATIDAS_DA_LINHAGEM, linhagemValida, olhoDaLinhagem } from './linhagem';

// ---------- calibração (todas PROPOSTA) ----------
const RISCO_MIN = 0.05, RISCO_MAX = 0.75; // a chance final de ser reconhecido fica entre estes limites
const VIAGEM_DIAS = [0, 4, 9]; // em que dia da viagem abre cada batida
const HERDEIRO_VIAJA: [number, number] = [6, 16]; // idade em que o herdeiro vai junto na comitiva
const FILHO_ESPERA = 20; // dias que a pergunta do herdeiro espera resposta antes de ele desistir
const REPETE = 120; // dias antes de a mesma batida poder voltar
const PONTE = 400, POBRE = 30, BOLSA = 30, PAO = 300, APREENSAO = 150; // coroas

export type TipoCena = 'disfarce' | 'viagem' | 'filho' | 'marco' | 'casa';
export type Ambiente = Lugar | 'estrada' | 'salao' | 'quarto' | 'trono' | 'biblioteca' | 'gabinete';

export interface CenaFora {
  tipo: TipoCena;
  alvo: string; // o lugar do disfarce, a província da viagem ou o id do filho
  batidas: string[];
  passo: number;
  desde: number;
  abre: number; // dia em que a batida atual pode ser jogada
  feito?: { opcao: string; texto: string }; // a reação da batida atual, até o jogador tocar em Continuar
  risco?: number; // disfarce: chance de ser reconhecido no fim da noite
  sorte?: number; // disfarce: sorteada na saída; reconhecem se sorte < risco
  ouveMais?: boolean; // disfarce: ficou num lugar de onde se ouve tudo
  ouvido?: string; // disfarce: o que se ouviu (a verdade), para a segunda batida
  herdeiro?: string; // viagem: o filho que foi junto
  visto?: number; // filho: índice do que ele viu
  fim?: boolean;
}

/** O que a tela mostra de uma batida aberta. */
export interface BatidaVista {
  id: string;
  ambiente: Ambiente;
  eyebrow: string;
  titulo: string;
  texto: string;
  opcoes: { id: string; nome: string; chance?: number; skill?: SkillId }[];
  feito?: { texto: string };
  ultimo: boolean;
  fechar: string; // o texto do botão depois da última batida
}

export type Contexto = { w: World; c: CenaFora };
export interface Opcao {
  id: string;
  nome: (x: Contexto) => string;
  quando?: (x: Contexto) => boolean;
  teste?: { skill: SkillId; dc: number };
  fazer: (x: Contexto, ok: boolean) => string;
}
export interface Batida {
  id: string;
  ambiente: (x: Contexto) => Ambiente;
  quando?: (x: Contexto) => boolean;
  titulo: (x: Contexto) => string;
  texto: (x: Contexto) => string;
  opcoes: Opcao[];
}

// ---------- auxiliares ----------
const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ela = (w: World) => (w.sovereign.title === 'rainha' ? 'a' : 'o');
const oSob = (w: World) => (w.sovereign.title === 'rainha' ? 'a rainha' : 'o rei');
const lugar = (c: CenaFora) => c.alvo as Lugar;
const prov = (c: CenaFora) => c.alvo as ProvId;
const casaDe = (p: ProvId) => `casa:${PROV_DATA[p].house}` as GroupId;
const nomeP = (p: ProvId) => PROV_DATA[p].name;
const risco = (c: CenaFora, x: number) => { c.risco = clamp((c.risco ?? 0) + x, 0, 1); };
const moedas = (w: World, n: number) => { w.treasury.coin -= n; };
const filhoDe = (w: World, id?: string) => (id ? w.familia?.filhos?.find((f) => f.id === id) : undefined);
const comHerdeiro = (x: Contexto, txt: string) => { const f = filhoDe(x.w, x.c.herdeiro); return f ? ` ${f.nome} ${txt}` : ''; };
/** Exemplo para o herdeiro: na viagem, só o filho que foi junto vê, e vê de perto. */
const verViagem = (x: Contexto, d: Jeito, texto: string) => { if (x.c.herdeiro) exemplo(x.w, d, texto, { so: x.c.herdeiro }); };
function grupo(w: World, g: GroupId, id: string, label: string, peso: number, f?: string) {
  if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight: peso, decay: 0.12, strata: [], fact: f });
}
function povo(w: World, p: ProvId, id: string, label: string, peso: number, f?: string) {
  remember(w.provinces[p].grievances, { id, label, weight: peso, decay: 0.12, strata: ['camponeses', 'artesaos', 'mercadores'], fact: f });
  grupo(w, `povo:${p}`, id, label, Math.max(1, Math.round(peso / 2)) * Math.sign(peso), f);
}
const fio = (w: World, key: string, label: string, fatores: { label: string; amount?: number }[], extra: Record<string, unknown> = {}) =>
  fact(w, key, label, fatores, { source: 'você mesmo', ...extra });

// ---------- o disfarce ----------
const chegada = (l: Lugar, texto: (w: World) => string, perto: string, longe: string, oficio: string): Batida => ({
  id: `${l}:chegada`,
  ambiente: () => l,
  titulo: () => LUGAR_DATA[l].nome,
  texto: ({ w }) => texto(w),
  opcoes: [
    { id: 'perto', nome: () => perto, fazer: ({ c }) => { risco(c, 0.05); c.ouveMais = true; return l === 'taverna' ? 'O dono serve sem olhar para o seu rosto. Do balcão se ouve tudo: é ali que as histórias terminam.' : l === 'quartel' ? 'Ninguém repara em mais uma tigela na fila. Soldado com fome fala alto.' : 'Ninguém olha duas vezes para quem descasca batata. A mesa grande é onde a cozinha conversa.'; } },
    { id: 'longe', nome: () => longe, fazer: ({ c }) => { risco(c, -0.05); return 'No escuro, você é só mais uma sombra cansada. Daqui se ouve menos, mas ninguém olha.'; } },
    { id: 'oficio', nome: () => oficio, quando: ({ w }) => casaDoOficio(w, l), fazer: ({ w, c }) => { risco(c, -0.08); c.ouveMais = true; return `Suas mãos ainda lembram o trabalho de ${roupa(w)}. Em meia hora, falam com você como se fosse da casa.`; } },
  ],
});

/** Mais uma verdade, para quem ficou onde se ouve tudo: a trama, o rival ou o cofre. */
function maisUmaVerdade(w: World): string {
  const t = tramaAberta(w);
  if (t && !t.revelada) {
    fio(w, 'disfarce:trama', 'Ouvido disfarçado: alguém trama', [{ label: `Gente da ${groupName(t.grupo)} se reúne à noite` }]);
    registrarPista(w, { dia: w.day, como: 'disfarce', texto: `Disfarçado, você ouviu que gente ${doGrupo(t.grupo)} anda se reunindo à noite, de porta fechada.`, grupo: t.grupo, verdade: true });
    return `E mais: dizem que gente da ${groupName(t.grupo)} anda se reunindo à noite, de porta fechada. Ninguém sabe o nome de quem chama.`;
  }
  const r = rivalOf(w), tropas = Math.round(w.karsk.troops / 100) * 100;
  if (tropas > 0) {
    fio(w, 'disfarce:rival', `Ouvido disfarçado: ${r.name} tem ${tropas} homens`, [{ label: `Tropas de ${r.name}: cerca de ${tropas}` }], { value: tropas });
    return `E mais: um homem que voltou da fronteira jura que ${r.name} tem uns ${tropas} homens em armas. Disse o número sem medo, como quem conta ovos.`;
  }
  return `E mais: dizem que o cofre da coroa tem ${Math.round(w.treasury.coin / 1000)} mil coroas, e que o tesoureiro conta duas vezes antes de pagar qualquer um.`;
}

const OUVIR: Batida = {
  id: 'ouvir',
  ambiente: ({ c }) => lugar(c),
  titulo: () => 'O que se diz quando a coroa não está',
  texto: ({ c }) => c.ouvido ?? 'Falam de tudo e de nada.',
  opcoes: [
    { id: 'quieto', nome: () => 'Ficar quieto e deixar a conversa correr', fazer: ({ w, c }) => (c.ouveMais ? `Você bebe devagar e escuta. ${maisUmaVerdade(w)}` : 'Você bebe devagar e escuta. Do seu canto, só chegam pedaços. Mas ninguém olhou para você nem uma vez.') },
    {
      id: 'perguntar', nome: () => 'Perguntar mais, como quem não quer nada', teste: { skill: 'rostos', dc: 8 },
      fazer: ({ w, c }, ok) => {
        if (ok) { risco(c, 0.03); return `Você lê o rosto de quem fala e pergunta só o que ele quer contar. ${maisUmaVerdade(w)}`; }
        risco(c, 0.12);
        return 'Você perguntou uma coisa a mais. A conversa parou, e um homem de barba ficou olhando para o seu capuz.';
      },
    },
  ],
};

const INCIDENTES: Batida[] = [
  // ----- taverna -----
  {
    id: 'tav:cobrador', ambiente: () => 'taverna',
    titulo: () => 'Um cobrador na taverna',
    texto: () => 'Um cobrador arranca o caneco da mão de um velho pescador que deve três coroas. O velho não reage. A taverna inteira olha para o chão.',
    opcoes: [
      { id: 'pagar', nome: () => 'Pôr três coroas na mesa, sem dizer nada', fazer: ({ w, c }) => { moedas(w, 3); risco(c, 0.04); const f = fio(w, 'disfarce:cobrador', 'Um desconhecido pagou a dívida de um pescador', [{ label: 'O porto conta a história', amount: 2 }]); povo(w, 'valtheris', 'cena:cobrador', 'Um desconhecido pagou a dívida do velho', 2, f); return 'O cobrador pega as moedas e sai. O velho olha para você como quem vê um fantasma. Amanhã o porto inteiro vai contar a história do desconhecido de capuz.'; } },
      {
        id: 'segurar', nome: () => 'Segurar o braço do cobrador', teste: { skill: 'aco', dc: 9 },
        fazer: ({ w, c }, ok) => {
          const f = fio(w, 'disfarce:cobrador', 'Alguém enfrentou um cobrador na taverna', [{ label: ok ? 'O cobrador saiu sem o caneco' : 'Levou um soco, mas ficou de pé' }]);
          povo(w, 'valtheris', 'cena:cobrador', 'Alguém enfrentou o cobrador por nós', ok ? 3 : 1, f);
          risco(c, ok ? 0.12 : 0.2);
          return ok ? 'Você segura o braço dele e aperta até o caneco voltar para a mesa. O cobrador sai xingando. Agora todo mundo olha para você.' : 'O cobrador é mais forte do que parecia. Você leva um soco e cai sentado. Mas o velho ficou com o caneco, e a taverna inteira viu.';
        },
      },
      { id: 'olhar', nome: () => 'Baixar os olhos, como todo mundo', fazer: ({ w }) => { fio(w, 'disfarce:cobrador', 'Você viu um cobrador humilhar um pescador', [{ label: 'Ninguém fez nada, nem você' }]); return 'O velho sai sem caneco. Você fica com o gosto disso na boca, e ninguém nota o seu rosto.'; } },
    ],
  },
  {
    id: 'tav:cancao', ambiente: () => 'taverna',
    titulo: () => 'Uma canção sobre a coroa',
    texto: ({ w }) => `Um bardo bêbado sobe num banco e começa uma canção sobre ${oSob(w)}. Não é elogiosa. A taverna ri e bate os canecos no ritmo.`,
    opcoes: [
      { id: 'rir', nome: () => 'Rir junto', fazer: ({ c }) => { risco(c, -0.05); return 'Você ri da sua própria cara até doer a barriga. Ninguém desconfia de quem ri da coroa.'; } },
      {
        id: 'verso', nome: () => 'Puxar um verso a seu favor', teste: { skill: 'lingua', dc: 8 },
        fazer: ({ w, c }, ok) => {
          if (!ok) { risco(c, 0.1); return 'O verso saiu torto. Riram de você, e o bardo perguntou de onde você era.'; }
          const f = fio(w, 'disfarce:cancao', 'Na taverna, cantaram a favor do soberano', [{ label: 'Um desconhecido trocou a letra', amount: 2 }]);
          povo(w, 'valtheris', 'cena:cancao', 'Na taverna, cantaram a favor da coroa', 2, f);
          risco(c, 0.05);
          return 'Seu verso pega. Na terceira volta, a taverna canta a sua letra e não a dele. O bardo, ofendido, vai beber noutro lugar.';
        },
      },
      { id: 'sair', nome: () => 'Trocar de mesa', fazer: ({ c }) => { risco(c, -0.03); return 'Você leva o caneco para o fundo. A canção tem doze estrofes. Você ouve todas.'; } },
    ],
  },
  {
    id: 'tav:sal', ambiente: () => 'taverna',
    titulo: () => 'Sal sem pedágio',
    texto: () => 'Um marinheiro estrangeiro senta ao seu lado e oferece, em voz baixa, sal barato, que nunca passou pelo pedágio do porto.',
    opcoes: [
      { id: 'avisar', nome: () => 'Avisar a guarda do porto na saída', fazer: ({ w }) => { w.treasury.coin += APREENSAO; const f = fio(w, 'disfarce:sal', 'A guarda do porto apreendeu sal sem pedágio', [{ label: 'Sal apreendido e vendido', amount: APREENSAO }], { value: APREENSAO, unit: 'coroas' }); grupo(w, 'liga', 'cena:sal', 'A guarda do porto anda apertando os barcos', -1, f); return `De madrugada, a guarda abriu o porão do barco. ${APREENSAO} coroas de sal foram para o cofre. Os mercadores da Liga vão reclamar de tanta revista.`; } },
      { id: 'comprar', nome: () => 'Comprar um saco, para ver como se faz', fazer: ({ w }) => { moedas(w, 20); fio(w, 'disfarce:sal', 'O sal passa por fora do pedágio', [{ label: `Pedágio do porto: ${Math.round(w.tolls * 100)}%` }, { label: 'Quanto mais alto, mais barcos fogem dele' }]); return `O sal custa metade do preço da praça. O marinheiro explica, rindo, que com o pedágio em ${Math.round(w.tolls * 100)}% ninguém honesto consegue vender.`; } },
      { id: 'ignorar', nome: () => 'Fingir que não ouviu', fazer: () => 'O marinheiro dá de ombros e vai oferecer a outro. Alguém vai comprar.' },
    ],
  },
  // ----- quartel -----
  {
    id: 'qua:dados', ambiente: () => 'quartel',
    titulo: () => 'Dados viciados',
    texto: () => 'Dois soldados se levantam ao mesmo tempo, por causa de um jogo de dados. Um já tem a faca na mão. O sargento não está.',
    opcoes: [
      {
        id: 'separar', nome: () => 'Entrar no meio dos dois', teste: { skill: 'aco', dc: 9 },
        fazer: ({ w, c }, ok) => {
          risco(c, ok ? 0.12 : 0.18);
          if (!ok) return 'Você entra no meio e leva um empurrão que derruba o banco. Os dois param, mais por espanto que por respeito.';
          const f = fio(w, 'disfarce:dados', 'Um desconhecido separou uma briga na cantina', [{ label: 'Os soldados contam a história', amount: 2 }]);
          grupo(w, 'exercito', 'cena:dados', 'Alguém de fora separou uma briga na cantina', 2, f);
          return 'Você segura o pulso da faca e fala baixo até o homem soltar. A cantina inteira viu. Alguém pergunta de que guarnição você é.';
        },
      },
      {
        id: 'dados', nome: () => 'Pegar os dados e olhar de perto', teste: { skill: 'faro', dc: 8 },
        fazer: ({ w, c }, ok) => {
          if (!ok) { risco(c, 0.12); return 'Os dados parecem normais. Agora os dois olham feio para você.'; }
          risco(c, 0.04);
          const f = fio(w, 'disfarce:dados', 'Dados viciados na cantina', [{ label: 'Um desconhecido mostrou o truque' }]);
          grupo(w, 'exercito', 'cena:dados', 'Desmascararam um trapaceiro na cantina', 1, f);
          return 'Um dos dados cai sempre no seis. Você mostra a todos. O trapaceiro sai debaixo de vaia, e a faca volta para a bainha.';
        },
      },
      { id: 'sargento', nome: () => 'Ir chamar o sargento', fazer: () => 'O sargento chega e põe os dois de castigo. Ninguém lembra de quem foi chamar.' },
    ],
  },
  {
    id: 'qua:soldo', ambiente: () => 'quartel',
    titulo: () => 'As botas do recruta',
    texto: ({ w }) => { const m = w.provinces.valtheris.garrison.monthsUnpaid; return m > 0 ? `Um recruta conta que vendeu as botas para mandar dinheiro à mãe. O soldo está ${m >= 2 ? `há ${Math.floor(m)} meses` : 'um mês'} atrasado.` : 'Um recruta conta que vendeu as botas para pagar o remédio da mãe. O soldo veio, mas não deu.'; },
    opcoes: [
      { id: 'bolsa', nome: () => 'Deixar a bolsa no banco dele, sem ser visto', fazer: ({ w }) => { moedas(w, BOLSA); const f = fio(w, 'disfarce:soldo', 'Um desconhecido deixou uma bolsa para um recruta', [{ label: 'A história corre no quartel', amount: 1 }]); grupo(w, 'exercito', 'cena:soldo', 'Alguém ajudou um recruta sem querer nada', 1, f); return 'Quando o recruta volta, acha a bolsa. Olha em volta, não vê ninguém, e chora escondido atrás do caldeirão.'; } },
      { id: 'prometer', nome: () => 'Dizer que o soldo vai chegar, que você sabe de fonte segura', fazer: ({ w, c }) => { risco(c, 0.08); const m = w.provinces.valtheris.garrison.monthsUnpaid; fio(w, 'disfarce:soldo', 'Na cantina, você prometeu soldo', [{ label: m > 0 ? `Meses sem soldo na capital: ${m.toFixed(1).replace('.', ',')}` : 'O soldo da capital está em dia' }]); return m > 0 ? 'O recruta pergunta que fonte é essa. Você não sabe responder sem mentir. Ele agradece mesmo assim. Agora a palavra é sua.' : 'O recruta sorri, aliviado. Pelo menos isso é verdade.'; } },
      { id: 'ouvir', nome: () => 'Só ouvir', fazer: ({ w }) => { const g = w.provinces.valtheris.garrison; return `Você ouve até o fim. Ele não pede nada. A moral da guarnição está em ${Math.round(g.morale * 100)}%, e agora você sabe o rosto que esse número tem.`; } },
    ],
  },
  {
    id: 'qua:veterano', ambiente: () => 'quartel',
    titulo: () => 'O homem que serviu com Teodoro',
    texto: () => 'Um veterano manco jura que serviu com Teodoro III e conta como o velho rei comia caldo com os soldados, em tigela de lata.',
    opcoes: [
      { id: 'perguntar', nome: () => 'Perguntar como Teodoro decidia as coisas difíceis', fazer: ({ w }) => { const a = w.agenda as AgendaState; (a.estudo ??= {}).mao = (a.estudo.mao ?? 0) + 1; fio(w, 'disfarce:veterano', 'O veterano ensinou o que viu Teodoro fazer', [{ label: 'Conta como uma noite de estudo de Mão Firme' }]); return '"Ele nunca decidia com fome nem com raiva", diz o veterano. "Comia primeiro, dormia, e de manhã ninguém mudava a cabeça dele." Você guarda isso como quem guarda uma moeda.'; } },
      { id: 'brindar', nome: () => 'Erguer o caneco a Teodoro', fazer: ({ w, c }) => { risco(c, 0.03); const f = fio(w, 'disfarce:veterano', 'Brindaram ao velho rei na cantina', [{ label: 'O quartel lembra de Teodoro com carinho', amount: 1 }]); grupo(w, 'exercito', 'cena:veterano', 'Brindaram a Teodoro na cantina', 1, f); return 'A cantina inteira ergue os canecos. "A Teodoro!" Por um instante, ninguém está com fome.'; } },
      { id: 'duvidar', nome: () => 'Dizer que Teodoro nunca pisou ali', fazer: ({ c }) => { risco(c, 0.1); return '"E você lá sabe?", diz o veterano, e mostra a cicatriz. A cantina ri de você. Ele tinha razão: Teodoro pisou, sim.'; } },
    ],
  },
  // ----- cozinhas -----
  {
    id: 'coz:prata', ambiente: () => 'cozinhas',
    titulo: () => 'A colher de prata',
    texto: () => 'A governanta acusa uma copeira de ter roubado uma colher de prata. A menina chora e jura que não. Amanhã de manhã ela vai para a rua.',
    opcoes: [
      {
        id: 'ler', nome: () => 'Olhar bem para as duas e dizer quem mente', teste: { skill: 'rostos', dc: 8 },
        fazer: ({ w, c }, ok) => {
          if (!ok) { risco(c, 0.12); return 'Você aponta a governanta. Ela fica vermelha de raiva, não de culpa, e pergunta quem é você para dizer isso.'; }
          risco(c, 0.06);
          fio(w, 'disfarce:prata', 'Nas cozinhas, uma copeira foi salva da rua', [{ label: 'Um desconhecido viu quem mentia' }]);
          if (!gone(w, 'brasia')) lembrar(w, 'brasia', { id: 'cena:prata', label: 'Alguém de avental salvou a copeira nas cozinhas', weight: 1 }, false);
          return 'A governanta pisca demais quando fala da colher. Você diz isso em voz alta. A colher aparece no avental dela, e a menina fica.';
        },
      },
      {
        id: 'procurar', nome: () => 'Procurar a colher', teste: { skill: 'faro', dc: 7 },
        fazer: (_x, ok) => (ok ? 'A colher estava no ralo da pia, onde caiu de manhã. Ninguém roubou nada. A governanta pede desculpas de má vontade.' : 'Você procura por baixo de tudo e não acha nada. A menina vai para a rua de manhã.'),
      },
      { id: 'calar', nome: () => 'Não se meter', fazer: ({ w }) => { fio(w, 'disfarce:prata', 'Uma copeira foi mandada embora', [{ label: 'Acusada de roubar uma colher de prata' }]); return 'De manhã, a menina sai pelo portão com uma trouxa. A colher aparece na semana seguinte, no ralo da pia.'; } },
    ],
  },
  {
    id: 'coz:vinho', ambiente: () => 'cozinhas', quando: ({ w }) => !!tramaAberta(w) && !tramaAberta(w)!.revelada,
    titulo: () => 'Um copeiro que ninguém conhece',
    texto: () => 'Um copeiro que ninguém da cozinha conhece mexe nas garrafas do vinho da mesa real e sai pela porta dos fundos, depressa.',
    opcoes: [
      {
        id: 'seguir', nome: () => 'Ir atrás dele', teste: { skill: 'faro', dc: 8 },
        fazer: ({ w, c }, ok) => {
          const t = tramaAberta(w)!;
          if (!ok) { risco(c, 0.08); return 'Ele some no escuro do pátio. Você volta com as mãos vazias e o coração aos pulos.'; }
          t.revelada = true;
          registrarPista(w, { dia: w.day, como: 'disfarce', texto: `Disfarçado na cozinha, você seguiu um copeiro até a porta de ${quem(t.lider)}.`, aponta: t.lider, verdade: true });
          fio(w, 'trama:revelada', `Quem trama: ${quem(t.lider)}`, [{ label: 'Você seguiu um copeiro disfarçado até a porta certa' }]);
          return `Você o segue pelo pátio até uma porta lateral. Quem abre é gente de ${quem(t.lider)}. Agora você sabe quem trama.`;
        },
      },
      { id: 'trocar', nome: () => 'Trocar as garrafas sem dizer nada', fazer: () => 'Você troca as garrafas e derrama as outras no ralo. Talvez fosse só vinho roubado. Talvez não.' },
      { id: 'deixar', nome: () => 'Deixar para lá', fazer: () => 'O vinho chega à mesa real no dia seguinte. Era só vinho. Desta vez.' },
    ],
  },
  {
    id: 'coz:sobras', ambiente: () => 'cozinhas', quando: ({ w }) => !tramaAberta(w) || !!tramaAberta(w)!.revelada,
    titulo: () => 'As sobras do banquete',
    texto: () => 'Os cozinheiros raspam as sobras do jantar da corte para o balde dos porcos. Lá fora, no portão, tem gente esperando no frio.',
    opcoes: [
      { id: 'portao', nome: () => 'Levar o balde ao portão você mesmo', fazer: ({ w, c }) => { risco(c, 0.08); const f = fio(w, 'disfarce:sobras', 'As sobras do castelo foram para o portão', [{ label: 'Quem esperava no frio comeu', amount: 2 }]); povo(w, 'valtheris', 'cena:sobras', 'Deram de comer no portão do castelo', 2, f); return 'Você leva o balde ao portão. Ninguém agradece em voz alta. Uma velha segura a sua mão um pouco mais do que precisava.'; } },
      { id: 'mandar', nome: () => 'De manhã, mandar que as sobras vão sempre ao portão', fazer: ({ w }) => { const f = fio(w, 'disfarce:sobras', 'Ordem: as sobras do castelo vão ao portão', [{ label: 'O cozinheiro-mor reclama do trabalho' }, { label: 'O portão agradece', amount: 2 }]); povo(w, 'valtheris', 'cena:sobras', 'O castelo agora dá as sobras no portão', 2, f); exemplo(w, { lado: 1, mao: -1 }, 'quando você mandou dar as sobras do castelo a quem espera no portão'); return 'De manhã, a ordem vem do quarto real. Os cozinheiros resmungam. A fila no portão dobra em uma semana.'; } },
      { id: 'deixar', nome: () => 'Deixar como sempre foi', fazer: () => 'O balde vai para os porcos. O portão espera até o sino e depois se dispersa.' },
    ],
  },
  {
    id: 'coz:fofoca', ambiente: () => 'cozinhas',
    titulo: ({ w }) => (w.familia?.conjuge ? 'O que as criadas dizem do seu casamento' : 'Quem as criadas casariam com a coroa'),
    texto: ({ w }) => {
      const c = w.familia?.conjuge;
      if (c) return `As criadas comentam o seu casamento. Uma jura que ${PRETENDENTES[c.id].name.split(' ')[0]} anda triste pelos corredores; outra jura que é só cansaço.`;
      return 'As criadas apostam, rindo, com quem a coroa vai se casar. Cada uma tem a sua candidata e o seu motivo.';
    },
    opcoes: [
      {
        id: 'ouvir', nome: () => 'Ouvir até o fim',
        fazer: ({ w }) => {
          const c = w.familia?.conjuge;
          if (c) return `No fim, a cozinheira mais velha resolve: "${PRETENDENTES[c.id].name.split(' ')[0]} ${afetoPalavra(afetoDe(w, c.id)).toLowerCase() === 'apaixonado' ? 'anda é apaixonad' + (PRETENDENTES[c.id].female ? 'a' : 'o') + ', boba' : 'precisa é de uma tarde com quem casou'}." As outras concordam.`;
          const ids = Object.keys(PRETENDENTES) as (keyof typeof PRETENDENTES)[];
          const melhor = ids.sort((a, b) => afetoDe(w, b) - afetoDe(w, a))[0];
          return `No fim, quase todas apostam em ${PRETENDENTES[melhor].name}. "Olha para a coroa como quem olha para pão quente", diz uma. Você sai com as orelhas quentes.`;
        },
      },
      { id: 'rir', nome: () => 'Rir e apostar também', fazer: ({ c }) => { risco(c, -0.04); return 'Você aposta uma moeda em ninguém. As criadas riem de você. Ninguém ri de quem é da coroa, então ninguém desconfia.'; } },
    ],
  },
];

const RECONHECIDO: Batida = {
  id: 'reconhecido',
  ambiente: ({ c }) => lugar(c),
  titulo: () => 'Reconheceram você',
  texto: ({ w }) => `Na hora de pagar, alguém parou de rir e ficou olhando. "É… é ${oSob(w)}?" O lugar inteiro virou para você.`,
  opcoes: [
    { id: 'brindar', nome: () => 'Rir e pagar uma rodada', fazer: ({ w }) => sairDoDisfarce(w, 'brindar', true) },
    { id: 'fininho', nome: () => 'Sair de fininho', fazer: ({ w }) => sairDoDisfarce(w, 'fininho', true) },
  ],
};

// ---------- a viagem ----------
const ESTRADA: Batida[] = [
  {
    id: 'est:ponte', ambiente: () => 'estrada',
    titulo: ({ c }) => `A estrada para ${nomeP(prov(c))}`,
    texto: ({ c }) => `No caminho para ${nomeP(prov(c))}, a ponte do rio caiu com as chuvas. Os camponeses atravessam a vau, com água pela cintura e as crianças nos ombros.`,
    opcoes: [
      { id: 'refazer', nome: () => `Mandar refazer a ponte com dinheiro da coroa (${PONTE} coroas)`, fazer: (x) => { const p = prov(x.c); moedas(x.w, PONTE); const f = fio(x.w, `viagem:ponte:${p}`, `A coroa refaz a ponte de ${nomeP(p)}`, [{ label: 'Pago pelo cofre', amount: -PONTE }, { label: 'O povo de lá não esquece', amount: 4 }], { value: PONTE, unit: 'coroas' }); povo(x.w, p, 'cena:ponte', 'O soberano refez a nossa ponte', 4, f); verViagem(x, { lado: 1, animo: 1 }, 'quando você mandou fazer uma ponte nova no meio da viagem'); return `Os pedreiros chegam em dez dias. Até lá, o povo de ${nomeP(p)} já sabe quem pagou.${comHerdeiro(x, 'perguntou quanto custa uma ponte, e anotou num papel.')}`; } },
      { id: 'carregar', nome: () => 'Descer da carruagem e ajudar a atravessar', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:vau:${p}`, `${Cap(oSob(x.w))} atravessou o rio a pé com o povo`, [{ label: 'Molhado até a cintura', amount: 3 }]); povo(x.w, p, 'cena:vau', 'O soberano entrou no rio com a gente', 3, f); verViagem(x, { lado: 2, animo: 1 }, 'quando você entrou no rio para carregar as crianças dos outros'); return `Você chega do outro lado com a roupa encharcada e uma criança que não é sua no colo. A guarda não sabe onde enfiar a cara.${comHerdeiro(x, 'entrou na água atrás de você, sem pedir licença.')}`; } },
      { id: 'contornar', nome: () => 'Seguir pelo caminho mais longo', fazer: (x) => { verViagem(x, { animo: -1 }, 'quando você deu a volta para não molhar a carruagem'); return `A volta pelo vale custa um dia. Da janela, você vê o povo ainda atravessando a vau.${comHerdeiro(x, 'ficou olhando para trás até o rio sumir.')}`; } },
    ],
  },
  {
    id: 'est:salteadores', ambiente: () => 'estrada',
    titulo: () => 'Salteadores na mata',
    texto: ({ c }) => `Os batedores voltam correndo: há salteadores na mata antes de ${nomeP(prov(c))}. Dizem que são camponeses que perderam a terra para a casa da região.`,
    opcoes: [
      {
        id: 'cercar', nome: () => 'Mandar a guarda cercar a mata', teste: { skill: 'aco', dc: 8 },
        fazer: (x, ok) => {
          const p = prov(x.c);
          verViagem(x, { mao: 1, animo: 1 }, 'quando você mandou a guarda cercar os homens da mata');
          if (!ok) return `A guarda entra na mata e só acha fogueiras apagadas. Os homens conhecem o mato melhor que soldado da capital.${comHerdeiro(x, 'ficou decepcionad' + (filhoDe(x.w, x.c.herdeiro)?.female ? 'a' : 'o') + ' com o fim sem luta.')}`;
          const f = fio(x.w, `viagem:mata:${p}`, `A guarda limpou a estrada de ${nomeP(p)}`, [{ label: 'A estrada ficou segura', amount: 1 }]);
          grupo(x.w, 'exercito', 'cena:mata', 'A guarda do soberano limpou uma estrada', 1, f);
          grupo(x.w, casaDe(p), 'cena:mata', 'O soberano limpou a nossa estrada', 2, f);
          return `Seis homens magros saem da mata com as mãos para cima. A estrada fica segura. Ninguém pergunta o que vai ser deles.${comHerdeiro(x, 'olhou para eles o tempo todo, sem piscar.')}`;
        },
      },
      {
        id: 'conversar', nome: () => 'Ir falar com eles, só com dois guardas', teste: { skill: 'encanto', dc: 9 },
        fazer: (x, ok) => {
          const p = prov(x.c);
          verViagem(x, { lado: 2, mao: -1, animo: 1 }, 'quando você foi conversar com os salteadores, quase sem guarda');
          if (!ok) return `Você grita para dentro da mata que só quer conversar. Ninguém responde. Na volta, a guarda finge que não achou loucura.${comHerdeiro(x, 'achou que foi a coisa mais corajosa que já viu.')}`;
          const f = fio(x.w, `viagem:mata:${p}`, `${Cap(oSob(x.w))} ouviu os homens da mata`, [{ label: 'Perderam a terra para a casa', amount: 3 }, { label: 'A casa não gostou', amount: -2 }]);
          povo(x.w, p, 'cena:mata', 'O soberano ouviu até os homens da mata', 3, f);
          grupo(x.w, casaDe(p), 'cena:mata', 'O soberano deu ouvidos a ladrões', -2, f);
          return `Eles saem desconfiados. O mais velho conta como a casa tomou a terra. Você promete olhar o caso. A ${groupName(casaDe(p))} vai saber disso antes de você chegar.${comHerdeiro(x, 'sentou junto e dividiu o pão com um deles.')}`;
        },
      },
      { id: 'desviar', nome: () => 'Dar a volta pela estrada do rio', fazer: (x) => { verViagem(x, { animo: -1 }, 'quando você mandou desviar dos salteadores'); return `A volta custa meio dia. Na estrada do rio não há ninguém, só garças.${comHerdeiro(x, 'dormiu no caminho.')}`; } },
    ],
  },
  {
    id: 'est:menino', ambiente: () => 'estrada',
    titulo: () => 'Um papel dobrado',
    texto: () => 'Um menino corre ao lado da carruagem por meia légua, com um papel dobrado na mão: uma petição escrita por alguém que sabe escrever melhor que ele.',
    opcoes: [
      { id: 'ler', nome: () => 'Parar e ler ali mesmo', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:menino:${p}`, 'Você parou a comitiva para ler uma petição', [{ label: 'A vila inteira soube', amount: 2 }]); povo(x.w, p, 'cena:menino', 'O soberano parou a carruagem por um menino', 2, f); verViagem(x, { lado: 1, palavra: 1 }, 'quando você parou a carruagem para ler o papel de um menino'); return `O papel pede um poço novo para a vila. O menino espera, sem fôlego, enquanto você lê duas vezes.${comHerdeiro(x, 'perguntou o nome do menino.')}`; } },
      { id: 'secretario', nome: () => 'Mandar o secretário guardar o papel', fazer: (x) => { verViagem(x, { lado: -1 }, 'quando você mandou o secretário guardar o papel do menino'); return `O secretário guarda o papel na pasta, junto com outros quarenta. O menino fica parado na estrada.${comHerdeiro(x, 'achou que isso é o que reis fazem.')}`; } },
      { id: 'levar', nome: () => 'Dar uma moeda e um lugar na comitiva até a vila', fazer: (x) => { const p = prov(x.c); moedas(x.w, 5); const f = fio(x.w, `viagem:menino:${p}`, 'Um menino chegou à vila na comitiva real', [{ label: 'A vila não acreditou', amount: 2 }]); povo(x.w, p, 'cena:menino', 'Um dos nossos chegou na carruagem do soberano', 2, f); verViagem(x, { lado: 1, animo: 1 }, 'quando você deu carona a um menino da estrada'); return `O menino chega à vila sentado ao lado do cocheiro, com a moeda na boca para não perder.${comHerdeiro(x, 'e ele brigaram pela janela o caminho inteiro.')}`; } },
    ],
  },
  {
    id: 'est:romaria', ambiente: () => 'estrada', quando: ({ w }) => !!w.groups.igreja,
    titulo: () => 'Uma romaria na estrada',
    texto: () => 'Uma romaria da Ordem da Fé ocupa a estrada inteira, devagar, cantando. A comitiva para atrás deles.',
    opcoes: [
      { id: 'caminhar', nome: () => 'Descer e caminhar um trecho com os romeiros', fazer: (x) => { const f = fio(x.w, 'viagem:romaria', `${Cap(oSob(x.w))} caminhou com uma romaria`, [{ label: 'A Ordem da Fé gostou', amount: 2 }]); grupo(x.w, 'igreja', 'cena:romaria', 'O soberano caminhou com os romeiros', 2, f); verViagem(x, { lado: 1 }, 'quando você caminhou com os romeiros'); return `Você caminha uma légua entre velhas que rezam e homens descalços. Ninguém pede nada. É a primeira légua em silêncio desde a coroação.${comHerdeiro(x, 'aprendeu a canção dos romeiros e não parou mais de cantar.')}`; } },
      { id: 'abrir', nome: () => 'Mandar abrir caminho', fazer: (x) => { const f = fio(x.w, 'viagem:romaria', 'A comitiva abriu caminho no meio de uma romaria', [{ label: 'A Ordem da Fé não gostou', amount: -2 }]); grupo(x.w, 'igreja', 'cena:romaria', 'A comitiva real atravessou a nossa romaria', -2, f); verViagem(x, { mao: 1, animo: 1 }, 'quando você mandou os romeiros saírem da estrada'); return `A guarda empurra os romeiros para a vala. A canção para. A Ordem da Fé vai saber.${comHerdeiro(x, 'achou divertido ver a guarda gritando.')}`; } },
      { id: 'esperar', nome: () => 'Esperar que passem', fazer: (x) => { verViagem(x, { animo: -1, mao: -1 }, 'quando você esperou a romaria passar'); return `Você espera duas horas. O cocheiro dorme. A romaria passa e acena.${comHerdeiro(x, 'contou os romeiros: trezentos e doze.')}`; } },
    ],
  },
];

const BANQUETE: Batida = {
  id: 'salao', ambiente: () => 'salao',
  titulo: ({ c }) => `O banquete de ${nomeP(prov(c))}`,
  texto: ({ w, c }) => {
    const p = prov(c), casa = w.groups[casaDe(p)];
    const pede = !casa || casa.acceptance < 0 ? 'que a coroa reconheça, diante de todos, que a casa foi esquecida nos últimos anos' : PROV_DATA[p].foreign ? `homens da guarda real na fronteira com ${PROV_DATA[p].foreign}, pagos pela coroa` : 'que o vinho da casa entre no porto da capital sem pedágio';
    return `Os senhores de ${nomeP(p)}, da ${groupName(casaDe(p))}, dão um banquete em sua honra. Na hora da sobremesa, o velho senhor se levanta, ergue a taça e pede ${pede}. O salão inteiro espera a sua resposta.`;
  },
  opcoes: [
    { id: 'conceder', nome: () => 'Conceder, ali mesmo, diante de todos', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:banquete:${p}`, `Você concedeu o pedido da ${groupName(casaDe(p))}`, [{ label: 'A casa ganhou diante de todos', amount: 4 }, { label: 'O povo de lá viu de longe', amount: -1 }]); grupo(x.w, casaDe(p), 'cena:banquete', 'O soberano nos atendeu no nosso salão', 4, f); povo(x.w, p, 'cena:banquete', 'O soberano só ouviu os senhores', -1, f); verViagem(x, { lado: -2 }, 'quando você disse sim ao senhor no banquete, na frente de todos'); return `O salão aplaude de pé. O velho senhor beija o seu anel. Lá fora, os criados que serviam a mesa trocam um olhar.${comHerdeiro(x, 'ganhou um cavalo de presente do senhor no fim da noite.')}`; } },
    {
      id: 'brinde', nome: () => 'Erguer a taça e mudar de assunto', teste: { skill: 'peso', dc: 9 },
      fazer: (x, ok) => {
        const p = prov(x.c);
        const f = fio(x.w, `viagem:banquete:${p}`, ok ? 'Você calou o pedido com um brinde' : 'O brinde não calou o pedido', [{ label: ok ? 'A casa respeitou' : 'A casa se sentiu desconversada', amount: ok ? 1 : -2 }]);
        grupo(x.w, casaDe(p), 'cena:banquete', ok ? 'O soberano não se dobra fácil' : 'O soberano desconversou no nosso salão', ok ? 1 : -2, f);
        verViagem(x, { palavra: -1, animo: -1 }, 'quando você mudou de assunto no banquete em vez de responder');
        return ok ? `Você ergue a taça a ${nomeP(p)} e fala da colheita, dos cavalos, do vinho. O senhor entende o recado e se senta. Ninguém fica ofendido.${comHerdeiro(x, 'entendeu tudo e sorriu de canto.')}` : `Você ergue a taça e muda de assunto. O velho senhor repete o pedido, mais alto. O silêncio fica pesado até a sobremesa acabar.${comHerdeiro(x, 'ficou vermelh' + (filhoDe(x.w, x.c.herdeiro)?.female ? 'a' : 'o') + ' de vergonha por você.')}`;
      },
    },
    { id: 'recusar', nome: () => 'Recusar com franqueza', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:banquete:${p}`, `Você recusou o pedido da ${groupName(casaDe(p))}`, [{ label: 'A casa não esquece', amount: -3 }]); grupo(x.w, casaDe(p), 'cena:banquete', 'O soberano nos negou no nosso próprio salão', -3, f); verViagem(x, { palavra: 2 }, 'quando você disse não ao senhor no banquete, olhando nos olhos dele'); return `Você diz não e explica por quê. O velho senhor se senta devagar. O banquete continua, mas ninguém mais ri.${comHerdeiro(x, 'apertou a sua mão debaixo da mesa.')}`; } },
    { id: 'chamar', nome: () => 'Pedir que chamem o povo para a mesa', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:banquete:${p}`, 'O povo comeu no salão dos senhores', [{ label: 'O povo de lá não acredita até hoje', amount: 3 }, { label: 'A casa se sentiu humilhada', amount: -2 }]); povo(x.w, p, 'cena:banquete', 'O soberano chamou a gente para a mesa dos senhores', 3, f); grupo(x.w, casaDe(p), 'cena:banquete', 'O soberano encheu o nosso salão de camponeses', -2, f); verViagem(x, { lado: 2, animo: 1 }, 'quando você chamou os camponeses para comer na mesa dos senhores'); return `Os criados abrem as portas e o povo entra, sem jeito, de chapéu na mão. O velho senhor sorri como quem engole uma espinha.${comHerdeiro(x, 'sentou com as crianças da vila e sujou a roupa toda.')}`; } },
  ],
};

const PRACA: Batida[] = [
  {
    id: 'pov:pessoa', ambiente: () => 'salao',
    quando: ({ w, c }) => !!gentaDaProvincia(w, prov(c)),
    titulo: ({ w, c }) => `${PEOPLE_DATA[gentaDaProvincia(w, prov(c))!].name} na estalagem`,
    texto: ({ w, c }) => { const id = gentaDaProvincia(w, prov(c))!, P = PEOPLE_DATA[id]; return `Na última noite em ${nomeP(prov(c))}, ${P.name}, ${P.role.charAt(0).toLowerCase() + P.role.slice(1)}, aparece na estalagem sem ser chamad${P.female ? 'a' : 'o'}. Diz que só veio dar boa viagem. Não parece só isso.`; },
    opcoes: [
      { id: 'jantar', nome: () => 'Convidar para jantar', fazer: (x) => { const id = gentaDaProvincia(x.w, prov(x.c))!; lembrar(x.w, id, { id: 'cena:jantar', label: `Você jantou comigo em ${nomeP(prov(x.c))}`, weight: 3 }, false); verViagem(x, { lado: 1, palavra: 1 }, `quando você jantou com ${quem(id)} na estalagem`); return `Vocês jantam até tarde. ${Cap(quem(id))} fala da terra, da família, de coisas que não diria na sala do trono.${comHerdeiro(x, 'dormiu na cadeira no meio da conversa.')}`; } },
      { id: 'curto', nome: () => 'Receber rápido, de pé', fazer: (x) => { const id = gentaDaProvincia(x.w, prov(x.c))!; lembrar(x.w, id, { id: 'cena:jantar', label: `Você me recebeu de pé em ${nomeP(prov(x.c))}`, weight: -1 }, false); verViagem(x, { lado: -1 }, `quando você recebeu ${quem(id)} de pé e com pressa`); return `${Cap(quem(id))} entende o recado, deseja boa viagem e vai embora. Pela janela, você vê ${PEOPLE_DATA[id].female ? 'ela' : 'ele'} parar na rua, como quem esqueceu de dizer alguma coisa.`; } },
    ],
  },
  {
    id: 'pov:fome', ambiente: () => 'estrada',
    quando: ({ w, c }) => lowerHunger(w.provinces[prov(c)]) > 0.03,
    titulo: ({ c }) => `Tigelas vazias em ${nomeP(prov(c))}`,
    texto: ({ c }) => `Na praça de ${nomeP(prov(c))}, as mães fazem fila com tigelas vazias diante do celeiro da casa. O celeiro está trancado.`,
    opcoes: [
      { id: 'abrir', nome: () => 'Mandar abrir o celeiro da casa', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:fome:${p}`, `Você abriu o celeiro da ${groupName(casaDe(p))}`, [{ label: 'O povo comeu', amount: 5 }, { label: 'A casa perdeu grão e cara', amount: -3 }]); povo(x.w, p, 'cena:fome', 'O soberano abriu o celeiro dos senhores', 5, f); grupo(x.w, casaDe(p), 'cena:fome', 'O soberano abriu o nosso celeiro à força', -3, f); verViagem(x, { lado: 2, mao: -1 }, 'quando você mandou abrir o celeiro dos senhores para as mães da praça'); return `A tranca cede. As mães entram em silêncio e saem chorando com as tigelas cheias. O senhor da casa assiste da janela.${comHerdeiro(x, 'ajudou a encher as tigelas.')}`; } },
      { id: 'pagar', nome: () => `Comprar pão com o dinheiro da coroa (${PAO} coroas)`, fazer: (x) => { const p = prov(x.c); moedas(x.w, PAO); const f = fio(x.w, `viagem:fome:${p}`, `A coroa pagou pão em ${nomeP(p)}`, [{ label: 'Pago pelo cofre', amount: -PAO }, { label: 'O povo comeu', amount: 4 }], { value: PAO, unit: 'coroas' }); povo(x.w, p, 'cena:fome', 'O soberano pagou o nosso pão', 4, f); verViagem(x, { lado: 1, mao: -1 }, 'quando você pagou pão para a praça inteira'); return `Os padeiros trabalham a noite toda. De manhã, a praça cheira a pão. A casa não perdeu nada, e o cofre sentiu.${comHerdeiro(x, 'comeu o primeiro pão e queimou a língua.')}`; } },
      { id: 'ouvir', nome: () => 'Ouvir cada uma, até a última', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:fome:${p}`, `Você ouviu as mães de ${nomeP(p)}`, [{ label: `Fome de verdade: ${Math.round(lowerHunger(x.w.provinces[p]) * 100)}% dos camponeses` }, { label: 'Foram ouvidas', amount: 2 }]); povo(x.w, p, 'cena:fome', 'O soberano ouviu as mães da praça', 2, f); verViagem(x, { lado: 1, palavra: 1 }, 'quando você ouviu as mães da praça uma por uma'); return `Você ouve até o sol baixar. Nenhuma tigela se enche, mas cada uma disse o que tinha para dizer, e você sabe agora o tamanho da fome.${comHerdeiro(x, 'ficou do seu lado o tempo todo, sem reclamar.')}`; } },
    ],
  },
  {
    id: 'pov:ferreiro', ambiente: () => 'estrada',
    quando: ({ w, c }) => lowerHumor(w.provinces[prov(c)]) < 0,
    titulo: () => 'Um ferreiro grita na praça',
    texto: ({ c }) => `Na praça de ${nomeP(prov(c))}, um ferreiro sobe num caixote e grita que a coroa só aparece para cobrar. Muita gente concorda com a cabeça.`,
    opcoes: [
      { id: 'descer', nome: () => 'Descer e ouvir o ferreiro até o fim', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:ferreiro:${p}`, 'Você ouviu o ferreiro na praça', [{ label: 'A praça viu', amount: 2 }]); povo(x.w, p, 'cena:ferreiro', 'O soberano ouviu o ferreiro sem mandar calar', 2, f); verViagem(x, { lado: 1, mao: -1 }, 'quando você ouviu o ferreiro gritar com você na praça'); return `O ferreiro grita até cansar. Depois, sem saber o que fazer com as mãos, aceita o seu aperto de mão.${comHerdeiro(x, 'ficou com medo dele no começo e com pena no fim.')}`; } },
      { id: 'prender', nome: () => 'Mandar a guarda prender o ferreiro', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:ferreiro:${p}`, 'A guarda prendeu um ferreiro na praça', [{ label: 'A praça não esquece', amount: -4 }]); povo(x.w, p, 'cena:ferreiro', 'O soberano mandou prender quem falou', -4, f); verViagem(x, { mao: 2, palavra: -1 }, 'quando você mandou prender o ferreiro que gritava'); return `A guarda arrasta o ferreiro do caixote. A praça esvazia em silêncio. Ninguém mais grita, e ninguém mais acena.${comHerdeiro(x, 'perguntou se ele ia apanhar.')}`; } },
      {
        id: 'responder', nome: () => 'Responder de cima do mesmo caixote', teste: { skill: 'lingua', dc: 9 },
        fazer: (x, ok) => {
          const p = prov(x.c);
          const f = fio(x.w, `viagem:ferreiro:${p}`, ok ? 'Você ganhou a praça do ferreiro' : 'A praça ficou com o ferreiro', [{ label: ok ? 'A praça aplaudiu' : 'A praça vaiou', amount: ok ? 3 : -1 }]);
          povo(x.w, p, 'cena:ferreiro', ok ? 'O soberano respondeu de igual para igual' : 'O soberano subiu no caixote e perdeu', ok ? 3 : -1, f);
          verViagem(x, { animo: 2, palavra: 1 }, 'quando você subiu no caixote para responder o ferreiro');
          return ok ? `Você sobe no caixote e fala de pão, de ferro e de dívida, na língua deles. No fim, o ferreiro é o primeiro a bater palma.${comHerdeiro(x, 'repetiu o seu discurso inteiro na carruagem.')}` : `Você sobe no caixote, mas a praça é dele. Vaiam você até descer.${comHerdeiro(x, 'segurou a sua mão com força.')}`;
        },
      },
    ],
  },
  {
    id: 'pov:festa', ambiente: () => 'estrada',
    titulo: ({ c }) => `${nomeP(prov(c))} faz festa`,
    texto: ({ c }) => `${nomeP(prov(c))} faz festa para a comitiva: dança na praça, um porco no espeto e vinho ruim em canecos bons. Uma moça puxa você pela manga para a roda.`,
    opcoes: [
      {
        id: 'dancar', nome: () => 'Entrar na roda', teste: { skill: 'encanto', dc: 7 },
        fazer: (x, ok) => {
          const p = prov(x.c);
          const f = fio(x.w, `viagem:festa:${p}`, `${Cap(oSob(x.w))} dançou na praça de ${nomeP(p)}`, [{ label: ok ? 'Dançou bem' : 'Dançou mal, e riu de si mesm' + ela(x.w), amount: ok ? 3 : 1 }]);
          povo(x.w, p, 'cena:festa', 'O soberano dançou na nossa praça', ok ? 3 : 1, f);
          verViagem(x, { lado: 1, animo: 1 }, 'quando você dançou na praça com o povo');
          return ok ? `Você erra os primeiros passos e acerta o resto. A praça grita o seu nome.${comHerdeiro(x, 'dançou com todas as velhas da vila.')}` : `Você pisa no pé de três pessoas e cai sentado no feno. A praça ri, e você ri junto. Gostaram mais assim.${comHerdeiro(x, 'riu até soluçar.')}`;
        },
      },
      { id: 'anciaos', nome: () => 'Sentar com os anciãos', fazer: (x) => { const p = prov(x.c); const f = fio(x.w, `viagem:festa:${p}`, `Você ouviu os anciãos de ${nomeP(p)}`, [{ label: 'Os velhos gostaram', amount: 1 }]); povo(x.w, p, 'cena:festa', 'O soberano sentou com os velhos', 1, f); grupo(x.w, casaDe(p), 'cena:festa', 'O soberano respeitou os costumes', 1, f); verViagem(x, { animo: -1 }, 'quando você ficou com os velhos em vez de dançar'); return `Os anciãos contam de invernos ruins e reis antigos. Um deles lembra do seu nome antes da coroa. Ninguém mais ali lembra.${comHerdeiro(x, 'sumiu na festa e só voltou de madrugada.')}`; } },
      { id: 'cedo', nome: () => 'Recolher-se cedo', fazer: (x) => { verViagem(x, { lado: -1, animo: -1 }, 'quando você foi dormir cedo no dia da festa'); return `Da janela da estalagem, você ouve a festa até de manhã. Ninguém levou a mal. Ninguém vai lembrar também.${comHerdeiro(x, 'ficou na janela, olhando a roda.')}`; } },
    ],
  },
];

function gentaDaProvincia(w: World, p: ProvId): PersonId | undefined {
  return (Object.keys(PEOPLE_DATA) as PersonId[]).find((id) => PEOPLE_DATA[id].prov === p && !gone(w, id));
}

// ---------- o herdeiro pergunta ----------
const PERGUNTA: Batida = {
  id: 'filho:pergunta', ambiente: () => 'quarto',
  titulo: ({ w, c }) => `${filhoDe(w, c.alvo)?.nome ?? 'O herdeiro'} quer saber`,
  texto: ({ w, c }) => {
    const f = filhoDe(w, c.alvo)!, v = f.vistos![c.visto!];
    return `${f.nome} puxa a sua manga no corredor, longe da corte. "${Cap(v.texto)}… por quê?" Espera a resposta olhando nos seus olhos, como só criança olha.`;
  },
  opcoes: [
    { id: 'explicar', nome: () => 'Sentar no degrau e explicar o porquê, com calma', fazer: (x) => responderFilho(x, 'explicar') },
    { id: 'corrigir', nome: () => 'Dizer que nem tudo o que a coroa faz é para copiar', fazer: (x) => responderFilho(x, 'corrigir') },
    { id: 'calar', nome: () => 'Dizer que soberano não explica o que faz', fazer: (x) => responderFilho(x, 'calar') },
  ],
};
function responderFilho(x: Contexto, como: 'explicar' | 'corrigir' | 'calar') {
  const f = filhoDe(x.w, x.c.alvo)!, v = f.vistos![x.c.visto!];
  v.perguntado = true;
  responderAoFilho(x.w, f, v.eixo as Eixo, v.lado, como);
  const t = temperamento(f), el = f.female ? 'ela' : 'ele';
  const fa = fact(x.w, `filho:${f.id}`, `${f.nome} perguntou, e você ${como === 'explicar' ? 'explicou' : como === 'corrigir' ? 'disse para não copiar' : 'não explicou'}`, [{ label: `O que viu: ${v.texto}` }], { source: 'você mesmo' });
  const text = como === 'explicar'
    ? `Você explica sem pressa. ${f.nome} escuta tudo e, no fim, diz: "Então eu também faria assim." ${t === 'do-contra' ? `Você não tem certeza se ${el} disse isso para agradar.` : 'E sai correndo, satisfeit' + (f.female ? 'a' : 'o') + '.'}`
    : como === 'corrigir'
      ? `"Mas foi você que fez", diz ${f.nome}. Você concorda. ${Cap(el)} pensa um tempo e responde: "Então eu vou fazer diferente." ${t === 'calado' ? 'Fica calad' + (f.female ? 'a' : 'o') + ' o resto da tarde.' : 'Parece ter gostado da ideia.'}`
      : `${f.nome} abre a boca para perguntar de novo e fecha. Aprendeu alguma coisa, e não foi o que você queria ensinar. ${t === 'do-contra' ? `À noite, a ama conta que ${el} anda escondendo coisas embaixo da cama.` : `Na mesa, ${el} não pergunta mais nada.`}`;
  chron(x.w, { kind: 'reinado', weight: 1, fact: fa, title: `${f.nome} quis saber`, text });
  return text;
}

// ---------- o catálogo ----------
const CHEGADAS: Record<Lugar, Batida> = {
  taverna: chegada('taverna', (w) => `A taverna do porto cheira a sal e cerveja azeda. Ninguém olha para mais um ${roupa(w)} de capuz.`, 'Encostar no balcão, perto do dono', 'Sentar no canto mais escuro', 'Ajudar o dono a rolar um barril, como nos velhos tempos'),
  quartel: chegada('quartel', (w) => `A cantina do quartel é barulho de colher em prato de lata. Mais um ${roupa(w)} não chama atenção, desde que coma calado.`, 'Entrar na fila do caldo com os soldados', 'Sentar no fim do banco, longe da luz', 'Ir dar uma mão na cozinha do quartel'),
  cozinhas: chegada('cozinhas', (w) => `Nas cozinhas do palácio, de madrugada, ninguém olha para quem chega de avental. Você está a vinte passos do seu próprio quarto, vestid${ela(w)} de ${roupa(w)}.`, 'Sentar à mesa grande e descascar batatas', 'Ficar perto da lareira, de costas', 'Pegar o pano e trabalhar como antigamente'),
};
const TODAS: Batida[] = [OUVIR, RECONHECIDO, BANQUETE, PERGUNTA, ...INCIDENTES, ...ESTRADA, ...PRACA, ...Object.values(CHEGADAS), ...BATIDAS_DA_LINHAGEM];
const POR_ID = new Map(TODAS.map((b) => [b.id, b]));
const batida = (id: string) => POR_ID.get(id)!;

/** Sorteia uma batida do monte, sem repetir as vistas há pouco (do RNG do mundo: determinístico). */
function sortear(w: World, c: CenaFora, monte: Batida[]): string {
  const ok = monte.filter((b) => !b.quando || b.quando({ w, c }));
  const novas = ok.filter((b) => (w.cenasVistas?.[b.id] ?? -Infinity) < w.day - REPETE);
  const pool = novas.length ? novas : ok;
  return pool[Math.floor(rand(w.rng) * pool.length)].id;
}

// ---------- abrir ----------
/** Abre a noite disfarçada. `chance` é a que apareceu antes de sair; `ouvido`, o texto da verdade ouvida. */
export function abrirDisfarce(w: World, l: Lugar, chance: number, ouvido: string) {
  const c: CenaFora = { tipo: 'disfarce', alvo: l, batidas: [], passo: 0, desde: w.day, abre: w.day, risco: chance, sorte: rand(w.rng), ouvido };
  c.batidas = [CHEGADAS[l].id, OUVIR.id, sortear(w, c, INCIDENTES.filter((b) => b.ambiente({ w, c }) === l))];
  w.cenaFora = c;
}

/** O herdeiro que tem idade para ir na comitiva (o jogador escolhe se leva: pedido do Tales, 08/12/2026), ou undefined. */
export function herdeiroQuePodeIr(w: World): Filho | undefined {
  const h = w.familia?.filhos?.[0];
  const idade = h ? Math.floor((w.day - h.nasceu) / 360) : -1;
  return h && idade >= HERDEIRO_VIAJA[0] && idade < HERDEIRO_VIAJA[1] ? h : undefined;
}

/** Abre a viagem: a estrada logo, o banquete e a praça nos dias seguintes. Retorna o filho que foi junto. */
export function abrirViagem(w: World, p: ProvId, levaHerdeiro = false): Filho | undefined {
  const vai = levaHerdeiro ? herdeiroQuePodeIr(w) : undefined;
  const c: CenaFora = { tipo: 'viagem', alvo: p, batidas: [], passo: 0, desde: w.day, abre: w.day, ...(vai ? { herdeiro: vai.id } : {}) };
  c.batidas = [sortear(w, c, ESTRADA), BANQUETE.id, ''];
  c.batidas[2] = sortear(w, c, PRACA.filter((b) => b.id !== 'pov:festa' || lowerHumor(w.provinces[p]) >= 0));
  w.cenaFora = c;
  return vai;
}

/** Abre a pergunta do herdeiro, se for a hora e não houver outra cena aberta. Chamado todo mês. */
export function abrirPergunta(w: World): boolean {
  if (w.cenaFora && !w.cenaFora.fim) return false;
  const q = perguntaPendente(w);
  if (!q) return false;
  w.cenaFora = { tipo: 'filho', alvo: q.filho.id, batidas: [PERGUNTA.id], passo: 0, desde: w.day, abre: w.day, visto: q.filho.vistos!.indexOf(q.visto) };
  w.pauseRequest = w.pauseRequest ?? `${q.filho.nome} quer falar com você`;
  return true;
}

// ---------- ler ----------
const ctx = (w: World): Contexto | null => (w.cenaFora && !w.cenaFora.fim ? { w, c: w.cenaFora } : null);
const opcoesDe = (x: Contexto, b: Batida) => b.opcoes.filter((o) => !o.quando || o.quando(x));
const chanceDe = (w: World, t: { skill: SkillId; dc: number }) => chanceOf(skillOf(w, t.skill), 0, t.dc);

/** A cena que pode ser jogada agora (a batida aberta), ou null. */
export function cenaAberta(w: World): BatidaVista | null {
  const x = ctx(w);
  if (!x || w.day < x.c.abre) return null;
  const id = x.c.batidas[x.c.passo];
  const b = batida(id);
  if (!b) return null;
  const tipo = x.c.tipo;
  const eyebrow = tipo === 'disfarce' ? `Disfarçad${ela(w)} de ${roupa(w)}` : tipo === 'viagem' ? `A comitiva em ${nomeP(prov(x.c))}` : tipo === 'marco' || tipo === 'casa' ? olhoDaLinhagem(w, x.c) : 'No corredor do castelo';
  return {
    id, ambiente: b.ambiente(x), eyebrow, titulo: b.titulo(x), texto: b.texto(x),
    opcoes: opcoesDe(x, b).map((o) => ({ id: o.id, nome: o.nome(x), ...(o.teste ? { chance: chanceDe(w, o.teste), skill: o.teste.skill } : {}) })),
    ...(x.c.feito ? { feito: { texto: x.c.feito.texto } } : {}),
    ultimo: x.c.passo === x.c.batidas.length - 1 && !(tipo === 'disfarce' && id !== RECONHECIDO.id),
    fechar: tipo === 'disfarce' || tipo === 'viagem' ? 'Voltar ao castelo' : 'Seguir',
  };
}

/** Motivo para não aceitar esta escolha agora, ou null. */
export function podeNaCena(w: World, alvo?: string): string | null {
  const v = cenaAberta(w);
  if (!v) return 'Não há nenhuma cena aberta.';
  if (alvo === 'continuar') return v.feito ? null : 'Antes, escolha o que fazer.';
  if (v.feito) return 'Você já escolheu. Toque em Continuar.';
  return v.opcoes.some((o) => o.id === alvo) ? null : 'Essa escolha não existe aqui.';
}

// ---------- jogar ----------
/** Faz a escolha (ou continua). Retorna o texto e, se teve teste, o resultado. Chamado pela agenda. */
export function agirNaCena(w: World, alvo: string): { text: string; check?: CheckResult } {
  const x = ctx(w)!, c = x.c;
  if (alvo === 'continuar') { continuar(w, c); return { text: '' }; }
  const b = batida(c.batidas[c.passo]);
  const o = opcoesDe(x, b).find((y) => y.id === alvo)!;
  (w.cenasVistas ??= {})[b.id] = w.day;
  let ok = true, check: CheckResult | undefined;
  if (o.teste) {
    const chance = chanceDe(w, o.teste);
    ok = rand(w.rng) < chance;
    check = { id: `cena:${b.id}:${o.id}`, day: w.day, skill: o.teste.skill, chance, success: ok, title: o.nome(x), text: '' };
  }
  const texto = o.fazer(x, ok);
  if (check) check.text = texto;
  c.feito = { opcao: o.id, texto };
  return { text: texto, ...(check ? { check } : {}) };
}

function continuar(w: World, c: CenaFora) {
  delete c.feito;
  c.passo += 1;
  if (c.passo < c.batidas.length) {
    if (c.tipo === 'viagem') c.abre = Math.max(w.day, c.desde + VIAGEM_DIAS[c.passo]);
    return;
  }
  if (c.tipo === 'disfarce' && c.batidas[c.passo - 1] !== RECONHECIDO.id) {
    const final = clamp(c.risco ?? 0, RISCO_MIN, RISCO_MAX);
    const pego = (c.sorte ?? 1) < final;
    const l = lugar(c);
    const a = w.agenda as AgendaState;
    fio(w, `disfarce:fim:${l}`, pego ? 'Reconheceram o soberano disfarçado' : 'Ninguém reconheceu o soberano', [{ label: `Chance no fim da noite: ${Math.round(final * 100)}%` }]);
    if (pego) { a.reconhecido = l; c.batidas.push(RECONHECIDO.id); return; }
    c.fim = true;
    w.lastAgenda = { day: w.day, acao: 'disfarce', text: 'Você voltou antes do sino da meia-noite, e ninguém soube.' };
    const papo = abrirCenaRua(w, l, a.rua?.[l] ?? 0); // ninguém reconheceu: o freguês de sempre puxa conversa
    if (papo) a.papo = papo;
    return;
  }
  c.fim = true;
}

// ---------- o dia ----------
/** Todo dia: fecha o que ficou velho e pede pausa quando a próxima batida da viagem abre. Chamado por stepDay. */
export function cenasDiarias(w: World) {
  const c = w.cenaFora;
  if (!c || c.fim) return;
  if (c.tipo === 'disfarce' && Math.floor(w.day / 7) !== Math.floor(c.desde / 7)) { c.fim = true; return; } // a semana virou: a noite acabou
  if (c.tipo === 'viagem' && (!w.viagem || w.viagem.voltou || w.day >= w.viagem.ate)) { c.fim = true; return; }
  if (c.tipo === 'filho' && (w.day - c.desde > FILHO_ESPERA || !filhoDe(w, c.alvo))) { c.fim = true; return; }
  if ((c.tipo === 'marco' || c.tipo === 'casa') && !linhagemValida(w, c)) { c.fim = true; return; } // o filho ou o cônjuge não está mais aqui
  if (c.tipo === 'viagem' && w.day === c.abre && c.passo > 0) w.pauseRequest = w.pauseRequest ?? 'A viagem';
}

/** Para a tela: o filho que acompanha a comitiva aberta. */
export const herdeiroNaViagem = (w: World) => filhoDe(w, w.cenaFora && !w.cenaFora.fim ? w.cenaFora.herdeiro : undefined);
/** Para a tela e os testes: o nome da habilidade de um teste. */
export const nomeHabilidade = (k: SkillId) => SKILL_DATA[k].name;
