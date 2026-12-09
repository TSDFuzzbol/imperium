// O que se ouve a mais, disfarçado (PROPOSTA, thread "Variar o que o Leitor de Rostos descobre", 09/12/2026).
// Antes, quem ficava onde se ouve tudo (ou passava no teste de Leitor de Rostos) ouvia sempre a mesma coisa: sem trama
// aberta, o número de soldados do rival, noite após noite (o Tales viu "9100 homens" toda vez). Regra do Tales
// (ADR-0020): o que já foi visto não volta na partida.
// Agora cada boato sai do estado real do mundo (trama, crises, rival, corte, grupos, províncias, cofre, celeiro,
// pretendente, Liga) e tem uma chave. A chave inclui o tamanho da coisa (ex.: mil soldados a mais, outra etapa da
// crise), então o mesmo boato só volta se o mundo mudou de verdade, e aí é notícia nova. O que já se ouviu fica em
// `agenda.ouvidos`. Boatos urgentes (trama, crise, guerra perto) vêm primeiro; entre os do mesmo peso, sorteio.
// Textos e pesos são PROPOSTA.
import { PROV_DATA } from '../../data/eldoria';
import { PEOPLE_DATA } from '../../data/elenco';
import { fact } from '../core';
import { rand, talkRng } from '../rng';
import { PROVS } from '../types';
import type { GroupId, PersonId, World } from '../types';
import { agendaDe } from './agenda';
import { nomeCrise } from './crises';
import { disposition, gone, quem } from './elenco';
import { rivalOf, stageOf } from './karsk';
import { lowerHumor, lowerHunger } from './people';
import { groupName } from './politics';
import { doGrupo, quemNaTrama, registrarPista, tramaAberta } from './tramas';

// ---------- calibração (todas PROPOSTA) ----------
const GUARDA = 200; // quantos boatos ouvidos a partida guarda (os mais velhos saem; a chave já muda com o mundo)
const ESTIMA_FORTE = 4; // estima a partir da qual a cozinha fala de alguém da corte
const GRUPO_FORTE = 20; // aceitação (para mais ou para menos) a partir da qual se fala de um grupo
const FOME_BOATO = 0.06; // fome que vira conversa de estrada
const PRETENDENTE_BOATO = 0.2;

interface Boato {
  chave: string;
  peso: number; // 3 urgente, 2 importante, 1 de costume
  texto: () => string;
  efeito?: () => void; // o Fio, a pista: só para o boato escolhido
}

const fio = (w: World, key: string, label: string, fatores: { label: string; amount?: number }[], extra: Record<string, unknown> = {}) =>
  fact(w, key, label, fatores, { source: 'você mesmo, disfarçado', ...extra });
const mil = (n: number) => Math.round(n / 1000);

const RIVAL_FAZ = [
  'que lá do outro lado ninguém pensa em guerra: os soldados de {r} passam o dia jogando dados e reclamando do frio',
  'que os capitães de {r} andam medindo as estradas da fronteira, de noite, com corda e lanterna',
  'que {r} comprou cavalos em três feiras seguidas, e pagou sem pechinchar',
  'que em {r} já se fala da nossa terra como se fosse deles, e que os ferreiros de lá não dormem',
  'que em {r} os sinos tocam para a guerra, e que as mães de lá já choram os filhos',
];

function boatos(w: World, ja: Set<string> = new Set()): Boato[] {
  const xs: Boato[] = [];
  const add = (b: Boato) => xs.push(b);

  // ----- a trama: primeiro o grupo, depois um dos que entram nas reuniões -----
  const t = tramaAberta(w);
  if (t && !t.revelada) {
    add({
      chave: `trama:${t.desde}:grupo`, peso: 3,
      texto: () => `dizem que gente da ${groupName(t.grupo)} anda se reunindo à noite, de porta fechada. Ninguém sabe o nome de quem chama.`,
      efeito: () => {
        fio(w, 'disfarce:trama', 'Ouvido disfarçado: alguém trama', [{ label: `Gente da ${groupName(t.grupo)} se reúne à noite` }]);
        registrarPista(w, { dia: w.day, como: 'disfarce', texto: `Disfarçado, você ouviu que gente ${doGrupo(t.grupo)} anda se reunindo à noite, de porta fechada.`, grupo: t.grupo, verdade: true });
      },
    });
    const apontados = new Set((t.pistas ?? []).map((p) => p.aponta));
    const c = (t.cumplices ?? []).find((id) => !apontados.has(id));
    // o nome só depois do grupo: primeiro se ouve que há reuniões, depois quem vai a elas
    if (c && ja.has(`trama:${t.desde}:grupo`)) add({
      chave: `trama:${t.desde}:${c}`, peso: 3,
      texto: () => `um carregador jura que viu ${quemNaTrama(w, c)} entrar numa dessas reuniões da meia-noite, olhando para trás.`,
      efeito: () => {
        fio(w, 'disfarce:trama', 'Ouvido disfarçado: quem vai às reuniões', [{ label: `Viram ${quemNaTrama(w, c)} entrar numa reunião da meia-noite` }]);
        registrarPista(w, { dia: w.day, como: 'disfarce', texto: `Disfarçado, você ouviu que ${quemNaTrama(w, c)} foi visto entrando numa reunião da meia-noite.`, aponta: c, verdade: true });
      },
    });
  }

  // ----- as crises abertas, contadas por quem vem de lá -----
  for (const c of w.crises ?? []) {
    if (c.fim) continue;
    const nome = PROV_DATA[c.prov].name;
    const fome = Math.round(lowerHunger(w.provinces[c.prov]) * 100);
    const txt = c.tipo === 'fome'
      ? `uma mulher que veio de ${nome} conta que lá ${fome}% do povo não come o bastante, e que já tem gente comendo casca de árvore.`
      : c.tipo === 'desordem'
        ? `um tropeiro que passou por ${nome} conta que as praças de lá estão cheias, e que ninguém mais tira o chapéu para o cobrador.`
        : `um soldado de licença conta que a guarnição de ${nome} está por um fio: metade fala em largar a lança.`;
    add({
      chave: `crise:${c.id}:${c.etapa}`, peso: c.etapa >= 1 ? 3 : 2, texto: () => txt,
      efeito: () => { fio(w, `disfarce:crise:${c.prov}`, `Ouvido disfarçado: ${nomeCrise(c)}`, [{ label: `Quem vem de ${nome} conta como está` }]); },
    });
  }

  // ----- o rival: o número de verdade (quando muda) e o que ele prepara -----
  const r = rivalOf(w), K = w.karsk, tropas = Math.round(K.troops / 100) * 100;
  if (tropas > 0) {
    const est = Math.round((K.estimate ?? 0) / 100) * 100;
    const diz = est > 0 && Math.abs(est - tropas) >= 500 ? ` O comandante da fronteira diz ${est}. Um dos dois erra.` : '';
    add({
      chave: `rival:tropas:${mil(tropas)}`, peso: stageOf(w) >= 2 ? 2 : 1,
      texto: () => `um homem que voltou da fronteira jura que ${r.name} tem uns ${tropas} homens em armas.${diz}`,
      efeito: () => { fio(w, 'disfarce:rival', `Ouvido disfarçado: ${r.name} tem ${tropas} homens`, [{ label: `Tropas de ${r.name}: cerca de ${tropas}` }, ...(diz ? [{ label: `O comandante estimava ${est}` }] : [])], { value: tropas }); },
    });
  }
  const st = stageOf(w);
  add({
    chave: `rival:etapa:${st}`, peso: st >= 3 ? 3 : 1,
    texto: () => `contam ${RIVAL_FAZ[st].replace(/\{r\}/g, r.name)}.`,
    efeito: () => { fio(w, 'disfarce:rival-plano', `Ouvido disfarçado: o que ${r.name} prepara`, [{ label: `Quem cruza a fronteira conta o que viu em ${r.name}` }]); },
  });

  // ----- a corte: quem fala bem e quem fala mal, quando ninguém da coroa ouve -----
  for (const id of Object.keys(PEOPLE_DATA) as PersonId[]) {
    if (gone(w, id)) continue;
    const d = disposition(w, id);
    if (Math.abs(d) < ESTIMA_FORTE) continue;
    const m = [...(w.people[id]?.memory ?? [])].filter((x) => Math.sign(x.weight) === Math.sign(d) && x.label.length <= 90)
      .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0];
    const porque = m ? ` Por causa disto: "${m.label.replace(/"/g, '')}".` : '';
    add({
      chave: `pessoa:${id}:${d > 0 ? 'bem' : 'mal'}`, peso: d < 0 ? 2 : 1,
      texto: () => d < 0
        ? `um criado do castelo conta que ${quem(id)} fala mal de você quando a porta fecha.${porque}`
        : `um criado do castelo conta que ${quem(id)} defende você quando você não está.${porque}`,
      efeito: () => { fio(w, `disfarce:pessoa:${id}`, `Ouvido disfarçado: o que ${quem(id)} diz de você`, [{ label: `Estima de ${quem(id)}`, amount: Math.round(d) }]); },
    });
  }

  // ----- os grupos: Igreja, Exército, Liga e as casas -----
  for (const g of Object.keys(w.groups) as GroupId[]) {
    if (g.startsWith('povo:')) continue;
    const a = w.groups[g].acceptance;
    if (Math.abs(a) < GRUPO_FORTE) continue;
    const nome = groupName(g);
    add({
      chave: `grupo:${g}:${a > 0 ? 'bem' : 'mal'}:${Math.round(Math.abs(a) / 25)}`, peso: a < -40 ? 2 : 1,
      texto: () => a < 0
        ? `dizem que na ${nome} já se fala da coroa com a boca torta, e que ninguém de lá brinda mais à sua saúde.`
        : `dizem que na ${nome} brindam à sua saúde, e que quem fala mal de você lá leva um olhar feio.`,
      efeito: () => { fio(w, `disfarce:grupo:${g}`, `Ouvido disfarçado: o que a ${nome} diz da coroa`, [{ label: `Aceitação da ${nome}`, amount: Math.round(a) }]); },
    });
  }

  // ----- as províncias: fome e humor de verdade -----
  for (const p of PROVS) {
    const P = w.provinces[p], nome = PROV_DATA[p].name;
    const fome = lowerHunger(P), hum = lowerHumor(P);
    if (fome >= FOME_BOATO && !(w.crises ?? []).some((c) => !c.fim && c.prov === p && c.tipo === 'fome')) add({
      chave: `fome:${p}:${Math.round(fome * 10)}`, peso: 2,
      texto: () => `um barqueiro que desceu de ${nome} conta que lá ${Math.round(fome * 100)}% dos camponeses já apertam o cinto.`,
      efeito: () => { fio(w, `disfarce:fome:${p}`, `Ouvido disfarçado: fome em ${nome}`, [{ label: `Fome de verdade: ${Math.round(fome * 100)}%` }], { value: Math.round(fome * 100) }); },
    });
    if (Math.abs(hum) >= 15) add({
      chave: `humor:${p}:${hum > 0 ? 'bem' : 'mal'}:${P.unrest}`, peso: 1,
      texto: () => hum < 0
        ? `um mascate que vende em ${nome} conta que lá o povo anda azedo${P.unrest !== 'calma' ? ', e que a guarda já não sai sozinha à noite' : ''}.`
        : `um mascate que vende em ${nome} conta que lá o povo fala bem da coroa, e que vendeu fita com as suas cores.`,
      efeito: () => { fio(w, `disfarce:humor:${p}`, `Ouvido disfarçado: o humor de ${nome}`, [{ label: `Humor do povo de ${nome}`, amount: Math.round(hum) }]); },
    });
  }

  // ----- o pretendente -----
  if (w.pretender >= PRETENDENTE_BOATO) add({
    chave: `pretendente:${Math.round(w.pretender * 5)}`, peso: w.pretender >= 0.5 ? 3 : 2,
    texto: () => w.pretender >= 0.5
      ? 'dizem, já sem baixar a voz, que um primo de Teodoro III tem mais direito à coroa do que você, e que tem gente juntando dinheiro para ele.'
      : 'dizem, baixinho, que Teodoro III tinha um primo distante, e que esse primo anda escrevendo cartas para as casas.',
    efeito: () => { fio(w, 'disfarce:pretendente', 'Ouvido disfarçado: fala-se de um pretendente', [{ label: 'O nome do primo de Teodoro corre nas tavernas' }], { value: w.pretender }); },
  });

  // ----- a Liga, o cofre e o celeiro -----
  if (w.liga.offer) add({
    chave: `liga:${w.liga.offer.expires}`, peso: 1,
    texto: () => `um escrivão da Liga, bêbado, conta que os banqueiros apostam que você vai aceitar o empréstimo deles, e que já brindaram aos juros.`,
  });
  const coin = w.treasury.coin, divida = w.treasury.debt;
  add({
    chave: `cofre:${Math.round(coin / 5000)}:${Math.round(divida / 20000)}`, peso: coin < 3000 ? 2 : 1,
    texto: () => coin < 3000
      ? `dizem que o cofre da coroa tem o fundo à mostra, e que o tesoureiro já conta as moedas com uma mão só.`
      : divida > 0 && divida > coin * 10
        ? `dizem que a coroa deve ${mil(divida)} mil coroas, e que os credores sabem o caminho do castelo de olhos fechados.`
        : `dizem que o cofre da coroa tem ${mil(coin)} mil coroas, e que o tesoureiro conta duas vezes antes de pagar qualquer um.`,
    efeito: () => { fio(w, 'disfarce:cofre', 'Ouvido disfarçado: o cofre na boca do povo', [{ label: `Cofre: ${Math.round(coin)} coroas` }, ...(divida > 0 ? [{ label: `Dívida: ${Math.round(divida)} coroas` }] : [])]); },
  });
  const pao = w.provinces.valtheris.price.grao;
  add({
    chave: `celeiro:${Math.round(w.granary / 5000)}:${Math.round(pao * 2)}`, peso: 1,
    texto: () => w.granary < 2000
      ? `os padeiros reclamam que o celeiro real está quase vazio, e que se a colheita falhar não sobra nada para ninguém.`
      : `os padeiros contam que o celeiro real tem grão para aguentar um inverno ruim, e que a saca na praça anda a ${pao.toFixed(1).replace('.', ',')} coroas.`,
  });

  return xs;
}

/** Sobra quando tudo o que havia para ouvir já foi ouvido: nenhuma informação, só a noite. */
const NADA = [
  'E mais nada que você já não soubesse. A conversa virou pesca, chuva e o preço da cerveja.',
  'O resto foi história velha, contada como nova. Você já sabia de tudo.',
  'Depois disso, só fofoca de vizinho: quem casou, quem brigou, quem deve a quem. Nada da coroa.',
];

/** Mais uma verdade, para quem ficou onde se ouve tudo ou passou no teste: uma que ainda não se ouviu nesta partida. */
export function maisUmaVerdade(w: World): string {
  const a = agendaDe(w);
  const ja = new Set(a.ouvidos ?? []);
  const novos = boatos(w, ja).filter((b) => !ja.has(b.chave));
  const r = talkRng(w);
  if (!novos.length) return NADA[Math.floor(rand(r) * NADA.length)];
  const topo = Math.max(...novos.map((b) => b.peso));
  const pool = novos.filter((b) => b.peso === topo);
  const b = pool[Math.floor(rand(r) * pool.length)];
  b.efeito?.();
  a.ouvidos = [...(a.ouvidos ?? []), b.chave].slice(-GUARDA);
  return `E mais: ${b.texto()}`;
}

/** Para os testes: as chaves dos boatos que o mundo tem agora. */
export const chavesDosBoatos = (w: World) => boatos(w).map((b) => b.chave);
