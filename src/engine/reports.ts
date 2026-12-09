// Relatórios (o que o soberano sabe, com atraso e erro) e despachos (quem pede audiência).
import { tramaDispatches } from './systems/tramas';
import { ocupante } from './systems/cargos';
import { deLinha } from '../data/rivais';
import { HOUSES, PROV_DATA } from '../data/eldoria';
import { PEOPLE_DATA } from '../data/elenco';
import { clamp, dateOf, fact, latest, monthIndex, remember } from './core';
import { gauss, talkRng } from './rng';
import { PROVS } from './types';
import type { Dispatch, PersonId, ProvId, Report, World } from './types';
import { travelDays, cost } from './decrees';
import { harvestFactor, fmt, monthsToHarvest } from './systems/economy';
import { crisesAbertas, rostoDe } from './systems/crises';
import { lowerHumor, lowerHunger, totalPop } from './systems/people';
import { groupName } from './systems/politics';
import { attachVoices } from './skills';
import { DEFAULT_MEM, SECRET_OTAVIANO, disposition, gone, knows, memoLine, onAnswer, opener } from './systems/elenco';
import { PASSED_REST, PER_WEEK } from './systems/triagem';
import { PEDIDOS, type Pedido } from '../data/pedidos';
import { proximaCarta } from './systems/cartas';
import { mundoSpecs } from './systems/mundo';
import { eventosDispatches } from './systems/eventos';
import { ecosDispatches } from './systems/ecos';
import { cobrancasDispatches } from './systems/dilemas';
import { disputasDispatches, juramentoDispatch } from './systems/disputas';
import { forasteirosDispatches } from './systems/forasteiros';
import { casoPeticao, peticaoDoCartao, peticaoSpecs } from './systems/peticoes';
import { PETICOES } from '../data/peticoes';
import { RIVAL_PRECOS, rivalOf, stageOf, tributoPreco } from './systems/karsk';
import { AMBICOES, AMBICAO_IDS } from './systems/ambicoes';
import { aconselhar } from './systems/conselho';
import { apertoDispatches } from './systems/aperto';

export function makeReports(w: World) {
  const o = w.sovereign.oficio;
  for (const id of PROVS) {
    const p = w.provinces[id];
    const days = travelDays(id, 'valtheris');
    const grainExact = o === 'cozinheiro';
    const humorSharp = o === 'faxineiro' || o === 'lavadeiro' || o === 'jardineiro';
    const n = (s: number) => 1 + s * gauss(w.rng);
    const stock = p.stock.grao * (grainExact ? 1 : n(0.12));
    const r: Report = {
      prov: id, madeDay: w.day, arrives: w.day + days,
      source: id === 'valtheris' ? 'o que você mesmo vê na capital' : `relatório do intendente de ${PROV_DATA[id].name}`,
      certainty: id === 'valtheris' ? 'visto' : 'relatorio',
      pop: totalPop(p) * n(0.03),
      hunger: clamp(lowerHunger(p) + (grainExact ? 0 : 0.03 * gauss(w.rng)), 0, 1),
      humor: clamp(lowerHumor(p) + (humorSharp ? 3 : 9) * gauss(w.rng), -100, 100),
      grainStock: stock,
      grainMonths: stock / Math.max(1, p.demandAvg.grao),
      grainPrice: p.price.grao * (grainExact ? 1 : n(0.04)),
      unrest: p.unrest,
      soldiers: p.garrison.soldiers * n(0.05),
      morale: clamp(p.garrison.morale + 0.06 * gauss(w.rng), 0, 1),
      facts: {
        pop: latest(w, `pop:${id}`)!, fome: latest(w, `fome:${id}:camponeses`)!, humor: latest(w, `humor:${id}:camponeses`)!,
        estoque: latest(w, `estoque:${id}:grao`)!, preco: latest(w, `preco:${id}:grao`)!, ordem: latest(w, `inquietacao:${id}`)!,
        guarnicao: latest(w, `guarnicao:${id}`)!, imposto: latest(w, `imposto:${id}`)!, producao: latest(w, `producao:${id}`)!,
      },
    };
    if (id === 'valtheris') { w.reports[id] = r; } else w.pendingReports.push(r);
  }
}

export function deliverReports(w: World) {
  const left: Report[] = [];
  for (const r of w.pendingReports) {
    if (r.arrives <= w.day) {
      const cur = w.reports[r.prov];
      if (!cur || cur.madeDay <= r.madeDay) w.reports[r.prov] = r;
    } else left.push(r);
  }
  w.pendingReports = left;
}

function hasOpen(w: World, topic: string) {
  return w.dispatches.some((d) => !d.answered && d.id.startsWith(`d:${topic}:`));
}

/** Depois de encerrada, quantos dias um tópico descansa antes de pedir audiência de novo.
 * A colheita pede uma vez por estação: respondida (ou ignorada), só volta no ano seguinte. */
const REST: Record<string, number> = { colheita: 240, soldo: 60, tarifa: 90, liga: 60, fome: 45, ordem: 45, karsk: 60, tesouro: 60, casa: 90, igreja: 90, brasia: 150, pardal: 100000, rosalva: 90, bento: 90, vhalmar: 150, ysolene: 180, pedido: 60, carta: 14, mundo: 28, peticao: 42, ambicao: 14, rival: 45, carestia: 60 };
/** Pedido pessoal atendido: só volta se for coisa que se repete (festa, baile). */
const NEVER = 100000;
/** Preço do grão (coroas por saca) a partir do qual o povo vem avisar que o pão vai faltar. PROPOSTA. */
const CARESTIA = 1.6;
function grantedRest(topic: string) {
  const p = PEDIDOS.find((x) => `pedido:${x.id}` === topic);
  return p?.again ?? NEVER;
}
/** Pedido que se repete de tempos em tempos (festa, caçada): o intervalo dele, seja qual for a resposta. */
function periodo(topic: string) {
  return PEDIDOS.find((x) => `pedido:${x.id}` === topic)?.again ?? 0;
}
// ---------- caso visto não volta (Tales, 08/12/2026: "acho q nao deveria voltar nunca, nao faz sentido ficar voltando") ----------
// Pedidos pessoais (cada texto uma vez), os pedidos da rede do castelo e o que o reino pede (pão caro, casa ofendida...).
// O que o reino pede só volta quando a situação acabou e começou de novo: aí é outro caso.
// Petições e acontecimentos seguem a mesma regra na hora do sorteio (src/engine/systems/peticoes.ts e eventos.ts).
// Fora da regra, de propósito: avisos de estado com números (soldo, colheita, tarifa, Liga, Karsk, rival, cofre, crises).
const REDE = ['brasia', 'pardal', 'rosalva', 'vhalmar', 'ysolene'];
function casoDe(topic: string, d: Pick<Dispatch, 'title'>): string | null {
  const fam = topic.split(':')[0];
  if (fam === 'pedido') return `${topic}|${d.title}`;
  if (fam === 'mundo' || REDE.includes(topic)) return topic;
  return null;
}
/** A situação do reino acabou: o caso dela pode voltar se ela começar de novo. */
function esquecerCasosDoMundo(w: World, agora: Set<string>) {
  for (const k of Object.keys(w.casos ?? {})) if (k.startsWith('mundo:') && !agora.has(k) && !hasOpen(w, k)) delete w.casos![k];
}

export function topicResting(w: World, topic: string) {
  return (w.topicRest?.[topic] ?? -1) > w.day;
}
function restTopics(w: World) {
  for (const d of w.dispatches) {
    if (!d.answered || d.rested || !d.topic) continue;
    d.rested = true;
    const rest = d.passed ? PASSED_REST : d.granted ? grantedRest(d.topic) : (REST[d.topic.split(':')[0]] ?? 60);
    // festa, caçada, baile e missa têm data: recusada ou perdida, só volta na próxima (antes voltava em 60 dias,
    // e a festa de São Brás aparecia seis vezes por ano; partida de teste de 08/12/2026)
    (w.topicRest ??= {})[d.topic] = w.day + Math.max(rest, periodo(d.topic));
  }
}

export function makeDispatches(w: World) {
  const mi = monthIndex(w.day);
  restTopics(w);
  const add = (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => {
    if (hasOpen(w, topic) || topicResting(w, topic)) return;
    const caso = casoDe(topic, d);
    if (caso && w.casos?.[caso] !== undefined) return; // caso visto não volta
    if (d.person && gone(w, d.person)) {
      // quem foi embora não pede mais nada pessoal; o assunto do reino continua, trazido por outra pessoa sem nome
      if (topic.startsWith('pedido:') || topic === d.person || topic.startsWith(`${d.person}:`)) return;
      d = { ...d, person: undefined };
    }
    // todas as opções ficam no cartão, mesmo as que o cofre não paga hoje: a tela mostra apagada e diz quanto falta.
    // (antes a opção cara sumia para sempre se o cofre estivesse baixo no dia em que a pessoa chegou; Tales, 03/12/2026)
    const ok = d.options;
    if (!ok.length) return;
    const id = `d:${topic}:${w.day}`;
    for (const o of ok) if (o.decree.verb === 'esperar') o.decree = { verb: 'esperar', dispatch: id };
    for (const o of ok) if (o.decree.verb === 'gesto') o.decree = { ...o.decree, dispatch: id };
    const disp: Dispatch = { ...d, options: ok, id, topic, day: w.day, expires: w.day + 25, answered: false };
    if (d.person && !d.letter) {
      const o = opener(w, d.person);
      if (o) disp.opener = o;
      const m = memoLine(w, d.person);
      if (m) disp.memo = { label: m.label, day: m.day, weight: m.weight };
    }
    attachVoices(w, disp);
    const cs = aconselhar(w, disp, disp.options.map((o) => cost(w, o.decree)));
    if (cs.length) disp.conselho = cs;
    w.dispatches.push(disp);
    if (caso) (w.casos ??= {})[caso] = w.day;
    if (d.urgent) w.pauseRequest = d.title;
  };
  const wait = { label: 'Pedir paciência', decree: { verb: 'esperar', dispatch: '' } as const };
  eventosDispatches(w, add); // acontecimentos do narrador: chegam antes de tudo (src/engine/systems/eventos.ts)
  ecosDispatches(w, add); // escolhas antigas que voltam (src/engine/systems/ecos.ts)
  cobrancasDispatches(w, add); // o outro lado cobra a parte dele (src/engine/systems/dilemas.ts)
  juramentoDispatch(w, add); // depois de três palavras quebradas, a saída (src/engine/systems/disputas.ts)
  disputasDispatches(w, add); // dois lados querem a mesma coisa; promessas que vencem
  forasteirosDispatches(w, add); // gente nova de cada partida (src/engine/systems/forasteiros.ts)
  tramaDispatches(w, add); // pistas da trama da corte, com rosto (src/engine/systems/tramas.ts)

  const rg = w.provinces.rhovan.garrison;
  if (rg.arrears > 100) add('soldo', {
    who: 'Capitão da guarnição de Rhovan', person: 'ulric', face: 'soldado', prov: 'rhovan', group: 'exercito', urgent: false,
    title: 'Os soldados de Rhovan pedem o salário atrasado', fact: latest(w, 'guarnicao:rhovan'),
    text: `"Majestade, os soldados da fronteira estão há ${rg.monthsUnpaid.toFixed(1).replace('.', ',')} meses sem receber o soldo, que é o salário deles. A coroa deve a eles ${fmt(rg.arrears)} coroas. Do outro lado do rio Dorn, o reino de Karsk paga os seus soldados em dia, e os nossos sabem disso."`,
    options: [
      { label: `Pagar tudo (${fmt(rg.arrears)})`, decree: { verb: 'pagar_soldo', prov: 'rhovan', share: 1 }, mem: { label: 'Você pagou todo o soldo atrasado', weight: 8 } },
      { label: `Pagar metade (${fmt(rg.arrears / 2)})`, decree: { verb: 'pagar_soldo', prov: 'rhovan', share: 0.5 }, mem: { label: 'Você pagou só metade do soldo', weight: 2 } },
      { ...wait, mem: { label: 'Você mandou os homens esperarem o soldo', weight: -4 } },
    ],
  });

  const { month } = dateOf(w.day);
  const V = w.provinces.veyra;
  if (month >= 3 && month <= 7) {
    const est = clamp(harvestFactor(V) + (w.sovereign.oficio === 'jardineiro' ? 0 : 0.08 * gauss(talkRng(w))), 0.3, 1.3);
    const ff = fact(w, 'previsao:veyra', `Previsão da colheita de Veyra: ${Math.round(est * 100)}%`, [
      { label: 'Chuva desde março', ref: latest(w, 'chuva:veyra') },
      { label: w.sovereign.oficio === 'jardineiro' ? 'Você mesmo leu os campos (você foi jardineiro)' : 'Estimativa do intendente, que pode errar' },
    ], { value: est, unit: 'fração', source: 'intendente de Veyra' });
    if (est < 0.92) add('colheita', {
      who: 'Intendente de Veyra', person: 'isaura', face: 'intendente', prov: 'veyra', urgent: false, fact: ff,
      title: 'Veyra teme pela colheita',
      text: `"O inverno foi seco e a primavera não ajuda. Pelo que vejo nos campos, a colheita vem em ${Math.round(est * 100)}% do normal. Se o grão faltar em agosto, faltará em todo o reino."`,
      options: [
        { label: 'Comprar 15 mil sacas em Veyra agora', decree: { verb: 'comprar_grao', prov: 'veyra', qty: 15000 }, mem: { label: 'Você ouviu o aviso e comprou grão', weight: 6 } },
        { label: 'Importar 10 mil sacas pelo porto', decree: { verb: 'importar_grao', qty: 10000 }, mem: { label: 'Você ouviu o aviso e mandou importar grão', weight: 5 } },
        { ...wait, mem: { label: 'Você ouviu o aviso sobre a colheita e não fez nada', weight: -4 } },
      ],
    });
  }

  if (w.provinces.altamar.strata.mercadores.humor < -15 && w.port.tariff > 0.081) add('tarifa', {
    who: 'Mestre dos armadores de Altamar', person: 'teseu', face: 'mercador', prov: 'altamar', group: 'casa:avarenne', urgent: false,
    title: 'Os mercadores de Altamar pedem para baixar a taxa do porto', fact: latest(w, 'humor:altamar:mercadores'),
    text: `"Hoje o porto cobra ${Math.round(w.port.tariff * 100)}% sobre tudo o que chega de fora. Com essa taxa, os navios de Aurel preferem outros portos. Baixe a taxa e o porto volta a ter movimento." A Casa Caldran, que faz tecidos e não quer concorrência estrangeira, pensa o contrário.`,
    options: [
      { label: 'Baixar para 8%', decree: { verb: 'tarifa', rate: 0.08 }, mem: { label: 'Você baixou a tarifa do porto', weight: 5 } },
      { label: 'Baixar para 5%', decree: { verb: 'tarifa', rate: 0.05 }, mem: { label: 'Você baixou muito a tarifa do porto', weight: 8 } },
      { ...wait, mem: { label: 'Você manteve a tarifa do porto', weight: -3 } },
    ],
  });

  if (w.liga.offer) add('liga', {
    who: 'Banqueiro da Liga Mercantil', person: 'lisandro', face: 'mercador', group: 'liga', urgent: false,
    title: 'A Liga Mercantil oferece um empréstimo', fact: latest(w, 'tesouro'),
    text: `"A Liga empresta à coroa ${fmt(w.liga.offer.amount)} coroas, com juros de ${(w.liga.offer.rate * 100).toFixed(1).replace('.', ',')}% ao mês. Em troca, pedimos um favor: que os mercadores da Liga paguem só metade dos pedágios e das taxas do porto por três anos." A Casa Merrow, que vive dos pedágios das estradas, não vai gostar.`,
    options: [
      { label: 'Aceitar o empréstimo', decree: { verb: 'credito_liga', accept: true }, mem: { label: 'Você aceitou o crédito da Liga', weight: 8 } },
      { label: 'Recusar o empréstimo', decree: { verb: 'credito_liga', accept: false }, mem: { label: 'Você recusou o crédito da Liga', weight: -5 } },
      { ...wait, mem: { label: 'Você deixou a oferta da Liga esperando', weight: -1 } },
    ],
  });

  // O primeiro sinal da fome (docs/systems/fome.md): o pão sobe antes de faltar. Quem fala pela fome da
  // província com o pão mais caro vem contar, antes da colheita, enquanto ainda ninguém passa fome. PROPOSTA.
  if (month <= 8 && monthsToHarvest(month) <= 7) {
    const caras = PROVS.filter((id) => w.provinces[id].price.grao >= CARESTIA && lowerHunger(w.provinces[id]) < 0.03
      && !crisesAbertas(w).some((c) => c.prov === id && c.tipo === 'fome'));
    const id = caras.sort((a, b) => w.provinces[b].price.grao - w.provinces[a].price.grao)[0];
    if (id) {
      const p = w.provinces[id], name = PROV_DATA[id].name;
      const r = rostoDe({ tipo: 'fome', prov: id }, w);
      const qty = Math.round(Math.min(w.granary, p.demandAvg.grao * 0.25) / 500) * 500;
      const preco = p.price.grao.toFixed(2).replace('.', ',');
      add('carestia', {
        who: `${r.nome}, ${r.papel.charAt(0).toLowerCase() + r.papel.slice(1)}`, ...(r.person ? { person: r.person } : {}), face: r.face,
        prov: id, group: `povo:${id}`, urgent: false,
        title: `O pão subiu em ${name}`, fact: latest(w, `preco:${id}:grao`),
        text: `"A saca de grão já custa ${preco} coroas em ${name}. Na fila do moinho, as mulheres fazem a conta nos dedos e dizem que o que tem nos celeiros não chega até a colheita."`,
        options: [
          ...(qty >= 500 ? [{ label: `Mandar ${fmt(qty)} sacas do celeiro`, decree: { verb: 'distribuir_grao' as const, prov: id, qty }, mem: { label: 'Você mandou grão antes de faltar', weight: 6 } }] : []),
          { label: 'Importar 10 mil sacas pelo porto', decree: { verb: 'importar_grao' as const, qty: 10000 }, mem: { label: 'Você mandou buscar grão antes de faltar', weight: 4 } },
          { label: 'Isentar de impostos por 3 meses', decree: { verb: 'isentar', prov: id, months: 3 }, mem: { label: 'Você aliviou os impostos quando o pão subiu', weight: 4 } },
          { ...wait, mem: { label: 'Você disse que o preço do pão ia baixar sozinho', weight: -3 } },
        ],
      });
    }
  }

  for (const id of PROVS) {
    const p = w.provinces[id];
    const name = PROV_DATA[id].name;
    if (lowerHunger(p) > 0.05 && p.unrest !== 'revolta') {
      const qty = Math.round(Math.min(w.granary, p.demandAvg.grao * 0.4) / 500) * 500;
      add(`fome:${id}`, {
        ...(id === 'veyra'
          ? { who: 'Camponês de Três Moinhos', person: 'bento' as const, face: 'campones' as const }
          : { who: `Pároco de ${PROV_DATA[id].settlements[0]}`, face: 'clerigo' as const }),
        prov: id, group: `povo:${id}`, urgent: true,
        title: `Fome em ${name}`, fact: latest(w, `fome:${id}:camponeses`),
        text: `"As crianças de ${name} comem casca de árvore. O grão está a ${p.price.grao.toFixed(2).replace('.', ',')} coroas a saca, e quem tem não vende."`,
        options: [
          ...(qty >= 500 ? [{ label: `Distribuir ${fmt(qty)} sacas do celeiro`, decree: { verb: 'distribuir_grao' as const, prov: id, qty }, mem: { label: 'Você mandou o pão do celeiro', weight: 8 } }] : []),
          { label: 'Isentar de impostos por 3 meses', decree: { verb: 'isentar', prov: id, months: 3 }, mem: { label: 'Você isentou a terra dele de impostos', weight: 5 } },
          ...(qty < 500 ? [{ label: 'Importar 10 mil sacas pelo porto', decree: { verb: 'importar_grao' as const, qty: 10000 }, mem: { label: 'Você mandou buscar grão no porto', weight: 4 } }] : []),
          { ...wait, mem: { label: 'Você pediu paciência a quem passava fome', weight: -6, grave: true } },
        ],
      });
    }
    if (p.unrest === 'motins' || p.unrest === 'revolta') {
      const pop = p.strata.camponeses.pop + p.strata.artesaos.pop;
      const need = Math.max(300, Math.ceil((pop * 0.003 - p.garrison.soldiers) / 100) * 100);
      const from: ProvId = id === 'valtheris' ? 'merovan' : 'valtheris';
      add(`ordem:${id}`, {
        who: `Intendente de ${name}`, ...(id === 'veyra' ? { person: 'isaura' as const } : {}), face: 'intendente', prov: id, group: `povo:${id}`, urgent: true,
        title: p.unrest === 'revolta' ? `${name} em revolta` : `Motins em ${name}`, fact: latest(w, `inquietacao:${id}`),
        text: `"Majestade, o povo de ${name} está nas ruas contra a coroa. Não consigo cobrar impostos nem manter a ordem. Mande soldados para acalmar a cidade, ou mande comida para acabar com a raiva. Ou os dois."`,
        options: [
          ...(w.provinces[from].garrison.soldiers > need ? [{ label: `Enviar ${fmt(need)} soldados para reprimir`, decree: { verb: 'enviar_tropas' as const, from, to: id, qty: need } }] : []),
          { label: 'Isentar por 6 meses', decree: { verb: 'isentar', prov: id, months: 6 } },
          wait,
        ],
      });
    }
  }

  const rv = rivalOf(w), bg = w.provinces[rv.border].garrison, bname = PROV_DATA[rv.border].name;
  const ulric = rv.border === 'rhovan'; // em Rhovan quem fala é Ulric; nas outras fronteiras, um capitão sem nome
  if (mi % 2 === 0 || w.karsk.lastRaidMonth === mi) add('karsk', {
    who: `Capitão da guarnição de ${bname}`, ...(ulric ? { person: 'ulric' as const } : {}), face: 'soldado', prov: rv.border, group: 'exercito', urgent: w.karsk.lastRaidMonth === mi, fact: latest(w, 'karsk'),
    title: `Notícias de ${rv.name}`,
    text: `"De ${rv.forte} contamos fogueiras. Diria que ${rv.name} tem entre ${fmt(w.karsk.estimate * 0.85)} e ${fmt(w.karsk.estimate * 1.15)} homens do outro lado ${deLinha(rv)}. Eu tenho ${fmt(bg.soldiers)}, e metade quer ir para casa."`,
    options: [
      ...(w.provinces.valtheris.garrison.soldiers > 900 ? [{ label: 'Mandar 800 da guarda de Valtheris', decree: { verb: 'enviar_tropas' as const, from: 'valtheris' as ProvId, to: rv.border, qty: 800 }, mem: { label: 'Você mandou reforços para a fronteira', weight: 6 } }] : []),
      ...(bg.arrears > 100 ? [{ label: 'Pagar o soldo atrasado', decree: { verb: 'pagar_soldo' as const, prov: rv.border, share: 1 }, mem: { label: 'Você pagou todo o soldo atrasado', weight: 8 } }] : []),
      { ...wait, mem: { label: `Você ouviu sobre ${rv.name} e não mandou nada`, weight: -2 } },
    ],
  });

  apertoDispatches(w, add); // o cofre apertado: tesoureiro, credores e a casa que emprestou (src/engine/systems/aperto.ts)

  for (const h of Object.values(HOUSES)) {
    const g = w.groups[`casa:${h.id}`];
    if (!g.present) add(`casa:${h.id}`, {
      ...(HEAD[h.id] ? { who: 'Carta', person: HEAD[h.id], letter: true } : { who: 'Mestre de cerimônias' }), face: 'nobre', prov: h.prov, group: g.id, urgent: false, fact: latest(w, `grupo:${g.id}`),
      title: `A ${h.name} não está na corte`,
      text: HEAD[h.id]
        ? `O duque não veio à corte. Mandou uma carta curta, com o brasão da ${h.name}: "Rhovan não pode ficar sem quem a defende. Quando a coroa pagar o que deve aos meus soldados, penso em viajar." O mestre de cerimônias aponta as cadeiras vazias: a corte está reparando.`
        : `"A ${h.name} não mandou ninguém para a homenagem ao novo rei, Majestade. A corte repara nas cadeiras vazias e entende que essa casa ainda não aceita o senhor."`,
      options: [{ label: `Convocar a ${h.name}`, decree: { verb: 'convocar_casa', house: h.id }, mem: { label: 'Você mandou chamar a casa à corte', weight: 1 } }, { ...wait, mem: { label: 'Você deixou a ausência da casa sem resposta', weight: -2 } }],
    });
  }

  redeDispatches(w, add);
  cartaDispatch(w, add);
  ambicaoDispatch(w, add);
  rivalDispatch(w, add);
  pedidosDispatches(w, add);

  const ig = w.groups.igreja;
  if (!w.anointed && ig.acceptance < 12) add('igreja', {
    who: 'Voz da Ordem da Fé na corte', person: 'clemencia', face: 'clerigo', group: 'igreja', urgent: false, fact: latest(w, 'grupo:igreja'),
    title: 'A Ordem da Fé ainda não abençoou o seu reinado',
    text: '"A Ordem ainda não decidiu se abençoa a sua coroação, Majestade. O senhor não nasceu de sangue real, e um rei assim precisa de muita bênção para ser aceito. Também queremos ter voz no novo governo." Sem a bênção da Ordem, muita gente não vê o senhor como rei de verdade.',
    options: [
      { label: 'Doar 10 mil coroas à Ordem', decree: { verb: 'doar_igreja', amount: 10000 }, mem: { label: 'Você doou à Ordem', weight: 4 } },
      { label: 'Doar 25 mil coroas à Ordem', decree: { verb: 'doar_igreja', amount: 25000 }, mem: { label: 'Você doou muito à Ordem', weight: 8 } },
      { ...wait, mem: { label: 'Você fez a Ordem esperar', weight: -3 } },
    ],
  });
}

/** Chefes de casa com nome no elenco. */
const HEAD: Partial<Record<string, PersonId>> = { rhovar: 'vhalmar' };

/** A rede dos de baixo: gente do castelo e do campo que não pede favor de Estado (PROPOSTA). */
function redeDispatches(w: World, add: (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void) {
  const months = monthIndex(w.day) - monthIndex(0);
  const g = (gesture: string) => ({ verb: 'gesto' as const, dispatch: '', gesture });
  const waitM = (label: string, weight: number, grave = false) => ({ label: 'Mandar dizer que não pode agora', decree: { verb: 'esperar' as const, dispatch: '' }, mem: { label, weight, grave } });

  if (w.day > 0) add('brasia', {
    who: 'Cozinheira do castelo', person: 'brasia', face: 'campones', prov: 'valtheris', group: 'povo:valtheris', urgent: false,
    title: 'A Tia Brásia quer ver você',
    text: '"A cozinha inteira quer saber se a coroa mudou você. Senta um pouco comigo, como antes. Ninguém aqui vai contar ao Conselho."',
    options: [{ label: 'Sentar com ela na cozinha', decree: g('brasia:receber') }, waitM('Você a deixou esperando na porta', -4)],
  });

  if (months >= 2) add('pardal', {
    who: 'Menino de recados do castelo', person: 'pardal', face: 'campones', prov: 'valtheris', urgent: false,
    title: 'Um Vaelmont bateu no Pardal',
    text: '"Derrubei vinho na capa do sobrinho da Dama Vaelmont. Ele me bateu com a bainha da espada na frente de todo mundo. Eu sei que sou só um menino de recados."',
    options: [
      { label: 'Mandar o Vaelmont pedir desculpas ao menino', decree: g('pardal:proteger') },
      { label: 'Dizer ao menino que tome mais cuidado', decree: g('pardal:deixar') },
    ],
  });

  if (months >= 1 && !knows(w, SECRET_OTAVIANO)) add('rosalva', {
    who: 'Lavadeira do castelo', person: 'rosalva', face: 'campones', prov: 'valtheris', urgent: false,
    title: 'A Muda quer falar baixo',
    text: '"Ouvi uma coisa atrás da porta da lavanderia. Sobre o tesoureiro e a Liga. Conto se você me ajudar: minha filha tem febre há duas semanas, e o remédio custa 300 coroas."',
    options: [{ label: 'Pagar o remédio (300 coroas) e ouvir', decree: g('rosalva:ajudar') }, waitM('Você mandou que ela voltasse ao trabalho', -3)],
  });

  // os chefes de casa do elenco vêm pessoalmente quando têm o que pedir
  if (w.groups['casa:rhovar'].present && months >= 1) add('vhalmar', {
    who: 'Duque de Rhovan', person: 'vhalmar', face: 'nobre', prov: 'rhovan', group: 'casa:rhovar', urgent: false,
    title: 'O duque quer o comando de Rhovan',
    text: '"Os soldados de Rhovan são filhos de Rhovan. Deixe que eu os comande, e a coroa não gasta mais um dia de sono com a fronteira."',
    options: [
      { label: 'Dar ao duque o comando da guarnição', decree: g('vhalmar:comando') },
      { label: 'Dizer que os soldados são da coroa', decree: g('vhalmar:recusar') },
      waitM('Você deixou o duque sem resposta sobre o comando', -4),
    ],
  });
  if (months >= 1) add('ysolene', {
    who: 'Chefe da Casa Vaelmont', person: 'ysolene', face: 'nobre', prov: 'valtheris', group: 'casa:vaelmont', urgent: false,
    title: 'A Dama Vaelmont quer o sobrinho no Conselho',
    text: '"Meu sobrinho Aldric tem boa cabeça e melhor sobrenome. Um lugar no Conselho para ele, e a Casa Vaelmont fala pelo senhor em todos os salões de Valtheris."',
    options: [
      { label: 'Dar um lugar no Conselho ao sobrinho', decree: g('ysolene:sobrinho') },
      { label: 'Recusar com cortesia', decree: g('ysolene:recusar') },
      waitM('Você fingiu não entender o pedido da Dama', -3),
    ],
  });

  const V = w.provinces.veyra;
  const { month } = dateOf(w.day);
  if (!hasOpen(w, 'fome:veyra') && ((month >= 8 && month <= 11 && V.lastHarvestFactor < 0.97) || lowerHunger(V) > 0.02)) add('bento', {
    who: 'Camponês de Três Moinhos', person: 'bento', face: 'campones', prov: 'veyra', group: 'povo:veyra', urgent: false,
    title: 'Três Moinhos pede alívio',
    text: `"A colheita veio em ${Math.round(V.lastHarvestFactor * 100)}% do normal, e mesmo assim o fiscal quer cobrar o imposto inteiro. Se pagarmos, não teremos o que comer em fevereiro."`,
    options: [
      { label: 'Isentar Veyra por 3 meses', decree: { verb: 'isentar', prov: 'veyra', months: 3 }, mem: { label: 'Você isentou Veyra quando ele pediu', weight: 7 } },
      ...(w.granary >= 3000 ? [{ label: 'Mandar 3 mil sacas do celeiro', decree: { verb: 'distribuir_grao' as const, prov: 'veyra' as ProvId, qty: 3000 }, mem: { label: 'Você mandou grão para a aldeia dele', weight: 8 } }] : []),
      { label: 'Pedir paciência', decree: { verb: 'esperar', dispatch: '' }, mem: { label: 'Você mandou a aldeia pagar e esperar', weight: -5, grave: true } },
    ],
  });
}

/** A Tia Brásia traz a próxima carta de Teodoro, quando chega a hora. */
function cartaDispatch(w: World, add: (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void) {
  const c = proximaCarta(w);
  if (!c) return;
  const away = gone(w, 'brasia'); // se a Brásia foi embora, deixou as cartas com a Muda
  add(`carta:${c.n}`, {
    who: away ? 'Lavadeira do castelo' : 'Cozinheira do castelo', person: away ? 'rosalva' : 'brasia', face: 'campones', prov: 'valtheris', urgent: false,
    title: away ? c.title.replace('A Tia Brásia traz', 'A Muda traz') : c.title,
    text: away ? `"A Tia Brásia deixou isto comigo antes de ir embora. Pediu que eu entregasse na hora certa."` : c.hand,
    options: [
      { label: 'Abrir a carta com ela ali', decree: { verb: 'gesto', dispatch: '', gesture: `carta:${c.n}` } },
      { label: 'Guardar para depois', decree: { verb: 'esperar', dispatch: '' }, mem: { label: 'Você guardou a carta do rei sem abrir', weight: -1 } },
    ],
  });
}

/** O rival fala nos degraus de conversa: exigência (1) e ultimato (3). PROPOSTA. */
function rivalDispatch(w: World, add: (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void) {
  const st = stageOf(w), rv = rivalOf(w), P = RIVAL_PRECOS, bname = PROV_DATA[rv.border].name;
  if (st === 1) add('rival:exigencia', {
    who: `Enviado de ${rv.name}`, face: 'nobre', prov: rv.border, group: 'exercito', urgent: false, fact: latest(w, 'rival:degrau'),
    title: `${rv.name} manda um enviado`,
    // "o novo soberano" só no primeiro meio ano: o enviado volta várias vezes (partida de teste de 08/12/2026)
    text: `"${w.day - (w.legado?.inicio ?? 0) < 180 ? `${rv.capital} saúda o novo soberano, e lembra` : `${rv.capital} manda lembrar, mais uma vez,`} que Teodoro pagava tributo aos vizinhos para viver em paz. Pague ${fmt(tributoPreco(w))} coroas, e ${rv.povo} não atacam ${bname}."`,
    options: [
      { label: `Pagar o tributo (${fmt(tributoPreco(w))})`, decree: { verb: 'gesto', dispatch: '', gesture: 'rival:tributo' } },
      { label: `Dar presentes e conversar (${fmt(P.PRESENTES)})`, decree: { verb: 'gesto', dispatch: '', gesture: 'rival:presentes' } },
      { label: 'Recusar', decree: { verb: 'gesto', dispatch: '', gesture: 'rival:recusar' } },
    ],
  });
  if (st === 3) add('rival:ultimato', {
    who: `Arauto de ${rv.name}`, face: 'nobre', prov: rv.border, group: 'exercito', urgent: true, fact: latest(w, 'rival:degrau'),
    title: `O ultimato de ${rv.name}`,
    text: `"${fmt(P.RESGATE)} coroas até a lua nova, ou ${rv.name} atravessa ${rv.linha}. Não haverá outro arauto."`,
    options: [
      { label: `Pagar o resgate (${fmt(P.RESGATE)})`, decree: { verb: 'gesto', dispatch: '', gesture: 'rival:resgate' } },
      { label: `Mobilizar ${fmt(P.MOBILIZADOS)} homens para ${bname} (${fmt(P.MOBILIZAR)})`, decree: { verb: 'gesto', dispatch: '', gesture: 'rival:mobilizar' } },
      { label: 'Recusar', decree: { verb: 'gesto', dispatch: '', gesture: 'rival:recusar' } },
    ],
  });
}

/** Dia a partir do qual o escrivão pergunta a ambição do reinado (PROPOSTA): depois de conhecer a corte um pouco. */
const AMBICAO_DIA = 14;
/** O escrivão da Crônica pergunta que rei a história vai lembrar. Volta se o soberano não souber, e de novo depois de cumprir tudo. */
function ambicaoDispatch(w: World, add: (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void) {
  if (w.day < AMBICAO_DIA || (w.ambition && w.ambition.stage < 3)) return;
  const free = AMBICAO_IDS.filter((id) => !w.ambition?.done?.includes(id));
  if (!free.length) return;
  const again = !!w.ambition;
  add('ambicao', {
    who: 'Escrivão da Crônica', face: 'intendente', prov: 'valtheris', urgent: false,
    title: again ? 'O escrivão quer saber o que vem agora' : 'Que rei a Crônica vai lembrar?',
    text: again
      ? '"A Crônica já registrou o que o senhor prometeu, e cumpriu. Majestade, o que escrevo na próxima página?"'
      : '"Majestade, todo rei de Eldoria deixou uma frase na primeira página da sua Crônica. Teodoro escreveu: paz. O pai dele: ferro. O que escrevo para o senhor?"',
    options: [
      ...free.map((id) => ({ label: AMBICOES[id].name, decree: { verb: 'gesto' as const, dispatch: '', gesture: `ambicao:${id}` } })),
      { label: 'Ainda não sei', decree: { verb: 'esperar' as const, dispatch: '' } },
    ],
  });
}

/** Quantos pedidos de pé (sala + antessala) os pedidos pessoais tentam manter (PROPOSTA). */
const FILL_TO = PER_WEEK + 3;
/** Petições novas por semana, no máximo (PROPOSTA). */
/** Quantos casos de petição existem (cada um chega uma vez) e em quantas semanas eles se espalham (PROPOSTA: 3 anos). */
const TOTAL_PETICOES = PETICOES.reduce((n, p) => n + 1 + (p.mais?.length ?? 0), 0);
const SEMANAS_DE_PETICAO = 156;
const PETICOES_FOLGA = 8; // o começo do reinado tem gente esperando
const PETICOES_POR_SEMANA = 3; // PROPOSTA (era 6: as petições eram 2 de cada 3 audiências e se repetiam, Tales 03/12/2026)
/** Pedidos pessoais do elenco: entram quando há pouca gente esperando, primeiro quem faz mais tempo que não aparece. */
function pedidosDispatches(w: World, add: (topic: string, d: Omit<Dispatch, 'id' | 'day' | 'expires' | 'answered'>) => void) {
  if (w.day < WEEK_FIRST) return;
  const standing = () => w.dispatches.filter((d) => !d.answered && !((d.hiddenUntil ?? 0) > w.day)).length;
  const busy = new Set(w.dispatches.filter((d) => !d.answered && d.person).map((d) => d.person));
  const last = (id: PersonId) => Math.max(-1, ...w.people[id].memory.filter((m) => !m.id.startsWith('soube:')).map((m) => m.day));
  const order = PEDIDOS.filter((p) => (p.when?.(w) ?? true) && (p.who !== 'Tesoureiro' || ocupante(w, 'tesoureiro') === p.person) && moodOk(w, p) && (!p.group?.startsWith('casa:') || w.groups[p.group].present))
    .sort((a, b) => Number(!!b.mood) - Number(!!a.mood) || last(a.person) - last(b.person) || PEDIDOS.indexOf(a) - PEDIDOS.indexOf(b)); // visita (reação ao que sente) passa na frente
  const addPedido = (p: Pedido) => {
    if (standing() >= FILL_TO || busy.has(p.person)) return;
    // cada texto vem uma vez só; quem tem outros textos (os favores de quem gosta do rei) volta com algo novo
    const v = [{ title: p.title, text: p.text }, ...(p.mais ?? [])].find((x) => w.casos?.[`pedido:${p.id}|${x.title}`] === undefined);
    if (!v) return;
    const n = w.dispatches.length;
    add(`pedido:${p.id}`, {
      who: p.who, person: p.person, face: PEOPLE_DATA[p.person].face, prov: p.prov, group: p.group, urgent: false,
      title: v.title, text: v.text,
      options: [
        ...p.options.map((o, i) => ({ label: o.label, decree: { verb: 'gesto' as const, dispatch: '', gesture: `pedido:${p.id}:${i}` } })),
        { label: 'Mandar dizer que não pode agora', decree: { verb: 'esperar' as const, dispatch: '' }, mem: { label: p.wait.label, weight: p.wait.weight } },
      ],
    });
    if (w.dispatches.length > n) busy.add(p.person);
  };
  // 1) visitas (reação ao que a pessoa sente); 2) o que o mundo pede agora, com os números do momento; 3) pedidos pessoais
  for (const p of order.filter((x) => x.mood)) addPedido(p);
  const mundo = mundoSpecs(w);
  esquecerCasosDoMundo(w, new Set(mundo.map((s) => s.topic!)));
  for (const { severity: _s, ...spec } of mundo) {
    if (standing() >= FILL_TO) break;
    if (spec.person && busy.has(spec.person)) continue;
    const n = w.dispatches.length;
    add(spec.topic!, spec);
    if (w.dispatches.length > n && spec.person) busy.add(spec.person);
  }
  for (const p of order.filter((x) => !x.mood)) addPedido(p);
  // 4) petições do povo: gente comum enche os lugares que sobram
  let novas = 0;
  // como nenhum caso volta, as petições são gastas devagar, para durarem o reinado inteiro (PROPOSTA)
  const gastas = Object.keys(w.casos ?? {}).filter((k) => k.startsWith('peticao:')).length;
  const podeGastar = PETICOES_FOLGA + Math.floor((w.day / 7) * TOTAL_PETICOES / SEMANAS_DE_PETICAO) - gastas;
  for (const { severity: _s, ...spec } of peticaoSpecs(w)) {
    if (standing() >= FILL_TO || novas >= PETICOES_POR_SEMANA || novas >= podeGastar) break;
    const n = w.dispatches.length;
    add(spec.topic!, spec);
    if (w.dispatches.length > n) {
      novas++;
      (w.peticoesVistas ??= {})[spec.topic!.split(':')[1]] = w.day;
      const c = peticaoDoCartao(spec.topic!);
      if (c) (w.casos ??= {})[casoPeticao(c.p, c.n)] = w.day; // este caso não volta
    }
  }
}
const WEEK_FIRST = 7; // a primeira semana é só da coroação
const VISIT_GOOD = 6, VISIT_BAD = -5; // estima que faz a pessoa vir retribuir ou cobrar (PROPOSTA)
function moodOk(w: World, p: Pedido) {
  if (!p.mood) return true;
  const d = disposition(w, p.person);
  return p.mood === 'good' ? d >= VISIT_GOOD : d <= VISIT_BAD;
}

/** Despachos que vencem sem resposta ofendem quem pediu. */
export function expireDispatches(w: World) {
  for (const d of w.dispatches) {
    if (!d.answered && d.expires <= w.day) {
      d.answered = true;
      if (d.group) remember(w.groups[d.group].memory, { id: 'ignorado', label: 'O soberano não nos recebeu', weight: -4, decay: 0.1, strata: [] });
      if (d.prov && d.group?.startsWith('povo:')) remember(w.provinces[d.prov].grievances, { id: 'ignorado', label: 'O rei não nos ouviu', weight: -5, decay: 0.1, strata: ['camponeses', 'artesaos'] });
      onAnswer(w, d, DEFAULT_MEM.ignorou, 'ignorou');
    }
  }
  restTopics(w);
  w.dispatches = w.dispatches.filter((d) => !d.answered || w.day - d.day < 40).slice(-40);
}

export function nationalPovo(w: World) {
  let pop = 0, hum = 0;
  const parts = PROVS.map((id) => {
    const p = w.provinces[id];
    const n = p.strata.camponeses.pop + p.strata.artesaos.pop;
    pop += n; hum += n * lowerHumor(p);
    return { id, n, h: lowerHumor(p) };
  });
  fact(w, 'povo', 'Humor do povo no reino', parts.map((x) => ({ label: PROV_DATA[x.id].name, amount: (x.h * x.n) / pop, ref: latest(w, `inquietacao:${x.id}`) })), { value: hum / pop, unit: 'humor', source: 'relatórios das províncias' });
  void groupName;
}
