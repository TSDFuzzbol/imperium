// O jeito dos filhos (PROPOSTA, thread "Viver o reino de dentro", 08/12/2026).
// Ideia aprovada pelo Tales em 08/12/2026 ("pode fazer todas"): um herdeiro com personalidade que vai se formando
// com o que vê o soberano fazer. Regras e números abaixo são PROPOSTA.
//
// Cada filho tem quatro eixos, de -10 a +10, que começam em zero:
//   mão     (+ dura      / - branda)
//   lado    (+ povo      / - nobreza)
//   palavra (+ franca    / - astuta)
//   ânimo   (+ ousado    / - cauteloso)
// Tudo que o soberano faz e que a criança pode ver (a partir dos 4 anos) empurra os eixos: `exemplo()`.
// Quem passa mais tardes com a criança é copiado com mais força. Uma criança "do contra", se ficou sem atenção,
// copia ao contrário. O jogador nunca vê número: vê frases no Quarto, ouve a criança perguntar e, quando ela herda,
// a corte reage ao jeito que ela tem.
// Só regras, sem tela. Determinístico: nada aqui sorteia (o temperamento sai do dia em que a criança nasceu).
import { chron, clamp, fact, remember } from '../core';
import type { Decree, Dispatch, SkillId, World } from '../types';
import type { Filho } from './familia';

export const EIXOS = ['mao', 'lado', 'palavra', 'animo'] as const;
export type Eixo = (typeof EIXOS)[number];
export type Jeito = Partial<Record<Eixo, number>>;
export type Temperamento = 'espelho' | 'do-contra' | 'calado';

// ---------- calibração (todas PROPOSTA) ----------
const ANO = 360;
export const IDADE_VE = 4; // antes disso a criança não entende o que vê
export const JEITO_MAX = 10;
export const MARCA = 3; // a partir daqui, o eixo vira uma frase no Quarto
const TARDES_CHEIO = 8; // tardes juntos para a criança copiar com o dobro da força
const ABANDONO_POR_ANO = 1; // tardes por ano de idade abaixo das quais uma criança do contra copia ao contrário
const VISTOS_MAX = 4;
const ESQUECE = 0.97; // por mês, o que não é reforçado vai se apagando (a criança muda com o que vê agora)
export const PERGUNTA_IDADE = 6; // a partir daqui o herdeiro pergunta sobre o que viu
const PERGUNTA_INTERVALO = 75; // dias entre uma pergunta e outra
const PERGUNTA_FRESCO = 45; // só pergunta do que viu há pouco

export const PALAVRAS: Record<Eixo, [string, string]> = {
  mao: ['tem mão dura: acha que medo resolve quase tudo', 'tem coração mole: perdoa até quem não pediu perdão'],
  lado: ['brinca com os filhos dos criados e fala como eles', 'gosta de seda, de títulos e de quem tem sobrenome'],
  palavra: ['diz o que pensa, mesmo quando não devia', 'guarda segredo de tudo e já aprendeu a dizer meia verdade'],
  animo: ['não tem medo de nada, e isso tira o sono da ama', 'pensa três vezes antes de descer uma escada'],
};
const TEMP_TEXTO: Record<Temperamento, string> = {
  espelho: 'copia tudo o que vê você fazer',
  'do-contra': 'faz o contrário do que mandam, sobretudo quando se sente sozinh',
  calado: 'observa muito e demora a mudar',
};

/** O temperamento de nascença: sai do dia em que nasceu, sem sorteio (não mexe no RNG do mundo). */
export function temperamento(f: Filho): Temperamento {
  if (f.temperamento) return f.temperamento;
  const h = (f.nasceu * 7 + f.id.charCodeAt(f.id.length - 1) * 13) % 5;
  return h < 3 ? 'espelho' : h === 3 ? 'do-contra' : 'calado';
}
export const textoTemperamento = (f: Filho) => TEMP_TEXTO[temperamento(f)] + (temperamento(f) === 'do-contra' ? (f.female ? 'a' : 'o') : '');

const idade = (w: World, f: Filho) => Math.floor((w.day - f.nasceu) / ANO);
const vivos = (w: World) => w.familia?.filhos ?? [];

/** Força com que esta criança copia o soberano agora (negativa: copia ao contrário). */
export function forcaDoExemplo(w: World, f: Filho): number {
  const i = idade(w, f);
  if (i < IDADE_VE) return 0;
  const t = temperamento(f);
  const perto = 1 + Math.min(1, f.tardes / TARDES_CHEIO); // de 1 a 2
  if (t === 'do-contra' && f.tardes < i * ABANDONO_POR_ANO) return -0.5;
  return t === 'calado' ? perto * 0.5 : perto;
}

/**
 * O soberano fez algo que as crianças do castelo podem ver. `d` diz para que lado empurra cada eixo
 * (uma ação comum vale 1; uma ação marcante, 2). `texto` é o que a criança viu, na voz dela ("você mandou prender o tio Otaviano").
 * `so` limita a uma criança (o herdeiro que foi junto na comitiva, por exemplo); `peso` multiplica.
 */
export function exemplo(w: World, d: Jeito, texto: string, opts: { so?: string; peso?: number } = {}) {
  for (const f of vivos(w)) {
    if (opts.so && f.id !== opts.so) continue;
    const k = forcaDoExemplo(w, f) * (opts.peso ?? 1);
    if (!k) continue;
    const j = (f.jeito ??= {});
    for (const e of EIXOS) if (d[e]) j[e] = clamp(Math.round(((j[e] ?? 0) + d[e]! * k) * 10) / 10, -JEITO_MAX, JEITO_MAX);
    const eixo = EIXOS.reduce((a, b) => (Math.abs(d[b] ?? 0) > Math.abs(d[a] ?? 0) ? b : a));
    (f.vistos ??= []).push({ dia: w.day, texto, eixo, lado: Math.sign(d[eixo] ?? 0) });
    if (f.vistos.length > VISTOS_MAX) f.vistos.splice(0, f.vistos.length - VISTOS_MAX);
  }
}

/** As marcas do jeito, em palavras, da mais forte para a mais fraca (para o Quarto). */
export function jeitoEmPalavras(f: Filho): string[] {
  const j = f.jeito ?? {};
  return EIXOS.filter((e) => Math.abs(j[e] ?? 0) >= MARCA)
    .sort((a, b) => Math.abs(j[b] ?? 0) - Math.abs(j[a] ?? 0))
    .map((e) => PALAVRAS[e][(j[e] ?? 0) > 0 ? 0 : 1]);
}

/** O eixo mais marcado (ou nenhum). */
export function tracoForte(f: Filho): { eixo: Eixo; lado: 1 | -1 } | null {
  const j = f.jeito ?? {};
  const e = EIXOS.reduce((a, b) => (Math.abs(j[b] ?? 0) > Math.abs(j[a] ?? 0) ? b : a));
  return Math.abs(j[e] ?? 0) >= MARCA ? { eixo: e, lado: (j[e] ?? 0) > 0 ? 1 : -1 } : null;
}

/** Descrição curta para o Quarto: o que a criança é agora, sem número. */
export function retratoDoFilho(w: World, f: Filho): string {
  const i = idade(w, f);
  if (i < IDADE_VE) return i < 1 ? 'Ainda não entende o mundo. Só quer colo.' : 'Pequen' + (f.female ? 'a' : 'o') + ' demais para entender o que você faz. Mas já olha.';
  const p = jeitoEmPalavras(f);
  if (!p.length) return `Ainda não tem jeito definido: ${textoTemperamento(f)}.`;
  return `${p.slice(0, 2).map((x, k) => (k ? x : x.charAt(0).toUpperCase() + x.slice(1))).join('; e ')}.`;
}

// ---------- o herdeiro pergunta ----------
/** O que o herdeiro quer perguntar, se for a hora: o que viu há pouco e ainda não entendeu. */
export function perguntaPendente(w: World): { filho: Filho; visto: NonNullable<Filho['vistos']>[number] } | null {
  const f = vivos(w)[0];
  if (!f || idade(w, f) < PERGUNTA_IDADE) return null;
  if (f.perguntou !== undefined && w.day - f.perguntou < PERGUNTA_INTERVALO) return null;
  const v = [...(f.vistos ?? [])].reverse().find((x) => w.day - x.dia <= PERGUNTA_FRESCO && !x.perguntado);
  return v ? { filho: f, visto: v } : null;
}

/** A resposta do soberano à pergunta muda o jeito: explicar reforça, corrigir puxa de volta, calar ensina segredo. */
export function responderAoFilho(w: World, f: Filho, eixo: Eixo, lado: number, como: 'explicar' | 'corrigir' | 'calar') {
  const j = (f.jeito ??= {});
  const muda = (e: Eixo, x: number) => { j[e] = clamp(Math.round(((j[e] ?? 0) + x) * 10) / 10, -JEITO_MAX, JEITO_MAX); };
  if (como === 'explicar') { muda(eixo, 1.5 * lado); muda('palavra', 0.5); f.tardes += 1; }
  else if (como === 'corrigir') { muda(eixo, -1.5 * lado); muda('palavra', 0.5); }
  else { muda('palavra', -1.5); }
  f.perguntou = w.day;
}

// ---------- quando o herdeiro sobe ao trono ----------
const EFEITO_NA_COROA: Record<Eixo, [{ grupos: (g: string) => boolean; label: string; peso: number; skill: SkillId }, { grupos: (g: string) => boolean; label: string; peso: number; skill: SkillId }]> = {
  mao: [
    { grupos: (g) => g === 'exercito', label: 'O novo soberano não treme', peso: 3, skill: 'mao' },
    { grupos: (g) => g.startsWith('povo:') || g === 'igreja', label: 'O novo soberano tem coração mole', peso: 2, skill: 'remorso' },
  ],
  lado: [
    { grupos: (g) => g.startsWith('povo:'), label: 'O novo soberano cresceu perto da gente', peso: 3, skill: 'encanto' },
    { grupos: (g) => g.startsWith('casa:'), label: 'O novo soberano é um dos nossos', peso: 3, skill: 'peso' },
  ],
  palavra: [
    { grupos: () => true, label: 'O novo soberano fala o que pensa', peso: 1, skill: 'lingua' },
    { grupos: (g) => g === 'liga', label: 'O novo soberano sabe negociar', peso: 2, skill: 'teia' },
  ],
  animo: [
    { grupos: (g) => g === 'exercito', label: 'O novo soberano não tem medo', peso: 2, skill: 'aco' },
    { grupos: (g) => g === 'liga' || g === 'igreja', label: 'O novo soberano não arrisca à toa', peso: 2, skill: 'tinta' },
  ],
};
const DESAGRADA: Partial<Record<Eixo, [(g: string) => boolean, (g: string) => boolean]>> = {
  lado: [(g) => g.startsWith('casa:'), (g) => g.startsWith('povo:')], // quem fica do outro lado desconfia
  mao: [(g) => g.startsWith('povo:'), (g) => g === 'exercito'],
};

/**
 * O herdeiro foi coroado: a corte reage ao jeito que ele tem e a habilidade do traço mais forte sobe um ponto.
 * Retorna o ponto de habilidade extra (para a ficha nova) e a frase para a crônica. Chamado pelo legado.
 */
export function jeitoNaCoroa(w: World, f: Filho, fatoLegado?: string): { skill?: SkillId; frase: string } {
  const forte = tracoForte(f);
  if (!forte) return { frase: `${f.nome} chega ao trono sem jeito definido. A corte vai ter de descobrir quem ${f.female ? 'ela' : 'ele'} é.` };
  const E = EFEITO_NA_COROA[forte.eixo][forte.lado > 0 ? 0 : 1];
  const fa = fact(w, 'herdeiro:jeito', `${f.nome} ${PALAVRAS[forte.eixo][forte.lado > 0 ? 0 : 1]}`, [
    { label: 'Aprendeu vendo o soberano anterior' }, { label: E.label, amount: E.peso }, ...(fatoLegado ? [{ label: 'A sucessão', ref: fatoLegado }] : []),
  ], { source: 'a corte' });
  for (const g of Object.values(w.groups)) {
    if (E.grupos(g.id)) remember(g.memory, { id: 'herdeiro:jeito', label: E.label, weight: E.peso, decay: 0.08, strata: [], fact: fa });
    const contra = DESAGRADA[forte.eixo]?.[forte.lado > 0 ? 0 : 1];
    if (contra?.(g.id)) remember(g.memory, { id: 'herdeiro:jeito', label: 'O novo soberano não é dos nossos', weight: -1, decay: 0.08, strata: [], fact: fa });
  }
  return { skill: E.skill, frase: `${f.nome} ${PALAVRAS[forte.eixo][forte.lado > 0 ? 0 : 1]}. Aprendeu vendo você.` };
}

/** Todo mês: o jeito se apaga um pouco, e a crônica registra, uma vez, quando o traço do herdeiro fica marcado. */
export function jeitoMensal(w: World) {
  for (const c of vivos(w)) if (c.jeito) for (const e of EIXOS) if (c.jeito[e]) c.jeito[e] = Math.round(c.jeito[e]! * ESQUECE * 100) / 100;
  const f = vivos(w)[0];
  if (!f || idade(w, f) < IDADE_VE) return;
  const forte = tracoForte(f);
  if (!forte) return;
  const marca = `${forte.eixo}${forte.lado}`;
  if (f.marcou?.includes(marca)) return;
  (f.marcou ??= []).push(marca);
  const fa = fact(w, `herdeiro:${f.id}`, `${f.nome} ${PALAVRAS[forte.eixo][forte.lado > 0 ? 0 : 1]}`, [{ label: 'O que viu você fazer' }, { label: `Temperamento: ${textoTemperamento(f)}` }], { source: 'a ama' });
  chron(w, { kind: 'reinado', weight: 2, fact: fa, title: `${f.nome} está ficando parecid${f.female ? 'a' : 'o'} com alguém`, text: `A ama veio contar: ${f.nome} ${PALAVRAS[forte.eixo][forte.lado > 0 ? 0 : 1]}. "Aprendeu com quem?", ela perguntou, e não esperou resposta.` });
}


// ---------- o que as crianças veem no dia a dia do castelo ----------
// Decretos e respostas na sala do trono são muitos, então cada um pesa pouco (PROPOSTA).
const PESO_SALA = 0.25, PESO_DECRETO = 0.5;
type Visto = { d: Jeito; texto: string; peso?: number };
const DA_AGENDA: Partial<Record<string, Visto>> = {
  praca: { d: { lado: 1, animo: 1 }, texto: 'quando você foi falar com o povo na praça, sem guarda na frente' },
  investigar: { d: { palavra: -1 }, texto: 'quando você mandou o Pardal espiar alguém da corte' },
  prender: { d: { mao: 2 }, texto: 'quando você mandou prender quem tramava' },
  denunciar: { d: { palavra: 2 }, texto: 'quando você disse diante da corte inteira quem tramava' },
  conversa: { d: { palavra: 0.5 }, texto: 'quando você chamou alguém para conversar a sós' },
  estudar: { d: { animo: -0.5 }, texto: 'quando você passou a noite estudando em vez de dormir' },
  visitar: { d: { lado: 1 }, texto: 'quando você foi ver uma província com os próprios olhos' },
};
/** O exemplo de um decreto ou de uma resposta na sala do trono. Chamado por issue() depois que deu certo. */
export function exemploDoDecreto(w: World, d: Decree, disp?: Dispatch) {
  let v: Visto | undefined;
  if (d.verb === 'agenda') v = DA_AGENDA[d.acao];
  else if (d.verb === 'distribuir_grao') v = { d: { lado: 1, mao: -1 }, texto: 'quando você mandou dar grão a quem tinha fome', peso: PESO_DECRETO };
  else if (d.verb === 'isentar') v = { d: { lado: 1, mao: -1 }, texto: 'quando você perdoou os impostos de uma província', peso: PESO_DECRETO };
  else if (d.verb === 'enviar_tropas') v = { d: { animo: 1 }, texto: 'quando você mandou soldados para longe', peso: PESO_DECRETO };
  else if (d.verb === 'convocar_casa') v = { d: { lado: -1 }, texto: 'quando você chamou os senhores de uma casa ao castelo', peso: PESO_DECRETO };
  else if (d.verb === 'credito_liga') v = { d: { animo: d.accept ? 1 : -1 }, texto: d.accept ? 'quando você pegou dinheiro emprestado da Liga' : 'quando você recusou o dinheiro da Liga', peso: PESO_DECRETO };
  else if (d.verb === 'dispensar') v = { d: { mao: 1, lado: -0.5 }, texto: 'quando você mandou embora quem veio pedir', peso: PESO_SALA * 2 };
  else if (d.verb === 'esperar') v = { d: { animo: -0.5 }, texto: 'quando você pediu paciência a quem veio pedir', peso: PESO_SALA };
  else if (d.verb === 'persuadir' && w.lastCheck?.success) v = { d: { palavra: -1 }, texto: 'quando você convenceu alguém só com palavras', peso: PESO_SALA * 2 };
  else if (disp) {
    const op = disp.options.find((o) => JSON.stringify(o.decree) === JSON.stringify(d));
    const peso = op?.mem?.weight ?? 0;
    const doPovo = (!!disp.prov && !disp.group) || !!disp.group?.startsWith('povo:') || !!disp.petitioner;
    if (peso > 0 && doPovo) v = { d: { lado: 1 }, texto: 'quando você deu razão a gente do povo na sala do trono', peso: PESO_SALA };
    else if (peso > 0 && disp.group?.startsWith('casa:')) v = { d: { lado: -1 }, texto: 'quando você deu razão aos senhores na sala do trono', peso: PESO_SALA };
    else if (peso <= -3) v = { d: { mao: 1 }, texto: 'quando você negou um pedido na sala do trono', peso: PESO_SALA };
  }
  if (v) exemplo(w, v.d, v.texto, { peso: v.peso ?? 1 });
}
