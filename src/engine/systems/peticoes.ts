// Petições do povo (PROPOSTA de 29/11/2026). Com 5 lugares por semana, o elenco e os pedidos do mundo
// não enchiam a sala. As petições são casos pequenos de gente comum, com nome e província.
// Sem sorteio do mundo: a escolha vem de um hash da semente e da semana, para não mexer no clima nem em Karsk.
import { NOMES, PETICOES, SOBRENOMES, type Peticao } from '../../data/peticoes';
import { PROV_DATA } from '../../data/eldoria';
import { chron, fact, remember } from '../core';
import { PROVS } from '../types';
import type { GroupId, ProvId, World } from '../types';
import { GESTURES, forSovereign } from './elenco';
import type { Spec } from './mundo';

// ---------- calibração (todas PROPOSTA) ----------
const POVO_DECAY = 0.1; // quanto a lembrança do povo enfraquece por mês
const MESMO_CASO = 21; // dias até o mesmo tipo de caso voltar, em qualquer província (para não repetir)

/** Hash inteiro simples e estável (não usa o RNG do mundo). */
function hash(...xs: number[]) {
  let h = 0x9e3779b9;
  for (const x of xs) {
    h = Math.imul(h ^ (x | 0), 0x85ebca6b);
    h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  }
  return h >>> 0;
}
const fill = (s: string, nome: string, prov: ProvId) => s.replace(/\{nome\}/g, nome).replace(/\{prov\}/g, PROV_DATA[prov].name);

/** As petições que poderiam chegar nesta semana, na ordem (mais do que cabem: as que descansam ficam de fora). */
export function peticaoSpecs(w: World): Spec[] {
  const week = Math.floor(w.day / 7);
  const out: Spec[] = [];
  const used = new Set<string>();
  for (let k = 0; out.length < PETICOES.length && k < PETICOES.length * 4; k++) {
    const p = PETICOES[hash(w.seed, week, k, 1) % PETICOES.length];
    if (used.has(p.id)) continue;
    if (w.dispatches.some((d) => d.topic?.startsWith(`peticao:${p.id}:`) && w.day - d.day < MESMO_CASO)) continue;
    used.add(p.id);
    const prov = PROVS[hash(w.seed, week, k, 2) % PROVS.length];
    const nome = `${NOMES[hash(w.seed, week, k, 3) % NOMES.length]} ${SOBRENOMES[hash(w.seed, week, k, 4) % SOBRENOMES.length]}`;
    out.push(spec(p, prov, nome));
  }
  return out;
}

function spec(p: Peticao, prov: ProvId, nome: string): Spec {
  return {
    severity: 0, topic: `peticao:${p.id}:${prov}`, target: prov, petitioner: nome,
    who: p.who, face: p.face, prov, group: `povo:${prov}` as GroupId, urgent: false,
    title: fill(p.title, nome, prov), text: fill(p.text, nome, prov),
    options: [
      ...p.options.map((o, i) => ({ label: o.label, decree: { verb: 'gesto' as const, dispatch: '', gesture: `peticao:${p.id}:${i}` } })),
      { label: 'Mandar dizer que não pode agora', decree: { verb: 'esperar' as const, dispatch: '' } },
    ],
  };
}

// cada resposta é um gesto: o efeito vem dos dados (src/data/peticoes.ts) e deixa um Fio
for (const p of PETICOES) p.options.forEach((o, i) => {
  GESTURES[`peticao:${p.id}:${i}`] = {
    cost: o.cost ?? 0,
    apply: (w, d) => {
      const prov = d.target as ProvId;
      const nome = d.petitioner ?? 'Alguém';
      const f = fact(w, `peticao:${p.id}:${prov}`, fill(p.title, nome, prov), [
        { label: o.label },
        ...(o.cost ? [{ label: 'Saiu do cofre', amount: -o.cost }] : []),
        { label: `O povo de ${PROV_DATA[prov].name} lembra: ${o.povoLabel.charAt(0).toLowerCase()}${o.povoLabel.slice(1)}`, amount: o.povo },
      ], { source: 'a sala do trono' });
      if (o.gain) w.treasury.coin += o.gain;
      if (o.grain) w.granary = Math.max(0, w.granary + o.grain);
      remember(w.provinces[prov].grievances, { id: `peticao:${p.id}`, label: o.povoLabel, weight: o.povo, decay: POVO_DECAY, strata: ['camponeses', 'artesaos'], fact: f });
      for (const [g, label, weight] of o.groups ?? []) if (w.groups[g]) remember(w.groups[g].memory, { id: `peticao:${p.id}`, label, weight, decay: POVO_DECAY, strata: [], fact: f });
      if (o.chron) chron(w, { kind: 'reinado', weight: 1, fact: f, prov, title: fill(p.title, nome, prov), text: forSovereign(w, fill(o.chron, nome, prov)) });
    },
  };
});
