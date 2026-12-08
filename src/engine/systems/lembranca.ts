// Como o soberano será lembrado (PROPOSTA, thread "Criar o fim do reinado e o legado", 08/12/2026).
// Ideia CONFIRMADA pelo Tales ("pode fazer todas", 08/12/2026): um encerramento do reinado que conta como o soberano
// será lembrado, tirado da Crônica, da memória da corte, das ambições e do herdeiro. Textos e regras são PROPOSTA.
//
// Quando o reinado acaba (morte anunciada ou abdicação), o legado chama `lembrancaDoReinado` antes de passar a coroa.
// O resultado fica guardado no reinado (w.legado.reinados[i].lembranca) e a tela abre como uma cerimônia em páginas:
// o momento, o que a corte diz, o que o reino conta, o nome que a Crônica dá e quem herda. Depois fica no Livro dos
// reinados, na Biblioteca, para reler.
// Regras de imersão (ADR-0017): nada disso é mostrado antes; quem joga só descobre na cerimônia.
// Nada se repete igual: as falas vêm da memória de cada pessoa, e a ordem das variantes gira com o reinado.
// Não usa o RNG do mundo (as escolhas são por índice), para não mudar o resto da partida.
import { PROV_DATA } from '../../data/eldoria';
import { PEOPLE_DATA } from '../../data/elenco';
import { DESPEDIDAS, VOZES_DO_POVO } from '../../data/despedidas';
import { PRETENDENTES } from '../../data/pretendentes';
import { clamp } from '../core';
import { PEOPLE, PROVS } from '../types';
import type { Dispatch, PersonId, ProvId, Sovereign, World } from '../types';
import { disposition, forSovereign, gone } from './elenco';

// ---------- calibração (todas PROPOSTA) ----------
const VOZES = 3; // quantas pessoas da corte falam na cerimônia (fora o cônjuge)
const HUMOR = 2; // a partir daqui (para mais ou para menos), a pessoa tem sentimento formado
const MARCOS = 3; // quantos momentos da Crônica a cerimônia lembra
const LEMBRA_MAX = 90;
const RODAS: PersonId[][] = [['brasia', 'pardal', 'rosalva', 'otaviano'], ['vhalmar', 'ysolene', 'clemencia'], ['ulric', 'isaura', 'teseu', 'lisandro', 'bento']]; // o castelo, os salões, o reino de fora // lembranças mais longas que isto não cabem na fala
const HERANCA = 0.3; // quanto do que a corte sentia pelo soberano anterior passa para quem herda
const POVO_BOM = 20, POVO_MAU = -20; // aceitação do povo de uma província que vira saudade ou alívio

export interface Voz {
  quem: string; // id do elenco ou do cônjuge
  nome: string;
  fem: boolean;
  face: Dispatch['face'];
  idade?: number;
  humor: number; // o que sente pelo soberano que sai (positivo: gosta)
  fala: string;
  lembra?: string; // a lembrança mais forte, nas palavras da memória ("Você pagou só metade do soldo")
  fact?: string;
}
export interface VozDoPovo { prov: ProvId; quem: string; fala: string; bom: boolean }
export interface Marco { dia: number; titulo: string; fact?: string }
export interface Lembranca {
  cena: 'leito' | 'trono';
  momento: string;
  retrato: { look: Sovereign['look']; title: Sovereign['title']; idade: number };
  vozes: Voz[];
  povo: VozDoPovo[];
  marcos: Marco[];
  sentenca: string;
  herdeiro?: { nome: string; texto: string };
  vista?: boolean; // a tela já mostrou a cerimônia
}

const oa = (fem: boolean) => (fem ? 'a' : 'o');
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** Escolhe a variante pelo índice do reinado: a mesma partida dá o mesmo texto, reinados diferentes giram. */
const gira = <T>(xs: T[], k: number) => xs[((k % xs.length) + xs.length) % xs.length];
const sem = (w: World, s: string) => forSovereign(w, s);

/** A lembrança da pessoa que mais pesa e cabe numa fala. */
function lembrancaForte(w: World, id: PersonId) {
  return w.people[id].memory
    .filter((m) => !m.id.startsWith('soube:') && m.id !== 'a-sos' && m.id !== 'papo' && m.id !== 'reinado:anterior' && m.label.length <= LEMBRA_MAX && Math.abs(m.weight) >= 1)
    .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0];
}

/** As vozes da corte: quem sente mais (para o bem ou para o mal), e o cônjuge primeiro. */
function vozesDaCorte(w: World, k: number, como: 'morreu' | 'abdicou'): Voz[] {
  const out: Voz[] = [];
  const conj = w.familia?.conjuge;
  if (conj) {
    const P = PRETENDENTES[conj.id], afeto = w.familia?.afeto[conj.id] ?? P.afeto0;
    const ela = P.female ? 'Ela' : 'Ele';
    const bem = como === 'abdicou' ? [`${ela} desceu os degraus junto, de braço dado. "Agora você é ${w.sovereign.title === 'rainha' ? 'só minha' : 'só meu'}, e não da coroa."`, `${ela} riu baixinho no meio da cerimônia. "Finalmente vamos jantar sem embaixador nenhum."`] : [`${ela} ficou ao seu lado até o fim e não deixou ninguém apagar a vela. Disse baixinho: "Você me fez rir num castelo onde ninguém ri."`, `${ela} segurou a sua mão diante da corte inteira e não soltou. "Valeu a pena, cada ano."`];
    const frio = [`${ela} chegou atrasad${oa(P.female)}, de luvas, e não tirou as luvas. "Cumprimos o acordo. Os dois."`, `${ela} ficou de pé no fundo do salão. "A gente se casou com a coroa, não foi? Ela é que vai sentir falta."`];
    out.push({ quem: conj.id, nome: P.name, fem: P.female, face: P.tipo === 'alianca' ? 'nobre' : 'campones', humor: (afeto - 50) / 10, fala: gira(afeto >= 50 ? bem : frio, k) });
  }
  const gente = PEOPLE.filter((id) => w.people[id] && !gone(w, id) && w.people[id].memory.some((m) => !m.id.startsWith('soube:')))
    .map((id) => ({ id, d: disposition(w, id) }))
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d) || PEOPLE.indexOf(a.id) - PEOPLE.indexOf(b.id));
  // uma voz de cada roda (o castelo, as casas, o reino de fora), quem sente mais em cada uma; depois, quem sobrar
  const escolhidos = RODAS.map((r) => gente.find((x) => r.includes(x.id))).filter((x): x is (typeof gente)[number] => !!x);
  for (const x of gente) if (escolhidos.length < VOZES && !escolhidos.includes(x)) escolhidos.push(x);
  // quem gosta e quem não gosta: se houver dos dois, a cerimônia mostra os dois lados
  const lado = Math.sign(escolhidos[0]?.d ?? 0);
  const outroLado = gente.find((x) => Math.sign(x.d) !== lado && Math.abs(x.d) >= HUMOR);
  if (outroLado && !escolhidos.includes(outroLado) && escolhidos.every((x) => Math.sign(x.d) === lado)) escolhidos[escolhidos.length - 1] = outroLado;
  escolhidos.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  for (const { id, d } of escolhidos) {
    const D = PEOPLE_DATA[id], F = DESPEDIDAS[id];
    const linhas = d >= HUMOR ? F.bem : d <= -HUMOR ? F.mal : [F.morno];
    const m = lembrancaForte(w, id);
    out.push({ quem: id, nome: D.name, fem: D.female, face: D.face, idade: D.age, humor: d, fala: sem(w, gira(linhas, k + PEOPLE.indexOf(id))), ...(m ? { lembra: m.label, ...(m.fact ? { fact: m.fact } : {}) } : {}) });
  }
  return out;
}

/** O que a província conta, pela boca de alguém do povo. */
function vozesDoPovo(w: World, inicio: number, k: number): VozDoPovo[] {
  const acc = (p: ProvId) => w.groups[`povo:${p}`]?.acceptance ?? 0;
  const ord = [...PROVS].sort((a, b) => acc(b) - acc(a) || PROVS.indexOf(a) - PROVS.indexOf(b));
  const xs = [ord[0], ord[ord.length - 1]].filter((p, i, a) => a.indexOf(p) === i);
  return xs.map((p, i) => {
    const doReinado = w.chronicle.filter((c) => c.day >= inicio && c.prov === p);
    const fome = doReinado.some((c) => /fome/i.test(c.title)), revolta = doReinado.some((c) => /revolta|motins/i.test(c.title));
    const a = acc(p), bom = a > 0;
    const L = a >= POVO_BOM
      ? fome ? ['Teve o ano da fome. Mas a carroça da capital chegou, e a gente não esquece quem manda carroça.', 'Passamos fome, sim. Passamos juntos. A coroa também apertou o cinto, dizem.']
        : ['Vamos acender fogueira no morro quando a notícia chegar. Não de festa. De lembrança.', 'Meu neto vai ouvir esse nome. Eu mesma vou contar.', 'Quando ninguém olhava para cá, a coroa olhou.']
      : a <= POVO_MAU
        ? revolta ? ['A gente se levantou uma vez. Ninguém se levanta por gosto.', 'Ainda tem marca de fogo na praça. Quem passa lembra de quem reinava.']
          : fome ? ['O ano da fome ninguém aqui esquece. Nem a coroa devia ter esquecido.', 'Enterrei dois naquele inverno. O nome do rei eu nem guardei.']
            : ['Rei vai, rei vem. O imposto fica.', 'Aqui ninguém vai acender vela. Vela custa.', 'Que o próximo lembre que a gente existe.']
        : ['Nem lembro direito da cara. Estava na moeda, não estava?', 'Deixou a gente em paz. Às vezes isso é o melhor que um rei faz.', 'Não fez mal. Não fez festa. Seguimos.'];
    const quem = gira(VOZES_DO_POVO, k * 3 + i * 5 + PROVS.indexOf(p));
    return { prov: p, quem: `${quem} de ${PROV_DATA[p].name}`, fala: gira(L, k + i), bom };
  });
}

/** Os momentos do reinado que a Crônica guarda com mais peso. */
function marcosDoReinado(w: World, inicio: number): Marco[] {
  const fora = /^(Morre |Começa o reinado|O médico avisa|\d+ anos$|Carta de Teodoro|Maioridade)|passa a coroa$/;
  const vistos = new Set<string>();
  const xs = w.chronicle.filter((c) => c.day >= inicio && !(c.day === inicio && c.kind === 'reinado') && c.weight >= 2 && !fora.test(c.title))
    .filter((c) => { const chave = c.title.replace(/\s*\(\d de \d\)$/, ''); if (vistos.has(chave)) return false; vistos.add(chave); return true; });
  const fortes = xs.filter((c) => c.weight >= 3), base = fortes.length >= MARCOS ? fortes : [...fortes, ...xs.filter((c) => c.weight < 3)].sort((a, b) => a.day - b.day);
  // o primeiro, o do meio e o último: o reinado inteiro, não só o fim
  const pick = base.length <= MARCOS ? base : [base[0], base[Math.floor(base.length / 2)], base[base.length - 1]];
  return pick.map((c) => ({ dia: c.day, titulo: c.title, ...(c.fact ? { fact: c.fact } : {}) }));
}

/**
 * Monta a lembrança do reinado que acaba. Chamado pelo legado antes de a coroa mudar de mãos.
 * `herdeiro` é o nome de quem vai receber a coroa ("alguém do povo" quando o conselho ainda vai escolher).
 */
export function lembrancaDoReinado(w: World, o: { como: 'morreu' | 'abdicou'; idade: number; anos: number; epiteto: string; feitos: string[]; herdeiro: string; inicio: number }): Lembranca {
  const s = w.sovereign, fem = s.title === 'rainha', a = oa(fem), Rei = fem ? 'A rainha' : 'O rei';
  const k = (w.legado?.reinados.length ?? 0) + o.anos;
  const conj = w.familia?.conjuge ? PRETENDENTES[w.familia.conjuge.id] : null;
  const escolhidoDeTeodoro = !s.sucedeu;
  const momentos = o.como === 'morreu'
    ? [
      `${Rei} ${s.name} morreu de madrugada, aos ${o.idade} anos, como o médico tinha avisado.${conj ? ` ${conj.name} segurava a sua mão.` : ' As velas do quarto ficaram acesas até de manhã.'}`,
      `O sino da capela tocou ao amanhecer. ${Rei} ${s.name} tinha ${o.idade} anos e morreu dormindo,${escolhidoDeTeodoro ? ' no mesmo quarto onde Teodoro um dia l' + a + ' escolheu' : ' no quarto onde tantos reis morreram antes'}.`,
      `${Rei} ${s.name} pediu a janela aberta, olhou Valtheris acordando e não acordou mais. Tinha ${o.idade} anos.`,
    ]
    : [
      `No salão do trono, ${lower(Rei)} ${s.name} tirou a coroa diante da corte, aos ${o.idade} anos, e a pôs nas mãos de ${o.herdeiro}. Por um instante, ninguém soube se devia aplaudir.`,
      `${Rei} ${s.name} desceu os três degraus do trono sem a coroa. Aos ${o.idade} anos, saiu do salão a pé, como tinha entrado ${escolhidoDeTeodoro ? 'no dia em que Teodoro ' + a + ' chamou' : 'pela primeira vez'}.`,
      `${Rei} ${s.name} assinou o último decreto, o da própria abdicação, e pediu que o selo fosse entregue a ${o.herdeiro}. Tinha ${o.idade} anos.`,
    ];
  const povo = PROVS.map((p) => w.groups[`povo:${p}`]?.acceptance ?? 0), mPovo = povo.reduce((x, y) => x + y, 0) / povo.length;
  const corte = PEOPLE.filter((id) => w.people[id] && !gone(w, id)).map((id) => disposition(w, id)), mCorte = corte.reduce((x, y) => x + y, 0) / Math.max(1, corte.length);
  const tempo = o.anos < 1 ? 'Reinou menos de um ano' : `Reinou ${o.anos} ano${o.anos === 1 ? '' : 's'}`;
  const feito = o.feitos.length >= 3 ? 'cumpriu quase tudo o que prometeu diante do escrivão'
    : o.feitos.length ? `cumpriu o que tinha prometido: ${o.feitos.map(lower).join(', ')}`
      : o.anos < 3 ? 'não teve tempo de cumprir o que prometeu' : 'não cumpriu as grandes ambições, mas o reino ficou de pé';
  const fecho = mPovo > POVO_BOM / 2 && mCorte >= 0 ? gira(['O povo chorou na rua, e a corte chorou de verdade.', 'Pela primeira vez em muito tempo, a praça e o salão sentiram a mesma coisa.'], k)
    : mPovo > POVO_BOM / 2 ? gira(['O povo chorou na rua. A corte, nem tanto.', 'As praças guardaram o nome. Os salões, nem sempre.'], k)
      : mCorte > HUMOR ? gira(['A corte sentiu a falta. O povo, nas províncias, mal ficou sabendo.', 'Nos corredores do castelo, houve saudade. Lá fora, a vida seguiu.'], k)
        : mPovo < POVO_MAU / 2 ? gira(['Lá fora, houve quem respirasse aliviado.', 'Nas províncias, a notícia correu depressa, e ninguém fechou as janelas.'], k)
          : gira(['Eldoria seguiu, como segue sempre.', 'O reino não parou para chorar, nem para festejar.'], k);
  const vozes = vozesDaCorte(w, k, o.como);
  return {
    cena: o.como === 'morreu' ? 'leito' : 'trono',
    momento: sem(w, gira(momentos, k)),
    retrato: { look: { ...s.look }, title: s.title, idade: o.idade },
    vozes,
    povo: vozesDoPovo(w, o.inicio, k),
    marcos: marcosDoReinado(w, o.inicio),
    sentenca: `${tempo} e ${feito}. ${fecho}`,
  };
}

/**
 * A corte vira a página: o que cada pessoa sentia pelo soberano anterior não é o que ela sente por quem herda.
 * Fica uma parte (HERANCA), numa lembrança só; o resto do que lembrava com nome e data se apaga.
 * Segredos já contados (`known`) e quem partiu continuam como estão.
 */
export function corteViraAPagina(w: World, velho: string) {
  for (const id of PEOPLE) {
    const P = w.people[id];
    if (!P) continue;
    const d = disposition(w, id) * HERANCA;
    P.memory = Math.abs(d) >= 0.5
      ? [{ id: 'reinado:anterior', day: w.day, label: d > 0 ? `Gostava de ${velho}, e espera o mesmo de você` : `Guarda mágoa do reinado de ${velho}`, weight: clamp(Math.round(d * 10) / 10, -20, 20) }]
      : [];
    P.met = 0; // a pessoa se apresenta de novo a quem chega
    delete P.cobrou;
  }
}
