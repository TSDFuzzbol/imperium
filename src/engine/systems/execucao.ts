// Quem ocupa o cargo cumpre as ordens do rei (Memória Mestra 5.3; pedido do Tales em 08/12/2026).
// Um decreto assinado vira uma ordem em andamento, levada por quem ocupa o cargo daquele assunto
// (o tesoureiro leva impostos e soldo, o intendente o grão, o marechal as tropas, o confessor as doações à Ordem,
// o primeiro-ministro as convocações). Quando a ordem chega, essa pessoa pode cumprir, cumprir bem, atrasar,
// desviar, exagerar, puxar para os seus ou engavetar, conforme o jeito para o cargo, a estima pelo soberano e a
// índole escondida (src/data/execucao.ts). Cargo vago: um escrivão leva a ordem, sem talento e sem malícia.
//
// Imersão (ADR-0017): nada disso aparece antes, no botão. O jogador vê quem leva a ordem (um fato), e o que
// aconteceu chega depois, pela Crônica, com Fio. Desvio sem mestre dos segredos que dê conta fica sem culpado.
// Punição dosada: atraso de uma a duas semanas, desvio de um quinto, engavetar só com quem tem mágoa funda,
// e o que foi engavetado volta ao cofre.
// Sorteio em fluxo próprio (w.rngOrdens): não mexe no clima, no rival nem no narrador.
import { HOUSES, PROV_DATA } from '../../data/eldoria';
import { PEOPLE_DATA } from '../../data/elenco';
import { INDOLE, INDOLE_NOVOS, INDOLE_OFICIO, QUEM_LEVA, TXT, type Categoria, type Indole } from '../../data/execucao';
import { chron, clamp, fact, remember } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import type { Decree, GroupId, Order, PersonId, World } from '../types';
import { PEOPLE } from '../types';
import { aptidao, disponivel, estimaDe, femDe, nomeCargo, nomeDe, ocupante, type CargoId } from './cargos';
import { forasteiro } from './forasteiros';
import { groupName } from './politics';
import { fmt } from './economy';

// ---------- calibração (todas PROPOSTA) ----------
const FALHA_BASE: Record<0 | 1 | 2, number> = { 0: 0.3, 1: 0.12, 2: 0.05 }; // chance de algo sair do trilho, pelo jeito para o cargo
const FALHA_VAGO = 0.25; // um escrivão sem cargo: só atraso
const FALHA_LENTO = 0.15; // quem é lento atrasa mais
const FALHA_MAO_LEVE = 0.15; // quem tem mão leve, quando há dinheiro, grão ou homens no caminho
const FALHA_MAGOA = 0.15; // estima -4 ou menos
const FALHA_GRATO = -0.05; // estima 8 ou mais
const ENGAVETA_ESTIMA = -8; // a partir daqui a pessoa pode engavetar (a mesma estima em que recusa um cargo)
const ENGAVETA_CHANCE = 0.5;
const BEM_CHANCE = 0.4; // quem nasceu para o cargo, quando nada sai do trilho
const ATRASO_MIN = 5, ATRASO_VAR = 10; // dias (5 a 14)
const DESVIO = 0.2; // o quinto que some
const DESVIO_IMPOSTO = 1500; // coroas que somem na primeira coleta
const GRATO_BEM = 1.3, RAIVA_BEM = 0.7; // quem cumpre bem: mais gratidão, menos raiva
const GRATO_PUXOU = 0.5; // quem puxa para os seus: metade da gratidão vai embora
const PUXOU_GRUPO = 2; // o grupo de quem levou a ordem
const EXCESSO = { imposto: -4, tropas: -6, casa: -3, grao: -2 } as const;
const MORAL_BEM = 0.05;

export type Resultado = 'cumpriu' | 'bem' | 'atrasou' | 'desviou' | 'excesso' | 'puxou' | 'engavetou';
/** O que aconteceu com a ordem, e quanto do efeito chega. */
export interface Execucao {
  tipo: Resultado;
  fator: number; // quanto do dinheiro, do grão ou dos homens chega
  grato: number; // multiplica a gratidão de quem recebe
  raiva: number; // multiplica a raiva de quem recebe
  falta?: number; // o que sumiu (coroas, sacas ou soldados)
}
const NORMAL: Execucao = { tipo: 'cumpriu', fator: 1, grato: 1, raiva: 1 };

function rngOrdens(w: World): RngState {
  if (!w.rngOrdens) w.rngOrdens = seedRng((w.seed ^ 0x5be0cd19) >>> 0);
  return w.rngOrdens;
}

const ehElenco = (id: string): id is PersonId => (PEOPLE as readonly string[]).includes(id);

/** De que tipo é a ordem (sem tipo: ninguém a leva, vale na hora em que chega). */
export function categoria(d: Decree): Categoria | null {
  switch (d.verb) {
    case 'taxar': case 'isentar': case 'tarifa': case 'pedagio': return 'imposto';
    case 'pagar_soldo': return 'soldo';
    case 'comprar_grao': case 'importar_grao': case 'distribuir_grao': return 'grao';
    case 'enviar_tropas': return 'tropas';
    case 'doar_igreja': return 'igreja';
    case 'convocar_casa': return 'casa';
    default: return null;
  }
}

/** A índole escondida de alguém (elenco, forasteiro ou gente nova). */
export function indole(w: World, id: string): Indole {
  if (ehElenco(id)) return INDOLE[id];
  if (id.startsWith('fo')) { const f = forasteiro(w, id); return (f && INDOLE_OFICIO[f.oficio]) || 'reto'; }
  let h = w.seed >>> 0;
  for (const ch of id) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return INDOLE_NOVOS[h % INDOLE_NOVOS.length];
}

/** Na assinatura: quem vai levar a ordem. `custo` volta ao cofre se a ordem for engavetada. */
export function encarregar(w: World, d: Decree, custo: number): Order['exec'] {
  const cat = categoria(d);
  if (!cat) return undefined;
  const cargo = QUEM_LEVA[cat];
  return { cargo, quem: ocupante(w, cargo) ?? '', custo: Math.round(custo) };
}

/** Quem leva a ordem, numa linha para a tela ("Levada por Otaviano, tesoureiro"). Só o fato, sem previsão. */
export function quemLeva(w: World, o: Order): string | null {
  if (!o.exec) return null;
  const { cargo, quem } = o.exec;
  if (!quem) return `Levada por um escrivão, porque não há ${nomeCargo(cargo, false).toLowerCase()}`;
  return `Levada por ${nomeDe(w, quem)}, ${nomeCargo(cargo, femDe(w, quem)).toLowerCase()}`;
}

/**
 * Quando a ordem chega: decide o que quem a leva faz com ela. Retorna 'adiada' quando a ordem atrasou
 * (o dia de chegada já foi empurrado). Uma ordem atrasa uma vez só.
 */
export function executar(w: World, o: Order): Execucao | 'adiada' {
  const ex = o.exec;
  if (!ex || ex.atrasou) return NORMAL;
  const cat = categoria(o.decree)!;
  const r = rngOrdens(w);
  const quem = ex.quem && disponivel(w, ex.quem) ? ex.quem : '';
  if (!quem) {
    if (rand(r) < FALHA_VAGO) return adiar(w, o, r, TXT.atrasou.vago, 'vago');
    return NORMAL;
  }
  const apt = aptidao(w, quem, ex.cargo);
  const e = estimaDe(w, quem);
  const ind = indole(w, quem);
  if (e <= ENGAVETA_ESTIMA && rand(r) < ENGAVETA_CHANCE) return { tipo: 'engavetou', fator: 0, grato: 0, raiva: 0 };
  const temCarga = cat === 'soldo' || cat === 'grao' || cat === 'tropas' || cat === 'igreja' || cat === 'imposto';
  const p = clamp(FALHA_BASE[apt] + (ind === 'lento' ? FALHA_LENTO : 0) + (ind === 'mao_leve' && temCarga ? FALHA_MAO_LEVE : 0) + (e <= -4 ? FALHA_MAGOA : 0) + (e >= 8 ? FALHA_GRATO : 0), 0.02, 0.7);
  if (rand(r) < p) {
    if (ind === 'mao_leve' && temCarga) return { tipo: 'desviou', fator: 1 - DESVIO, grato: 1 - DESVIO, raiva: 1, falta: faltaDe(w, o.decree, cat) };
    if (ind === 'duro' && (cat === 'imposto' || cat === 'tropas' || cat === 'casa' || (cat === 'grao' && o.decree.verb === 'distribuir_grao'))) return { tipo: 'excesso', fator: 1, grato: 1, raiva: 1 };
    if (ind === 'puxa' && grupoDe(quem)) return { tipo: 'puxou', fator: 1, grato: GRATO_PUXOU, raiva: 1 };
    return adiar(w, o, r, ind === 'reto' ? TXT.atrasou.reto : ind === 'lento' ? TXT.atrasou.lento : TXT.atrasou.outro, ind);
  }
  if (apt === 2 && rand(r) < BEM_CHANCE) return { tipo: 'bem', fator: 1, grato: GRATO_BEM, raiva: RAIVA_BEM };
  return NORMAL;
}

/** Quanto some num desvio, conforme a ordem (o mesmo cálculo que applyDecree usa para o que chega). */
function faltaDe(w: World, d: Decree, cat: Categoria): number {
  switch (d.verb) {
    case 'pagar_soldo': return Math.round(w.provinces[d.prov].garrison.arrears * d.share * DESVIO);
    case 'comprar_grao': return Math.round(Math.min(d.qty, w.provinces[d.prov].stock.grao * 0.5) * DESVIO);
    case 'importar_grao': case 'distribuir_grao': return Math.round(d.qty * DESVIO);
    case 'enviar_tropas': return Math.round(d.qty * DESVIO);
    case 'doar_igreja': return Math.round(d.amount * DESVIO);
    default: return cat === 'imposto' ? Math.round(Math.min(DESVIO_IMPOSTO, Math.max(0, w.treasury.coin))) : 0;
  }
}

function grupoDe(id: string): GroupId | undefined { return ehElenco(id) ? PEOPLE_DATA[id].group : undefined; }

function adiar(w: World, o: Order, r: RngState, txt: string, motivo: string): 'adiada' {
  const dias = ATRASO_MIN + Math.floor(rand(r) * ATRASO_VAR);
  const ex = o.exec!;
  ex.atrasou = true;
  o.arrives = w.day + dias;
  const quem = ex.quem && disponivel(w, ex.quem) ? ex.quem : '';
  const nome = quem ? nomeDe(w, quem) : 'um escrivão';
  const f = fact(w, `ordem:${o.id}`, `Ordem atrasada: ${o.label}`, [
    { label: quem ? `Levada por ${nome}, ${nomeCargo(ex.cargo, femDe(w, quem)).toLowerCase()}` : `Ninguém no cargo de ${nomeCargo(ex.cargo, false).toLowerCase()}` },
    { label: motivo === 'vago' ? 'Passou de mesa em mesa' : motivo === 'lento' ? `${nome} deixou a ordem embaixo de outros papéis` : motivo === 'reto' ? `${nome} conferiu cada detalhe` : `${nome} demorou`, amount: dias, },
  ], { source: 'quem leva a ordem', unit: 'dias' });
  chron(w, { kind: 'decreto', prov: o.target, weight: 1, fact: f, title: 'Uma ordem atrasa', text: preencher(w, txt, o, quem) });
  return 'adiada';
}

/** Ordem engavetada: nada acontece, e o que foi gasto volta (punição dosada). */
export function engavetar(w: World, o: Order) {
  const ex = o.exec!, d = o.decree;
  if (ex.custo) w.treasury.coin += ex.custo;
  if (d.verb === 'distribuir_grao') w.granary += d.qty;
  if (d.verb === 'enviar_tropas') w.provinces[d.from].garrison.soldiers += d.qty;
  const nome = nomeDe(w, ex.quem);
  const devolve = ex.custo ? ` As ${fmt(ex.custo)} coroas voltaram ao cofre.` : d.verb === 'distribuir_grao' ? ' As sacas voltaram ao celeiro.' : d.verb === 'enviar_tropas' ? ' Os soldados nunca saíram do quartel.' : '';
  const f = fact(w, `ordem:${o.id}`, `Ordem engavetada: ${o.label}`, [
    { label: `Levada por ${nome}, ${nomeCargo(ex.cargo, femDe(w, ex.quem)).toLowerCase()}` },
    { label: `${nome} guarda mágoa do soberano`, amount: Math.round(estimaDe(w, ex.quem)) },
  ], { source: 'quem leva a ordem' });
  chron(w, { kind: 'decreto', prov: o.target, weight: 2, fact: f, title: 'Uma ordem engavetada', text: preencher(w, TXT.engavetou, o, ex.quem) + devolve });
}

/** Depois que a ordem valeu: a Crônica, o Fio e o que o jeito de quem a levou deixou no mundo. */
export function depois(w: World, o: Order, r: Execucao) {
  if (r.tipo === 'cumpriu' || !o.exec) return;
  const ex = o.exec, cat = categoria(o.decree)!, quem = ex.quem, d = o.decree;
  const nome = nomeDe(w, quem), nomeC = nomeCargo(ex.cargo, femDe(w, quem)).toLowerCase();
  const levada = { label: `Levada por ${nome}, ${nomeC}` };
  const prov = o.target;
  const kind = cat === 'soldo' || cat === 'tropas' ? 'guerra' : cat === 'casa' ? 'politica' : 'decreto';
  if (r.tipo === 'desviou') {
    const seg = ocupante(w, 'segredos');
    const visto = !!seg && seg !== quem && aptidao(w, seg, 'segredos') >= 1;
    const unid = cat === 'grao' ? 'sacas' : cat === 'tropas' ? 'soldados' : 'coroas';
    if (cat === 'imposto') w.treasury.coin -= r.falta ?? 0;
    const f = fact(w, `ordem:${o.id}`, `Sumiram ${fmt(r.falta ?? 0)} ${unid}: ${o.label}`, [
      visto ? levada : { label: 'A ordem passou por muitas mãos' },
      visto ? { label: `Desviadas por ${nome}`, amount: -(r.falta ?? 0) } : { label: 'Ninguém sabe onde foram', amount: -(r.falta ?? 0) },
    ], { source: visto ? `${nomeDe(w, seg!)}, ${nomeCargo('segredos', femDe(w, seg!)).toLowerCase()}` : 'boatos', unit: unid });
    const txt = preencher(w, TXT.desviou[cat as keyof typeof TXT.desviou], o, quem, { falta: fmt(r.falta ?? 0) }) + (visto ? ' ' + preencher(w, TXT.rastro, o, quem, { Segredos: nomeDe(w, seg!) }) : '');
    chron(w, { kind, prov, weight: visto ? 2 : 1, fact: f, title: visto ? `O rastro leva a ${nome}` : 'Faltou no caminho', text: txt });
    return;
  }
  if (r.tipo === 'excesso') {
    const c = cat as keyof typeof EXCESSO;
    const f = fact(w, `ordem:${o.id}`, `Mão pesada: ${o.label}`, [levada, { label: `${nome} cumpre com força a mais`, amount: EXCESSO[c] }], { source: 'quem leva a ordem' });
    if (c === 'casa' && d.verb === 'convocar_casa') remember(w.groups[`casa:${d.house}`].memory, { id: 'convocacao-dura', label: 'Fomos chamados com ameaça', weight: EXCESSO.casa, decay: 0.08, strata: [], fact: f });
    else {
      const lista = d.verb === 'taxar' && d.prov === 'reino' ? Object.keys(w.provinces) : [prov];
      for (const id of lista) remember(w.provinces[id as keyof typeof w.provinces].grievances, { id: `ordem-dura:${c}`, label: c === 'tropas' ? 'Os soldados do rei entraram batendo' : c === 'grao' ? 'Pão do rei a pauladas' : 'Os fiscais vieram com soldados', weight: EXCESSO[c], decay: 0.08, strata: ['camponeses', 'artesaos', 'mercadores'], fact: f });
    }
    const casa = d.verb === 'convocar_casa' ? HOUSES[d.house].name : '';
    chron(w, { kind, prov, weight: 2, fact: f, title: 'Uma ordem cumprida com mão pesada', text: preencher(w, TXT.excesso[c], o, quem, { casa }) });
    return;
  }
  if (r.tipo === 'puxou') {
    const g = grupoDe(quem)!;
    const f = fact(w, `ordem:${o.id}`, `${nome} cuidou dos seus: ${o.label}`, [levada, { label: `${nome} cuidou primeiro de ${groupName(g)}` }], { source: 'quem leva a ordem' });
    if (w.groups[g]) remember(w.groups[g].memory, { id: `ordem-puxou:${quem}`, label: `${nome} cuidou de nós com a ordem do rei`, weight: PUXOU_GRUPO, decay: 0.1, strata: [], fact: f });
    chron(w, { kind, prov, weight: 1, fact: f, title: `${nome} cuida dos seus`, text: preencher(w, TXT.puxou, o, quem, { grupo: grupoNaFrase(g) }) });
    return;
  }
  if (r.tipo === 'bem') {
    if (cat === 'tropas' && d.verb === 'enviar_tropas') w.provinces[d.to].garrison.morale = clamp(w.provinces[d.to].garrison.morale + MORAL_BEM, 0, 1);
    const f = fact(w, `ordem:${o.id}`, `Ordem bem cumprida: ${o.label}`, [levada, { label: `${nome} nasceu para o cargo` }], { source: 'quem leva a ordem' });
    const casa = d.verb === 'convocar_casa' ? HOUSES[d.house].name : '';
    chron(w, { kind, prov, weight: 1, fact: f, title: 'Uma ordem bem cumprida', text: preencher(w, TXT.bem[cat], o, quem, { casa }) });
  }
}

function grupoNaFrase(g: GroupId): string {
  if (g.startsWith('casa:')) return `a ${groupName(g)}`;
  if (g.startsWith('povo:')) return `o povo de ${PROV_DATA[g.slice(5) as keyof typeof PROV_DATA].name}`;
  return ({ igreja: 'a Ordem da Fé', exercito: 'o Exército', liga: 'a Liga Mercantil' } as Record<string, string>)[g] ?? groupName(g);
}

function preencher(w: World, t: string, o: Order, quem: string, extra: Record<string, string> = {}): string {
  const nome = quem ? nomeDe(w, quem) : 'um escrivão';
  const ordem = o.label.charAt(0).toLowerCase() + o.label.slice(1);
  const vars: Record<string, string> = {
    Nome: nome.charAt(0).toUpperCase() + nome.slice(1), nome, ordem,
    cargo: nomeCargo(o.exec!.cargo, quem ? femDe(w, quem) : false).toLowerCase(),
    prov: PROV_DATA[o.target].name, ...extra,
  };
  return t.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}
