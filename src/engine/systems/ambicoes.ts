// Ambições do reinado (direção CONFIRMADA pelo Tales em 29/11/2026; ambições, etapas e números são PROPOSTA).
// O soberano escolhe um grande objetivo. Cada um tem 3 etapas medidas no fim de cada mês, sem prazo e sem derrota.
// Cumprir uma etapa entra na Crônica, deixa Fio e muda o que as pessoas pensam. Depois da terceira, pode escolher outra.
import { PROV_DATA } from '../../data/eldoria';
import { chron, fact } from '../core';
import { PROVS } from '../types';
import type { PersonId, World } from '../types';
import { GESTURES, lembrar } from './elenco';
import { lowerHumor } from './people';
import { fmt } from './economy';
import { rivalOf, stageOf } from './karsk';

export type AmbicaoId = 'pao' | 'divida' | 'casas' | 'povo' | 'fronteira';

interface Etapa {
  goal: string; // o que falta, como o jogador lê
  now: (w: World) => string; // como está agora
  ok: (w: World) => boolean; // a condição deste mês
  months: number; // meses seguidos que a condição precisa valer
  chron: string; // o que a Crônica conta quando a etapa se cumpre
}
interface Ambicao {
  id: AmbicaoId;
  name: string;
  pick: string; // o que o soberano diz ao escolher
  fans: PersonId[]; // quem gosta da escolha
  etapas: [Etapa, Etapa, Etapa];
}

// ---------- calibração (todas PROPOSTA) ----------
const PRECO_CARO = 1.35; // preço do grão que conta como pão caro
const FOME = 0.05; // fração de fome que já conta como gente sem pão
const CELEIRO = 25000; // sacas no celeiro real (o normal fica entre 0 e 22 mil)
const DIVIDA_1 = 0.85, DIVIDA_2 = 0.5; // fração da dívida do dia da escolha (a coroa começa com 780 mil, ou 980 mil com o crédito da Liga)
const metaDivida = (w: World, f: number) => Math.floor(((w.ambition?.base ?? w.treasury.debt) * f) / 10000) * 10000;
const HUMOR_1 = 20, HUMOR_2 = 15, HUMOR_3 = 35; // humor do povo (o normal no segundo ano fica entre 15 e 30)
const FRONT_SOLDADOS = 6000, FRONT_MORAL = 0.75; // guarnição que conta como fronteira forte
const casas = (w: World) => Object.values(w.groups).filter((g) => g.id.startsWith('casa:'));
const humores = (w: World) => PROVS.map((p) => lowerHumor(w.provinces[p]));
const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const semFome = (w: World) => PROVS.every((p) => w.provinces[p].strata.camponeses.hunger < FOME);
const caro = (w: World) => PROVS.filter((p) => w.provinces[p].price.grao >= PRECO_CARO);

export const AMBICOES: Record<AmbicaoId, Ambicao> = {
  pao: {
    id: 'pao', name: 'Pão em todas as mesas', pick: 'Ninguém em Eldoria vai dormir com fome enquanto eu reinar.',
    fans: ['bento', 'isaura', 'brasia'],
    etapas: [
      { goal: 'Juntar 25.000 sacas no celeiro real', now: (w) => `${fmt(w.granary)} sacas`, ok: (w) => w.granary >= CELEIRO, months: 1,
        chron: 'O celeiro real passou de 25 mil sacas. Os padeiros de Valtheris dizem que o cheiro chega à praça.' },
      { goal: 'Seis meses seguidos sem pão caro em nenhuma província', now: (w) => (caro(w).length ? `pão caro em ${caro(w).map((p) => PROV_DATA[p].name).join(', ')}` : 'nenhuma província com pão caro'), ok: (w) => caro(w).length === 0, months: 6,
        chron: 'Meio ano sem pão caro em lugar nenhum do reino. As mães pararam de cortar a fatia mais fina.' },
      { goal: 'Um ano inteiro sem fome em nenhuma província', now: (w) => (semFome(w) ? 'ninguém passando fome este mês' : 'ainda há fome em alguma província'), ok: semFome, months: 12,
        chron: 'Um ano inteiro sem ninguém passar fome em Eldoria. Os velhos dizem que nunca viram isso.' },
    ],
  },
  divida: {
    id: 'divida', name: 'A coroa sem dívida', pick: 'Herdei uma coroa que deve a todo mundo. Vou devolver uma coroa que não deve a ninguém.',
    fans: ['otaviano', 'lisandro'],
    etapas: [
      { goal: 'Baixar a dívida em 15%', now: (w) => `${fmt(w.treasury.debt)} coroas (meta: ${fmt(metaDivida(w, DIVIDA_1))})`, ok: (w) => w.treasury.debt <= metaDivida(w, DIVIDA_1), months: 1,
        chron: 'A dívida da coroa caiu 15% desde que o soberano jurou pagá-la. Na Liga, já não riem quando o tesoureiro entra.' },
      { goal: 'Baixar a dívida pela metade', now: (w) => `${fmt(w.treasury.debt)} coroas (meta: ${fmt(metaDivida(w, DIVIDA_2))})`, ok: (w) => w.treasury.debt <= metaDivida(w, DIVIDA_2), months: 1,
        chron: 'A coroa deve menos da metade do que devia quando o soberano jurou pagar.' },
      { goal: 'Pagar a dívida inteira', now: (w) => `${fmt(w.treasury.debt)} coroas`, ok: (w) => w.treasury.debt <= 0, months: 1,
        chron: 'A coroa de Eldoria não deve uma moeda a ninguém. A Liga mandou flores. Ninguém sabe se é elogio ou luto.' },
    ],
  },
  casas: {
    id: 'casas', name: 'Ser aceito pelas casas', pick: 'Eles vão me chamar de rei. Não de plebeu. De rei.',
    fans: ['ysolene', 'vhalmar'],
    etapas: [
      { goal: 'Ser ungido pela Ordem da Fé', now: (w) => (w.anointed ? 'ungido' : 'ainda sem unção'), ok: (w) => w.anointed, months: 1,
        chron: 'Com a unção da Ordem, até os nobres mais velhos passaram a dizer "Majestade" sem engolir seco.' },
      { goal: 'Todas as casas com aceitação 10 ou mais', now: (w) => `${casas(w).filter((g) => g.acceptance >= 10).length} de ${casas(w).length} casas`, ok: (w) => casas(w).every((g) => g.acceptance >= 10), months: 1,
        chron: 'Pela primeira vez, as oito casas sentaram à mesma mesa do soberano sem que nenhuma saísse antes da sobremesa.' },
      { goal: 'Todas as casas com aceitação 25 ou mais, por três meses', now: (w) => `${casas(w).filter((g) => g.acceptance >= 25).length} de ${casas(w).length} casas`, ok: (w) => casas(w).every((g) => g.acceptance >= 25), months: 3,
        chron: 'As casas de Eldoria já não falam do plebeu. Falam do rei. Os netos delas vão achar que sempre foi assim.' },
    ],
  },
  povo: {
    id: 'povo', name: 'Amado pelo povo', pick: 'Eu vim de baixo. Quero que lá embaixo digam o meu nome sem cuspir.',
    fans: ['pardal', 'rosalva', 'brasia'],
    etapas: [
      { goal: 'Humor médio do povo em 20 ou mais', now: (w) => `humor médio ${media(humores(w)).toFixed(0)}`, ok: (w) => media(humores(w)) >= HUMOR_1, months: 1,
        chron: 'Nas tavernas, já tem quem levante o copo ao rei sem olhar para os lados.' },
      { goal: 'Nenhuma província com humor abaixo de 15', now: (w) => { const m = Math.min(...humores(w)); return `a pior está em ${m.toFixed(0)}`; }, ok: (w) => Math.min(...humores(w)) >= HUMOR_2, months: 1,
        chron: 'Das montanhas de Dornhelm ao porto de Altamar, ninguém mais xinga o trono em voz alta.' },
      { goal: 'Humor médio do povo em 35 ou mais, por seis meses', now: (w) => `humor médio ${media(humores(w)).toFixed(0)}`, ok: (w) => media(humores(w)) >= HUMOR_3, months: 6,
        chron: 'As crianças de Eldoria brincam de ser o rei que veio de baixo. Os pais deixam.' },
    ],
  },
  fronteira: {
    id: 'fronteira', name: 'Paz pela força na fronteira', pick: 'Ninguém atravessa a fronteira de Eldoria enquanto eu reinar. Nem com exército, nem com carta.',
    fans: ['ulric', 'vhalmar'],
    etapas: [
      { goal: 'Guarnição da fronteira com 6.000 soldados e moral 75% ou mais, por 3 meses', now: (w) => { const g = w.provinces[rivalOf(w).border].garrison; return `${fmt(g.soldiers)} soldados, moral ${Math.round(g.morale * 100)}%`; },
        ok: (w) => { const g = w.provinces[rivalOf(w).border].garrison; return g.soldiers >= FRONT_SOLDADOS && g.morale >= FRONT_MORAL; }, months: 3,
        chron: 'A fronteira está cheia de homens bem pagos. Do outro lado, contam as nossas fogueiras e fazem as contas de novo.' },
      { goal: 'O rival de volta à vigia por 6 meses seguidos', now: (w) => `${rivalOf(w).name} em ${['vigia', 'exigência', 'escaramuças', 'ultimato', 'guerra'][stageOf(w)]}`, ok: (w) => stageOf(w) === 0, months: 6,
        chron: 'Meio ano sem um enviado, sem uma tocha, sem um arauto. A fronteira aprendeu a dormir.' },
      { goal: 'Vencer uma batalha grande contra o rival', now: (w) => `${(w.karsk.won ?? 0) - (w.ambition?.base ?? 0)} vitórias desde a promessa`, ok: (w) => (w.karsk.won ?? 0) > (w.ambition?.base ?? 0), months: 1,
        chron: 'O rival atravessou a fronteira e voltou menor. Os cronistas do outro lado vão ter que escrever o nome do soberano de Eldoria.' },
    ],
  },
};
export const AMBICAO_IDS = Object.keys(AMBICOES) as AmbicaoId[];

/** A ambição ativa, com a próxima etapa (ou null se não há ou já cumpriu tudo). */
export function ambicaoAtual(w: World) {
  const a = w.ambition;
  if (!a || a.stage >= 3) return null;
  const A = AMBICOES[a.id as AmbicaoId];
  const e = A.etapas[a.stage];
  return { name: A.name, stage: a.stage, goal: e.goal, now: e.now(w), months: e.months, streak: a.streak };
}

/** Fim do mês: mede a etapa atual. Etapas que pedem meses seguidos contam a sequência; uma falha zera. */
export function ambicaoMensal(w: World) {
  const a = w.ambition;
  if (!a || a.stage >= 3) return;
  const A = AMBICOES[a.id as AmbicaoId];
  const e = A.etapas[a.stage];
  a.streak = e.ok(w) ? a.streak + 1 : 0;
  if (a.streak < e.months) return;
  const f = fact(w, `ambicao:${a.id}:${a.stage + 1}`, `${A.name}: etapa ${a.stage + 1} de 3`, [
    { label: 'A ambição que o soberano escolheu', ref: w.factIndex[`ambicao:${a.id}`] },
    { label: `${e.goal}: ${e.now(w)}` },
  ], { source: 'a Crônica' });
  chron(w, { kind: 'reinado', weight: 3, fact: f, title: `${A.name} (${a.stage + 1} de 3)`, text: e.chron });
  for (const id of A.fans) lembrar(w, id, { id: `ambicao:${a.id}`, label: `Você cumpriu o que prometeu: ${A.name.toLowerCase()}`, weight: 3 }, false);
  a.stage += 1;
  a.streak = 0;
  if (a.stage >= 3) (a.done ??= []).push(a.id);
}

for (const id of AMBICAO_IDS) {
  GESTURES[`ambicao:${id}`] = {
    cost: 0,
    apply: (w) => {
      const A = AMBICOES[id];
      w.ambition = { id, stage: 0, streak: 0, day: w.day, base: id === 'fronteira' ? (w.karsk.won ?? 0) : w.treasury.debt, done: w.ambition?.done };
      const f = fact(w, `ambicao:${id}`, `A ambição do reinado: ${A.name}`, [{ label: `"${A.pick}"` }], { source: 'o soberano' });
      chron(w, { kind: 'reinado', weight: 3, fact: f, title: `A ambição do reinado: ${A.name}`, text: `Diante do escrivão, o soberano disse: "${A.pick}" A Crônica vai cobrar.` });
      for (const p of A.fans) lembrar(w, p, { id: 'ambicao', label: `Você escolheu: ${A.name.toLowerCase()}`, weight: 2 }, false);
    },
  };
}
