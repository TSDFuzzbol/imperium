// A agenda do rei (direção CONFIRMADA pelo Tales em 30/11/2026: "quero o 1 2 e 3"; ações e números são PROPOSTA).
// As audiências são de manhã. As tardes da semana são do soberano: ele escolhe o que fazer com elas.
// É assim que o rei toma a iniciativa: ir ver uma província, aparecer na praça, chamar alguém para conversar,
// mandar a rede dos de baixo descobrir algo, estudar à noite. Cada ação lê e escreve estado que outros sistemas usam.
// Só regras: a tela lê `tardesLivres`, `acoes` e `alvos`, e emite o decreto { verb: 'agenda' }.
import { ocupante, papelDe } from './cargos';
import { PROV_DATA } from '../../data/eldoria';
import { PEOPLE_DATA } from '../../data/elenco';
import { chron, clamp, fact, fmtDate, remember } from '../core';
import { rand, talkRng } from '../rng';
import { chanceOf, SKILL_DATA, SKILL_MAX, skillOf, baseSkills } from '../skills';
import { PROVS, SKILLS } from '../types';
import type { CheckResult, GroupId, Oficio, PersonId, ProvId, SkillId, World } from '../types';
import { disposition, gone, knows, lembrar, quem, SECRET_OTAVIANO } from './elenco';
import { lowerHumor, lowerHunger, totalPop } from './people';
import { groupName, RUNG_NAMES } from './politics';
import { AMEACA, rivalOf, stageOf } from './karsk';
import { WEEK_DAYS } from './triagem';
import { aoCasar, tardeDeEnsino } from './linhagem';
import { casarAlvos, corteAlvos, cortejar, escolherNamoro, escolherNome, escolherParteira, filhoAlvos, namoroAlvos, nomeAlvos, partoAlvos, pedirCasamento, tardeComFilho, tardesPerdidas } from './familia';
import { PRETENDENTES } from '../../data/pretendentes';
import { deCama, denunciar, desmontarNaConversa, investigarTrama, nomeNaTrama, prender, suspeitos, tramaAberta } from './tramas';
import { tardeExtra } from './castelo';
import { abdicar, escolherSucessor, idadeSoberano, MAIORIDADE, menor, sucessores, tardesDaRegencia } from './legado';
import type { PretId } from '../../data/pretendentes';
import { fmt } from './economy';
import { abrirCena, abrirCenaPret, abrirCenaRua, bordaoDe, falante, cenaPorId, chanceResposta, dicaConversa, PARDAL_LE, pardalLe, responder, textoDe } from './conversas';
import type { Papo } from './conversas';
import { TOM_NOME } from '../../data/conversas';
import { abrirDisfarce, abrirViagem, agirNaCena, herdeiroQuePodeIr, podeNaCena } from './cenas';
import { exemplo } from './herdeiro';

// ---------- calibração (todas PROPOSTA) ----------
export const TARDES = 3; // tardes livres por semana (as audiências ficam nas manhãs)
const VISITA_TARDES = 2; // ir e voltar de uma província come duas tardes
const VISITA_PESO = 8; // humor do povo da província visitada (some aos poucos)
const VISITA_DE_NOVO = 60; // dias: voltar antes disso vale um terço
const PRACA_DC = 9;
const CONVERSA_PESO = 4; // estima de quem foi chamado a sós
const CONVERSA_DE_NOVO = 30; // dias: chamar de novo antes disso vale pouco
const CONFIA = 6; // estima a partir da qual a Muda conta o que ouviu (uma conversa só não basta)
const INVESTIGAR_DC = 9; // Teia
const estudoPreciso = (nivel: number) => nivel * 2; // noites de estudo para subir um ponto (do 2 para o 3: 4 noites)
// Disfarce (PROPOSTA, thread "Adicionar disfarce, tramas...", 30/11/2026). Regra do Tales: risco anunciado, com saída e com troco.
const DISFARCE_BASE: Record<Lugar, number> = { taverna: 0.15, quartel: 0.2, cozinhas: 0.3 }; // chance de ser reconhecido
const DISFARCE_REPETE = 0.15; // a mais por noite no mesmo lugar nos últimos 30 dias
const DISFARCE_JANELA = 30;
const DISFARCE_FARO = 0.03; // a menos por ponto de Faro de Cão
const DISFARCE_CASA = 0.1; // a menos onde o ofício antigo ajuda a se misturar
const DISFARCE_MIN = 0.05, DISFARCE_MAX = 0.6;
const BRINDE_POVO = 4; // humor da capital ao brindar com o povo
const BRINDE_CASAS = -1; // memória de cada casa presente: "bebe com a ralé"
// Viagem pelas províncias (PROPOSTA, 30/11/2026): duas semanas fora, um regente na capital.
const VIAGEM_SEMANAS = 2; // a semana da partida e a seguinte
const VIAGEM_INTERVALO = 56; // dias entre uma viagem e outra (8 semanas)
const VIAGEM_PESO = 8; // humor a mais na província, além do da visita
const VIAGEM_BLOQUEIO = 3; // a partir do Ultimato, o soberano não sai da capital
const APRONTA_BASE = 0.35, APRONTA_ESTIMA = 0.03, APRONTA_MIN = 0.05, APRONTA_MAX = 0.6; // chance do regente puxar para o seu lado

export type AcaoId = 'visitar' | 'praca' | 'conversa' | 'investigar' | 'estudar' | 'disfarce' | 'saida' | 'viagem' | 'regente' | 'volta' | 'cortejar' | 'casar' | 'namoro' | 'filho' | 'parto' | 'nome' | 'prender' | 'denunciar' | 'sucessor' | 'abdicar' | 'responder' | 'cena' | 'comitiva';
/** Onde o soberano vai disfarçado. */
export type Lugar = 'taverna' | 'quartel' | 'cozinhas';
/** O que fazer quando o reconhecem. */
export type Saida = 'brindar' | 'fininho';

export interface AgendaState {
  week: number;
  used: number;
  feitos: string[]; // ações feitas nesta semana (acao ou acao:alvo)
  estudo?: Partial<Record<SkillId, number>>;
  visitas?: Partial<Record<ProvId, number>>; // último dia em que esteve lá
  conversas?: Partial<Record<PersonId, number>>; // último dia de conversa a sós
  disfarces?: Partial<Record<Lugar, number[]>>; // dias em que saiu disfarçado a cada lugar
  reconhecido?: Lugar; // reconheceram o soberano esta semana e ele ainda não escolheu como sair
  planoViagem?: ProvId; // escolheu para onde viajar e ainda falta o regente
  levaHerdeiro?: boolean; // decidiu se o herdeiro vai junto na comitiva (só quando ele tem idade)
  papo?: Papo; // a conversa a sós aberta (ou a última respondida nesta semana)
  rua?: Partial<Record<Lugar, number>>; // conversas com o freguês de cada lugar, disfarçado (PROPOSTA)
  ouvidos?: string[]; // chaves dos boatos já ouvidos disfarçado nesta partida (systems/ouvidos.ts): não se repetem
}

/** Quem pode governar a capital enquanto o soberano viaja. */
export type Regente = 'ysolene' | 'clemencia' | 'otaviano' | 'brasia';
/** Uma viagem longa: o soberano fora da capital por semanas, com um regente no lugar. */
export interface Viagem {
  prov: ProvId;
  regente: Regente;
  desde: number;
  ate: number; // dia da volta
  apronta: boolean; // sorteado na partida: o regente vai puxar para o seu lado?
  voltou?: boolean;
  pendente?: boolean; // voltou, o regente aprontou e o soberano ainda não decidiu se desfaz
  ultima?: number; // dia da volta da última viagem (para o intervalo)
}

export const ACOES: Record<AcaoId, { nome: string; tardes: number; texto: string }> = {
  visitar: { nome: 'Visitar uma província', tardes: VISITA_TARDES, texto: 'Ver com os próprios olhos. O povo de lá não esquece um soberano que aparece.' },
  praca: { nome: 'Aparecer na praça de Valtheris', tardes: 1, texto: 'Falar com a capital sem intermediários. Pode dar muito certo, ou não.' },
  conversa: { nome: 'Conversar a sós com alguém', tardes: 1, texto: 'Sem corte em volta, as pessoas contam o que querem e o que temem.' },
  investigar: { nome: 'Mandar o Pardal descobrir algo', tardes: 1, texto: 'A rede dos de baixo ouve o que os nobres não dizem na sua frente.' },
  estudar: { nome: 'Estudar à noite', tardes: 1, texto: 'Ler, praticar, perguntar. Um soberano também aprende a ser soberano.' },
  disfarce: { nome: 'Sair disfarçado à noite', tardes: 1, texto: 'Com a roupa do ofício antigo, ouvir o que ninguém diz na frente da coroa. Podem reconhecer você.' },
  saida: { nome: 'Sair de um lugar onde reconheceram você', tardes: 0, texto: '' },
  viagem: { nome: 'Viajar pelas províncias', tardes: TARDES, texto: 'Duas semanas fora da capital, com um regente no seu lugar. Rende muito mais que uma visita, e a corte fica sem você.' },
  regente: { nome: 'Escolher o regente', tardes: 0, texto: '' },
  volta: { nome: 'O que fazer com o que o regente decidiu', tardes: 0, texto: '' },
  cortejar: { nome: 'Cortejar alguém', tardes: 1, texto: 'Uma tarde para conquistar alguém. Cada pessoa admira uma coisa diferente.' },
  casar: { nome: 'Pedir em casamento', tardes: 1, texto: 'Só com quem já gosta muito de você. Um não esfria, mas não fecha a porta.' },
  namoro: { nome: 'Assumir ou esconder o namoro', tardes: 0, texto: '' },
  filho: { nome: 'Uma tarde com um filho', tardes: 1, texto: 'Crianças crescem com quem passa tempo com elas. Você ensina o que sabe.' },
  parto: { nome: 'Quem cuida do parto', tardes: 0, texto: '' },
  nome: { nome: 'O nome do bebê', tardes: 0, texto: '' },
  denunciar: { nome: 'Contar à corte quem trama', tardes: 1, texto: 'Diante de todos, dizer um nome em voz alta. O resto, só se sabe no salão.' },
  prender: { nome: 'Mandar prender um suspeito', tardes: 1, texto: 'A guarda busca antes do amanhecer. O resto, só se sabe na cela.' },
  sucessor: { nome: 'Escolher quem herda a coroa', tardes: 0, texto: '' },
  abdicar: { nome: 'Passar a coroa', tardes: 0, texto: '' },
  responder: { nome: 'Responder na conversa a sós', tardes: 0, texto: '' },
  cena: { nome: 'Uma escolha fora do palácio', tardes: 0, texto: '' },
  comitiva: { nome: 'Quem vai na comitiva', tardes: 0, texto: '' },
};
/** O nome da ação nesta partida (casado, cortejar vira uma tarde com o cônjuge). */
export function nomeAcao(w: World, acao: AcaoId) {
  const c = w.familia?.conjuge;
  if (acao === 'cortejar' && c) return `Uma tarde com ${PRETENDENTES[c.id].name.split(' ')[0]}`;
  return ACOES[acao].nome;
}
export function textoAcao(w: World, acao: AcaoId) {
  const c = w.familia?.conjuge;
  if (acao === 'cortejar' && c) return 'Sem corte, sem reino. Casamento também precisa de tempo.';
  return ACOES[acao].texto;
}
/** As ações que aparecem na lista das tardes (a saída só aparece quando reconhecem o soberano). */
export const ACOES_DA_LISTA: AcaoId[] = ['visitar', 'viagem', 'praca', 'conversa', 'investigar', 'estudar', 'disfarce', 'cortejar', 'casar', 'filho', 'prender', 'denunciar'];
/** As ações que aparecem agora (a de filhos só depois do primeiro filho). */
export const acoesDaLista = (w: World) => ACOES_DA_LISTA.filter((a) => (a !== 'filho' || (w.familia?.filhos?.length ?? 0) > 0) && ((a !== 'prender' && a !== 'denunciar') || suspeitos(w).length > 0));
/** As escolhas que aparecem só quando há algo pendente, com o título que a tela mostra. */
export const ESCOLHAS: { acao: AcaoId; titulo: string }[] = [
  { acao: 'saida', titulo: 'Reconheceram você. Como sair?' },
  { acao: 'comitiva', titulo: 'O herdeiro vai junto?' },
  { acao: 'regente', titulo: 'Quem governa a capital enquanto você viaja?' },
  { acao: 'volta', titulo: 'O regente decidiu coisas no seu lugar' },
  { acao: 'namoro', titulo: 'Agora é namoro. E a corte?' },
  { acao: 'parto', titulo: 'Um bebê a caminho. Quem cuida do parto?' },
  { acao: 'nome', titulo: 'Que nome vai ter?' },
];

/** Estado da agenda nesta semana (cria ou vira a semana sem mudar o mundo se não for preciso). */
export function agendaDe(w: World): AgendaState {
  const wk = w.week.index; // a mesma semana da sala do trono
  const a = w.agenda ?? { week: wk, used: 0, feitos: [] };
  if (a.week !== wk) { a.week = wk; a.used = 0; a.feitos = []; delete a.reconhecido; delete a.planoViagem; delete a.levaHerdeiro; delete a.papo; }
  w.agenda = a;
  return a;
}
export function tardesLivres(w: World) {
  if (viajando(w) || deCama(w)) return 0;
  const total = TARDES + (tardeExtra(w) ? 1 : 0) - tardesPerdidas(w) - tardesDaRegencia(w); // um parto difícil ou a regência tiram uma tarde; às vezes sobra uma (castelo.ts)
  const a = w.agenda;
  if (!a || a.week !== w.week.index) return total;
  return Math.max(0, total - a.used);
}

// ---------- quem e o quê ----------
/** Quem está na corte e pode ser chamado a sós. */
const NA_CORTE: PersonId[] = ['otaviano', 'brasia', 'pardal', 'rosalva', 'ysolene', 'clemencia', 'lisandro'];
export function naCorte(w: World): PersonId[] {
  const out = NA_CORTE.filter((id) => !gone(w, id));
  if (w.groups['casa:rhovar']?.present) out.push('vhalmar');
  return out;
}
export type Investigacao = 'tesoureiro' | 'fronteira' | 'inimigos' | 'trama';
export function investigacoes(w: World): Investigacao[] {
  const out: Investigacao[] = [];
  if (tramaAberta(w) && !tramaAberta(w)!.revelada) out.push('trama');
  if (!knows(w, SECRET_OTAVIANO) && !gone(w, 'otaviano') && (!w.cargos || ocupante(w, 'tesoureiro') === 'otaviano')) out.push('tesoureiro');
  out.push('fronteira', 'inimigos');
  return out;
}
export const INVESTIGAR_NOME: Record<Investigacao, string> = { trama: 'Quem se reúne à meia-noite', tesoureiro: 'As contas do tesoureiro', fronteira: 'Quantos homens há do outro lado', inimigos: 'Quem fala mal de você' };

/** O que pode ir no alvo de cada ação, com uma linha que ajuda a escolher. */
export function alvos(w: World, acao: AcaoId): { id: string; nome: string; dica: string }[] {
  const a = agendaDe(w);
  switch (acao) {
    case 'visitar': return PROVS.filter((p) => p !== 'valtheris').map((p) => {
      // a dica vem do último relatório que chegou, não da verdade: o soberano só sabe o que lhe contaram
      const r = w.reports[p];
      const dica = (a.visitas?.[p] ?? -1e9) > w.day - VISITA_DE_NOVO ? 'você esteve lá há pouco'
        : !r ? 'sem notícias' : r.hunger > 0.05 ? 'dizem que há fome' : r.unrest === 'motins' || r.unrest === 'revolta' ? 'dizem que há motins' : r.humor < 0 ? 'povo descontente' : 'calmo, pelo que se sabe';
      return { id: p, nome: PROV_DATA[p].name, dica };
    });
    case 'conversa': return naCorte(w).map((id) => ({ id, nome: PEOPLE_DATA[id].name, dica: (a.conversas?.[id] ?? -1e9) > w.day - CONVERSA_DE_NOVO ? 'conversaram há pouco' : dicaConversa(w, id) ?? papelDe(w, id) }));
    case 'responder': {
      const p = papoAberto(w);
      if (!p) return [];
      return cenaPorId(p.cena)!.cena.respostas.map((r, i) => ({ id: String(i), nome: textoDe(w, r.texto), dica: r.teste ? `${SKILL_DATA[r.teste.skill].name} · ${Math.round(chanceResposta(w, p.id, r) * 100)}%` : TOM_NOME[r.tom] }));
    }
    case 'investigar': return investigacoes(w).map((id) => ({ id, nome: INVESTIGAR_NOME[id], dica: `Teia · ${Math.round(chanceInvestigar(w) * 100)}%` }));
    case 'disfarce': return LUGARES.map((l) => ({ id: l, nome: LUGAR_DATA[l].nome, dica: `${LUGAR_DATA[l].ouve} · reconhecer ${Math.round(chanceReconhecer(w, l) * 100)}%${casaDoOficio(w, l) ? ' · você sabe se misturar aqui' : ''}` }));
    case 'saida': return a.reconhecido ? (['brindar', 'fininho'] as Saida[]).map((id) => ({ id, nome: SAIDA_DATA[id].nome, dica: SAIDA_DATA[id].dica(a.reconhecido!) })) : [];
    case 'viagem': return PROVS.filter((p) => p !== 'valtheris').map((p) => ({ id: p, nome: PROV_DATA[p].name, dica: alvos(w, 'visitar').find((x) => x.id === p)!.dica }));
    case 'comitiva': { const h = herdeiroQuePodeIr(w); return a.planoViagem && h && a.levaHerdeiro === undefined ? [{ id: 'levar', nome: `Levar ${h.nome}`, dica: 'na janela da carruagem, ao seu lado' }, { id: 'ficar', nome: `${h.nome} fica no castelo`, dica: 'com a ama e os livros' }] : []; }
    case 'regente': return a.planoViagem && !(herdeiroQuePodeIr(w) && a.levaHerdeiro === undefined) ? [...REGENTES.filter((r) => !gone(w, r) && (r !== 'ysolene' || w.groups['casa:vaelmont']?.present)).map((r) => ({ id: r, nome: PEOPLE_DATA[r].name, dica: dicaRegente(w, r) })), { id: 'desistir', nome: 'Desistir da viagem', dica: 'fica na capital; nada se gasta' }] : [];
    case 'volta': return w.viagem?.pendente ? [{ id: 'desfazer', nome: 'Desfazer o que foi decidido', dica: `volta tudo como era; ${quem(w.viagem.regente)} fica magoad${PEOPLE_DATA[w.viagem.regente].female ? 'a' : 'o'}` }, { id: 'deixar', nome: 'Deixar como está', dica: `${quem(w.viagem.regente)} agradece a confiança` }] : [];
    case 'cortejar': return corteAlvos(w);
    case 'casar': return casarAlvos(w);
    case 'namoro': return namoroAlvos(w);
    case 'filho': return filhoAlvos(w);
    case 'parto': return partoAlvos(w);
    case 'nome': return nomeAlvos(w);
    case 'sucessor': return sucessores(w);
    case 'abdicar': return [];
    case 'prender': case 'denunciar': return suspeitos(w).map((x) => ({ id: x.id, nome: nomeNaTrama(w, x.id), dica: x.pistas === 1 ? 'uma pista aponta' : `${x.pistas} pistas apontam` }));
    case 'estudar': return SKILLS.filter((k) => skillOf(w, k) < SKILL_MAX).map((k) => ({ id: k, nome: SKILL_DATA[k].name, dica: `${a.estudo?.[k] ?? 0} de ${estudoPreciso(skillOf(w, k))} noites para o próximo ponto` }));
    default: return [];
  }
}
// ---------- viagem ----------
const REGENTES: Regente[] = ['ysolene', 'clemencia', 'otaviano', 'brasia'];
type Efeito = { grupo: GroupId | 'casa:*'; label: string; peso: number };
/** O que cada regente faz quando puxa para o seu lado (e o que custa escolher a Tia Brásia, que nunca apronta). */
const REGENTE_DATA: Record<Regente, { lado: string; apronta: Efeito[]; texto: string; ao_escolher?: Efeito[] }> = {
  ysolene: {
    lado: 'a Casa Vaelmont', texto: 'A Dama Vaelmont distribuiu cargos da capital entre gente da casa dela, e as outras casas notaram.',
    apronta: [{ grupo: 'casa:vaelmont', label: 'A Dama governou no lugar do soberano', peso: 5 }, { grupo: 'casa:*', label: 'A Vaelmont mandou no reino', peso: -3 }],
  },
  clemencia: {
    lado: 'a Ordem da Fé', texto: 'A Madre Clemência mandou fechar as tavernas nos dias santos e pôs padres nos tribunais da capital.',
    apronta: [{ grupo: 'igreja', label: 'A Ordem governou a capital', peso: 5 }, { grupo: 'liga', label: 'A Madre fechou as tavernas e as feiras', peso: -3 }, { grupo: 'povo:valtheris', label: 'Tavernas fechadas nos dias santos', peso: -2 }],
  },
  otaviano: {
    lado: 'a Liga Mercantil', texto: 'Otaviano Lume renovou com a Liga, sem perguntar a ninguém, contratos que só favorecem os banqueiros.',
    apronta: [{ grupo: 'liga', label: 'O tesoureiro favoreceu a Liga', peso: 4 }, { grupo: 'igreja', label: 'Os banqueiros mandaram enquanto o soberano viajava', peso: -2 }],
  },
  brasia: {
    lado: 'ninguém', texto: '',
    apronta: [],
    ao_escolher: [{ grupo: 'casa:*', label: 'Uma cozinheira governando a capital', peso: -2 }, { grupo: 'povo:valtheris', label: 'A Tia Brásia governou a capital', peso: 3 }],
  },
};
/** Chance de o regente puxar para o seu lado: cai com a estima por você. Aparece antes de escolher. */
export function chanceApronta(w: World, r: Regente) {
  if (!REGENTE_DATA[r].apronta.length) return 0;
  return clamp(APRONTA_BASE - disposition(w, r) * APRONTA_ESTIMA, APRONTA_MIN, APRONTA_MAX);
}
function dicaRegente(w: World, r: Regente) {
  const D = REGENTE_DATA[r];
  if (!D.apronta.length) return 'nunca trai você; as casas acham pouco digno uma cozinheira no trono';
  return `${Math.round(chanceApronta(w, r) * 100)}% de puxar para ${D.lado}`;
}
const aplicar = (w: World, efs: Efeito[], f: string, sinal = 1, prefixo = '') => {
  for (const e of efs) {
    const alvosG = e.grupo === 'casa:*' ? Object.values(w.groups).filter((g) => g.id.startsWith('casa:') && g.present && g.id !== 'casa:vaelmont').map((g) => g.id) : [e.grupo];
    for (const g of alvosG) groupMem(w, g as GroupId, `${prefixo}regente:${e.grupo}`, sinal > 0 ? e.label : `O soberano desfez: ${e.label.charAt(0).toLowerCase()}${e.label.slice(1)}`, e.peso * sinal, f);
  }
};

/** Todo dia: se a viagem terminou, o soberano volta e vê o que o regente fez. Chamado por stepDay. */
export function viagemDiaria(w: World) {
  const v = w.viagem;
  if (!v || v.voltou || w.day < v.ate) return;
  v.voltou = true; v.ultima = v.ate;
  const D = REGENTE_DATA[v.regente], nome = PROV_DATA[v.prov].name, rq = quem(v.regente);
  let text: string, f: string;
  if (v.apronta) {
    f = fact(w, 'viagem:regente', `${Cap(rq)} puxou para ${D.lado}`, D.apronta.map((e) => ({ label: e.label, amount: e.peso })), { source: 'a corte, na sua volta' });
    aplicar(w, D.apronta, f);
    v.pendente = true;
    text = `Você voltou de ${nome}. ${D.texto} Dá para desfazer, e ${rq} vai ficar magoad${PEOPLE_DATA[v.regente].female ? 'a' : 'o'}. Ou deixar como está.`;
  } else {
    f = lembrar(w, v.regente, { id: 'regencia', label: 'Governou bem enquanto você viajava', weight: 3 }, false);
    text = `Você voltou de ${nome}. ${Cap(rq)} governou a capital sem puxar para lado nenhum, e entregou tudo como você deixou.`;
  }
  w.lastAgenda = { day: w.day, acao: 'volta', text };
  chron(w, { kind: 'reinado', weight: 2, fact: f, title: `A volta de ${nome}`, text });
}

// ---------- disfarce ----------
export const LUGARES: Lugar[] = ['taverna', 'quartel', 'cozinhas'];
export const LUGAR_DATA: Record<Lugar, { nome: string; em: string; ouve: string; casa: Oficio[] }> = {
  taverna: { nome: 'A taverna do porto', em: 'na taverna do porto', ouve: 'o que os marinheiros contam das províncias', casa: ['lavadeiro', 'jardineiro', 'copista'] },
  quartel: { nome: 'A cantina do quartel', em: 'na cantina do quartel', ouve: 'o que os soldados dizem da coroa', casa: ['cavalarico', 'carrasco'] },
  cozinhas: { nome: 'As cozinhas do palácio', em: 'nas cozinhas do palácio', ouve: 'o que os criados sabem da corte', casa: ['faxineiro', 'cozinheiro'] },
};
const SAIDA_DATA: Record<Saida, { nome: string; dica: (l: Lugar) => string }> = {
  brindar: { nome: 'Rir e pagar uma rodada', dica: (l) => `o povo da capital gosta; as casas torcem o nariz${l === 'quartel' ? '; os soldados não esquecem' : ''}` },
  fininho: { nome: 'Sair de fininho', dica: () => 'vira só um boato: não ganha nem perde nada' },
};
const ROUPA: Record<Oficio, [string, string]> = {
  faxineiro: ['faxineiro', 'faxineira'], cozinheiro: ['cozinheiro', 'cozinheira'], cavalarico: ['cavalariço', 'cavalariça'], copista: ['copista', 'copista'],
  lavadeiro: ['lavadeiro', 'lavadeira'], carrasco: ['carrasco', 'carrasca'], jardineiro: ['jardineiro', 'jardineira'],
};
export const roupa = (w: World) => ROUPA[w.sovereign.oficio][w.sovereign.title === 'rainha' ? 1 : 0];
export const casaDoOficio = (w: World, l: Lugar) => (!w.sovereign.sucedeu || w.sovereign.sucedeu.como === 'povo') && LUGAR_DATA[l].casa.includes(w.sovereign.oficio); // quem nasceu no castelo não tem ofício antigo
/** Chance de reconhecerem o soberano disfarçado: o lugar, as noites recentes ali, o Faro e o ofício antigo. Aparece antes de sair. */
export function chanceReconhecer(w: World, l: Lugar) {
  const recentes = (w.agenda?.disfarces?.[l] ?? []).filter((d) => d > w.day - DISFARCE_JANELA).length;
  const c = DISFARCE_BASE[l] + recentes * DISFARCE_REPETE - skillOf(w, 'faro') * DISFARCE_FARO - (casaDoOficio(w, l) ? DISFARCE_CASA : 0);
  return clamp(c, DISFARCE_MIN, DISFARCE_MAX);
}

export function chancePraca(w: World) { return chanceOf(skillOf(w, 'encanto'), modPovo(w, 'valtheris'), PRACA_DC); }
/** O que o Pardal soma no teste de Teia: a estima dele e, se já aprendeu a ler, o que lê nos bilhetes. */
const modPardal = (w: World) => clamp(Math.round(disposition(w, 'pardal') / 6), -2, 2) + (pardalLe(w) ? PARDAL_LE : 0);
export function chanceInvestigar(w: World) { return chanceOf(skillOf(w, 'teia'), modPardal(w), INVESTIGAR_DC); }
const modPovo = (w: World, p: ProvId) => clamp(Math.round((w.groups[`povo:${p}`]?.acceptance ?? 0) / 25), -3, 3);

/** Motivo para não poder abrir esta ação agora (antes de escolher o alvo), ou null. */
export function bloqueio(w: World, acao: AcaoId): string | null {
  const e = podeAgir(w, acao, acao === 'praca' ? undefined : alvos(w, acao)[0]?.id);
  return e === 'Vocês já conversaram esta semana.' ? null : e;
}
function podeEscolher(w: World, acao: 'volta' | 'regente', alvo: string | undefined, livres: number): string | null {
  if (acao === 'volta') return w.viagem?.pendente && (alvo === 'desfazer' || alvo === 'deixar') ? null : 'Não há nada do regente para decidir.';
  const a = w.agenda && w.agenda.week === w.week.index ? w.agenda : null;
  if (!a?.planoViagem) return 'Primeiro escolha para onde viajar.';
  if (herdeiroQuePodeIr(w) && a.levaHerdeiro === undefined) return `Antes, decida se ${herdeiroQuePodeIr(w)!.nome} vai junto.`;
  if (!alvos(w, 'regente').some((x) => x.id === alvo)) return 'Essa pessoa não pode governar agora.';
  if (alvo !== 'desistir' && livres < TARDES) return 'A viagem pede a semana inteira.';
  return null;
}
/** A conversa a sós desta semana que ainda espera a resposta do soberano. */
export function papoAberto(w: World): Papo | null {
  const a = w.agenda;
  return a && a.week === w.week.index && a.papo && a.papo.resp === undefined ? a.papo : null;
}
/** A conversa desta semana (aberta ou já respondida), para a tela. */
export function papoDaSemana(w: World): Papo | null {
  const a = w.agenda;
  return a && a.week === w.week.index && a.papo ? a.papo : null;
}
/** O soberano está fora da capital agora? */
export function viajando(w: World) { return !!w.viagem && !w.viagem.voltou && w.day < w.viagem.ate; }

/** Motivo para não poder fazer a ação agora, ou null. */
export function podeAgir(w: World, acao: AcaoId, alvo?: string): string | null {
  const def = ACOES[acao];
  if (!def) return 'Essa ação não existe.';
  const livres = tardesLivres(w);
  if (acao === 'volta' || acao === 'regente') return podeEscolher(w, acao, alvo, livres);
  if (acao === 'cena') return podeNaCena(w, alvo);
  if (acao === 'comitiva') return alvos(w, 'comitiva').some((x) => x.id === alvo) ? null : 'Não há nada para decidir sobre a comitiva.';
  if (acao === 'responder') return papoAberto(w) && alvos(w, 'responder').some((x) => x.id === alvo) ? null : 'Não há conversa esperando resposta.';
  if (acao === 'namoro') return namoroAlvos(w).some((x) => x.id === alvo) ? null : 'Não há namoro para decidir.';
  if (acao === 'parto') return partoAlvos(w).some((x) => x.id === alvo) ? null : 'Não há parto para decidir.';
  if (acao === 'nome') return nomeAlvos(w).some((x) => x.id === alvo) ? null : 'Não há nome para escolher.';
  if (acao === 'sucessor') return sucessores(w).some((x) => x.id === alvo) ? null : 'Essa pessoa não pode herdar.';
  if (acao === 'abdicar' && viajando(w)) return 'Para passar a coroa, volte antes à capital: a corte precisa ver.';
  if (acao === 'abdicar') return null;
  if (menor(w) && (acao === 'cortejar' || acao === 'casar' || acao === 'disfarce' || acao === 'viagem')) return `Aos ${idadeSoberano(w)} anos, ainda não. Até os ${MAIORIDADE}, a regência não deixa.`;
  if (deCama(w)) return `Você está de cama até ${fmtDate(w.trama!.cama!, false)}. A febre da ceia ainda não passou.`;
  if (viajando(w)) return `Você está em ${PROV_DATA[w.viagem!.prov].name} até ${fmtDate(w.viagem!.ate, false)}. ${Cap(quem(w.viagem!.regente))} governa a capital.`;

  if (livres < def.tardes) return livres ? `Isso pede ${def.tardes} tardes, e sobrou ${livres === 1 ? 'uma' : livres}.` : 'As tardes desta semana já estão tomadas. A semana vira logo.';
  const a = w.agenda && w.agenda.week === w.week.index ? w.agenda : null;
  const feito = (k: string) => a?.feitos.includes(k);
  if (acao === 'visitar' && feito('visitar')) return 'Uma viagem por semana já é muito para a comitiva.';
  if (acao === 'praca' && feito('praca')) return 'Você já apareceu na praça esta semana.';
  if (acao === 'estudar' && feito('estudar')) return 'Você já passou uma noite nos livros esta semana.';
  if (acao === 'viagem') {
    if (stageOf(w) >= VIAGEM_BLOQUEIO) return `Com o rival em ${AMEACA[stageOf(w)].toLowerCase()}, o soberano não pode sumir da capital.`;
    const ult = w.viagem?.ultima ?? w.viagem?.ate;
    if (ult !== undefined && w.day < ult + VIAGEM_INTERVALO) return `A última viagem foi há pouco. A próxima pode sair a partir de ${fmtDate(ult + VIAGEM_INTERVALO, false)}.`;
    if (w.viagem?.pendente) return 'Antes, decida o que fazer com o que o regente fez.';
  }
  if (acao === 'filho' && feito('filho')) return 'Uma tarde por semana com os filhos. O reino também chora.';
  if (acao === 'cortejar' && feito('cortejar')) return w.familia?.conjuge ? 'Vocês já passaram uma tarde juntos esta semana.' : 'Uma tarde de corte por semana. Mais que isso vira cerco.';
  if (acao === 'casar' && w.familia?.conjuge) return 'Você já é casad' + (w.sovereign.title === 'rainha' ? 'a.' : 'o.');
  if (acao === 'casar' && !casarAlvos(w).length) return 'Ninguém gosta de você o bastante para um pedido, ainda.';
  if (acao === 'disfarce' && feito('disfarce')) return 'Uma noite fora por semana. Mais que isso, a guarda desconfia.';
  if (acao === 'saida' && !a?.reconhecido) return 'Ninguém reconheceu você.';
  if (acao === 'investigar' && feito('investigar')) return 'O Pardal só tem duas pernas. Uma investigação por semana.';
  if (acao !== 'praca' && !alvos(w, acao).length) return acao === 'estudar' ? 'Não há mais o que aprender nos livros.' : 'Não há ninguém para isso agora.';
  if (acao !== 'praca' && !alvo) return 'Falta escolher.';
  if (alvo && acao !== 'praca' && !alvos(w, acao).some((x) => x.id === alvo)) return 'Isso não está ao alcance agora.';
  if (acao === 'conversa' && feito(`conversa:${alvo}`)) return 'Vocês já conversaram esta semana.';
  if (w.cenaFora && !w.cenaFora.fim && w.cenaFora.tipo === 'disfarce' && acao !== 'saida') return 'A noite ainda não acabou. Termine o que começou.';
  if ((acao === 'conversa' || acao === 'cortejar' || acao === 'disfarce') && papoAberto(w)) return `Antes, responda ${falanteNome(w, papoAberto(w)!)}: a conversa ficou no meio.`;
  return null;
}
/** "ao Otaviano", "à Dona Fausta", "a Celene": para quem a resposta está devendo. */
function falanteNome(w: World, p: Papo): string {
  if (p.de) { const f = falante(w, p); return (f.female ? 'à ' : 'ao ') + f.nome.split(',')[0]; }
  return quem(p.id as PersonId).replace(/^o /, 'ao ').replace(/^a /, 'à ').replace(/^(?!ao |à )/, 'a ');
}

// ---------- fazer ----------
const roll2d6 = (w: World) => 1 + Math.floor(rand(w.rng) * 6) + 1 + Math.floor(rand(w.rng) * 6);
const passa = (w: World, skill: SkillId, mod: number, dc: number) => { const r = roll2d6(w); return r === 12 || (r !== 2 && r + skillOf(w, skill) + mod >= dc); };
/** Uma das falas, pelo sorteio de apresentação (não mexe no clima nem na colheita). */
const uma = (w: World, xs: string[]) => xs[Math.floor(rand(talkRng(w)) * xs.length)];
/** "a Ordem da Fé", "a Casa Merrow", "o Exército", "o povo de Veyra". */
const oGrupo = (id: string) => id === 'exercito' ? 'o Exército' : id.startsWith('povo:') ? `o povo de ${PROV_DATA[id.slice(5) as ProvId].name}` : `a ${groupName(id)}`;
const Cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const ppl = (w: World): string => (w.sovereign.title === 'rainha' ? 'a rainha' : 'o rei');
const groupMem = (w: World, g: GroupId, id: string, label: string, weight: number, f?: string) => { if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight, decay: 0.12, strata: [], fact: f }); };

/** O resultado de uma ação: o texto para a tela e, se teve teste, o resultado do teste. */
export interface Feito { text: string; check?: CheckResult }

/** Faz a ação. Retorna o erro, ou null. O texto do que aconteceu fica em `w.lastAgenda`. Chamado por issue(). */
export function agir(w: World, acao: AcaoId, alvo?: string): string | null {
  const err = podeAgir(w, acao, alvo);
  if (err) return err;
  const a = agendaDe(w);
  // escolher o destino não gasta nada: a semana só é gasta quando o regente é escolhido
  a.used += acao === 'viagem' ? 0 : acao === 'regente' ? (alvo === 'desistir' ? 0 : TARDES) : ACOES[acao].tardes;
  a.feitos.push(acao, ...(alvo ? [`${acao}:${alvo}`] : []));
  const r = FAZER[acao](w, a, alvo as string);
  w.lastAgenda = { day: w.day, acao, text: r.text };
  if (r.check) w.lastCheck = r.check;
  return null;
}

const FAZER: Record<AcaoId, (w: World, a: AgendaState, alvo: string) => Feito> = {
  visitar: (w, a, alvo) => {
    const p = alvo as ProvId, pr = w.provinces[p], nome = PROV_DATA[p].name;
    const recente = (a.visitas?.[p] ?? -1e9) > w.day - VISITA_DE_NOVO;
    const peso = recente ? Math.round(VISITA_PESO / 3) : VISITA_PESO;
    (a.visitas ??= {})[p] = w.day;
    const fome = lowerHunger(pr), hum = lowerHumor(pr);
    const f = fact(w, `visita:${p}`, `${ppl(w).replace(/^./, (c) => c.toUpperCase())} esteve em ${nome}`, [
      { label: recente ? 'Voltou pouco depois da última visita: o efeito é menor' : 'Primeira visita em muito tempo', amount: peso },
      { label: `Fome que ${ppl(w)} viu com os próprios olhos: ${Math.round(fome * 100)}%` },
      { label: `Humor do povo: ${Math.round(hum)}` },
    ], { value: peso, unit: 'humor', source: 'você mesmo' });
    remember(pr.grievances, { id: 'visita', label: 'O soberano veio em pessoa', weight: peso, decay: 0.15, strata: ['camponeses', 'artesaos', 'mercadores'], fact: f });
    groupMem(w, `povo:${p}`, 'visita', 'O soberano veio nos ver', Math.ceil(peso / 2), f);
    // o que se vê de perto não tem erro de relatório
    w.reports[p] = {
      prov: p, madeDay: w.day, arrives: w.day, source: 'o que você mesmo viu', certainty: 'visto',
      pop: totalPop(pr), hunger: fome, humor: hum, grainStock: pr.stock.grao, grainMonths: pr.stock.grao / Math.max(1, pr.demandAvg.grao),
      grainPrice: pr.price.grao, unrest: pr.unrest, soldiers: pr.garrison.soldiers, morale: pr.garrison.morale,
      facts: { ...(w.reports[p]?.facts ?? {}), visita: f },
    };
    if (pr.garrison.soldiers > 0) pr.garrison.morale = clamp(pr.garrison.morale + (recente ? 0.01 : 0.03), 0.05, 1);
    for (const id of Object.keys(PEOPLE_DATA) as PersonId[]) {
      if (PEOPLE_DATA[id].prov !== p || gone(w, id) || recente) continue;
      lembrar(w, id, { id: `visita:${p}`, label: `Você veio a ${nome} em pessoa`, weight: 4 }, false);
    }
    const preco = pr.price.grao.toFixed(2).replace('.', ',');
    const viu = fome > 0.05
      ? uma(w, [
        `Você viu filas na porta das igrejas e crianças magras demais. O grão custa ${preco} a saca, e ${Math.round(fome * 100)}% dos camponeses não comem o bastante.`,
        `Numa aldeia perto da estrada, uma mulher mostrou a panela vazia sem dizer nada. O grão custa ${preco} a saca. ${Math.round(fome * 100)}% dos camponeses passam fome.`,
        `Os padeiros de ${nome} fecham ao meio-dia: acaba a farinha. O grão custa ${preco} a saca, e ${Math.round(fome * 100)}% dos camponeses comem menos do que precisam.`,
      ])
      : pr.unrest === 'motins' || pr.unrest === 'revolta' ? uma(w, [
        'Você viu portas fechadas e homens armados de pau nas esquinas. A cidade parou para ver você passar, sem aplaudir.',
        'Alguém tinha pichado um insulto no muro da igreja. A guarda quis apagar antes de você ver. Você viu.',
      ])
      : hum < 0 ? uma(w, [
        'O povo veio ver você passar, mas de braços cruzados. Ninguém jogou flor, ninguém jogou pedra.',
        'Na feira, os mercadores pararam de gritar o preço quando a comitiva passou. Voltaram a gritar logo depois.',
        'Um velho perguntou, alto, se o soberano tinha vindo cobrar imposto. Ninguém riu.',
      ])
      : uma(w, [
        'O povo saiu às ruas. Uma velha tocou na sua capa e disse que nunca tinha visto um soberano de perto.',
        'As crianças correram atrás da comitiva até a ponte. Um ferreiro ofereceu cerveja, e você aceitou.',
        'Na praça, tocaram música de festa. Ninguém tinha avisado que você vinha, e mesmo assim tinha bandeira.',
      ]);
    const text = `${recente ? `Você voltou a ${nome}. Desta vez, menos gente na estrada para ver.` : `A comitiva levou duas tardes até ${nome} e de volta.`} ${viu}`;
    chron(w, { kind: 'reinado', weight: 2, prov: p, fact: f, title: `${ppl(w).replace(/^./, (c) => c.toUpperCase())} em ${nome}`, text });
    return { text };
  },

  praca: (w) => {
    const chance = chancePraca(w), ok = passa(w, 'encanto', modPovo(w, 'valtheris'), PRACA_DC);
    const peso = ok ? 6 : -3;
    const f = fact(w, 'praca', `Na praça de Valtheris: ${ok ? 'aplausos' : 'vaias'}`, [
      { label: `Encanto: ${skillOf(w, 'encanto')}` }, { label: `Dificuldade: ${PRACA_DC}` }, { label: `Chance: ${Math.round(chance * 100)}%` },
    ], { value: peso, unit: 'humor', source: 'você mesmo' });
    remember(w.provinces.valtheris.grievances, { id: 'praca', label: ok ? 'O soberano falou com o povo na praça' : 'O soberano foi vaiado na praça', weight: peso, decay: 0.2, strata: ['camponeses', 'artesaos', 'mercadores'], fact: f });
    groupMem(w, 'povo:valtheris', 'praca', ok ? 'Um soberano que desce à praça' : 'Vaiado na praça', ok ? 3 : -2, f);
    const text = ok
      ? uma(w, [
        'Você subiu na escada do chafariz e falou como se fala na cozinha, sem floreio. Riram nas horas certas. Um padeiro gritou seu nome e a praça repetiu.',
        'Você parou para ouvir uma vendedora de peixe reclamar do pedágio, e respondeu na língua dela. Na hora do jantar, a cidade inteira sabia.',
        'Um menino subiu no seu cavalo sem pedir. Você riu, e a praça riu junto. Às vezes basta isso.',
      ])
      : uma(w, [
        'Você subiu na escada do chafariz e a voz saiu fina. Alguém lá de trás perguntou quanto custa o pão no castelo. A guarda achou melhor voltar.',
        'Você falou de dever e de coroa. A praça queria ouvir de pão. Foram saindo antes do fim.',
        'Uma fruta podre passou perto da sua cabeça. Ninguém viu quem jogou, e todo mundo viu que você se abaixou.',
      ]);
    chron(w, { kind: 'reinado', weight: 1, prov: 'valtheris', fact: f, title: ok ? 'A praça aplaude' : 'Vaias na praça', text });
    return { text, check: { id: `praca:${w.day}`, day: w.day, skill: 'encanto', chance, success: ok, title: 'Aparecer na praça de Valtheris', text } };
  },

  conversa: (w, a, alvo) => {
    const id = alvo as PersonId, D = PEOPLE_DATA[id];
    const recente = (a.conversas?.[id] ?? -1e9) > w.day - CONVERSA_DE_NOVO;
    (a.conversas ??= {})[id] = w.day;
    const ela = D.female ? 'ela' : 'ele';
    const disp = disposition(w, id);
    const papo = abrirCena(w, id); // a cena depende de como a pessoa chega, antes desta conversa
    const f = lembrar(w, id, { id: 'a-sos', label: D.female ? 'Você a chamou para conversar a sós' : 'Você o chamou para conversar a sós', weight: recente ? 1 : CONVERSA_PESO });
    let segredo = '';
    // quem já confia no soberano conta o que sabe: a Muda conta o que ouviu do tesoureiro
    if (id === 'rosalva' && disposition(w, id) >= CONFIA && !knows(w, SECRET_OTAVIANO) && !gone(w, 'otaviano')) {
      w.people.rosalva.known.push(SECRET_OTAVIANO);
      fact(w, 'segredo:otaviano', 'O tesoureiro deve à Liga', [{ label: 'Rosalva contou numa conversa a sós', ref: f }, { label: 'Boato de criada: ninguém mais confirmou' }], { source: 'Rosalva, lavadeira', text: 'Otaviano Lume deve dinheiro à Liga Mercantil. É por isso que defende o crédito.' });
      segredo = ' Antes de sair, baixou a voz: o tesoureiro deve dinheiro à Liga. Ela ouviu atrás da porta da lavanderia. Da próxima vez que ele pedir audiência, você pode cobrar.';
    }
    const nome = Cap(quem(id));
    const quer = D.wants.charAt(0).toLowerCase() + D.wants.slice(1);
    const teme = /^Que /.test(D.fears) ? `de que ${D.fears.slice(4)}` : `de ${D.fears.charAt(0).toLowerCase() + D.fears.slice(1)}`;
    // o que ela mais lembra do soberano, de bom ou de ruim (sem contar esta conversa)
    const forte = w.people[id].memory.filter((m) => m.id !== 'a-sos' && m.id !== 'papo' && !m.id.startsWith('soube:') && m.label.length <= 90).sort((x, y) => Math.abs(y.weight) - Math.abs(x.weight))[0];
    const primeira = (w.people[id].memory.find((m) => m.id === 'a-sos')?.weight ?? 0) <= CONVERSA_PESO && !recente;
    const dito = forte ? `“${forte.label.replace(/"([^"]*)"/g, '‘$1’')}.”` : '';
    let fala: string;
    if (disp < -6) fala = `${nome} veio porque não se recusa um chamado do soberano. Respondeu o que foi perguntado e nada mais.${forte && forte.weight < 0 ? ` Antes de sair, disse só: ${dito}` : ` Deu para ver o que ${ela} quer: ${quer}.`}`;
    else if (primeira) fala = `Sem a corte em volta, ${quem(id)} falou mais do que nas audiências. Quer ${quer}. Tem medo ${teme}.`;
    else if (forte) fala = forte.weight > 0
      ? `${nome} falou de coisas pequenas, e no meio delas lembrou: ${dito} Disse isso como quem guarda.`
      : `${nome} ouviu mais do que falou. Quando você perguntou o que pesava, respondeu: ${dito} Não sorriu.`;
    else fala = `${nome} falou de ${uma(w, ['tempo', 'gente da corte', 'comida', 'Teodoro', 'quem anda dizendo o quê'])}, e você ouviu. Nem tudo numa conversa precisa ter assunto. No fim, o de sempre: “${bordaoDe(w, id)}”`;
    // a conversa de verdade: uma cena com a voz da pessoa e três respostas (a tela abre a folha da conversa)
    if (papo) a.papo = papo; else delete a.papo;
    if (papo && !primeira && disp >= -6 && !segredo) fala = textoDe(w, cenaPorId(papo.cena)!.cena.cena ?? fala);
    const desmonta = desmontarNaConversa(w, id) ?? '';
    const text = `${recente ? 'Vocês tinham conversado há pouco. ' : ''}${fala}${segredo}${desmonta}`;
    chron(w, { kind: 'reinado', weight: segredo ? 2 : 1, fact: f, title: `A sós com ${quem(id)}`, text });
    return { text };
  },

  responder: (w, a, alvo) => responder(w, a.papo!, Number(alvo)),

  investigar: (w, _a, alvo) => {
    const inv = alvo as Investigacao, chance = chanceInvestigar(w);
    const ok = passa(w, 'teia', modPardal(w), INVESTIGAR_DC);
    let text: string;
    let f: string;
    if (!ok) {
      f = fact(w, `investigar:${inv}`, 'O Pardal voltou sem nada', [{ label: `Teia: ${skillOf(w, 'teia')}` }, { label: `Dificuldade: ${INVESTIGAR_DC}` }, { label: `Chance: ${Math.round(chance * 100)}%` }], { source: 'o Pardal' });
      text = inv === 'tesoureiro' ? 'O Pardal passou a tarde perto do tesouro e só ouviu o barulho das moedas. Um escrivão perguntou o que ele fazia ali.' : 'O Pardal voltou de mãos vazias e com fome. "Ninguém falou nada que preste, Majestade."';
      lembrar(w, 'pardal', { id: 'missao', label: 'Você confiou uma missão a ele', weight: 1 }, false);
    } else if (inv === 'trama') {
      text = investigarTrama(w);
      f = w.factIndex.trama;
      lembrar(w, 'pardal', { id: 'missao', label: 'Você confiou uma missão a ele', weight: 3 }, false);
    } else if (inv === 'tesoureiro') {
      w.people.pardal.known.push(SECRET_OTAVIANO);
      f = fact(w, 'segredo:otaviano', 'O tesoureiro deve à Liga', [{ label: 'O Pardal viu cartas da Liga na mesa do tesoureiro' }, { label: 'Visto por um menino: ninguém mais confirmou' }], { source: 'o Pardal', text: 'Otaviano Lume deve dinheiro à Liga Mercantil. É por isso que defende o crédito.' });
      lembrar(w, 'pardal', { id: 'missao', label: 'Você confiou uma missão a ele', weight: 3 }, false);
      text = 'O Pardal levou um recado falso ao tesouro e demorou para sair. Na mesa de Otaviano Lume, cartas da Liga cobrando juros de uma dívida dele, não da coroa. Da próxima vez que o tesoureiro pedir audiência, você pode cobrar.';
    } else if (inv === 'fronteira') {
      const rv = rivalOf(w);
      w.karsk.estimate = w.karsk.troops;
      f = fact(w, 'karsk', `Tropas de ${rv.name} na fronteira`, [{ label: 'O Pardal pagou bebida a um tropeiro que cruza a fronteira' }, { label: 'Contagem de quem viu os acampamentos' }], { value: w.karsk.troops, unit: 'soldados', source: 'tropeiro, pelo Pardal' });
      lembrar(w, 'pardal', { id: 'missao', label: 'Você confiou uma missão a ele', weight: 3 }, false);
      text = `Um tropeiro que cruza a fronteira bebeu por conta da coroa e contou: são cerca de ${fmt(Math.round(w.karsk.troops / 100) * 100)} homens de ${rv.name} do outro lado. Desta vez, não é estimativa.`;
    } else {
      const pior = Object.values(w.groups).filter((g) => !g.id.startsWith('povo:')).sort((x, y) => x.acceptance - y.acceptance)[0];
      const queixas = [...new Set([...pior.memory].filter((m) => m.weight < 0).sort((x, y) => x.weight - y.weight).map((m) => `"${m.label}"`))].slice(0, 2);
      f = fact(w, `investigar:inimigos`, `Quem fala mal do soberano: ${groupName(pior.id)}`, [
        { label: `Aceitação: ${Math.round(pior.acceptance)} (${RUNG_NAMES[pior.rung].toLowerCase()})`, amount: pior.acceptance },
        ...pior.memory.filter((m) => m.weight < 0).slice(0, 3).map((m) => ({ label: m.label, amount: m.weight, ref: m.fact })),
      ], { source: 'o Pardal' });
      lembrar(w, 'pardal', { id: 'missao', label: 'Você confiou uma missão a ele', weight: 3 }, false);
      text = `Quem mais fala mal de você nos corredores é ${oGrupo(pior.id)}. ${queixas.length ? `Repetem ${queixas.join(' e ')}.` : 'Não dizem por quê. Só torcem o nariz.'} ${pior.rung >= 3 ? 'E já falam de outro nome para o trono.' : ''}`.trim();
    }
    chron(w, { kind: 'politica', weight: ok ? 2 : 1, fact: f, title: ok ? `O que o Pardal descobriu` : 'O Pardal voltou sem nada', text });
    return { text, check: { id: `investigar:${w.day}`, day: w.day, skill: 'teia', chance, success: ok, title: INVESTIGAR_NOME[inv], text } };
  },

  estudar: (w, a, alvo) => {
    const k = alvo as SkillId, nivel = skillOf(w, k), precisa = estudoPreciso(nivel);
    const est = (a.estudo ??= {});
    est[k] = (est[k] ?? 0) + 1;
    const nome = SKILL_DATA[k].name;
    if (est[k]! >= precisa) {
      w.sovereign.skills ??= baseSkills(w.sovereign.oficio, w.sovereign.laco);
      w.sovereign.skills[k] = Math.min(SKILL_MAX, nivel + 1);
      est[k] = 0;
      const f = fact(w, `estudo:${k}`, `${nome} subiu para ${nivel + 1}`, [{ label: `${precisa} noites de estudo` }], { value: nivel + 1, source: 'você mesmo' });
      const text = `${precisa} noites com vela acesa. ${nome} agora é ${nivel + 1}. Amanhã, na sala do trono, isso vai pesar.`;
      chron(w, { kind: 'reinado', weight: 2, fact: f, title: `${nome}: ${nivel + 1}`, text });
      return { text };
    }
    const falta = precisa - est[k]!;
    return { text: `${uma(w, ['Uma noite de livros e vela acesa', 'Uma noite inteira de prática, até a vela acabar', 'Uma noite perguntando a quem sabe'])}: ${nome}. ${falta === 1 ? 'Falta uma noite' : `Faltam ${falta} noites`} para o próximo ponto.` };
  },

  disfarce: (w, a, alvo) => {
    const l = alvo as Lugar, L = LUGAR_DATA[l];
    const chance = chanceReconhecer(w, l);
    ((a.disfarces ??= {})[l] ??= []).push(w.day);
    a.disfarces[l] = a.disfarces[l]!.filter((d) => d > w.day - DISFARCE_JANELA * 2);
    const ouviu = OUVIR[l](w);
    // o troco: o que é ouvido fica, mesmo se reconhecerem no fim da noite
    fact(w, `disfarce:${l}`, ouviu.titulo, [
      { label: `Ouvido disfarçado de ${roupa(w)} ${L.em}` },
      ...ouviu.fatores,
      { label: `Chance de ser reconhecido ao sair: ${Math.round(chance * 100)}%` },
    ], { source: 'você mesmo, disfarçado', ...(ouviu.valor !== undefined ? { value: ouviu.valor } : {}) });
    const entrada = uma(w, [
      `Você vestiu a roupa velha de ${roupa(w)}, sujou as mãos de propósito e saiu pela porta dos fundos.`,
      `De capuz e roupa de ${roupa(w)}, você passou pela guarda sem que ninguém olhasse duas vezes.`,
      `A roupa de ${roupa(w)} ainda servia. Ninguém olha para quem trabalha.`,
    ]);
    // a noite vira cena (systems/cenas.ts): chegar, ouvir, um acontecimento; ser reconhecido só se decide no fim
    abrirDisfarce(w, l, chance, ouviu.texto);
    const text = `${entrada} ${ouviu.texto}`;
    chron(w, { kind: 'reinado', weight: 2, fact: w.factIndex[`disfarce:${l}`], title: `${Cap(ppl(w))} disfarçad${w.sovereign.title === 'rainha' ? 'a' : 'o'} ${L.em}`, text });
    return { text: entrada };
  },

  viagem: (w, a, alvo) => {
    a.planoViagem = alvo as ProvId;
    const h = herdeiroQuePodeIr(w);
    return { text: `A comitiva para ${PROV_DATA[alvo as ProvId].name} pode sair esta semana. ${h ? `Antes, decida se ${h.nome} vai junto. Depois, quem governa a capital.` : 'Falta escolher quem governa a capital enquanto você estiver fora.'}` };
  },

  regente: (w, a, alvo) => {
    const p = a.planoViagem!, leva = a.levaHerdeiro === true;
    delete a.planoViagem; delete a.levaHerdeiro;
    if (alvo === 'desistir') return { text: 'Você mandou desfazer as malas. A comitiva fica para outra vez.' };
    const r = alvo as Regente, nome = PROV_DATA[p].name, R = REGENTE_DATA[r];
    const apronta = rand(w.rng) < chanceApronta(w, r);
    w.viagem = { prov: p, regente: r, desde: w.day, ate: (w.week.index + VIAGEM_SEMANAS) * WEEK_DAYS, apronta, ultima: w.viagem?.ultima };
    // o que a visita já dá, e mais: duas semanas na província
    const visita = FAZER.visitar(w, a, p);
    w.chronicle.pop(); // a crônica da visita fica dentro da crônica da viagem, mais abaixo
    const viu = visita.text.replace(/^[^.]*\. /, ''); // tira a frase das "duas tardes" da visita
    const pr = w.provinces[p];
    const f = fact(w, `viagem:${p}`, `Duas semanas em ${nome}`, [
      { label: 'O soberano ficou, não só passou', amount: VIAGEM_PESO },
      { label: `${Cap(quem(r))} governa a capital` },
      { label: R.apronta.length ? `Chance de puxar para ${R.lado}: ${Math.round(chanceApronta(w, r) * 100)}%` : 'A Tia Brásia não puxa para lado nenhum' },
    ], { value: VIAGEM_PESO, unit: 'humor', source: 'você mesmo' });
    remember(pr.grievances, { id: 'viagem', label: 'O soberano ficou semanas entre nós', weight: VIAGEM_PESO, decay: 0.1, strata: ['camponeses', 'artesaos', 'mercadores', 'clero', 'nobreza'], fact: f });
    groupMem(w, `povo:${p}`, 'viagem', 'O soberano ficou semanas entre nós', 4, f);
    groupMem(w, `casa:${PROV_DATA[p].house}`, 'viagem', 'O soberano foi hóspede da casa', 4, f);
    for (const id of Object.keys(PEOPLE_DATA) as PersonId[]) if (PEOPLE_DATA[id].prov === p && !gone(w, id)) lembrar(w, id, { id: `viagem:${p}`, label: `Você passou semanas em ${nome}`, weight: 3 }, false);
    lembrar(w, r, { id: 'regente', label: `Você deixou o reino nas mãos ${PEOPLE_DATA[r].female ? 'dela' : 'dele'}`, weight: 4 }, false);
    if (R.ao_escolher) aplicar(w, R.ao_escolher, f);
    const junto = abrirViagem(w, p, leva); // a viagem vira cena: a estrada, o banquete e a praça (systems/cenas.ts)
    exemplo(w, { animo: 0.5, lado: 0.5 }, `quando você foi passar duas semanas em ${nome}`);
    const text = `A comitiva chegou a ${nome}.${junto ? ` ${junto.nome} foi junto, na janela da carruagem.` : ''} ${viu} Você ficou duas semanas, dormiu na casa dos senhores de ${nome} e ouviu quem nunca chega à sala do trono. ${Cap(quem(r))} governa a capital até ${fmtDate(w.viagem.ate, false)}. Os pedidos da sala do trono chegam a você por carta.`;
    chron(w, { kind: 'reinado', weight: 2, prov: p, fact: f, title: `A comitiva parte para ${nome}`, text });
    return { text };
  },

  volta: (w, _a, alvo) => {
    const v = w.viagem!, R = REGENTE_DATA[v.regente], rq = quem(v.regente);
    v.pendente = false;
    if (alvo === 'deixar') {
      const f = lembrar(w, v.regente, { id: 'regencia', label: `Você confiou no que ${PEOPLE_DATA[v.regente].female ? 'ela' : 'ele'} decidiu como regente`, weight: 2 }, false);
      const text = `Você deixou como estava. ${Cap(rq)} agradeceu, e as casas entenderam que ${R.lado} saiu ganhando.`;
      chron(w, { kind: 'reinado', weight: 1, fact: f, title: 'O que o regente fez, fica', text });
      return { text };
    }
    const f = lembrar(w, v.regente, { id: 'regencia', label: `Você desfez o que ${PEOPLE_DATA[v.regente].female ? 'ela' : 'ele'} decidiu como regente`, weight: -4 }, false);
    aplicar(w, R.apronta, f, -1, 'desfeito:');
    const text = `Você mandou desfazer tudo. ${Cap(rq)} ouviu calad${PEOPLE_DATA[v.regente].female ? 'a' : 'o'} e saiu sem se curvar muito.`;
    chron(w, { kind: 'reinado', weight: 2, fact: f, title: 'O soberano desfaz a regência', text });
    return { text };
  },

  cortejar: (w, a, alvo) => {
    const r = cortejar(w, alvo as PretId);
    const p = abrirCenaPret(w, alvo as PretId); // depois da tarde, a pessoa fala com a voz dela
    if (p) a.papo = p;
    return r;
  },
  casar: (w, _a, alvo) => { const r = pedirCasamento(w, alvo as PretId); return w.familia?.conjuge?.id === alvo ? { ...r, text: r.text + aoCasar(w) } : r; },
  namoro: (w, _a, alvo) => escolherNamoro(w, alvo),
  filho: (w, _a, alvo) => { const r = tardeComFilho(w, alvo); tardeDeEnsino(w, alvo); return r; },
  prender: (w, _a, alvo) => prender(w, alvo),
  denunciar: (w, _a, alvo) => denunciar(w, alvo),
  sucessor: (w, _a, alvo) => escolherSucessor(w, alvo),
  abdicar: (w) => abdicar(w),
  parto: (w, _a, alvo) => escolherParteira(w, alvo as 'casa' | 'corte'),
  nome: (w, _a, alvo) => escolherNome(w, alvo),

  saida: (w, _a, alvo) => ({ text: sairDoDisfarce(w, alvo as Saida) }),
  cena: (w, _a, alvo) => agirNaCena(w, alvo),
  comitiva: (w, a, alvo) => {
    const h = herdeiroQuePodeIr(w)!;
    a.levaHerdeiro = alvo === 'levar';
    return { text: a.levaHerdeiro ? `${h.nome} correu para arrumar a trouxa antes que você mudasse de ideia. Falta escolher quem governa a capital.` : `${h.nome} fica no castelo, com a ama. Ficou na janela vendo a comitiva se aprontar. Falta escolher quem governa a capital.` };
  },
};

/** Reconheceram o soberano disfarçado: ele sai brindando ou de fininho. Usado pela agenda e pela cena da noite. */
export function sairDoDisfarce(w: World, alvo: Saida, daCena = false): string {
  const a = agendaDe(w);
  const l = a.reconhecido ?? (w.cenaFora?.tipo === 'disfarce' ? w.cenaFora.alvo as Lugar : 'taverna'), L = LUGAR_DATA[l];
  delete a.reconhecido;
  if (!daCena && w.cenaFora?.tipo === 'disfarce' && !w.cenaFora.fim) w.cenaFora.fim = true; // pela agenda, a saída fecha a noite na hora
  if (alvo === 'fininho') {
    const f = fact(w, `disfarce:saida`, 'Boato: o soberano andou disfarçado', [{ label: `Reconheceram o soberano ${L.em}, e ele saiu sem dizer nada` }, { label: 'Ninguém confirma: fica só o boato' }], { source: 'a cidade' });
    const text = uma(w, [
      'Você baixou o capuz, deixou a moeda na mesa e saiu sem olhar para trás. De manhã, metade da cidade jurava que tinha sido você, e a outra metade ria da ideia.',
      'Você fingiu não ouvir e saiu pela porta da cozinha. Ficou o boato, e boato não cobra nada.',
    ]);
    chron(w, { kind: 'reinado', weight: 1, fact: f, title: 'Um boato na cidade', text });
    exemplo(w, { palavra: -1 }, 'quando disseram que você andou disfarçad' + (w.sovereign.title === 'rainha' ? 'a' : 'o') + ' pela cidade e você não confirmou');
    return text;
  }
  const f = fact(w, 'disfarce:brinde', `${Cap(ppl(w))} pagou uma rodada ${L.em}`, [
    { label: 'O povo da capital gostou de ver o soberano à mesa com eles', amount: BRINDE_POVO },
    { label: 'As casas presentes acharam pouco digno', amount: BRINDE_CASAS },
    ...(l === 'quartel' ? [{ label: 'Os soldados contam a história no quartel', amount: 2 }] : []),
  ], { value: BRINDE_POVO, unit: 'humor', source: 'você mesmo' });
  remember(w.provinces.valtheris.grievances, { id: 'brinde', label: 'O soberano bebeu com o povo', weight: BRINDE_POVO, decay: 0.2, strata: ['camponeses', 'artesaos'], fact: f });
  groupMem(w, 'povo:valtheris', 'brinde', 'O soberano bebeu com a gente', 3, f);
  for (const g of Object.values(w.groups)) if (g.id.startsWith('casa:') && g.present) groupMem(w, g.id, 'brinde', 'O soberano bebe com a ralé', BRINDE_CASAS, f);
  if (l === 'quartel') groupMem(w, 'exercito', 'brinde', 'O soberano bebeu na nossa cantina', 2, f);
  const text = l === 'quartel'
    ? 'Você tirou o capuz, ergueu o caneco e pagou a rodada do quartel inteiro. Um sargento chorou. Amanhã a história vai estar em todas as guarnições, e as casas vão achar que coroa não se senta em banco de cantina.'
    : l === 'cozinhas'
      ? 'Você riu, pegou uma colher e provou o caldo como nos velhos tempos. A cozinha inteira riu junto. Amanhã a cidade sabe, e as casas vão torcer o nariz.'
      : 'Você riu, subiu num banco e pagou a rodada da taverna. Cantaram seu nome até o dono fechar as portas. As casas vão achar pouco digno. O porto, não.';
  chron(w, { kind: 'reinado', weight: 2, prov: 'valtheris', fact: f, title: `${Cap(ppl(w))} paga uma rodada`, text });
  exemplo(w, { lado: 2, animo: 1 }, `quando você pagou uma rodada ${L.em}, com o povo`);
  return text;
}

// ---------- o que se ouve disfarçado (sempre a verdade, não o relatório) ----------
type Ouvido = { titulo: string; texto: string; fatores: { label: string; amount?: number; ref?: string }[]; valor?: number };
const OUVIR: Record<Lugar, (w: World) => Ouvido> = {
  taverna: (w) => {
    // a província que pior está de verdade: fome primeiro, depois o humor
    const p = PROVS.filter((x) => x !== 'valtheris').map((x) => ({ x, fome: lowerHunger(w.provinces[x]), hum: lowerHumor(w.provinces[x]) }))
      .sort((a, b) => (b.fome - a.fome) || (a.hum - b.hum))[0];
    const nome = PROV_DATA[p.x].name, rel = w.reports[p.x];
    const diz = rel && Math.abs(rel.hunger - p.fome) > 0.03 ? ` O relatório que chegou ao castelo dizia ${Math.round(rel.hunger * 100)}%.` : '';
    if (p.fome > 0.05) return {
      titulo: `Fome em ${nome}, pelo que contam no porto`, valor: Math.round(p.fome * 100),
      fatores: [{ label: `Fome de verdade em ${nome}: ${Math.round(p.fome * 100)}% dos camponeses` }, ...(rel ? [{ label: `O relatório dizia ${Math.round(rel.hunger * 100)}%` }] : [])],
      texto: `Na taverna do porto, um barqueiro que desceu de ${nome} contou que lá ${Math.round(p.fome * 100)}% dos camponeses não comem o bastante.${diz} Ninguém ali sabia que estava falando com a coroa.`,
    };
    return {
      titulo: `O que se diz de ${nome} no porto`, valor: Math.round(p.hum),
      fatores: [{ label: `Humor de verdade do povo de ${nome}: ${Math.round(p.hum)}` }],
      texto: p.hum < 0
        ? `Na taverna do porto, falavam de ${nome}: o povo de lá anda azedo, e ninguém sabe dizer se é com a coroa ou com o preço do pão. Fome, pelo menos, não há em lugar nenhum.`
        : `Na taverna do porto, reclamaram do vinho e do tempo, e mais nada. De ${nome} para baixo, ninguém passa fome. Às vezes a verdade é boa notícia.`,
    };
  },
  quartel: (w) => {
    const g = w.groups.exercito, gar = w.provinces.valtheris.garrison;
    const q = [...g.memory].filter((m) => m.weight < 0).sort((a, b) => a.weight - b.weight)[0];
    const sem = gar.monthsUnpaid > 0 ? ` E estão há ${gar.monthsUnpaid.toFixed(1).replace('.', ',')} meses sem soldo.` : '';
    return {
      titulo: 'O que os soldados dizem da coroa', valor: Math.round(g.acceptance),
      fatores: [{ label: `Aceitação do Exército: ${Math.round(g.acceptance)}`, amount: g.acceptance }, { label: `Moral da guarnição da capital: ${Math.round(gar.morale * 100)}%` }, ...(q ? [{ label: q.label, amount: q.weight, ref: q.fact }] : [])],
      texto: `Na cantina do quartel, ${g.acceptance < 0 ? 'os soldados não falavam bem de você' : 'os soldados falavam de você com mais respeito do que você esperava'}. ${q ? `Repetiam: "${q.label}".` : 'Ninguém tinha queixa de verdade, só de comida.'} A moral da guarnição está em ${Math.round(gar.morale * 100)}%.${sem}`,
    };
  },
  cozinhas: (w) => {
    const ids = (Object.keys(PEOPLE_DATA) as PersonId[]).filter((id) => !gone(w, id));
    const pior = ids.sort((a, b) => disposition(w, a) - disposition(w, b))[0];
    const d = disposition(w, pior);
    if (d < 0) {
      const m = w.people[pior].memory.filter((x) => x.weight < 0 && x.label.length <= 90).sort((a, b) => a.weight - b.weight)[0];
      return {
        titulo: `Nas cozinhas: ${quem(pior)} fala mal de você`, valor: Math.round(d),
        fatores: [{ label: `Estima de ${quem(pior)}: ${Math.round(d)}`, amount: d }, ...(m ? [{ label: m.label, amount: m.weight }] : [])],
        texto: `Nas cozinhas, entre uma panela e outra, as criadas contaram que ${quem(pior)} anda falando mal de você${m ? ` por causa disto: "${m.label.replace(/"/g, '')}"` : ''}. Criado ouve tudo, e ninguém repara em quem lava a louça.`,
      };
    }
    const melhor = ids[ids.length - 1];
    if (disposition(w, melhor) < 3) return {
      titulo: 'Nas cozinhas: a corte ainda não decidiu', fatores: [{ label: 'Ninguém na corte tem estima forte por você, nem a favor nem contra' }],
      texto: 'Nas cozinhas, as criadas falaram de você, mas sem veneno e sem elogio. A corte ainda está esperando para ver que soberano você vai ser.',
    };
    return {
      titulo: `Nas cozinhas: ninguém fala mal de você`, valor: Math.round(disposition(w, melhor)),
      fatores: [{ label: `Quem mais gosta de você: ${quem(melhor)}`, amount: disposition(w, melhor) }],
      texto: `Nas cozinhas, as criadas fofocaram a noite inteira e ninguém falou mal de você. Contaram, isso sim, que ${quem(melhor)} defende você quando não está por perto.`,
    };
  },
};
