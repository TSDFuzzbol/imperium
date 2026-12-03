// Tramas da corte (PROPOSTA, 30/11/2026). Ideia CONFIRMADA pelo Tales; regra dele para os riscos: punição bem dosada,
// todo risco com aviso, saída e troco. Uma trama nunca pula do nada para o golpe: tem 4 etapas de semanas cada,
// e as pistas aparecem desde a primeira. O pior resultado é um revés que se conserta, nunca a morte do soberano.
// Só regras: o mês chama `tramaMensal`; a agenda chama `investigarTrama`, `desmontarNaConversa` e `prender`.
import { PEOPLE_DATA } from '../../data/elenco';
import { PROV_DATA } from '../../data/eldoria';
import { chron, fact, remember } from '../core';
import { rand } from '../rng';
import type { GroupId, PersonId, World } from '../types';
import { disposition, gone, lembrar, quem } from './elenco';
import { desvioDaTrama, tramaReveladaEm } from './cargos';

// ---------- calibração (todas PROPOSTA) ----------
const MAGOA = -15; // estima a partir da qual alguém pode tramar
const CHANCE = 0.25; // por mês, se houver alguém magoado e nenhuma trama aberta
const INTERVALO = 120; // dias entre o fim de uma trama e o começo de outra
const ETAPA_DIAS = 28; // cada etapa leva umas quatro semanas
export const ETAPAS = ['Sussurro', 'Recrutar', 'Preparar', 'Agir'] as const;
const ESTOURO_GRUPO = -6; // o que a trama que deu certo custa no grupo do líder e na província dele
const ESTOURO_COFRE = 3000; // coroas desviadas
const FRUSTROU = 2; // prestígio de frustrar uma trama, em cada casa presente
const PRENDER_GRUPO = -6; // o grupo do líder preso guarda isso
const PRENDER_ESTIMA = -10;

/** Quem pode tramar: gente da corte com um grupo por trás. */
const LIDERES: Record<string, GroupId> = { ysolene: 'casa:vaelmont', vhalmar: 'casa:rhovar', lisandro: 'liga', otaviano: 'liga', clemencia: 'igreja' }; // todos podem ser chamados a sós (a saída precisa existir)

export interface Trama {
  lider: PersonId;
  grupo: GroupId;
  etapa: number; // 0..3
  desde: number;
  proxima: number; // dia em que passa para a próxima etapa (ou estoura, na última)
  revelada?: boolean; // o soberano sabe quem lidera (investigou ou chegou à etapa 2)
  fim?: { dia: number; como: 'estourou' | 'desmontada' | 'presa' };
}

export const tramaAberta = (w: World) => (w.trama && !w.trama.fim ? w.trama : null);
/** O que o soberano sabe da trama agora (a tela mostra isso, não a verdade inteira). */
export function pista(w: World): string | null {
  const t = tramaAberta(w);
  if (!t) return null;
  const quando = Math.max(0, Math.ceil((t.proxima + (3 - t.etapa) * ETAPA_DIAS - w.day) / 7));
  if (t.revelada) return `${quem(t.lider).replace(/^./, (c) => c.toUpperCase())} trama contra você (${ETAPAS[t.etapa].toLowerCase()}). Se nada for feito, estoura em umas ${quando} semanas. Saídas: conversar a sós e ouvir a queixa, ou mandar prender.`;
  if (t.etapa === 0) return 'A Muda ouviu passos no corredor depois da meia-noite. Alguém anda se reunindo às escondidas. O Pardal pode descobrir quem.';
  return `Há gente ${t.grupo.startsWith('casa:') ? 'de uma casa nobre' : t.grupo === 'igreja' ? 'da Ordem' : 'da Liga'} se reunindo à noite. O Pardal pode descobrir quem lidera.`;
}

const groupMem = (w: World, g: GroupId, id: string, label: string, weight: number, f?: string) => { if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight, decay: 0.08, strata: [], fact: f }); };

/** Todo mês: uma trama pode nascer de uma mágoa, e a que existe avança uma etapa (com pista). */
export function tramaMensal(w: World) {
  const t = tramaAberta(w);
  if (!t) {
    if (w.trama?.fim && w.day - w.trama.fim.dia < INTERVALO) return;
    const cand = (Object.keys(LIDERES) as PersonId[]).filter((id) => !gone(w, id) && (id !== 'vhalmar' || w.groups['casa:rhovar']?.present) && disposition(w, id) <= MAGOA)
      .sort((a, b) => disposition(w, a) - disposition(w, b));
    if (!cand.length || rand(w.rng) >= CHANCE) return;
    const lider = cand[0];
    w.trama = { lider, grupo: LIDERES[lider], etapa: 0, desde: w.day, proxima: w.day + ETAPA_DIAS, ...(tramaReveladaEm(w) <= 0 ? { revelada: true } : {}) };
    const f = fact(w, 'trama', 'Passos à noite no castelo', [{ label: 'A Muda ouviu reuniões depois da meia-noite' }, { label: 'Ninguém sabe ainda quem' }], { source: 'Rosalva, lavadeira' });
    chron(w, { kind: 'politica', weight: 2, fact: f, title: 'Passos no corredor', text: pista(w)! });
  }
}

/** Todo dia: na data marcada, a trama avança; depois da última etapa, estoura. */
export function tramaDiaria(w: World) {
  const t = tramaAberta(w);
  if (!t || w.day < t.proxima) return;
  if (t.etapa < 3) {
    t.etapa += 1;
    t.proxima = w.day + ETAPA_DIAS;
    if (t.etapa >= Math.min(2, tramaReveladaEm(w))) t.revelada = true; // ninguém esconde uma trama tão adiantada (o Mestre dos Segredos descobre antes)
    const f = fact(w, 'trama', `Trama: ${ETAPAS[t.etapa].toLowerCase()}`, [
      { label: t.revelada ? `Quem lidera: ${quem(t.lider)}` : 'Quem lidera: ninguém sabe ainda' },
      { label: `Etapa ${t.etapa + 1} de 4` },
    ], { source: t.revelada ? 'a corte inteira' : 'Rosalva, lavadeira' });
    chron(w, { kind: 'politica', weight: 2, fact: f, title: t.etapa === 3 ? 'A trama está pronta' : 'A trama cresce', text: pista(w)! });
    return;
  }
  // estourou: um revés que se conserta, nunca a morte
  t.fim = { dia: w.day, como: 'estourou' };
  const P = PEOPLE_DATA[t.lider], prov = P.prov, nome = PROV_DATA[prov].name;
  const tira = Math.round(Math.min(ESTOURO_COFRE * desvioDaTrama(w), Math.max(0, w.treasury.coin))); // a guarda do castelo segura parte do desvio
  w.treasury.coin -= tira;
  const f = fact(w, 'trama:fim', `A trama de ${quem(t.lider)} deu certo`, [
    { label: `${tira.toLocaleString('pt-BR')} coroas desviadas do cofre`, amount: -tira },
    { label: `${P.group ? 'O grupo dele' : 'Quem o segue'} perdeu o respeito pela coroa`, amount: ESTOURO_GRUPO },
    { label: `A nobreza de ${nome} vira as costas`, amount: ESTOURO_GRUPO },
  ], { source: 'a corte' });
  groupMem(w, t.grupo, 'trama', `A trama de ${quem(t.lider)} deu certo`, ESTOURO_GRUPO, f);
  remember(w.provinces[prov].grievances, { id: 'trama', label: `${quem(t.lider).replace(/^./, (c) => c.toUpperCase())} venceu o soberano`, weight: ESTOURO_GRUPO, decay: 0.15, strata: ['nobreza', 'mercadores'], fact: f });
  chron(w, { kind: 'politica', weight: 3, fact: f, title: 'A trama estoura', text: `${quem(t.lider).replace(/^./, (c) => c.toUpperCase())} agiu: desviou ${tira.toLocaleString('pt-BR')} coroas do cofre e convenceu a nobreza de ${nome} de que a coroa é fraca. Ninguém se feriu. Dá para reconquistar, com tempo e com gestos.` });
}

/** O Pardal descobre quem lidera (chamado pela investigação da agenda, quando ela dá certo). */
export function investigarTrama(w: World): string {
  const t = tramaAberta(w)!;
  t.revelada = true;
  fact(w, 'trama', `Quem trama: ${quem(t.lider)}`, [{ label: 'O Pardal seguiu quem saía das reuniões' }, { label: `Etapa: ${ETAPAS[t.etapa]}` }], { source: 'o Pardal' });
  return `O Pardal seguiu um criado até a porta certa: quem lidera as reuniões é ${quem(t.lider)}. Ainda dá tempo. Uma conversa a sós pode desmontar tudo, ou você pode mandar prender.`;
}

/** Conversar a sós com o líder de uma trama revelada: ouvir a queixa desmonta a trama (o troco: ele fica devendo). */
export function desmontarNaConversa(w: World, id: PersonId): string | null {
  const t = tramaAberta(w);
  if (!t || !t.revelada || t.lider !== id) return null;
  t.fim = { dia: w.day, como: 'desmontada' };
  const f = lembrar(w, id, { id: 'trama-poupado', label: 'Você ouviu a queixa em vez de mandar prender', weight: 6 }, false);
  frustrou(w, f);
  return ` Você não falou da trama. Perguntou o que pesava, e ouviu até o fim. Na manhã seguinte, as reuniões da meia-noite acabaram. ${quem(id).replace(/^./, (c) => c.toUpperCase())} sabe que você sabia, e fica devendo essa.`;
}

/** Mandar prender o líder: a trama acaba na hora, e o grupo dele guarda. */
export function prender(w: World): { text: string } {
  const t = tramaAberta(w)!;
  t.fim = { dia: w.day, como: 'presa' };
  const f = lembrar(w, t.lider, { id: 'trama-preso', label: 'Você mandou a guarda me buscar', weight: PRENDER_ESTIMA }, false);
  groupMem(w, t.grupo, 'trama-preso', `O soberano prendeu ${quem(t.lider)}`, PRENDER_GRUPO, f);
  frustrou(w, f);
  const text = `A guarda buscou ${quem(t.lider)} antes do amanhecer. A trama acabou ali. ${PEOPLE_DATA[t.lider].group ? 'Quem segue ' + (PEOPLE_DATA[t.lider].female ? 'ela' : 'ele') + ' não vai esquecer' : 'Os aliados dele não vão esquecer'}, mas as outras casas viram que a coroa não dorme.`;
  chron(w, { kind: 'politica', weight: 3, fact: f, title: 'Prisão ao amanhecer', text });
  return { text };
}

/** O troco de frustrar uma trama: as casas presentes respeitam um soberano que não dorme. */
function frustrou(w: World, f: string) {
  for (const g of Object.values(w.groups)) if (g.id.startsWith('casa:') && g.present && g.id !== w.trama!.grupo) groupMem(w, g.id, 'trama-frustrada', 'O soberano frustrou uma trama', FRUSTROU, f);
}
