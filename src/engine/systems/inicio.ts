// O começo sorteado de cada partida (PROPOSTA de 03/12/2026; o Tales aprovou "sortear muito mais coisas a cada partida").
// A semente decide, sem mexer no sorteio do mundo (clima, colheita, rival e corte continuam iguais para a mesma semente):
//   1. a força de cada gancho da crise de 1427 (Memória Mestra §10.4: "condições iniciais do mundo, não eventos fixos");
//   2. a situação de três províncias (celeiro cheio, febre, bandidos, veteranos...), cada uma com Fio e lembrança no povo;
//   3. três laços de antes com gente da corte, que já chegam lembrando do soberano;
//   4. quem governa o rival e o temperamento dele (pressão inicial e apetite);
//   5. um pedaço do passado do soberano, que volta meses depois como acontecimento.
// Tudo vira estado de verdade e deixa Fio; a primeira página da Crônica conta o que foi sorteado.
import { GOVERNANTES, LACOS, PASSADOS, SITUACOES, TEMPERAMENTOS, type Situacao, type Temperamento } from '../../data/inicio';
import { HOUSES, PROV_DATA, WAGE } from '../../data/eldoria';
import { RIVAIS, type RivalId } from '../../data/rivais';
import { EVENTO } from '../../data/eventos';
import { chron, clamp, fact, remember } from '../core';
import { rand, seedRng, type RngState } from '../rng';
import { PEOPLE } from '../types';
import type { FactFactor, HouseId, Inicio, PersonId, ProvId, World } from '../types';
import { lembrar, quem } from './elenco';
import { narrador, sortearPessoa } from './eventos';

// ---------- calibração (todas PROPOSTA) ----------
const N_SITUACOES = 3; // províncias com situação própria no começo
const N_LACOS = 3; // gente da corte que lembra do soberano de antes
const LACO_PESO = 7; // quanto pesa o laço de antes na estima
const LEMBRA_DECAY = 0.04; // o povo esquece a situação do começo devagar
const JITTER_GRUPO = 6; // quanto a aceitação inicial de cada grupo varia, para mais ou para menos

const pick = <T>(r: RngState, xs: readonly T[]) => xs[Math.floor(rand(r) * xs.length)];
const entre = (r: RngState, a: number, b: number) => a + (b - a) * rand(r);
const arred = (x: number, passo: number) => Math.round(x / passo) * passo;
function embaralhar<T>(r: RngState, xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(r) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const temperamentoDe = (w: World): Temperamento | undefined => TEMPERAMENTOS.find((t) => t.id === w.inicio?.rival.temperamento);

/** Troca {prov}, {casa}, {rival} e {origem} nos textos do começo. */
export function textoInicio(w: World, s: string, prov?: ProvId) {
  const casa = w.inicio?.passado.casa;
  return s.replace(/\{prov\}/g, prov ? PROV_DATA[prov].name : '')
    .replace(/\{casa\}/g, casa ? HOUSES[casa].name : 'uma casa nobre')
    .replace(/\{rival\}/g, RIVAIS[(w.rival as RivalId) ?? 'karsk'].name)
    .replace(/\{origem\}/g, PROV_DATA[w.sovereign.origem].name);
}

/** Chamado por createWorld, depois do mundo base: sorteia e aplica o começo desta partida. */
export function sortearInicio(w: World) {
  const r = seedRng((w.seed ^ 0x1a17c0de) >>> 0); // fluxo próprio, jogado fora depois
  const ganchos = sortearGanchos(w, r);
  const situacoes = sortearSituacoes(r);
  const lacos = sortearLacos(r);
  const temp = pick(r, TEMPERAMENTOS);
  const nome = `${pick(r, GOVERNANTES)}, ${temp.apelido}`;
  const ps = pick(r, PASSADOS);
  const presentes = (Object.keys(HOUSES) as HouseId[]).filter((h) => HOUSES[h].present);
  const casa = ps.onde === 'casa' ? pick(r, presentes) : undefined;
  const border = RIVAIS[(w.rival as RivalId) ?? 'karsk'].border;
  const provPassado: ProvId = ps.onde === 'origem' ? w.sovereign.origem : ps.onde === 'fronteira' ? border
    : ps.onde === 'merovan' ? 'merovan' : ps.onde === 'casa' ? HOUSES[casa!].prov : 'valtheris';
  const ini: Inicio = { situacoes, lacos, rival: { temperamento: temp.id, nome }, passado: { id: ps.id, prov: provPassado, ...(casa ? { casa } : {}) }, ganchos };
  w.inicio = ini;
  for (const s of situacoes) aplicarSituacao(w, s, r);
  for (const l of lacos) {
    const label = l.bom ? LACOS[l.pessoa].bom : LACOS[l.pessoa].mau;
    lembrar(w, l.pessoa, { id: 'antes', label, weight: l.bom ? LACO_PESO : -LACO_PESO, grave: true }, false);
    const m = w.people[l.pessoa].memory.find((x) => x.id === 'antes');
    if (m) m.day = -1; // da vida de antes: as telas dizem 'antes da coroa'
  }
  // o rival: pressão inicial pelo temperamento de quem governa
  w.karsk.pressure = temp.pressao;
  // o passado volta como acontecimento; a pessoa que traz a notícia é sorteada agora, pelo narrador
  const ev = EVENTO[ps.segue.id];
  if (ev) {
    const [a, b] = ps.segue.dias;
    const dia = a + Math.floor(rand(r) * (b - a + 1));
    const p = sortearPessoa(w, ev);
    narrador(w).fila.push({ id: ev.id, dia, prov: provPassado, nome: p.nome, fem: p.fem, etapa: 'evento',
      motivo: { texto: textoInicio(w, ps.porque, provPassado), tipo: 'passado', bom: true, dia: 0 } });
  }
}

function sortearGanchos(w: World, r: RngState): Inicio['ganchos'] {
  const P = w.provinces;
  // Veyra alerta que a colheita pode vir abaixo do esperado: o inverno seco varia de leve a muito seco
  const chuvaVeyra = Math.round(entre(r, -0.78, -0.35) * 100) / 100;
  P.veyra.rain = chuvaVeyra;
  // Rhovan pede o soldo atrasado: de um a três meses
  const mesesRhovan = 1 + Math.floor(rand(r) * 3);
  const rh = P.rhovan.garrison;
  rh.monthsUnpaid = mesesRhovan; rh.arrears = rh.soldiers * WAGE * mesesRhovan;
  // o tesouro mantém o governo, mas não atende a tudo
  const cofre = arred(entre(r, 48000, 76000), 1000);
  const divida = arred(entre(r, 690000, 870000), 10000);
  w.treasury.coin = cofre; w.treasury.debt = divida;
  // a Liga oferece crédito em troca de privilégios
  const oferta = arred(entre(r, 150000, 250000), 10000);
  const juros = Math.round(entre(r, 0.008, 0.013) * 1000) / 1000;
  if (w.liga.offer) { w.liga.offer.amount = oferta; w.liga.offer.rate = juros; }
  // Altamar pede revisão das tarifas: a raiva dos mercadores varia
  P.altamar.strata.mercadores.humor = Math.round(entre(r, -30, -16));
  // cada grupo recebe a coroação de um jeito um pouco diferente
  for (const g of Object.values(w.groups)) {
    if (g.id.startsWith('povo:')) continue;
    const j = g.id === 'casa:rhovar' ? 4 : JITTER_GRUPO;
    g.acceptance = Math.round(g.acceptance + entre(r, -j, j));
  }
  return { chuvaVeyra, mesesRhovan, cofre, divida, oferta, juros };
}

function sortearSituacoes(r: RngState): Inicio['situacoes'] {
  const out: Inicio['situacoes'] = [];
  const usadas = new Set<ProvId>();
  // pelo menos uma boa e uma ruim; a terceira, qualquer uma
  const tons = embaralhar(r, [true, false, rand(r) < 0.5]);
  for (const bom of tons.slice(0, N_SITUACOES)) {
    const opcoes = SITUACOES.filter((s) => s.bom === bom && !out.some((o) => o.id === s.id) && s.onde.some((p) => !usadas.has(p)));
    if (!opcoes.length) continue;
    const s = pick(r, opcoes);
    const prov = pick(r, s.onde.filter((p) => !usadas.has(p)));
    usadas.add(prov);
    out.push({ id: s.id, prov });
  }
  return out;
}

function sortearLacos(r: RngState): Inicio['lacos'] {
  const gente = embaralhar(r, [...PEOPLE]).slice(0, N_LACOS);
  const tons = embaralhar(r, [true, false, rand(r) < 0.6]);
  return gente.map((pessoa, i) => ({ pessoa: pessoa as PersonId, bom: tons[i] }));
}

/** Aplica a situação de uma província: estado, Fio e lembrança no povo. */
function aplicarSituacao(w: World, ref: Inicio['situacoes'][number], r: RngState) {
  const s = SITUACOES.find((x) => x.id === ref.id) as Situacao;
  const p = w.provinces[ref.prov];
  const pn = PROV_DATA[ref.prov].name;
  const fs: FactFactor[] = [];
  for (const [g, frac] of s.estoque ?? []) {
    const d = p.stock[g] * frac;
    p.stock[g] = Math.max(0, p.stock[g] + d);
    fs.push({ label: `Estoque de ${g === 'grao' ? 'grão' : g === 'la' ? 'lã' : g} em ${pn}`, amount: Math.round(d) });
  }
  if (s.mortos) {
    const c = p.strata.camponeses, m = Math.round(c.pop * s.mortos);
    c.pop -= m; fs.push({ label: `Mortos em ${pn} antes da coroação`, amount: -m });
  }
  if (s.moral) { p.garrison.morale = clamp(p.garrison.morale + s.moral, 0.2, 0.95); fs.push({ label: `Moral da guarnição de ${pn}`, amount: s.moral }); }
  if (s.soldados) { p.garrison.soldiers += s.soldados; fs.push({ label: `Soldados em ${pn}`, amount: s.soldados }); }
  if (s.riqueza) { const [st, frac] = s.riqueza; const d = p.strata[st].wealth * frac; p.strata[st].wealth += d; fs.push({ label: `Riqueza dos ${st} de ${pn}`, amount: Math.round(d) }); }
  if (s.chuva) { p.rain += s.chuva; fs.push({ label: `Chuva do ano em ${pn}`, amount: s.chuva }); }
  const titulo = textoInicio(w, s.titulo, ref.prov);
  const f = fact(w, `inicio:${ref.prov}`, titulo, fs.length ? fs : [{ label: 'Nada mudou nos números, só na memória do povo' }],
    { source: 'relatórios da coroação', text: textoInicio(w, s.cronica, ref.prov) });
  ref.fact = f;
  if (s.humor) remember(p.grievances, { id: `inicio:${s.id}`, label: s.lembra, weight: s.humor, decay: LEMBRA_DECAY, strata: s.estratos ?? ['camponeses'], fact: f });
  if (s.segue) {
    const ev = EVENTO[s.segue.id];
    if (ev) {
      const [a, b] = s.segue.dias;
      const pessoa = sortearPessoa(w, ev);
      narrador(w).fila.push({ id: ev.id, dia: a + Math.floor(rand(r) * (b - a + 1)), prov: ref.prov, nome: pessoa.nome, fem: pessoa.fem, etapa: 'evento',
        motivo: { texto: titulo, tipo: 'inicio', bom: s.bom, dia: 0, fact: f } });
    }
  }
}

/** A primeira página da Crônica: o que este começo tem de próprio (chamado por bootstrap). */
export function cronicaDoInicio(w: World) {
  const ini = w.inicio;
  if (!ini) return;
  for (const s of ini.situacoes) {
    const d = SITUACOES.find((x) => x.id === s.id);
    const kind = d && (d.moral || d.soldados) ? 'guerra' : d?.chuva ? 'clima' : d?.estoque || d?.riqueza ? 'economia' : 'povo';
    if (d) chron(w, { kind, weight: 1, prov: s.prov, fact: s.fact, title: textoInicio(w, d.titulo, s.prov), text: textoInicio(w, d.cronica, s.prov) });
  }
  if (ini.lacos.length) {
    const linhas = ini.lacos.map((l) => `${cap(quem(l.pessoa))} lembra: ${lower(l.bom ? LACOS[l.pessoa].bom : LACOS[l.pessoa].mau)}.`);
    chron(w, { kind: 'reinado', weight: 1, fact: w.factIndex[`pessoa:${ini.lacos[0].pessoa}`], title: 'Gente que conhecia você de antes', text: linhas.join(' ') });
  }
  const ps = PASSADOS.find((p) => p.id === ini.passado.id);
  if (ps) chron(w, { kind: 'reinado', weight: 1, title: 'O que poucos sabem', text: textoInicio(w, ps.cronica, ini.passado.prov) });
}
/** A linha do rival na Crônica, com quem governa. */
export function rivalNaCronica(w: World): string {
  const t = temperamentoDe(w);
  if (!t || !w.inicio) return '';
  return ` ${textoInicio(w, t.texto).replace('{gov}', w.inicio.rival.nome)}`;
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
