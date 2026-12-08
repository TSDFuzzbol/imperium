// Crises com rosto (direção CONFIRMADA pelo Tales em 30/11/2026; tipos, limiares e textos são PROPOSTA).
// A simulação já produzia fome, motins e guarnições desfeitas, mas isso só aparecia na Crônica.
// Agora cada crise vira uma situação visível: tem nome, província, três etapas, alguém que fala por ela
// e respostas à mão. Ela piora pelo estado do mundo (nunca por prazo) e só acaba quando o mundo melhora.
// Quem fala por ela lembra se o soberano agiu ou não. Medida no fim de cada mês.
import { CRISE_FALA, CRISE_NOME, REACAO_CRISE, REACAO_CRISE_DE_NOVO, REACAO_CRISE_TARDE, ROSTOS, type AcaoCrise, type CriseTipo, type Rosto } from '../../data/crises';
import { PEOPLE_DATA } from '../../data/elenco';
import { PROV_DATA } from '../../data/eldoria';
import { chron, fact, latest, remember } from '../core';
import { rand, talkRng } from '../rng';
import { PROVS } from '../types';
import type { Decree, ProvId, World } from '../types';
import { disposition, gone, lembrar, quem } from './elenco';
import { escolha, falaEGesto, naVozDe, quandoChega, reagir, rotuloEstima, type QuemReage } from './reacao';
import { papelDe } from './cargos';
import { textoDe } from './conversas';
import { lowerHunger } from './people';

// ---------- calibração (todas PROPOSTA) ----------
const FOME = [0.03, 0.1, 0.2]; // fração de camponeses com fome que abre cada etapa
const FOME_FIM = 0.02;
const MORAL = [0.35, 0.2, 0.08]; // moral da guarnição abaixo da qual abre cada etapa
const MORAL_FIM = 0.5;
const REVOLTA_LONGA = 3; // meses seguidos em revolta para a terceira etapa da desordem
const MESES_BONS = 2; // meses seguidos de melhora para a crise acabar
const DESCASO = -5; // quem fala pela crise, quando ela piora sem nenhuma ação da coroa
const DESCASO_POVO = -4;
const AJUDA = 6; // quem fala pela crise, quando ela acaba e a coroa agiu
const AJUDA_POVO = 5;
const LEMBRA_FIM = 60; // dias que uma crise encerrada continua na tela
// Quando a coroa "abandonou" uma província (docs/systems/fome.md): crise de fome ou desordem aberta há
// pelo menos ABANDONO_ABERTA dias e nenhuma ação da coroa para ela nos últimos ABANDONO_DIAS dias.
// Só então a fome e o pão caro pesam contra o rei na hora da revolta.
const ABANDONO_DIAS = 60;
const ABANDONO_ABERTA = 45;
// Para não afogar o Salão (Tales, 30/11/2026: quem não faz nada acumulava 5 ou 6 no segundo ano):
// a primeira etapa só vira crise se durar dois meses seguidos, e motins numa província que já tem
// crise de fome entram nela (a fome é a causa), em vez de abrir outra.

export interface Crise {
  id: string;
  tipo: CriseTipo;
  prov: ProvId;
  etapa: number; // 0..2
  pior: number;
  desde: number;
  etapaDia: number;
  boa: number; // meses seguidos de melhora
  meses: number; // meses em revolta (desordem)
  acoes: number; // ações da coroa desde que a crise abriu
  motins?: boolean; // fome que já virou motim (a desordem entrou nesta crise)
  fala: string;
  fact?: string;
  fim?: number; // dia em que acabou
}

export const rostoDe = (c: { tipo: CriseTipo; prov: ProvId }, w?: World): Rosto => {
  const r = ROSTOS[c.prov];
  const pref = r[c.tipo] ?? (c.tipo === 'guarnicao' ? r.capitao : r.povo);
  return pref.person && w && gone(w, pref.person) ? (c.tipo === 'guarnicao' ? { ...r.capitao, person: undefined } : r.povo) : pref;
};
export const nomeCrise = (c: { tipo: CriseTipo; prov: ProvId; etapa: number }) => {
  const p = PROV_DATA[c.prov].name;
  return CRISE_NOME[c.tipo][c.etapa].replace('{p}', p).replace('{P}', p);
};

/** "na fome de Veyra", "nos motins de Rhovan": para as lembranças. */
const QUANDO: Record<CriseTipo, string> = { fome: 'na fome de {p}', desordem: 'nos motins de {p}', guarnicao: 'quando a guarda de {p} desanimou' };
const quando = (c: { tipo: CriseTipo; prov: ProvId }) => QUANDO[c.tipo].replace('{p}', PROV_DATA[c.prov].name);
/** Uma linha na Crônica; se o mesmo título já entrou hoje (os motins têm a própria linha), a fala entra nela. */
function contar(w: World, c: Crise, title: string, text: string) {
  const same = w.chronicle.find((e) => e.day === w.day && e.title === title);
  if (same) { same.text += ` ${text}`; same.fact = same.fact ?? c.fact; return; }
  chron(w, { kind: 'povo', weight: 3, prov: c.prov, fact: c.fact, title, text });
}
/** A crise ainda aberta, e as que acabaram há pouco (para a tela mostrar o desfecho). */
export function crisesAbertas(w: World) { return (w.crises ?? []).filter((c) => c.fim === undefined); }
export function crisesRecentes(w: World) { return (w.crises ?? []).filter((c) => c.fim !== undefined && w.day - c.fim <= LEMBRA_FIM); }

/** Mede a crise agora: a etapa (-1 = não há) e se o mês foi bom o bastante para contar como melhora. */
function medir(w: World, tipo: CriseTipo, p: ProvId, meses: number): { nivel: number; bom: boolean; n: number; ref?: string } {
  const pr = w.provinces[p];
  if (tipo === 'fome') {
    const h = lowerHunger(pr);
    const base = h >= FOME[2] ? 2 : h >= FOME[1] ? 1 : h >= FOME[0] ? 0 : -1;
    const briga = base >= 0 && (pr.unrest === 'motins' || pr.unrest === 'revolta'); // fome com motins: o pão já virou briga
    return { nivel: briga ? Math.min(2, base + 1) : base, bom: h < FOME_FIM, n: Math.round(h * 100), ref: latest(w, `fome:${p}:camponeses`) };
  }
  if (tipo === 'desordem') {
    const u = pr.unrest;
    return { nivel: u === 'revolta' ? (meses + 1 >= REVOLTA_LONGA ? 2 : 1) : u === 'motins' ? 0 : -1, bom: u === 'calma' || u === 'tensa', n: meses + 1, ref: latest(w, `inquietacao:${p}`) };
  }
  const g = pr.garrison;
  const m = g.morale;
  if (g.soldiers <= 0) return { nivel: -1, bom: true, n: 0 };
  return { nivel: m < MORAL[2] ? 2 : m < MORAL[1] ? 1 : m < MORAL[0] ? 0 : -1, bom: m >= MORAL_FIM, n: Math.round(m * 100), ref: latest(w, `guarnicao:${p}`) };
}

/** Uma ação da coroa conta para a crise? Decretos para a província e visitas dela. */
function conta(d: Decree, c: Crise): boolean {
  switch (d.verb) {
    case 'agenda': return (d.acao === 'visitar' && d.alvo === c.prov) || (d.acao === 'praca' && c.prov === 'valtheris'); // a praça é a visita da capital (o cartão já oferecia)
    case 'distribuir_grao': case 'isentar': return d.prov === c.prov;
    case 'importar_grao': return c.tipo === 'fome';
    case 'taxar': return d.prov === c.prov || d.prov === 'reino';
    case 'pagar_soldo': return d.prov === c.prov && c.tipo !== 'fome';
    case 'enviar_tropas': return d.to === c.prov && c.tipo !== 'fome';
    default: return false;
  }
}
const acoesDesde = (w: World, c: Crise, dia: number) => w.log.filter((x) => x.day >= dia && conta(x.decree, c)).length;
/** Quantas vezes a coroa já agiu nesta crise, contando o que foi assinado hoje (o cartão mostra na hora, não só no fim do mês). */
export const acoesAgora = (w: World, c: Crise) => acoesDesde(w, c, c.desde);

/** A crise de fome ou desordem desta província que a coroa deixou sem resposta, se houver. */
export function abandono(w: World, p: ProvId): Crise | undefined {
  return (w.crises ?? []).find((c) => c.prov === p && c.fim === undefined && c.tipo !== 'guarnicao'
    && w.day - c.desde >= ABANDONO_ABERTA && acoesDesde(w, c, w.day - ABANDONO_DIAS) === 0);
}

function fala(w: World, c: Crise, n: number) {
  const xs = CRISE_FALA[c.tipo][c.etapa];
  return xs[Math.floor(rand(talkRng(w)) * xs.length)].replace('{n}', String(n));
}

function registrar(w: World, c: Crise, m: { n: number; ref?: string }, extra: { label: string; amount?: number }[] = []) {
  const unid = c.tipo === 'fome' ? `${m.n}% dos camponeses com fome` : c.tipo === 'guarnicao' ? `moral da guarnição em ${m.n} de 100` : `${m.n} ${m.n === 1 ? 'mês' : 'meses'} de desordem`;
  c.fact = fact(w, `crise:${c.id}`, nomeCrise(c), [{ label: unid, ref: m.ref }, ...extra], { value: m.n, source: rostoDe(c, w).nome });
}

/** Mede as crises no fim do mês: abre, piora, melhora ou encerra. */
export function crisesMensal(w: World) {
  const list = (w.crises ??= []);
  const quase = new Set(w.crisesQuase ?? []);
  const agora: string[] = [];
  for (let i = list.length - 1; i >= 0; i--) if (list[i].fim !== undefined && w.day - list[i].fim! > LEMBRA_FIM) list.splice(i, 1);
  for (const p of PROVS) for (const tipo of ['fome', 'guarnicao', 'desordem'] as CriseTipo[]) {
    const c = list.find((x) => x.prov === p && x.tipo === tipo && x.fim === undefined);
    const m = medir(w, tipo, p, c?.meses ?? 0);
    if (!c) {
      if (m.nivel < 0) continue;
      const fome = tipo === 'desordem' && list.find((x) => x.prov === p && x.tipo === 'fome' && x.fim === undefined);
      if (fome) {
        // a desordem nasce da fome: entra na crise de fome (que já sobe uma etapa com motins, em medir)
        fome.motins = true;
        continue;
      }
      const des = tipo === 'fome' && list.find((x) => x.prov === p && x.tipo === 'desordem' && x.fim === undefined);
      if (des) {
        // os motins já abertos ganham a causa: a crise passa a ser de fome, com a mesma história
        des.tipo = 'fome'; des.motins = true; des.etapa = Math.max(des.etapa, m.nivel); des.pior = Math.max(des.pior, des.etapa);
        des.fala = fala(w, des, m.n);
        registrar(w, des, m, [{ label: 'Os motins eram de fome' }]);
        continue;
      }
      const k = `${tipo}:${p}`;
      if (m.nivel === 0 && !quase.has(k)) { agora.push(k); continue; } // primeira etapa: espera mais um mês para ver se é crise
      const nova: Crise = { id: `${tipo}:${p}:${w.day}`, tipo, prov: p, etapa: m.nivel, pior: m.nivel, desde: w.day, etapaDia: w.day, boa: 0, meses: 0, acoes: 0, fala: '' };
      nova.fala = fala(w, nova, m.n);
      list.push(nova);
      registrar(w, nova, m);
      const r = rostoDe(nova, w);
      contar(w, nova, nomeCrise(nova), `${r.nome}, ${r.papel.charAt(0).toLowerCase() + r.papel.slice(1)}, manda dizer: "${nova.fala}"`);
      w.pauseRequest = nomeCrise(nova);
      continue;
    }
    c.acoes = acoesDesde(w, c, c.desde);
    if (tipo === 'desordem') c.meses = w.provinces[p].unrest === 'revolta' ? c.meses + 1 : 0;
    if (m.bom) {
      c.boa += 1;
      if (c.boa >= MESES_BONS) { encerrar(w, c, m); continue; }
    } else c.boa = 0;
    if (m.nivel > c.etapa) {
      const feito = acoesDesde(w, c, c.etapaDia);
      const antes = nomeCrise(c);
      c.etapa = m.nivel; c.pior = Math.max(c.pior, m.nivel); c.etapaDia = w.day;
      c.fala = fala(w, c, m.n);
      const r = rostoDe(c, w);
      registrar(w, c, m, [{ label: feito ? `A coroa agiu ${feito} ${feito === 1 ? 'vez' : 'vezes'} desde "${antes}", e não bastou` : `A coroa não fez nada desde "${antes}"` }]);
      if (!feito) {
        if (r.person) lembrar(w, r.person, { id: `crise:${c.id}`, label: `Você não fez nada ${quando(c)}`, weight: DESCASO });
        remember(w.groups[`povo:${p}`].memory, { id: `crise:${tipo}`, label: `A coroa não fez nada: ${antes.toLowerCase()}`, weight: DESCASO_POVO, decay: 0.1, strata: [], fact: c.fact });
      }
      contar(w, c, nomeCrise(c), `${r.nome} manda dizer: "${c.fala}"${feito ? '' : ' Em ' + PROV_DATA[p].name + ', dizem que a coroa não fez nada.'}`);
      w.pauseRequest = nomeCrise(c);
    } else if (m.nivel >= 0 && m.nivel < c.etapa) {
      c.etapa = m.nivel; c.etapaDia = w.day;
      c.fala = fala(w, c, m.n);
      registrar(w, c, m, [{ label: 'Melhorou desde o mês passado' }]);
    } else if (m.nivel >= 0) {
      registrar(w, c, m);
    }
  }
  w.crisesQuase = agora;
}

function encerrar(w: World, c: Crise, m: { n: number; ref?: string }) {
  c.fim = w.day;
  const r = rostoDe(c, w);
  const nome = CRISE_NOME[c.tipo][0].replace('{p}', PROV_DATA[c.prov].name).replace('{P}', PROV_DATA[c.prov].name);
  const nomeMin = nome.charAt(0).toLowerCase() + nome.slice(1);
  registrar(w, c, m, [{ label: c.acoes ? `A coroa agiu ${c.acoes} ${c.acoes === 1 ? 'vez' : 'vezes'} durante a crise` : 'Passou sem nenhuma ação da coroa' }]);
  if (c.acoes) {
    if (r.person) lembrar(w, r.person, { id: `crise:${c.id}`, label: `Você não abandonou ${PROV_DATA[c.prov].name} ${quando(c)}`, weight: AJUDA });
    remember(w.groups[`povo:${c.prov}`].memory, { id: `crise:${c.tipo}`, label: 'A coroa ajudou na hora ruim', weight: AJUDA_POVO, decay: 0.08, strata: [], fact: c.fact });
  } else {
    if (r.person) lembrar(w, r.person, { id: `crise:${c.id}`, label: `Você não apareceu ${quando(c)}`, weight: -2 });
    remember(w.groups[`povo:${c.prov}`].memory, { id: `crise:${c.tipo}`, label: 'A crise passou sem a coroa', weight: -2, decay: 0.1, strata: [], fact: c.fact });
  }
  const meses = Math.max(1, Math.round((w.day - c.desde) / 30));
  chron(w, {
    kind: 'povo', weight: 3, prov: c.prov, fact: c.fact,
    title: `Acabou: ${nomeMin}`,
    text: c.acoes
      ? `Depois de ${meses} ${meses === 1 ? 'mês' : 'meses'}, acabou. ${r.nome} manda dizer que ${PROV_DATA[c.prov].name} lembra de quem ajudou.`
      : `Depois de ${meses} ${meses === 1 ? 'mês' : 'meses'}, passou sozinha. ${r.nome} não mandou dizer nada, e isso também é recado.`,
  });
}

/** Respostas à mão para cada crise: decretos prontos e a visita. A tela valida e mostra o custo. */
export function respostas(w: World, c: Crise): { label: string; decree: Decree }[] {
  const p = c.prov, out: { label: string; decree: Decree }[] = [];
  const visita: Decree = { verb: 'agenda', acao: 'visitar', alvo: p };
  if (c.tipo === 'fome') {
    const q = Math.min(15000, Math.floor(w.granary / 1000) * 1000);
    if (q >= 1000) out.push({ label: `Mandar ${q.toLocaleString('pt-BR')} sacas do celeiro`, decree: { verb: 'distribuir_grao', prov: p, qty: q } });
    out.push({ label: 'Isentar de impostos por 3 meses', decree: { verb: 'isentar', prov: p, months: 3 } });
    out.push({ label: 'Importar 10 mil sacas pelo porto', decree: { verb: 'importar_grao', qty: 10000 } });
  } else if (c.tipo === 'desordem') {
    out.push({ label: 'Isentar de impostos por 3 meses', decree: { verb: 'isentar', prov: p, months: 3 } });
    const tropas = Math.min(800, Math.floor(w.provinces.valtheris.garrison.soldiers / 4 / 100) * 100);
    if (p !== 'valtheris' && tropas >= 100) out.push({ label: `Mandar ${tropas} soldados de Valtheris`, decree: { verb: 'enviar_tropas', from: 'valtheris', to: p, qty: tropas } });
  } else if (w.provinces[p].garrison.arrears > 0) {
    out.push({ label: 'Pagar o soldo atrasado', decree: { verb: 'pagar_soldo', prov: p, share: 1 } });
  }
  if (p !== 'valtheris') out.push({ label: `Ir a ${PROV_DATA[p].name} em pessoa`, decree: visita });
  else out.push({ label: 'Aparecer na praça', decree: { verb: 'agenda', acao: 'praca' } });
  return out;
}

// ---------- reação na hora (PROPOSTA de 08/12/2026) ----------
// Quem fala pela crise reage logo que a coroa responde, como nas audiências: rosto, fala e estima.
// Nada disso aparece antes, no botão (ADR-0017). A fala é escolhida por hash, sem mexer no RNG do mundo.
const AJUDA_NA_HORA = 2; // lembrança de quem fala pela crise na primeira resposta da coroa (soma com AJUDA no fim)
const TOM_ACAO: Record<AcaoCrise, number> = { grao: 3, isentar: 3, importar: 2, tropas: 0, soldo: 3, visita: 4, praca: 2 }; // peso do tom (PROPOSTA)

function acaoDe(d: Decree): AcaoCrise | null {
  switch (d.verb) {
    case 'distribuir_grao': return 'grao';
    case 'isentar': return 'isentar';
    case 'importar_grao': return 'importar';
    case 'enviar_tropas': return 'tropas';
    case 'pagar_soldo': return 'soldo';
    case 'agenda': return d.acao === 'visitar' ? 'visita' : d.acao === 'praca' ? 'praca' : null;
    default: return null; // imposto conta para a crise no fim do mês, mas não é resposta que alguém agradeça
  }
}

/** A coroa acabou de agir: se a ação responde a uma crise aberta, quem fala por ela reage (w.reacao). */
export function reagirACrise(w: World, d: Decree) {
  const acao = acaoDe(d);
  if (!acao) return;
  const c = crisesAbertas(w).filter((x) => conta(d, x)).sort((a, b) => b.etapa - a.etapa || a.desde - b.desde)[0];
  if (!c) return;
  const r = rostoDe(c, w);
  const P = r.person ? PEOPLE_DATA[r.person] : undefined;
  const q: QuemReage = P ? { nome: P.name, papel: papelDe(w, P.id), face: P.face, female: P.female, age: P.age, person: P.id } : { nome: r.nome, papel: r.papel, face: r.face };
  const feitas = acoesDesde(w, c, c.desde); // já conta esta
  const primeira = feitas === 1;
  const ignorada = primeira && c.pior >= 1 && w.day - c.desde >= 30; // ficou parada até piorar
  const extra: Parameters<typeof reagir>[4] = { outros: [] };
  let peso = primeira ? TOM_ACAO[acao] : Math.min(1, TOM_ACAO[acao]);
  if (P) {
    const antes = disposition(w, P.id);
    if (primeira && acao !== 'tropas') lembrar(w, P.id, { id: `crise:${c.id}`, label: `Você respondeu ${QUANDO[c.tipo].replace('{p}', PROV_DATA[c.prov].name)}`, weight: AJUDA_NA_HORA });
    const depois = disposition(w, P.id);
    extra.estima = { antes, depois, rotulo: rotuloEstima(depois, P.female) };
    if (ignorada) peso = Math.max(peso, 3); // com o ressentimento de antes, sai surpreso (tomDe)
    if (!primeira && antes <= -6) peso = 0; // ressentido de verdade não se derrete com a segunda ajuda: sai contido
    const links = P.links.filter((l) => w.people[l]);
    if (links.length && depois !== antes) extra.soube = links.map((l) => quem(l));
  }
  const chave = `crise:${c.id}:${feitas}`;
  const linhas = ignorada ? REACAO_CRISE_TARDE : primeira ? REACAO_CRISE[acao] : REACAO_CRISE_DE_NOVO;
  const { fala, gesto } = falaEGesto(naVozDe(textoDe(w, escolha(linhas, chave).replace(/\{p\}/g, PROV_DATA[c.prov].name)), q.female));
  const base = reagir(w, q, peso, chave, extra);
  const tom = ignorada && base.tom !== 'surpreso' ? 'contido' : base.tom; // demorou: só quem estava ressentido sai surpreso
  const ordem = quandoChega(w, (x) => JSON.stringify(x) === JSON.stringify(d));
  const prov = PROV_DATA[c.prov].name;
  if (primeira && !P) extra.outros!.push(`Em ${prov}, vão contar que a coroa respondeu.`);
  w.reacao = { ...base, ...extra, tom, fala, gesto, ...(ordem ? { ordem } : {}), outros: extra.outros!.length ? extra.outros : undefined };
  if (!gesto) delete w.reacao.gesto;
}
