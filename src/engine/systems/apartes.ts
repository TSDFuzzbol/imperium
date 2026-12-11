// "Também na sala" (PROPOSTA de 11/12/2026; pedido do Tales: "pode ja fazer os eventos usarem a memoria da corte").
// Os acontecimentos do baralho (src/data/eventos.ts) chegam com gente de fora, de nome sorteado. Agora a corte assiste:
//   1. quem aparece: a pessoa do elenco que tem algo a ver com o assunto (a província dela, o grupo dela, o ofício dela)
//      e que guarda sentimento forte pelo soberano; a mais tocada e mais forte vence;
//   2. como fala: a frase sai do humor dela (gosta ou guarda mágoa) e o cartão mostra a lembrança que pesa;
//   3. o que lembra depois: a resposta do soberano mexe na estima dela, conforme toque ou não no que ela quer.
// Assim as escolhas antigas pesam nos acontecimentos novos, e os acontecimentos novos viram memória de novo.
// Não sorteia nada (escolha por pontuação e hash), para não mexer no RNG do narrador.
import { APARTES } from '../../data/apartes';
import { APARTES_MAIS } from '../../data/apartes-mais';
import { PEOPLE_DATA } from '../../data/elenco';
import { PROV_DATA } from '../../data/eldoria';
import type { Efeito, Evento, Opcao } from '../../data/eventos';
import { clamp } from '../core';
import { PEOPLE } from '../types';
import type { AparteNaSala, Dispatch, PersonId, ProvId, World } from '../types';
import { disposition, forSovereign, gone, lembrar, quem } from './elenco';

// ---------- calibração (todas PROPOSTA) ----------
const ESTIMA_MIN = 4; // só assiste quem gosta ou guarda mágoa pelo menos isto (Simpático forte / Desconfiado)
const TOQUE_MIN = 2; // o assunto tem que tocar a pessoa pelo menos isto (a província dela já basta)
const PAUSA = 45; // dias até a mesma pessoa assistir de novo
const PESO_MAX = 3; // o quanto a resposta pode mexer na estima de quem assistiu, para cima ou para baixo

/** Todas as respostas possíveis de um acontecimento, inclusive o sinal e os dois lados de um risco. */
function efeitos(e: Evento): Efeito[] {
  const out: Efeito[] = [];
  for (const o of [...e.options, ...(e.sinal?.options ?? [])]) { out.push(o); if (o.risco) out.push(o.risco.sim, o.risco.nao); }
  if (e.golpe) out.push(e.golpe);
  return out;
}
const grupoDe = (g: string, prov: ProvId) => (g === 'casa' ? `casa:${PROV_DATA[prov].house}` : g);

/** O que cada pessoa acompanha além da província e do grupo dela (o ofício). PROPOSTA. */
const OFICIO: Partial<Record<PersonId, (ef: Efeito, e: Evento, prov: ProvId) => boolean>> = {
  ulric: (ef, e) => !!(ef.moral || ef.soldados || ef.rival) || e.face === 'soldado',
  vhalmar: (ef) => !!(ef.soldados || ef.rival),
  isaura: (ef, e) => !!ef.grain || !!ef.estoque?.some(([g]) => g === 'grao') || e.face === 'intendente',
  bento: (ef, e) => !!ef.estoque?.some(([g]) => g === 'grao') || (e.face === 'campones' && !!ef.povo),
  teseu: (_ef, e, prov) => prov === 'altamar' || (e.face === 'mercador' && /porto|navio|mar\b/i.test(e.text)),
  lisandro: (ef) => (ef.gain ?? 0) >= 3000,
  otaviano: (ef) => (ef.cost ?? 0) >= 2000 || (ef.gain ?? 0) >= 2000,
  clemencia: (_ef, e) => e.face === 'clerigo',
  ysolene: (ef) => !!ef.grupos?.some(([g]) => g === 'casa' || g.startsWith('casa:')),
  brasia: (ef) => !!ef.povo, pardal: (ef) => !!ef.povo, rosalva: (ef) => !!ef.povo,
};

/** Quanto o acontecimento toca a vida da pessoa (0 = nada). */
export function toque(id: PersonId, e: Evento, prov: ProvId): number {
  const D = PEOPLE_DATA[id];
  const efs = efeitos(e);
  // quem é o próprio assunto do acontecimento não assiste: está no cartão
  if (efs.some((ef) => ef.pessoa?.[0] === id)) return 0;
  let t = 0;
  if (D.prov === prov) t += 2;
  if (D.group && efs.some((ef) => ef.grupos?.some(([g]) => grupoDe(g, prov) === D.group) || (D.group === `povo:${prov}` && ef.povo))) t += 3;
  if (OFICIO[id] && efs.some((ef) => OFICIO[id]!(ef, e, prov))) t += 2;
  return t;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}
const preso = (w: World, id: PersonId) => !!w.trama && !w.trama.fim && !!w.trama.presos?.includes(id);

/** A lembrança que mais pesa no sentido do que a pessoa sente agora (a gratidão de quem gosta, a mágoa de quem não gosta). */
function lembrancaForte(w: World, id: PersonId, bom: boolean) {
  let best: World['people'][PersonId]['memory'][number] | undefined;
  for (const m of w.people[id].memory) if ((m.weight > 0) === bom && (!best || Math.abs(m.weight) > Math.abs(best.weight))) best = m;
  return best ? { label: best.label, day: best.day, weight: best.weight } : undefined;
}

/** Quem da corte assiste a este acontecimento, e o que diz. Nada, se ninguém tem por que estar lá. Marca a pausa e a frase. */
export function aparteDe(w: World, e: Evento, prov: ProvId, dia: number): AparteNaSala | undefined {
  const n = w.narrador;
  if (!n || !w.people) return undefined;
  const ultimos = (n.apartes ??= {});
  const ditos = (n.apartesDitos ??= []);
  let melhor: { id: PersonId; nota: number; bom: boolean; frase: { gesto: string; fala: string } } | undefined;
  for (const id of PEOPLE) {
    if (!w.people[id] || gone(w, id) || preso(w, id)) continue;
    if (ultimos[id] !== undefined && dia - ultimos[id] < PAUSA) continue;
    const est = disposition(w, id);
    if (Math.abs(est) < ESTIMA_MIN) continue;
    const t = toque(id, e, prov);
    if (t < TOQUE_MIN) continue;
    const bom = est > 0;
    const frases = [...(APARTES[id]?.[bom ? 'boa' : 'ma'] ?? []), ...(APARTES_MAIS[id]?.[bom ? 'boa' : 'ma'] ?? [])]; // 12 por humor (PROPOSTA, 11/12/2026)
    // cada frase aparece uma vez na partida; começa num ponto diferente para cada acontecimento
    const k = hash(`${e.id}:${id}:${w.seed}`) % Math.max(1, frases.length);
    const frase = [...frases.slice(k), ...frases.slice(0, k)].find((f) => !ditos.includes(`${id}:${f.fala}`));
    if (!frase) continue; // já disse tudo o que tinha neste humor: melhor calar do que repetir
    const nota = t * Math.abs(est) + (hash(`${e.id}:${id}`) % 100) / 1000; // empate decidido sem sorteio
    if (!melhor || nota > melhor.nota) melhor = { id, nota, bom, frase };
  }
  if (!melhor) return undefined;
  ultimos[melhor.id] = dia;
  ditos.push(`${melhor.id}:${melhor.frase.fala}`);
  const memo = lembrancaForte(w, melhor.id, melhor.bom);
  return { quem: melhor.id, gesto: forSovereign(w, melhor.frase.gesto), fala: forSovereign(w, melhor.frase.fala), bom: melhor.bom, ...(memo ? { memo } : {}) };
}

/** O quanto uma resposta toca o que a pessoa quer: positivo se ajuda, negativo se atrapalha. */
export function interesse(id: PersonId, ef: Efeito, prov: ProvId): number {
  const D = PEOPLE_DATA[id];
  let x = 0;
  for (const [g, , p] of ef.grupos ?? []) if (grupoDe(g, prov) === D.group) x += p;
  if (ef.povo && (D.rede || D.group === `povo:${prov}`)) x += ef.povo * (D.prov === prov ? 1 : 0.5);
  if (id === 'ulric') x += (ef.moral ?? 0) * 20 + Math.sign(ef.soldados ?? 0) * 2 - (ef.rival ?? 0) * 20;
  if (id === 'vhalmar' && D.prov === prov) x += Math.sign(ef.soldados ?? 0) * 2;
  if (id === 'isaura' || id === 'bento') x += Math.sign(ef.grain ?? 0) * 2 + (ef.estoque ?? []).filter(([g]) => g === 'grao').reduce((a, [, f]) => a + Math.sign(f) * 2, 0);
  if (id === 'otaviano') x += Math.sign(ef.gain ?? 0) * 2 - ((ef.cost ?? 0) >= 2000 ? 2 : 0);
  return x;
}

/** "Comprar o excedente (2.500)" vira "comprar o excedente": a lembrança guarda o que foi feito, não o preço. */
const semPreco = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '').replace(/^./, (c) => c.toLowerCase());

/** Depois da resposta: quem assistia lembra do que viu (estima e Fio). Devolve o peso gravado. */
export function viuAResposta(w: World, d: Dispatch, o: Opcao, res?: Efeito): number {
  const a = d.aparte;
  if (!a || a.viu !== undefined || !w.people?.[a.quem]) return 0;
  const prov = (d.target as ProvId) ?? 'valtheris';
  const x = interesse(a.quem, o, prov) + (res ? interesse(a.quem, res, prov) : 0);
  const peso = clamp(Math.round(x / 2), -PESO_MAX, PESO_MAX);
  a.viu = peso;
  if (!peso) return 0;
  const topico = d.topic?.split(':')[1] ?? 'evento';
  lembrar(w, a.quem, { id: `aparte:${topico}`, label: `Viu a sua resposta a "${d.title}": ${semPreco(o.label)}`, weight: peso }, false);
  return peso;
}

/** Linha da reação na hora: "Ulric Daskar, que assistia, gostou do que viu." */
export function linhaDoAparte(d: Dispatch): string | undefined {
  const a = d.aparte;
  if (!a?.viu) return undefined;
  const q = quem(a.quem).replace(/^./, (c) => c.toUpperCase());
  return `${q}, que assistia, ${a.viu > 0 ? 'gostou do que viu' : 'não gostou do que viu'}.`;
}
