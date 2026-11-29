// Criação do soberano como cena (PROPOSTA, 29/11/2026): o velho Teodoro III chama você ao leito,
// e cada escolha é uma resposta a ele. Depois o espelho (retrato), o estandarte (brasão) e a coroação.
// Só interface: as escolhas viram um Sovereign, e o motor cria o mundo a partir dele.
import { PROV_DATA } from '../data/eldoria';
import { BRASOES, BRASAO_PADRAO, brasaoDe } from '../data/brasoes';
import { OFICIO_TEXT } from '../engine/sim';
import { ATTR_NAMES, baseSkills, FREE_POINTS, SKILL_DATA, SKILL_MAX } from '../engine/skills';
import { PROVS, SKILLS } from '../engine/types';
import type { Laco, Oficio, ProvId, SkillId, Sovereign } from '../engine/types';
import { esc } from './fmt';
import { pixelPortrait } from './pixelPortrait';
import type { Face } from './portrait';
import { BRASAO_IMG } from './brasaoImg';
import imgLeito from '../../assets/cenas/leito.png';
import imgQuarto from '../../assets/salas/quarto.png';
import imgGabinete from '../../assets/salas/gabinete.png';
import imgTrono from '../../assets/salas/trono.png';

export interface Creating { step: number; page: number; s: Sovereign; open?: string }

// ---------------- conteúdo (textos: PROPOSTA) ----------------
export const OFICIOS: { id: Oficio; name: string; efeito: string; forte: string; fraco: string; rede: string; teodoro: string }[] = [
  { id: 'faxineiro', name: 'Faxineiro dos corredores', efeito: 'Lê melhor o humor do povo e das casas.', forte: 'Passar despercebido, conhecer cada porta do castelo', fraco: 'Letras e etiqueta', rede: 'Criados de quarto, porteiros', teodoro: 'Você sabe qual porta range e qual criado escuta atrás dela. Isso vai salvar a sua vida.' },
  { id: 'cozinheiro', name: 'Cozinheiro', efeito: 'Os números de grão e fome chegam sem erro.', forte: 'Comida, preços, venenos, o humor de quem come', fraco: 'Guerra e diplomacia', rede: 'Cozinhas, mercados, fornecedores', teodoro: 'Quem alimenta o castelo sabe quem anda com fome. E quem anda com veneno no bolso.' },
  { id: 'cavalarico', name: 'Cavalariço', efeito: 'As guarnições têm moral um pouco maior.', forte: 'Coragem, cavalos, a confiança dos soldados rasos', fraco: 'Não sabe ler', rede: 'Estábulos, soldados, mensageiros', teodoro: 'Os soldados confiam em quem cuidou dos cavalos deles. Não perca isso quando subir.' },
  { id: 'copista', name: 'Copista da biblioteca', efeito: 'Menos desvio na coleta de impostos.', forte: 'Documentos, números falsos, leis antigas', fraco: 'Corpo e falar em público', rede: 'Escribas e arquivistas', teodoro: 'Você leu o que os meus escrivães esconderam de mim. Continue lendo.' },
  { id: 'lavadeiro', name: 'Lavadeiro', efeito: 'Lê melhor o humor do povo e das casas.', forte: 'Segredos nas roupas: sangue, perfume, quem dormiu onde', fraco: 'O ofício mais desprezado', rede: 'Lavadeiras, costureiras, criadas', teodoro: 'As roupas contam o que as bocas calam. E você lavou as de todos eles.' },
  { id: 'carrasco', name: 'Ajudante do carrasco', efeito: 'O exército respeita; a Ordem da Fé desconfia.', forte: 'Sangue-frio, prisões, intimidação', fraco: 'A Igreja o vê como impuro', rede: 'Carcereiros, guardas, coveiros', teodoro: 'A Ordem vai torcer o nariz. Deixe. Quem já viu a forca de perto não treme no trono.' },
  { id: 'jardineiro', name: 'Jardineiro', efeito: 'Você prevê a colheita sem errar.', forte: 'Plantas, ervas, a colheita de Veyra', fraco: 'Vida na corte', rede: 'Jardineiros e camponeses', teodoro: 'Você sabe quando a colheita vai faltar antes de todos. Fale primeiro, sempre.' },
];
export const LACOS: { id: Laco; name: string; efeito: string; teodoro: string }[] = [
  { id: 'riso', name: 'Eu fazia o senhor rir.', efeito: 'O povo gosta da história. As casas acham você um bobo.', teodoro: 'Ha... ainda faz. Deixe a corte achar que sou um velho tolo que coroou o bobo. Subestimar você vai custar caro a eles.' },
  { id: 'verdade', name: 'Eu nunca menti para o senhor.', efeito: 'Fama de honesto entre os mercadores. Cartas sinceras do rei antigo virão.', teodoro: 'Por isso. Nesta corte, ninguém mais me diz a verdade. Deixei cartas para você. Leia quando eu me for.' },
  { id: 'cuidado', name: 'Eu cuidei do senhor quando ninguém cuidava.', efeito: 'A Ordem da Fé respeita o que você fez.', teodoro: 'Quando eu ardia em febre, os duques mandavam cartas. Você trazia água. A Ordem viu.' },
  { id: 'salvou', name: 'Eu salvei a sua vida.', efeito: 'O exército conta a história. Quem tentou matar Teodoro ainda está na corte.', teodoro: 'E quem tentou me matar ainda está nesta corte. Talvez nesta sala. Cuidado com as costas.' },
];
const ORIGEM_FALA: Record<ProvId, string> = {
  valtheris: 'Nasceu à sombra deste castelo. A capital vai chamar você de filho, e cobrar como filho.',
  altamar: 'Gente do porto. Vão querer tarifas baixas e navios cheios, e vão lembrar de você.',
  veyra: 'Veyra alimenta o reino inteiro. Se ela passar fome, todos passam.',
  dornhelm: 'Mineiros não esquecem quem desceu com eles. Nem quem os esqueceu lá embaixo.',
  caldris: 'Lã, gado e gente teimosa. Caldris vai dizer que a coroa agora é dela.',
  merovan: 'Estradas e mercadores. Eles vão cobrar o favor de terem um dos seus no trono.',
  rhovan: 'A fronteira. Os karsk estão logo ali, e a sua gente sabe disso melhor que a corte.',
  esteren: 'As florestas. Lá ninguém se curva fácil, nem para um rei que nasceu entre eles.',
};
export const TRAIT_PAIRS = [['honesto', 'astuto'], ['manso', 'colérico'], ['crente', 'cético'], ['generoso', 'ambicioso'], ['paciente', 'impulsivo']];
export const NAMES_M = ['Aldo', 'Bento', 'Caio', 'Davi', 'Elias', 'Joaquim', 'Tomé', 'Rui', 'Otávio', 'Gil', 'Lauro', 'Fausto'];
export const NAMES_F = ['Ada', 'Bia', 'Clara', 'Dora', 'Elsa', 'Inês', 'Joana', 'Lia', 'Marta', 'Nina', 'Olga', 'Rosa'];
const SKIN_NAMES = ['clara', 'morena clara', 'morena', 'escura', 'retinta'];
const SKIN_SW = ['#deb08c', '#c99268', '#a86f48', '#7c5034', '#573826'];
const HAIR_NAMES = ['preto', 'castanho escuro', 'castanho', 'loiro escuro', 'loiro', 'ruivo'];
const HAIR_SW = ['#1f1712', '#3f2819', '#6e4325', '#a8763f', '#cdb48a', '#7a3219'];
const CUT_M = ['curto', 'franja', 'médio', 'longo', 'calvo'];
const CUT_F = ['solto', 'trança', 'coque', 'curto'];

/** Os passos. Cada um tem uma cena de fundo e uma ou mais páginas de fala. */
export const STEPS = ['abertura', 'oficio', 'laco', 'origem', 'habilidades', 'espelho', 'brasao', 'coroacao'] as const;
const LAST = STEPS.length - 1;
const SCENE: Record<(typeof STEPS)[number], { img: string; alt: string }> = {
  abertura: { img: imgLeito, alt: 'O quarto de Teodoro III à noite: o rei velho no leito, você ajoelhado ao lado, dois nobres na porta.' },
  oficio: { img: imgLeito, alt: '' }, laco: { img: imgLeito, alt: '' }, origem: { img: imgLeito, alt: '' }, habilidades: { img: imgLeito, alt: '' },
  espelho: { img: imgQuarto, alt: 'O quarto real pela manhã.' },
  brasao: { img: imgGabinete, alt: 'O gabinete do soberano.' },
  coroacao: { img: imgTrono, alt: 'A sala do trono.' },
};

// ---------------- estado auxiliar ----------------
export function newCreating(s: Sovereign): Creating {
  const sv: Sovereign = JSON.parse(JSON.stringify(s));
  if (!sv.brasao) sv.brasao = BRASAO_PADRAO;
  return { step: 0, page: 0, s: sv };
}
function spent(sv: Sovereign) { const b = baseSkills(sv.oficio, sv.laco); return SKILLS.reduce((a, k) => a + (sv.skills![k] - b[k]), 0); }
/** Começa na base do ofício e do laço; se o ofício ou o laço mudou, recomeça mantendo o que cabe. */
export function ensureSkills(sv: Sovereign) {
  const b = baseSkills(sv.oficio, sv.laco);
  const old = sv.skills;
  sv.skills = { ...b };
  if (!old) return;
  let left = FREE_POINTS;
  for (const k of SKILLS) { const extra = Math.max(0, Math.min(old[k] - b[k], left, SKILL_MAX - b[k])); sv.skills[k] += extra; left -= extra; }
}
export function creationFace(c: Creating): Face {
  const s = c.s;
  const crowned = c.step >= 7;
  return { ...s.look, age: s.age, female: s.title === 'rainha', mood: crowned ? 20 : 0, wear: crowned ? 'coroa' : 'nada', mantle: c.step >= 6 ? 'real' : 'simples' };
}
const who = (s: Sovereign) => `${s.title === 'rainha' ? 'Rainha' : 'Rei'} ${s.name}`;

// ---------------- desenho ----------------
let lastKey = '';
function pips(n: number, base: number) {
  return `<span class="cx-pips" aria-hidden="true">${Array.from({ length: SKILL_MAX }, (_, i) => `<i class="${i < base ? 'b' : i < n ? 'on' : ''}"></i>`).join('')}</span>`;
}
function box(o: { who?: string; narr?: string; line?: string; body?: string; foot?: string; tap?: boolean; tall?: boolean }) {
  const inner = `${o.who ? `<span class="cx-who">${o.who}</span>` : ''}
    ${o.narr ? `<p class="cx-narr">${o.narr}</p>` : ''}${o.line ? `<p class="cx-line">“${o.line}”</p>` : ''}
    ${o.body ?? ''}${o.tap ? '<i class="cx-more" aria-hidden="true"></i>' : ''}`;
  const frame = o.tap
    ? `<button class="cx-frame cx-tap" data-a="cxnext" aria-label="Continuar">${inner}</button>`
    : `<div class="cx-frame">${inner}</div>`;
  return `<div class="cx-box ${o.tall ? 'tall' : ''}">${frame}${o.foot ? `<div class="cx-foot">${o.foot}</div>` : ''}</div>`;
}
const backBtn = '<button class="cx-back" data-a="cxback">‹ Voltar</button>';
const okBtn = (label: string, a = 'cxok') => `<button class="cx-pri" data-a="${a}">${label}</button>`;

function optList(items: { id: string; name: string; sub: string; more?: string }[], cur: string, k: string, grid = false) {
  return `<div class="cx-opts ${grid ? 'grid' : ''}" role="radiogroup">${items.map((i) => `<button class="cx-opt ${cur === i.id ? 'on' : ''}" role="radio" aria-checked="${cur === i.id}" data-a="cxpick" data-k="${k}" data-v="${i.id}"><b>${i.name}</b><span>${i.sub}</span>${cur === i.id && i.more ? `<small>${i.more}</small>` : ''}</button>`).join('')}</div>`;
}

function skillsBody(c: Creating) {
  const sv = c.s;
  if (!sv.skills) ensureSkills(sv);
  const b = baseSkills(sv.oficio, sv.laco), sk = sv.skills!;
  const left = FREE_POINTS - spent(sv);
  const groups = (Object.keys(ATTR_NAMES) as (keyof typeof ATTR_NAMES)[]).map((a) => `<section class="cx-attr"><h4>${ATTR_NAMES[a]}</h4>${SKILLS.filter((k) => SKILL_DATA[k].attr === a).map((k) => `
    <div class="cx-sk ${c.open === k ? 'open' : ''}">
      <button class="cx-skn" data-a="cxskinfo" data-v="${k}" aria-expanded="${c.open === k}"><b>${SKILL_DATA[k].name}</b>${pips(sk[k], b[k])}</button>
      <span class="cx-skb"><button data-a="cxskill" data-v="${k}" data-d="-" aria-label="Tirar ponto de ${SKILL_DATA[k].name}" ${sk[k] <= b[k] ? 'disabled' : ''}>−</button><button data-a="cxskill" data-v="${k}" data-d="+" aria-label="Pôr ponto em ${SKILL_DATA[k].name}" ${left <= 0 || sk[k] >= SKILL_MAX ? 'disabled' : ''}>+</button></span>
      ${c.open === k ? `<p class="cx-skd">${SKILL_DATA[k].what} ${SKILL_DATA[k].use}</p>` : ''}
    </div>`).join('')}</section>`).join('');
  return `<p class="cx-left ${left ? '' : 'zero'}"><b>${left}</b> ${left === 1 ? 'ponto livre' : 'pontos livres'} <span>Os pontos escuros vêm do seu passado. Toque num nome para ler.</span></p><div class="cx-skills">${groups}</div>`;
}

function lookBody(c: Creating) {
  const s = c.s;
  const fem = s.title === 'rainha';
  const row = (label: string, inner: string, wide = false) => `<div class="cx-row ${wide ? 'wide' : ''}"><span>${label}</span><div>${inner}</div></div>`;
  const chips = (k: string, names: string[], cur: number) => names.map((nm, i) => `<button class="cx-chip ${cur === i ? 'on' : ''}" aria-pressed="${cur === i}" data-a="cxlook" data-k="${k}" data-v="${i}">${nm}</button>`).join('');
  const sw = (k: string, names: string[], colors: string[], cur: number) => names.map((nm, i) => `<button class="cx-sw ${cur === i ? 'on' : ''}" aria-pressed="${cur === i}" aria-label="${nm}" data-a="cxlook" data-k="${k}" data-v="${i}" style="--sw:${colors[i]}"></button>`).join('');
  return `
    ${row('Soberano', `<button class="cx-chip ${!fem ? 'on' : ''}" aria-pressed="${!fem}" data-a="cxtitle" data-v="rei">Rei</button><button class="cx-chip ${fem ? 'on' : ''}" aria-pressed="${fem}" data-a="cxtitle" data-v="rainha">Rainha</button>`)}
    <div class="cx-row"><label for="cx-name">Nome</label><div><input id="cx-name" data-in="cx-name" value="${esc(s.name)}" maxlength="18" autocomplete="off" spellcheck="false"><button class="cx-chip dice" data-a="cxdice" aria-label="Sortear um nome">Sortear</button></div></div>
    <div class="cx-row"><label for="cx-age">Idade</label><div class="cx-age"><input type="range" id="cx-age" data-in="cx-age" min="20" max="60" value="${s.age}"><b>${s.age} anos</b></div></div>
    ${row('Pele', sw('skin', SKIN_NAMES, SKIN_SW, s.look.skin), true)}
    ${row('Cabelo', sw('hair', HAIR_NAMES, HAIR_SW, s.look.hair), true)}
    ${row('Corte', chips('hairStyle', fem ? CUT_F : CUT_M, fem ? s.look.hairStyle % 4 : s.look.hairStyle))}
    ${fem ? '' : row('Barba', chips('beard', ['sem', 'aparada', 'cheia'], s.look.beard))}
    ${fem ? '' : row('Rosto', chips('build', ['fino', 'médio', 'largo'], s.look.build))}
    ${row('Cicatriz', `<button class="cx-chip ${s.look.scar ? 'on' : ''}" aria-pressed="${s.look.scar}" data-a="cxscar">${s.look.scar ? 'Sim' : 'Não'}</button>`)}
    <h4 class="cx-h">Caráter <small>até três</small></h4>
    <div class="cx-traits">${TRAIT_PAIRS.map((pair) => `<div>${pair.map((t) => `<button class="cx-chip ${s.traits.includes(t) ? 'on' : ''}" aria-pressed="${s.traits.includes(t)}" data-a="cxtrait" data-v="${t}">${t}</button>`).join('<span>ou</span>')}</div>`).join('')}</div>
    <p class="cx-note">Os traços ficam na crônica; ainda não mudam a simulação.</p>`;
}

function brasaoBody(c: Creating) {
  const cur = c.s.brasao ?? BRASAO_PADRAO;
  return `<div class="cx-bras" role="radiogroup">${BRASOES.map((b) => `<button class="cx-br ${cur === b.id ? 'on' : ''}" role="radio" aria-checked="${cur === b.id}" aria-label="${b.nome}" data-a="cxpick" data-k="brasao" data-v="${b.id}"><img src="${BRASAO_IMG[b.id]?.m ?? ''}" alt="" width="66" height="90"></button>`).join('')}</div>`;
}

/** O que fica sobre a cena, acima da caixa: o espelho, o estandarte, a coroação. */
function stage(c: Creating) {
  const s = c.s, st = STEPS[c.step];
  const face = creationFace(c);
  const b = brasaoDe(s.brasao);
  if (st === 'espelho') return `<div class="cx-stage"><div class="cx-mirror">${pixelPortrait(face, 4, 'busto', `Retrato de ${esc(s.name)}`)}</div></div>`;
  if (st === 'brasao') return `<div class="cx-stage"><div class="cx-banner"><img src="${BRASAO_IMG[b.id]?.g ?? ''}" alt="${esc(b.nome)}" width="108" height="150"></div></div>`;
  if (st === 'coroacao') return `<div class="cx-stage crown"><div class="cx-mirror">${pixelPortrait(face, 3, 'busto', `${esc(who(s))} coroado`)}</div><div class="cx-banner sm"><img src="${BRASAO_IMG[b.id]?.g ?? ''}" alt="${esc(b.nome)}" width="72" height="100"></div></div>`;
  return '';
}

function panel(c: Creating): string {
  const s = c.s, st = STEPS[c.step], p = c.page;
  const fem = s.title === 'rainha';
  switch (st) {
    case 'abertura':
      if (p === 0) return box({ who: 'Teodoro III', narr: 'Teodoro III reinou trinta e um anos e não deixou filhos. Esta noite, mandou chamar alguém que ninguém esperava.', line: 'Chegue perto. Eles acham que eu enlouqueci.', tap: true, foot: '<button class="cx-link" data-a="help">Como jogar</button><span></span>' });
      if (p === 1) return box({ who: 'Teodoro III', narr: 'Na porta, os dois nobres trocam um olhar.', line: 'Lá fora, as casas esperam um nome. Amanhã eu digo o seu.', tap: true, foot: backBtn });
      return box({ who: 'Teodoro III', line: 'Mas antes, diga em voz alta quem você era. Quero que eles ouçam.', tap: true, foot: backBtn });
    case 'oficio': {
      const o = OFICIOS.find((x) => x.id === s.oficio)!;
      if (p === 1) return box({ who: 'Teodoro III', line: o.teodoro, tap: true, foot: backBtn });
      return box({ who: 'Quem você era', tall: true, body: optList(OFICIOS.map((x) => ({ id: x.id, name: x.name, sub: x.efeito, more: `Forte: ${x.forte}. Fraco: ${x.fraco}. Sua rede: ${x.rede}.` })), s.oficio, 'oficio'), foot: backBtn + okBtn('Era eu') });
    }
    case 'laco': {
      const l = LACOS.find((x) => x.id === s.laco)!;
      if (p === 1) return box({ who: 'Teodoro III', line: l.teodoro, tap: true, foot: backBtn });
      return box({ who: 'Teodoro III', line: 'A corte pergunta por que você. Conte a eles.', tall: true, body: optList(LACOS.map((x) => ({ id: x.id, name: `“${x.name}”`, sub: x.efeito })), s.laco, 'laco'), foot: backBtn + okBtn('Dizer') });
    }
    case 'origem':
      if (p === 1) return box({ who: 'Teodoro III', narr: PROV_DATA[s.origem].name + '.', line: ORIGEM_FALA[s.origem], tap: true, foot: backBtn });
      return box({ who: 'Teodoro III', line: 'E de onde você veio? O povo de lá vai dizer que você é um dos deles.', tall: true, body: optList(PROVS.map((id) => ({ id, name: PROV_DATA[id].name, sub: PROV_DATA[id].role })), s.origem, 'origem', true), foot: backBtn + okBtn('De lá') });
    case 'habilidades':
      if (p === 1) return box({ narr: 'Teodoro III morreu antes do amanhecer, com a sua mão na dele.', line: `Pela manhã, os sinos de Valtheris tocaram. E os criados trouxeram ${fem ? 'à nova rainha' : 'ao novo rei'} roupas novas e um espelho.`, tap: true, foot: backBtn });
      return box({ who: 'Teodoro III', line: 'Agora me diga o que você sabe fazer. Não minta para um moribundo.', tall: true, body: skillsBody(c), foot: backBtn + okBtn('É isso') });
    case 'espelho':
      return box({ who: 'O espelho', tall: true, body: lookBody(c), foot: backBtn + okBtn('Sou eu') });
    case 'brasao': {
      const b = brasaoDe(s.brasao);
      return box({ who: 'O arauto', line: `Majestade, o reino precisa de um estandarte para seguir.`, body: `<p class="cx-bname"><b>${esc(b.nome)}</b> ${esc(b.tema)}</p>${brasaoBody(c)}`, tall: true, foot: backBtn + okBtn('Este') });
    }
    case 'coroacao': {
      const o = OFICIOS.find((x) => x.id === s.oficio)!;
      return box({ who: 'O arauto', narr: 'Na sala do trono, diante das oito províncias, a Ordem da Fé ergue a coroa.', line: `Salve ${esc(who(s))}, ${fem ? 'filha' : 'filho'} de ${PROV_DATA[s.origem].name}, que até ontem ${OFICIO_TEXT[s.oficio]}!`, body: `<p class="cx-sum">${esc(o.name)} · ${esc(LACOS.find((x) => x.id === s.laco)!.name)}</p>`, foot: backBtn + okBtn(fem ? 'Ser coroada' : 'Ser coroado', 'crstart') });
    }
  }
}

export function renderCreation(c: Creating): string {
  const st = STEPS[c.step];
  const key = `${c.step}:${c.page}`;
  const enter = key !== lastKey;
  lastKey = key;
  const sc = SCENE[st];
  const dim = (st === 'habilidades' && c.page === 1) ? 'night' : '';
  const dots = STEPS.map((_, i) => `<i class="${i === c.step ? 'on' : i < c.step ? 'done' : ''}"></i>`).join('');
  return `<div class="crx ${enter ? 'enter' : ''} st-${st}">
    <div class="cx-scene ${dim}"><img src="${sc.img}" alt="${sc.alt}" width="180" height="320"></div>
    <p class="cx-place">${c.step < 5 ? 'Castelo de Valtheris · 1427' : c.step < 7 ? 'Valtheris · o primeiro dia' : 'Sala do trono'}<span class="cx-dots" aria-label="Passo ${c.step + 1} de ${STEPS.length}">${dots}</span></p>
    ${stage(c)}
    ${panel(c)}
  </div>`;
}

// ---------------- toques ----------------
/** Retorna 'start' quando o jogador aceita a coroa; senão, true se tratou o toque. */
export function creationClick(c: Creating, a: string, el: HTMLElement): 'start' | boolean {
  const v = el.dataset.v ?? '';
  const s = c.s, st = STEPS[c.step];
  const pagesOf: Record<string, number> = { abertura: 3, oficio: 2, laco: 2, origem: 2, habilidades: 2 };
  const next = () => {
    const n = pagesOf[st] ?? 1;
    if (c.page + 1 < n) c.page++;
    else { c.step = Math.min(LAST, c.step + 1); c.page = 0; c.open = undefined; }
    if (STEPS[c.step] === 'habilidades') ensureSkills(s);
  };
  switch (a) {
    case 'cxnext': case 'cxok': next(); return true;
    case 'cxback':
      if (c.page > 0) c.page--;
      else if (c.step > 0) { c.step--; c.page = (pagesOf[STEPS[c.step]] ?? 1) - 1; }
      c.open = undefined;
      return true;
    case 'cxpick': {
      const k = el.dataset.k as 'oficio' | 'laco' | 'origem' | 'brasao';
      (s as unknown as Record<string, string>)[k] = v;
      if (k === 'oficio' || k === 'laco') s.skills = undefined;
      return true;
    }
    case 'cxskinfo': c.open = c.open === v ? undefined : v; return true;
    case 'cxskill': {
      ensureSkills(s);
      const k = v as SkillId, base = baseSkills(s.oficio, s.laco), sk = s.skills!;
      const left = FREE_POINTS - spent(s);
      if (el.dataset.d === '+' && left > 0 && sk[k] < SKILL_MAX) sk[k]++;
      if (el.dataset.d === '-' && sk[k] > base[k]) sk[k]--;
      return true;
    }
    case 'cxtitle': {
      if (s.title === v) return true;
      s.title = v as Sovereign['title'];
      const list = v === 'rainha' ? NAMES_F : NAMES_M;
      if (!list.includes(s.name) && [...NAMES_F, ...NAMES_M].includes(s.name)) s.name = list[Math.floor(Math.random() * list.length)];
      if (v === 'rainha') { s.look.beard = 0; s.look.hairStyle = s.look.hairStyle % 4; }
      return true;
    }
    case 'cxdice': {
      const list = s.title === 'rainha' ? NAMES_F : NAMES_M;
      let n = s.name;
      while (n === s.name) n = list[Math.floor(Math.random() * list.length)];
      s.name = n;
      return true;
    }
    case 'cxlook': (s.look as unknown as Record<string, number>)[el.dataset.k!] = Number(v); return true;
    case 'cxscar': s.look.scar = !s.look.scar; return true;
    case 'cxtrait': {
      const pair = TRAIT_PAIRS.find((p) => p.includes(v))!;
      if (s.traits.includes(v)) s.traits = s.traits.filter((t) => t !== v);
      else { s.traits = s.traits.filter((t) => !pair.includes(t)); if (s.traits.length < 3) s.traits.push(v); }
      return true;
    }
    case 'crstart':
      if (!s.name.trim()) s.name = s.title === 'rainha' ? NAMES_F[0] : NAMES_M[0];
      s.name = s.name.trim();
      ensureSkillsIfMissing(s);
      return 'start';
  }
  return false;
}
function ensureSkillsIfMissing(s: Sovereign) { if (!s.skills) ensureSkills(s); }

/** Digitação e arrasto: não redesenha a tela inteira (no iPhone isso solta o dedo do controle). */
export function creationInput(c: Creating, el: HTMLInputElement): boolean {
  const k = el.dataset.in;
  if (k === 'cx-name') { c.s.name = el.value.replace(/\s+/g, ' ').slice(0, 18); return true; }
  if (k === 'cx-age') {
    c.s.age = Number(el.value);
    const b = el.parentElement?.querySelector('b');
    if (b) b.textContent = `${c.s.age} anos`;
    const m = document.querySelector('.cx-mirror');
    if (m) m.innerHTML = pixelPortrait(creationFace(c), 4, 'busto', `Retrato de ${esc(c.s.name)}`);
    return true;
  }
  return false;
}
