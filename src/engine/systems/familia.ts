// Namoro e casamento (PROPOSTA, 30/11/2026). O Tales pediu "um sistema onde pode namorar, casar, ter filhos".
// Regra dele para os riscos: punição bem dosada. Todo risco tem aviso (chance em % antes), saída e troco.
// Aqui: cortejar (teste da habilidade que a pessoa admira), assumir ou esconder o namoro, pedir em casamento,
// e um cônjuge que precisa de tempo. Filhos vêm no próximo passo.
// Só regras: a agenda chama `cortejar`, `escolherNamoro` e `pedirCasamento`; o mês chama `familiaMensal`.
import { PRETENDENTES, PRET_IDS } from '../../data/pretendentes';
import type { PretId } from '../../data/pretendentes';
import { chron, clamp, fact, remember } from '../core';
import { rand, talkRng } from '../rng';
import { chanceOf, SKILL_DATA, skillOf } from '../skills';
import { SKILLS } from '../types';
import type { CheckResult, GroupId, SkillId, World } from '../types';
import type { CasasDoCasamento, Crescer } from './linhagem';

// ---------- calibração (todas PROPOSTA) ----------
const CORTE_DC = 8;
const CORTE_OK = 8; // afeto quando a tarde dá certo
const CORTE_FALHA = 3; // o troco: mesmo sem brilho, a pessoa viu o esforço
const CONJUGE_TARDE = 10; // afeto de uma tarde com o cônjuge
const CIUME = 10; // afeto que o namorado perde quando o soberano corteja outra pessoa
export const NAMORO_MIN = 40; // afeto para virar namoro
export const CASAR_MIN = 70; // afeto para poder pedir em casamento
const RECUSA_DIAS = 30; // depois de um "ainda não", espera
const RECUSA_AFETO = 5;
export const VAZA = 0.15; // chance por mês de um namoro escondido virar notícia
export const CERIMONIA = 2000; // coroas da cerimônia
const DESGASTE = 3; // afeto que o cônjuge perde por mês sem atenção
export const BRIGA = 30; // abaixo disso, o casal briga (e se resolve com uma tarde)
// Filhos (PROPOSTA, 30/11/2026)
const ANO = 360;
const FILHO_CHANCE = 0.12; // por mês, casados e bem (afeto 50+), sem bebê de menos de um ano
const FILHO_AFETO = 50;
const FILHOS_MAX = 4;
const GESTACAO = 270, ADOCAO = 90; // dias até o bebê chegar
export const PARTO: Record<'casa' | 'corte', { nome: string; custo: number; risco: number }> = {
  casa: { nome: 'A parteira do castelo', custo: 0, risco: 0.12 },
  corte: { nome: 'O médico e a parteira da corte', custo: 1500, risco: 0.04 },
};
const CONVALESCE = 42; // dias de repouso depois de um parto difícil (sem morte: regra do Tales)
const BERCO = 2 * ANO; // até que idade o berço fica no quarto
const NOMES = { f: ['Isolda', 'Aurélia', 'Brites', 'Leonor', 'Teodora', 'Inês', 'Mafalda', 'Clara'], m: ['Teodoro', 'Afonso', 'Bento', 'Henrique', 'Rodrigo', 'Martim', 'Tomás', 'Duarte'] };

export interface Familia {
  afeto: Partial<Record<PretId, number>>;
  namoro?: { id: PretId; segredo: boolean; desde: number };
  conjuge?: { id: PretId; desde: number };
  recusa?: Partial<Record<PretId, number>>; // dia até quando a pessoa não aceita outro pedido
  pendente?: PretId; // o afeto chegou a namoro e falta escolher: assumir ou esconder
  brigados?: boolean;
  filhos?: Filho[];
  espera?: { ate: number; adocao: boolean; parteira?: 'casa' | 'corte'; desde: number };
  nomes?: { filho: string; opcoes: string[] }; // nasceu e falta confirmar o nome
  convalesce?: number; // até que dia o soberano se recupera de um parto difícil
  papos?: Partial<Record<PretId, number>>; // encontros com voz já vistos com cada pretendente (conversas, PROPOSTA)
  paposCasados?: number; // cenas de casados já vistas
  casas?: CasasDoCasamento; // o dote, os pedidos da família, as desfeitas e quem ficou para trás (systems/linhagem.ts)
}
export interface Filho {
  id: string;
  nome: string;
  female: boolean;
  nasceu: number;
  tardes: number; // tardes que o soberano passou com a criança
  ensino: Partial<Record<SkillId, number>>; // o que aprendeu com o soberano
  // O jeito que vai se formando com o que vê o soberano fazer (systems/herdeiro.ts; campos opcionais: saves antigos começam do zero)
  jeito?: Partial<Record<'mao' | 'lado' | 'palavra' | 'animo', number>>;
  temperamento?: 'espelho' | 'do-contra' | 'calado';
  vistos?: { dia: number; texto: string; eixo: 'mao' | 'lado' | 'palavra' | 'animo'; lado: number; perguntado?: boolean }[];
  perguntou?: number; // último dia em que perguntou sobre algo que viu
  marcou?: string[]; // traços já anunciados na crônica
  crescer?: Crescer; // padrinho, preceptor, noivado, tarefa e os marcos já vividos (systems/linhagem.ts)
}

export function familiaDe(w: World): Familia {
  w.familia ??= { afeto: {} };
  return w.familia;
}
export const afetoDe = (w: World, id: PretId) => w.familia?.afeto[id] ?? PRETENDENTES[id].afeto0;
const setAfeto = (w: World, id: PretId, v: number) => { familiaDe(w).afeto[id] = clamp(Math.round(v), 0, 100); };
/** Muda o afeto por uma resposta numa conversa; se cruzar a linha do namoro, pede a escolha (como cortejar). Retorna o texto extra. */
export function mudarAfeto(w: World, id: PretId, delta: number): string {
  const fam = familiaDe(w), antes = afetoDe(w, id);
  setAfeto(w, id, antes + delta);
  if (!fam.conjuge && !fam.namoro && !fam.pendente && antes < NAMORO_MIN && afetoDe(w, id) >= NAMORO_MIN) {
    fam.pendente = id;
    return ' Já não dá para chamar isso de visita. É namoro. Assumir, ou guardar segredo?';
  }
  return '';
}
const ela = (id: PretId) => (PRETENDENTES[id].female ? 'ela' : 'ele');
const a_o = (id: PretId) => (PRETENDENTES[id].female ? 'a' : 'o');
const uma = (w: World, xs: string[]) => xs[Math.floor(rand(talkRng(w)) * xs.length)];
const groupMem = (w: World, g: GroupId, id: string, label: string, weight: number, f?: string) => { if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight, decay: 0.08, strata: [], fact: f }); };
/** Uma palavra para o afeto, para a tela não mostrar número cru. */
export function afetoPalavra(v: number) {
  return v >= 80 ? 'apaixonad' : v >= CASAR_MIN ? 'encantad' : v >= NAMORO_MIN ? 'interessad' : v >= 20 ? 'curios' : 'distante';
}
export const afetoTexto = (w: World, id: PretId) => { const p = afetoPalavra(afetoDe(w, id)); return p === 'distante' ? p : p + a_o(id); };

export function chanceCorte(w: World, id: PretId) { return chanceOf(skillOf(w, PRETENDENTES[id].gosta), 0, CORTE_DC); }
export function chanceCasar(w: World, id: PretId) { return clamp(afetoDe(w, id) / 100, 0.05, 0.95); }

/** Quem pode ser cortejado agora, com uma linha que ajuda a escolher (casado, só o cônjuge). */
export function corteAlvos(w: World) {
  const f = w.familia;
  if (f?.conjuge) {
    const c = f.conjuge.id;
    return [{ id: c, nome: PRETENDENTES[c].name, dica: `${afetoTexto(w, c)}${f.brigados ? ' · vocês brigaram' : ''}` }];
  }
  return PRET_IDS.filter((id) => !w.legado?.fora?.includes(id)).map((id) => { // quem foi do soberano anterior fica de fora
    const P = PRETENDENTES[id];
    const ciume = f?.namoro && f.namoro.id !== id ? ` · ${PRETENDENTES[f.namoro.id].name.split(' ')[0]} vai ter ciúme` : '';
    return { id, nome: P.name, dica: `${P.tipo === 'alianca' ? 'aliança' : 'amor'} · ${P.gostaTexto} · ${SKILL_DATA[P.gosta].name} ${Math.round(chanceCorte(w, id) * 100)}% · ${afetoTexto(w, id)}${ciume}` };
  });
}
export function casarAlvos(w: World) {
  const f = w.familia;
  if (f?.conjuge) return [];
  return PRET_IDS.filter((id) => afetoDe(w, id) >= CASAR_MIN && (f?.recusa?.[id] ?? -1) < w.day)
    .map((id) => ({ id, nome: PRETENDENTES[id].name, dica: `${Math.round(chanceCasar(w, id) * 100)}% de aceitar · cerimônia de ${CERIMONIA.toLocaleString('pt-BR')} coroas` }));
}
export function namoroAlvos(w: World) {
  const p = w.familia?.pendente;
  if (!p) return [];
  return [
    { id: 'assumir', nome: 'Assumir o namoro', dica: `${PRETENDENTES[p].tipo === 'alianca' ? 'a casa' : 'a gente'} de ${PRETENDENTES[p].name.split(' ')[0]} se alegra; a corte inteira vai comentar` },
    { id: 'segredo', nome: 'Manter em segredo', dica: `ninguém fala nada; ${Math.round(VAZA * 100)}% por mês de virar notícia` },
  ];
}

/** Uma tarde cortejando (ou com o cônjuge). Retorna o texto e o teste. */
export function cortejar(w: World, id: PretId): { text: string; check?: CheckResult } {
  const fam = familiaDe(w), P = PRETENDENTES[id], nome = P.name.split(' ')[0];
  if (fam.conjuge?.id === id) {
    setAfeto(w, id, afetoDe(w, id) + CONJUGE_TARDE);
    const fez = fam.brigados;
    fam.brigados = false;
    const f = fact(w, `familia:${id}`, `Uma tarde com ${nome}`, [{ label: 'Tempo junto', amount: CONJUGE_TARDE }], { source: 'você mesmo' });
    const text = fez
      ? `Você chamou ${nome} para andar no jardim, só vocês dois. No começo ninguém falou. No fim, ${ela(id)} segurou sua mão. A briga ficou para trás.`
      : uma(w, [`Uma tarde inteira sem corte, só você e ${nome}. Riram de coisas que ninguém mais entenderia.`, `Você e ${nome} comeram na cozinha, como gente comum. ${ela(id).replace(/^./, (c) => c.toUpperCase())} disse que sentia falta disso.`]);
    chron(w, { kind: 'reinado', weight: 1, fact: f, title: `Uma tarde com ${nome}`, text });
    return { text };
  }
  const chance = chanceCorte(w, id);
  const r = 1 + Math.floor(rand(w.rng) * 6) + 1 + Math.floor(rand(w.rng) * 6);
  const ok = r === 12 || (r !== 2 && r + skillOf(w, P.gosta) >= CORTE_DC);
  const antes = afetoDe(w, id);
  setAfeto(w, id, antes + (ok ? CORTE_OK : CORTE_FALHA));
  let ciume = '';
  if (fam.namoro && fam.namoro.id !== id) {
    const o = fam.namoro.id;
    setAfeto(w, o, afetoDe(w, o) - CIUME);
    ciume = ` ${PRETENDENTES[o].name.split(' ')[0]} soube, e não gostou.`;
  }
  const f = fact(w, `familia:${id}`, `Cortejar ${P.name}: ${ok ? 'deu certo' : 'não brilhou'}`, [
    { label: `${SKILL_DATA[P.gosta].name}: ${skillOf(w, P.gosta)} (${P.gostaTexto})` }, { label: `Chance: ${Math.round(chance * 100)}%` },
    { label: 'Afeto', amount: ok ? CORTE_OK : CORTE_FALHA },
  ], { source: 'você mesmo' });
  let text = ok
    ? uma(w, [`Você passou a tarde com ${P.name}. ${nome} ${P.gostaTexto}, e você acertou em cheio. Na despedida, ${ela(id)} demorou para soltar sua mão.`, `${nome} riu mais do que pretendia. Quando você foi embora, ${ela(id)} ficou na janela.`])
    : uma(w, [`A tarde com ${P.name} foi educada, e só. Mas ${ela(id)} notou que você tentou.`, `Você tropeçou nas palavras com ${nome}. ${ela(id).replace(/^./, (c) => c.toUpperCase())} sorriu de lado: pelo menos não fingiu ser outra pessoa.`]);
  text += ciume;
  if (!fam.namoro && antes < NAMORO_MIN && afetoDe(w, id) >= NAMORO_MIN) {
    fam.pendente = id;
    text += ` Já não dá para chamar isso de visita. É namoro. Assumir, ou guardar segredo?`;
  }
  chron(w, { kind: 'reinado', weight: 1, fact: f, title: `${P.name}`, text });
  return { text, check: { id: `corte:${w.day}`, day: w.day, skill: P.gosta, chance, success: ok, title: `Cortejar ${P.name}`, text } };
}

/** Assumir ou esconder o namoro. */
export function escolherNamoro(w: World, escolha: string): { text: string } {
  const fam = familiaDe(w), id = fam.pendente!, P = PRETENDENTES[id], nome = P.name.split(' ')[0];
  delete fam.pendente;
  fam.namoro = { id, segredo: escolha === 'segredo', desde: w.day };
  if (escolha === 'segredo') return { text: `Ninguém precisa saber, por enquanto. ${nome} concordou, e as cartas passam a ir pela Tia Brásia.` };
  const f = fact(w, `familia:namoro`, `O soberano namora ${P.name}`, [{ label: `${P.role}` }, { label: 'Assumido em público' }], { source: 'você mesmo' });
  groupMem(w, P.grupo, 'namoro', `O soberano namora ${P.name}`, 3, f);
  const text = `Você apareceu com ${nome} na missa de domingo. A corte inteira virou o pescoço. ${P.tipo === 'alianca' ? 'A casa já fala em casamento.' : 'Na cidade, não se fala de outra coisa.'}`;
  chron(w, { kind: 'reinado', weight: 2, fact: f, title: `O soberano e ${P.name}`, text });
  return { text };
}

/** Pedir em casamento. A chance aparece antes; um "ainda não" só esfria. */
export function pedirCasamento(w: World, id: PretId): { text: string } {
  const fam = familiaDe(w), P = PRETENDENTES[id], nome = P.name.split(' ')[0];
  const chance = chanceCasar(w, id), ok = rand(w.rng) < chance;
  if (!ok) {
    (fam.recusa ??= {})[id] = w.day + RECUSA_DIAS;
    setAfeto(w, id, afetoDe(w, id) - RECUSA_AFETO);
    const f = fact(w, `familia:pedido`, `${P.name} pediu tempo`, [{ label: `Chance: ${Math.round(chance * 100)}%` }, { label: `Pode pedir de novo em ${RECUSA_DIAS} dias` }], { source: 'você mesmo' });
    const text = `${nome} ficou em silêncio um tempo e disse: "Ainda não. Não é não, é ainda não." Dá para pedir de novo daqui a um mês.`;
    chron(w, { kind: 'reinado', weight: 1, fact: f, title: `${P.name} pede tempo`, text });
    return { text };
  }
  const pago = w.treasury.coin >= CERIMONIA;
  if (pago) w.treasury.coin -= CERIMONIA;
  fam.conjuge = { id, desde: w.day };
  delete fam.namoro; delete fam.pendente;
  const fatores = [
    { label: `${P.name}, ${P.role.charAt(0).toLowerCase()}${P.role.slice(1)}` },
    { label: pago ? `Cerimônia de ${CERIMONIA.toLocaleString('pt-BR')} coroas` : 'Cerimônia simples: o cofre não tinha para festa' },
    { label: `${P.tipo === 'alianca' ? 'A casa da noiva' : 'O povo de onde veio'} comemora`, amount: pago ? 8 : 5 },
    { label: P.tipo === 'alianca' ? 'As outras casas perderam a chance' : 'As casas acham que coroa casa com coroa', amount: -2 },
  ];
  const f = fact(w, 'familia:casamento', `O soberano casou com ${P.name}`, fatores, { source: 'você mesmo' });
  groupMem(w, P.grupo, 'casamento', `O soberano casou com ${P.name}`, pago ? 8 : 5, f);
  for (const g of Object.values(w.groups)) if (g.id.startsWith('casa:') && g.present && g.id !== P.grupo) groupMem(w, g.id, 'casamento', P.tipo === 'alianca' ? 'O soberano casou com outra casa' : 'O soberano casou com gente de baixo', -2, f);
  if (P.tipo === 'amor' && P.grupo !== 'povo:valtheris') groupMem(w, 'povo:valtheris', 'casamento', 'Um casamento por amor', 3, f);
  const text = `${nome} disse sim antes de você terminar a pergunta. ${pago ? 'A cerimônia encheu a catedral e a praça. Teve pão de graça para a cidade inteira.' : 'O cofre não tinha para festa, e a cerimônia foi pequena, na capela do castelo. Ninguém que estava lá esqueceu.'} ${P.tipo === 'alianca' ? 'A casa agora é família da coroa, e as outras casas fazem as contas.' : 'As casas torcem o nariz. O povo, não.'}`;
  chron(w, { kind: 'reinado', weight: 3, fact: f, title: `O casamento do soberano`, text });
  return { text };
}

/** Todo mês: o cônjuge sente falta se ninguém passa tempo com ele; um namoro escondido pode vazar. */
export function familiaMensal(w: World) {
  const fam = w.familia;
  if (!fam) return;
  talvezFilho(w);
  if (fam.conjuge) {
    const id = fam.conjuge.id, nome = PRETENDENTES[id].name.split(' ')[0];
    setAfeto(w, id, afetoDe(w, id) - DESGASTE);
    if (afetoDe(w, id) < BRIGA && !fam.brigados) {
      fam.brigados = true;
      const f = fact(w, 'familia:briga', `Briga com ${nome}`, [{ label: `Afeto: ${afetoDe(w, id)} (abaixo de ${BRIGA})` }, { label: 'Uma tarde juntos resolve' }], { source: 'você mesmo' });
      groupMem(w, PRETENDENTES[id].grupo, 'briga', 'Dizem que o casal real anda brigado', -1, f);
      chron(w, { kind: 'reinado', weight: 2, fact: f, title: `${nome} bateu a porta`, text: `${nome} disse que divide você com o reino inteiro e não vê você há semanas. Bateu a porta do quarto. Uma tarde juntos resolve.` });
    }
  }
  const n = fam.namoro;
  if (n?.segredo && rand(w.rng) < VAZA) {
    n.segredo = false;
    const P = PRETENDENTES[n.id];
    const f = fact(w, 'familia:namoro', `Vazou: o soberano namora ${P.name}`, [{ label: 'Um criado viu as cartas' }, { label: `Chance por mês: ${Math.round(VAZA * 100)}%` }], { source: 'a cidade' });
    groupMem(w, P.grupo, 'namoro', 'O soberano escondia o namoro', 1, f);
    chron(w, { kind: 'reinado', weight: 2, fact: f, title: 'O segredo vazou', text: `Um criado viu as cartas, e a cidade soube: o soberano namora ${P.name}. Ninguém ficou ofendido, mas todo mundo ficou sabendo.` });
  }
}

// ---------- filhos ----------
const quemCarrega = (w: World): 'soberano' | 'conjuge' | null => {
  const c = w.familia?.conjuge; if (!c) return null;
  const sovF = w.sovereign.title === 'rainha', conF = PRETENDENTES[c.id].female;
  return sovF === conF ? null : sovF ? 'soberano' : 'conjuge';
};
export const idadeDe = (w: World, f: Filho) => Math.floor((w.day - f.nasceu) / ANO);
export function fase(w: World, f: Filho) {
  const i = idadeDe(w, f);
  return i < 3 ? 'bebê' : i < 12 ? (f.female ? 'menina' : 'menino') : i < 16 ? 'jovem' : 'adult' + (f.female ? 'a' : 'o');
}
export const temBebe = (w: World) => !!w.familia?.filhos?.some((f) => w.day - f.nasceu < BERCO);
/** O herdeiro: o filho mais velho (PROPOSTA; a lei da sucessão ainda não existe). */
export const herdeiro = (w: World) => w.familia?.filhos?.[0];
/** Tardes perdidas na semana: o soberano se recupera de um parto difícil. */
export const tardesPerdidas = (w: World) => ((w.familia?.convalesce ?? -1) > w.day ? 1 : 0);
/** O que o soberano ensina numa tarde: a habilidade em que ele é melhor. */
const melhorHabilidade = (w: World): SkillId => [...SKILLS].sort((a, b) => skillOf(w, b) - skillOf(w, a))[0];

export function filhoAlvos(w: World) {
  return (w.familia?.filhos ?? []).map((f) => {
    const i = idadeDe(w, f);
    const ens = Object.entries(f.ensino).sort((a, b) => b[1]! - a[1]!)[0];
    return { id: f.id, nome: f.nome, dica: `${fase(w, f)}${i ? `, ${i} ano${i > 1 ? 's' : ''}` : ''} · ${f.tardes} tarde${f.tardes === 1 ? '' : 's'} com você${ens ? ` · aprende ${SKILL_DATA[ens[0] as SkillId].name}` : ''}` };
  });
}
export function partoAlvos(w: World) {
  const e = w.familia?.espera;
  if (!e || e.adocao || e.parteira) return [];
  return (['casa', 'corte'] as const).map((k) => ({ id: k, nome: PARTO[k].nome, dica: `${PARTO[k].custo ? `${PARTO[k].custo.toLocaleString('pt-BR')} coroas · ` : 'sem custo · '}${Math.round(PARTO[k].risco * 100)}% de parto difícil (nunca mortal)` }));
}
export function nomeAlvos(w: World) {
  const n = w.familia?.nomes;
  return n ? n.opcoes.map((o) => ({ id: o, nome: o, dica: o === n.opcoes[0] ? 'o nome que a família sugeriu' : 'outro nome' })) : [];
}

/** Uma tarde com um filho: tempo junto e o que o soberano ensina. */
export function tardeComFilho(w: World, id: string): { text: string } {
  const f = w.familia!.filhos!.find((x) => x.id === id)!;
  f.tardes += 1;
  const k = melhorHabilidade(w);
  const bebe = idadeDe(w, f) < 3;
  if (!bebe) f.ensino[k] = (f.ensino[k] ?? 0) + 1;
  const fa = fact(w, `filho:${f.id}`, `Uma tarde com ${f.nome}`, [{ label: `${f.tardes} tardes juntos` }, ...(bebe ? [] : [{ label: `Aprende com você: ${SKILL_DATA[k].name}` }])], { source: 'você mesmo' });
  const text = bebe
    ? uma(w, [`${f.nome} dormiu no seu colo a tarde inteira. O reino esperou.`, `Você tentou fazer ${f.nome} rir com caretas. Deu certo na terceira.`])
    : `Você passou a tarde com ${f.nome} e ensinou o que sabe de ${SKILL_DATA[k].name.toLowerCase()}. ${uma(w, ['Aprende rápido.', 'Fez mais perguntas do que você sabia responder.', 'No fim, pediu para voltar amanhã.'])}`;
  chron(w, { kind: 'reinado', weight: 1, fact: fa, title: `Uma tarde com ${f.nome}`, text });
  return { text };
}
export function escolherParteira(w: World, k: 'casa' | 'corte'): { text: string } {
  const e = w.familia!.espera!;
  const pode = w.treasury.coin >= PARTO[k].custo;
  e.parteira = pode ? k : 'casa';
  if (pode) w.treasury.coin -= PARTO[k].custo;
  return { text: pode ? `${PARTO[k].nome} vai cuidar do parto.${k === 'corte' ? ' O cofre pagou, e o risco caiu.' : ''}` : 'O cofre não tinha para o médico da corte. A parteira do castelo cuida do parto.' };
}
export function escolherNome(w: World, nome: string): { text: string } {
  const n = w.familia!.nomes!, f = w.familia!.filhos!.find((x) => x.id === n.filho)!;
  delete w.familia!.nomes;
  const antes = f.nome;
  f.nome = nome;
  return { text: nome === antes ? `${nome}, então. A capela registrou.` : `Não vai ser ${antes}: vai ser ${nome}. A capela registrou.` };
}

/** Todo mês: com o casal bem, pode vir um filho (gravidez ou adoção, anunciada meses antes). */
function talvezFilho(w: World) {
  const fam = w.familia!, c = fam.conjuge;
  if (!c || fam.espera || afetoDe(w, c.id) < FILHO_AFETO || (fam.filhos?.length ?? 0) >= FILHOS_MAX) return;
  if (fam.filhos?.some((f) => w.day - f.nasceu < ANO)) return;
  if (rand(w.rng) >= FILHO_CHANCE) return;
  const quem = quemCarrega(w), adocao = quem === null, nome = PRETENDENTES[c.id].name.split(' ')[0];
  fam.espera = { ate: w.day + (adocao ? ADOCAO : GESTACAO), adocao, desde: w.day };
  const text = adocao
    ? `Você e ${nome} foram ao orfanato da Rua das Velas e saíram decididos: uma criança vai morar no castelo. Os papéis levam uns três meses.`
    : `${quem === 'soberano' ? `${w.sovereign.title === 'rainha' ? 'A rainha' : 'O rei'} está esperando um filho` : `${nome} está esperando um filho`}. O bebê nasce em uns nove meses. Falta escolher quem cuida do parto.`;
  const f = fact(w, 'familia:espera', adocao ? 'Uma criança vem para o castelo' : 'Um bebê a caminho', [{ label: adocao ? 'Adoção: uns 3 meses' : 'Nasce em uns 9 meses' }], { source: 'você mesmo' });
  for (const g of Object.values(w.groups)) if (g.id.startsWith('povo:')) groupMem(w, g.id, 'espera', 'O soberano vai ter um filho', 1, f);
  chron(w, { kind: 'reinado', weight: 3, fact: f, title: adocao ? 'Uma criança para o castelo' : 'Um herdeiro a caminho', text });
}

/** Todo dia: chega a hora do bebê. Parto difícil é anunciado na escolha da parteira e nunca mata (regra do Tales). */
export function familiaDiaria(w: World) {
  const fam = w.familia, e = fam?.espera;
  if (!fam || !e || w.day < e.ate) return;
  delete fam.espera;
  const female = rand(w.rng) < 0.5;
  const lista = female ? NOMES.f : NOMES.m;
  const ini = Math.floor(rand(talkRng(w)) * lista.length);
  const opcoes = [0, 3, 5].map((d) => lista[(ini + d) % lista.length]);
  const filhos = (fam.filhos ??= []);
  const f: Filho = { id: `f${filhos.length + 1}`, nome: opcoes[0], female, nasceu: w.day, tardes: 0, ensino: {} };
  filhos.push(f);
  fam.nomes = { filho: f.id, opcoes };
  const risco = e.adocao ? 0 : PARTO[e.parteira ?? 'casa'].risco;
  const dificil = !e.adocao && rand(w.rng) < risco;
  const quem = quemCarrega(w), c = fam.conjuge ? PRETENDENTES[fam.conjuge.id].name.split(' ')[0] : '';
  if (dificil && quem === 'soberano') fam.convalesce = w.day + CONVALESCE;
  const primeiro = filhos.length === 1;
  const fa = fact(w, `filho:${f.id}`, `${e.adocao ? 'Chegou' : 'Nasceu'} ${f.female ? 'uma menina' : 'um menino'}`, [
    ...(e.adocao ? [{ label: 'Adoção' }] : [{ label: `${PARTO[e.parteira ?? 'casa'].nome}` }, { label: `Chance de parto difícil: ${Math.round(risco * 100)}%${dificil ? ' · foi difícil' : ''}` }]),
    ...(primeiro ? [{ label: 'O primeiro filho: o reino tem herdeiro', amount: 3 }] : []),
  ], { source: 'você mesmo' });
  if (primeiro) for (const g of Object.values(w.groups)) groupMem(w, g.id, 'herdeiro', 'O reino tem herdeiro', g.id.startsWith('povo:') ? 3 : 2, fa);
  const text = `${e.adocao ? `${f.female ? 'A menina' : 'O menino'} chegou ao castelo com uma trouxa de roupa e olhos enormes.` : `${f.female ? 'Nasceu uma menina' : 'Nasceu um menino'}, e chorou alto o bastante para a guarda ouvir.`}${dificil ? (quem === 'soberano' ? ' O parto foi difícil: você vai precisar de repouso, e terá uma tarde a menos por semana durante seis semanas.' : ` O parto foi difícil, e ${c} vai passar semanas de cama. Os dois vão ficar bem.`) : ''} O berço já está no quarto.${primeiro ? ' Eldoria tem herdeiro.' : ''} Falta só confirmar o nome.`;
  chron(w, { kind: 'reinado', weight: 3, fact: fa, title: primeiro ? 'Nasce o herdeiro' : `${e.adocao ? 'Chega' : 'Nasce'} mais um filho`, text });
  w.lastAgenda = { day: w.day, acao: 'nome', text };
}
