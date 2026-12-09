// Fim do reinado e legado (PROPOSTA, 30/11/2026). Ideia CONFIRMADA pelo Tales; regra dele para os riscos: punição
// bem dosada, todo risco com aviso, saída e troco. Aqui: o soberano envelhece, e a morte só chega depois de anos de
// aviso (sinais a partir dos 60, o médico fala aos 68, chance mostrada em % a partir dos 70). Abdicar é escolha do
// jogador. A Crônica julga o reinado com um título, as ambições cumpridas viram lembrança duradoura, e a partida
// continua com quem herda a coroa. Nunca há "fim de jogo" por surpresa.
// Só regras: o mês chama `legadoMensal`; a agenda chama `escolherSucessor` e `abdicar`.
import { jeitoNaCoroa } from './herdeiro';
import { linhagemNaCoroa } from './linhagem';
import { fatorMedico } from './cargos';
import { PRETENDENTES } from '../../data/pretendentes';
import type { PretId } from '../../data/pretendentes';
import { chron, clamp, fact, remember } from '../core';
import { rand } from '../rng';
import { baseSkills, skillOf, SKILL_MAX } from '../skills';
import { PROVS, SKILLS } from '../types';
import type { GroupId, Laco, Oficio, ProvId, SkillId, Sovereign, World } from '../types';
import { fase, idadeDe, type Filho } from './familia';
import { corteViraAPagina, lembrancaDoReinado, type Lembranca } from './lembranca';

// ---------- calibração (todas PROPOSTA) ----------
const ANO = 360;
export const SINAIS_DESDE = 60; // a partir daqui, um sinal por ano na Crônica
export const AVISO = 68; // o médico avisa com todas as letras
export const MORTE_DESDE = 70; // antes disso, ninguém morre de velhice
const MORTE_BASE = 0.08, MORTE_ANO = 0.04, MORTE_MAX = 0.6; // chance por ano: 8% aos 70, +4% a cada ano
export const MAIORIDADE = 16; // abaixo disso, um regente divide o governo
const REGENCIA_TARDES = 1; // tardes que o regente toma por semana enquanto o herdeiro é menor
const ENSINO_POR_PONTO = 3; // tardes de ensino que viram um ponto de habilidade no herdeiro
const LEGADO_POVO = 3, LEGADO_OUTROS = 2; // lembrança de cada ambição cumprida, em cada grupo
const LEGADO_DECAY = 0.01; // quase não se apaga: é legado
const NOMES_POVO = { f: ['Brites', 'Joana', 'Catarina', 'Margarida', 'Luzia', 'Violante'], m: ['Gil', 'Fernão', 'Lourenço', 'Vasco', 'Simão', 'Pero'] };
const OFICIOS: Oficio[] = ['faxineiro', 'cozinheiro', 'cavalarico', 'copista', 'lavadeiro', 'carrasco', 'jardineiro'];
const LACOS: Laco[] = ['riso', 'verdade', 'cuidado', 'salvou'];

export interface Reinado {
  nome: string;
  titulo: 'rei' | 'rainha';
  epiteto: string; // "o Amado", "a Prudente"
  inicio: number;
  fim: number;
  como: 'abdicou' | 'morreu';
  feitos: string[]; // ambições cumpridas
  lembranca?: Lembranca; // a cerimônia de despedida: como será lembrado (systems/lembranca.ts; reinados antigos não têm)
}
export interface Legado {
  reinados: Reinado[];
  inicio?: number; // dia em que começou o reinado atual (o primeiro começa no dia 0)
  sucessor?: string; // 'filho:<id>' | 'conjuge' | 'povo'; sem valor = a ordem normal
  sinal?: number; // última idade em que a Crônica registrou um sinal
  creditadas?: number; // quantas ambições de w.ambition.done já viraram legado
  regencia?: { regente: string; ate: number };
  fora?: PretId[]; // gente que o soberano atual não pode cortejar (o viúvo do pai, por exemplo)
}

export function legadoDe(w: World): Legado {
  w.legado ??= { reinados: [] };
  return w.legado;
}
/** A idade do soberano hoje. */
export function idadeSoberano(w: World) {
  const s = w.sovereign;
  return s.nasceu !== undefined ? Math.floor((w.day - s.nasceu) / ANO) : s.age + Math.floor(w.day / ANO);
}
/** Chance de morrer de velhice neste ano (0 antes dos 70). A tela mostra este número. */
export function chanceMorte(w: World) {
  const i = idadeSoberano(w);
  return i < MORTE_DESDE ? 0 : Math.min(MORTE_MAX, MORTE_BASE + MORTE_ANO * (i - MORTE_DESDE)) * fatorMedico(w); // o médico da corte pesa
}
export const anosDeReinado = (w: World) => Math.floor((w.day - (w.legado?.inicio ?? 0)) / ANO);
export const menor = (w: World) => idadeSoberano(w) < MAIORIDADE;
/** Tardes que a regência toma nesta semana. */
export const tardesDaRegencia = (w: World) => (w.legado?.regencia && w.day < w.legado.regencia.ate ? REGENCIA_TARDES : 0);

const sx = (w: World, f: string, m: string) => (w.sovereign.title === 'rainha' ? f : m);
const oa = (fem: boolean) => (fem ? 'a' : 'o');
const nomeTitulo = (w: World) => `${sx(w, 'Rainha', 'Rei')} ${w.sovereign.name}`;
const doTitulo = (w: World) => `${sx(w, 'da rainha', 'do rei')} ${w.sovereign.name}`;
const feitosDoReinado = (w: World) => (w.ambition?.done ?? []).slice(w.legado?.creditadas ?? 0);
const NOME_AMB: Record<string, string> = { pao: 'Pão em todas as mesas', divida: 'Um cofre sem dívidas', casas: 'As casas em paz', povo: 'O amor do povo', fronteira: 'Uma fronteira segura' };

// Cada nome tem variantes: se um reinado anterior já levou o mesmo, a Crônica escolhe outro (nada se repete igual).
type Nome = (fem: boolean) => string[];
const g = (fem: boolean, m: string, f: string) => (fem ? f : m);
const NOMES: Record<string, Nome> = {
  grande: (f) => [g(f, 'o Grande', 'a Grande'), g(f, 'o Magnífico', 'a Magnífica'), g(f, 'o Glorioso', 'a Gloriosa')],
  pao: (f) => [g(f, 'o que Alimentou Eldoria', 'a que Alimentou Eldoria'), g(f, 'o do Pão', 'a do Pão'), g(f, 'o Celeiro', 'a Celeira')],
  divida: (f) => [g(f, 'o Prudente', 'a Prudente'), g(f, 'o Sensato', 'a Sensata'), g(f, 'o das Contas Limpas', 'a das Contas Limpas')],
  casas: (f) => [g(f, 'o Conciliador', 'a Conciliadora'), g(f, 'o Pacificador', 'a Pacificadora'), g(f, 'o da Mesa Longa', 'a da Mesa Longa')],
  povo: (f) => [g(f, 'o Amado', 'a Amada'), g(f, 'o Querido', 'a Querida'), g(f, 'o do Povo', 'a do Povo')],
  fronteira: (f) => [g(f, 'o Guardião da Fronteira', 'a Guardiã da Fronteira'), g(f, 'o Escudo', 'a Escudeira'), g(f, 'o Vigilante', 'a Vigilante')],
  breve: (f) => [g(f, 'o Breve', 'a Breve'), g(f, 'o de Passagem', 'a de Passagem'), g(f, 'o Fugaz', 'a Fugaz')],
  bom: (f) => [g(f, 'o Bom', 'a Boa'), g(f, 'o Justo', 'a Justa'), g(f, 'o Generoso', 'a Generosa')],
  severo: (f) => [g(f, 'o Severo', 'a Severa'), g(f, 'o Duro', 'a Dura'), g(f, 'o de Ferro', 'a de Ferro')],
  humilde: (f) => [g(f, 'o Humilde', 'a Humilde'), g(f, 'o Paciente', 'a Paciente'), g(f, 'o Calado', 'a Calada')],
};
/** O título que a Crônica dá ao reinado se ele acabar hoje (o Quarto mostra como boato dos corredores). */
export function epiteto(w: World): string {
  const fem = w.sovereign.title === 'rainha';
  const feitos = feitosDoReinado(w);
  let chave: string;
  if (feitos.length >= 3) chave = 'grande';
  else if (feitos.length) chave = NOMES[feitos[feitos.length - 1]] ? feitos[feitos.length - 1] : 'bom';
  else if (anosDeReinado(w) < 3) chave = 'breve';
  else {
    const povo = PROVS.map((p) => w.groups[`povo:${p}`]?.acceptance ?? 0);
    const m = povo.reduce((x, y) => x + y, 0) / povo.length;
    chave = m > 20 ? 'bom' : m < -20 ? 'severo' : 'humilde';
  }
  const usados = new Set((w.legado?.reinados ?? []).map((r) => r.epiteto));
  const xs = NOMES[chave](fem);
  return xs.find((x) => !usados.has(x)) ?? xs[(w.legado?.reinados.length ?? 0) % xs.length];
}

// ---------- quem herda ----------
export interface Opcao { id: string; nome: string; dica: string }
export function sucessores(w: World): Opcao[] {
  const f = w.familia;
  const out: Opcao[] = (f?.filhos ?? []).map((c) => {
    const i = idadeDe(w, c);
    return { id: `filho:${c.id}`, nome: c.nome, dica: `${fase(w, c)}${i ? `, ${i} ano${i > 1 ? 's' : ''}` : ''}${i < MAIORIDADE ? ' · governa com um regente até os 16' : ''}${pontosDoEnsino(c) ? ` · aprendeu com você (${pontosDoEnsino(c)} ponto${pontosDoEnsino(c) > 1 ? 's' : ''})` : ''}` };
  });
  if (f?.conjuge) {
    const P = PRETENDENTES[f.conjuge.id];
    out.push({ id: 'conjuge', nome: P.name, dica: `${P.female ? 'sua esposa' : 'seu marido'} · ${P.tipo === 'alianca' ? `a casa ${P.female ? 'dela' : 'dele'} se alegra` : 'conhece a corte por dentro'}` });
  }
  out.push({ id: 'povo', nome: 'Alguém do povo', dica: 'o conselho escolhe alguém de baixo, como Teodoro fez · o povo gosta, as casas torcem o nariz' });
  return out;
}
const pontosDoEnsino = (c: Filho) => Object.values(c.ensino).reduce((x, y) => x + Math.floor((y ?? 0) / ENSINO_POR_PONTO), 0);
/** Quem recebe a coroa se o reinado acabar agora: o escolhido, ou o primeiro filho, ou o cônjuge, ou alguém do povo. */
export function sucessorAtual(w: World): Opcao {
  const xs = sucessores(w);
  return xs.find((x) => x.id === w.legado?.sucessor) ?? xs[0];
}
export function escolherSucessor(w: World, id: string): { text: string } {
  legadoDe(w).sucessor = id;
  const o = sucessorAtual(w);
  fact(w, 'sucessor', `Quem herda: ${o.nome}`, [{ label: 'Escolha do soberano, registrada pelo escrivão' }], { source: 'você mesmo' });
  return { text: `O escrivão registrou: se o seu reinado acabar, a coroa vai para ${o.id === 'povo' ? 'alguém do povo, escolhido pelo conselho' : o.nome}.` };
}

// ---------- o tempo passa ----------
const SINAIS = [
  'Você acordou com as mãos rígidas, e levou um tempo para fechar o punho. O médico disse que é o frio.',
  'A escada da torre ficou mais comprida este ano. Ninguém comenta, mas a guarda passou a andar mais devagar ao seu lado.',
  'Você chamou um criado pelo nome de outro, morto há anos. Ele respondeu assim mesmo.',
  'Os óculos de leitura do velho Teodoro, achados numa gaveta, servem perfeitamente em você.',
];

/** Todo mês: os sinais da idade (um por ano, a partir dos 60), o fim da regência e, só depois dos 70, a chance de morrer. */
export function legadoMensal(w: World) {
  const L = w.legado;
  if (L?.regencia && w.day >= L.regencia.ate) {
    const f = fact(w, 'regencia', 'Fim da regência', [{ label: `${w.sovereign.name} fez ${MAIORIDADE} anos` }], { source: 'a corte' });
    chron(w, { kind: 'reinado', weight: 2, fact: f, title: 'Maioridade', text: `${w.sovereign.name} fez ${MAIORIDADE} anos. ${L.regencia.regente} devolveu o selo, e as tardes voltam a ser todas ${sx(w, 'da rainha', 'do rei')}.` });
    delete L.regencia;
  }
  const i = idadeSoberano(w);
  if (i >= SINAIS_DESDE && (L?.sinal ?? 0) < i) {
    const lg = legadoDe(w);
    lg.sinal = i;
    const aviso = i >= AVISO;
    const p = Math.round(chanceMorte(w) * 100);
    const f = fact(w, 'idade', `${nomeTitulo(w)} tem ${i} anos`, [
      { label: aviso ? `A partir dos ${MORTE_DESDE}, o corpo pode faltar` : 'Só sinais, por enquanto' },
      ...(p ? [{ label: `Chance de morrer este ano: ${p}%` }] : []),
      { label: `Quem herda hoje: ${sucessorAtual(w).nome}` },
    ], { source: 'o médico da corte' });
    const text = aviso
      ? `O médico da corte pediu para falar a sós. ${p ? `Disse que, na sua idade, há ${p}% de chance de o corpo faltar antes do próximo inverno.` : `Disse que, a partir dos ${MORTE_DESDE}, cada inverno é uma aposta.`} Quem herda hoje é ${sucessorAtual(w).nome}. No Quarto, dá para escolher outra pessoa, ou passar a coroa em vida.`
      : SINAIS[(i - SINAIS_DESDE) % SINAIS.length];
    if (aviso) w.pauseRequest = 'o médico quer falar a sós';
    chron(w, { kind: 'reinado', weight: aviso ? 3 : 1, fact: f, title: aviso ? 'O médico avisa' : `${i} anos`, text });
  }
  const pAno = chanceMorte(w);
  if (pAno > 0 && rand(w.rng) < 1 - Math.pow(1 - pAno, 1 / 12)) sucede(w, 'morreu');
}

/** Passar a coroa em vida. */
export function abdicar(w: World): { text: string } { return { text: sucede(w, 'abdicou') }; }

// ---------- a sucessão ----------
const groupMem = (w: World, g: GroupId, id: string, label: string, weight: number, decay: number, f?: string) => { if (w.groups[g]) remember(w.groups[g].memory, { id, label, weight, decay, strata: [], fact: f }); };
const pick = <T>(w: World, xs: T[]) => xs[Math.floor(rand(w.rng) * xs.length)];
const lookAleatorio = (w: World, fem: boolean): Sovereign['look'] => ({
  skin: Math.floor(rand(w.rng) * 5), hair: Math.floor(rand(w.rng) * 6), hairStyle: Math.floor(rand(w.rng) * (fem ? 4 : 5)),
  beard: fem ? 0 : Math.floor(rand(w.rng) * 3), scar: rand(w.rng) < 0.2, build: Math.floor(rand(w.rng) * 3),
});
const melhor = (w: World): SkillId => [...SKILLS].sort((a, b) => skillOf(w, b) - skillOf(w, a))[0];
const habilidades = (extra: Partial<Record<SkillId, number>>) => Object.fromEntries(SKILLS.map((k) => [k, clamp(1 + (extra[k] ?? 0), 1, SKILL_MAX)])) as Record<SkillId, number>;

/** Fecha o reinado na Crônica, transforma as ambições cumpridas em legado e põe a coroa em quem herda. */
export function sucede(w: World, como: Reinado['como']): string {
  const L = legadoDe(w), velho = w.sovereign, fem = velho.title === 'rainha';
  const o = sucessorAtual(w), ep = epiteto(w), feitos = feitosDoReinado(w), anos = anosDeReinado(w);
  const nomeVelho = `${nomeTitulo(w)}, ${ep}`;
  // a cerimônia de despedida, montada antes de a coroa mudar de mãos (a corte ainda lembra de quem sai)
  const lembranca = lembrancaDoReinado(w, { como, idade: idadeSoberano(w), anos, epiteto: ep, feitos: feitos.map((x) => NOME_AMB[x] ?? x), herdeiro: o.id === 'povo' ? 'quem o conselho escolher' : o.nome, inicio: L.inicio ?? 0 });
  const reinado: Reinado = { nome: velho.name, titulo: velho.title, epiteto: ep, inicio: L.inicio ?? 0, fim: w.day, como, feitos: feitos.map((x) => NOME_AMB[x] ?? x), lembranca };
  L.reinados.push(reinado);
  const fJ = fact(w, 'reinado:fim', `${nomeVelho}`, [
    { label: `${anos} ano${anos === 1 ? '' : 's'} de reinado` },
    { label: como === 'morreu' ? 'Morreu de velhice, depois de anos de aviso' : 'Passou a coroa em vida' },
    ...(feitos.length ? feitos.map((x) => ({ label: `Cumpriu: ${NOME_AMB[x] ?? x}`, amount: LEGADO_OUTROS })) : [{ label: 'Nenhuma ambição cumprida: o título vem do tempo e do povo' }]),
  ], { source: 'a Crônica' });
  // o troco do reinado: cada ambição cumprida fica na memória dos grupos por muito tempo
  for (const x of feitos) for (const g of Object.values(w.groups)) groupMem(w, g.id, `legado:${x}`, `Lembram de ${velho.name}: ${NOME_AMB[x] ?? x}`, g.id.startsWith('povo:') ? LEGADO_POVO : LEGADO_OUTROS, LEGADO_DECAY, fJ);
  L.creditadas = w.ambition?.done?.length ?? 0;
  const julgamento = feitos.length
    ? `Cumpriu ${feitos.length === 1 ? 'uma ambição' : `${feitos.length} ambições`}: ${feitos.map((x) => (NOME_AMB[x] ?? x).toLowerCase()).join(', ')}. Eldoria vai lembrar disso por muito tempo.`
    : anos < 3 ? 'Foi pouco tempo para deixar marca.' : 'Não cumpriu nenhuma das grandes ambições, mas o reino seguiu de pé.';
  chron(w, { kind: 'reinado', weight: 3, fact: fJ, title: como === 'morreu' ? `Morre ${nomeVelho}` : `${nomeTitulo(w)} passa a coroa`, text: `${como === 'morreu' ? `${nomeTitulo(w)} morreu dormindo, aos ${idadeSoberano(w)} anos, como o médico tinha avisado.` : `${nomeTitulo(w)} tirou a coroa diante da corte e a pôs nas mãos de quem herda.`} Reinou ${anos} ano${anos === 1 ? '' : 's'}. A Crônica ${fem ? 'a' : 'o'} chama de ${nomeVelho}. ${julgamento}` });

  // quem herda
  const fam = w.familia, conj = fam?.conjuge;
  const fora: PretId[] = [...(L.fora ?? []), ...(conj ? [conj.id] : []), ...(fam?.namoro ? [fam.namoro.id] : [])];
  let novo: Sovereign, texto: string, regente: string | null = null;
  if (o.id.startsWith('filho:')) {
    const c = fam!.filhos!.find((x) => `filho:${x.id}` === o.id)!;
    const extra: Partial<Record<SkillId, number>> = { tinta: 1, rostos: 1 }; // criad{o,a} no castelo
    for (const [k, v] of Object.entries(c.ensino)) extra[k as SkillId] = (extra[k as SkillId] ?? 0) + Math.floor((v ?? 0) / ENSINO_POR_PONTO);
    const m = melhor(w); extra[m] = (extra[m] ?? 0) + 1; // puxou a quem criou
    const jeito = jeitoNaCoroa(w, c, fJ); // o jeito que formou vendo o soberano anterior (systems/herdeiro.ts)
    const vida = linhagemNaCoroa(w, c, fJ); // padrinho, noivado e tarefa (systems/linhagem.ts)
    if (jeito.skill) extra[jeito.skill] = (extra[jeito.skill] ?? 0) + 1;
    novo = { name: c.nome, title: c.female ? 'rainha' : 'rei', age: idadeDe(w, c), nasceu: c.nasceu, oficio: velho.oficio, origem: 'valtheris', laco: velho.laco, traits: [`Filh${oa(c.female)} de ${velho.name}`],
      look: { ...velho.look, hairStyle: c.female ? velho.look.hairStyle % 4 : velho.look.hairStyle, beard: c.female || idadeDe(w, c) < 18 ? 0 : velho.look.beard, scar: false }, skills: habilidades(extra), brasao: velho.brasao, sucedeu: { de: velho.name, como: 'herdeiro', dia: w.day } };
    if (idadeDe(w, c) < MAIORIDADE) regente = conj && como === 'morreu' ? PRETENDENTES[conj.id].name : como === 'abdicou' ? velho.name : 'Tia Brásia';
    texto = `${c.nome}, ${c.female ? 'a filha' : 'o filho'} que você criou, é ${c.female ? 'a rainha' : 'o rei'} de Eldoria aos ${idadeDe(w, c)} anos.${regente ? ` Até os ${MAIORIDADE}, ${regente} divide o governo e toma uma tarde por semana.` : ''}${pontosDoEnsino(c) ? ` O que aprendeu nas tardes com você veio junto.` : ''} ${jeito.frase}${vida ? ` ${vida}` : ''}`;
    for (const g of Object.values(w.groups)) groupMem(w, g.id, 'sucessao', 'A coroa ficou no sangue', 1, 0.1, fJ);
    w.familia = { afeto: {} };
  } else if (o.id === 'conjuge' && conj) {
    const P = PRETENDENTES[conj.id];
    novo = { name: P.name.split(' ')[0], title: P.female ? 'rainha' : 'rei', age: P.age + Math.floor(w.day / ANO), nasceu: w.day - (P.age + Math.floor(w.day / ANO)) * ANO, oficio: velho.oficio, origem: P.prov, laco: velho.laco, traits: [`${como === 'morreu' ? (P.female ? 'Viúva' : 'Viúvo') : P.female ? 'Esposa' : 'Marido'} de ${velho.name}`],
      look: lookAleatorio(w, P.female), skills: habilidades({ [P.gosta]: 3, rostos: 1, teia: 1 }), brasao: velho.brasao, sucedeu: { de: velho.name, como: 'conjuge', dia: w.day } };
    groupMem(w, P.grupo, 'sucessao', `${P.name} no trono`, 4, 0.1, fJ);
    texto = `${P.name} assume a coroa. ${P.female ? 'Ela' : 'Ele'} conhece a corte por dentro, e ${fam?.filhos?.length ? 'os filhos continuam no castelo' : 'o castelo fica mais silencioso'}.`;
    w.familia = { afeto: {}, ...(fam?.filhos?.length ? { filhos: fam.filhos } : {}) };
  } else {
    const f2 = rand(w.rng) < 0.5, of = pick(w, OFICIOS), lc = pick(w, LACOS), origem = pick(w, [...PROVS]) as ProvId;
    const idade = 24 + Math.floor(rand(w.rng) * 16);
    const extra: Partial<Record<SkillId, number>> = {};
    for (let i = 0; i < 3; i++) { const k = pick(w, [...SKILLS]); extra[k] = (extra[k] ?? 0) + 1; }
    const base = { name: pick(w, f2 ? NOMES_POVO.f : NOMES_POVO.m), title: (f2 ? 'rainha' : 'rei') as Sovereign['title'], age: idade, nasceu: w.day - idade * ANO, oficio: of, origem, laco: lc, traits: ['Escolhid' + oa(f2) + ' pelo conselho'], look: lookAleatorio(w, f2), brasao: velho.brasao, sucedeu: { de: velho.name, como: 'povo' as const, dia: w.day } };
    const b = baseSkills(of, lc);
    novo = { ...base, skills: Object.fromEntries(SKILLS.map((k) => [k, clamp(b[k] + (extra[k] ?? 0), 1, SKILL_MAX)])) as Record<SkillId, number> };
    for (const g of Object.values(w.groups)) groupMem(w, g.id, 'sucessao', g.id.startsWith('povo:') ? 'Outra vez um dos nossos no trono' : g.id.startsWith('casa:') ? 'Outra vez um plebeu no trono' : 'Um soberano escolhido pelo conselho', g.id.startsWith('povo:') ? 2 : g.id.startsWith('casa:') ? -2 : 0, 0.1, fJ);
    texto = `O conselho fez como Teodoro tinha feito: escolheu alguém de baixo. ${novo.name}, de ${novo.origem === 'valtheris' ? 'Valtheris' : 'uma aldeia longe da capital'}, ${f2 ? 'a nova rainha' : 'o novo rei'}, ainda não sabe onde fica cada porta do castelo.`;
    w.familia = { afeto: {} };
  }
  w.sovereign = novo;
  L.inicio = w.day;
  corteViraAPagina(w, velho.name); // a corte não guarda as contas do soberano anterior contra quem herda
  if (w.cenaFora && !w.cenaFora.fim) w.cenaFora.fim = true; // a noite disfarçada ou a estrada eram de quem saiu
  delete L.sucessor;
  delete L.sinal;
  L.fora = fora.filter((x, i, xs) => xs.indexOf(x) === i);
  if (regente) L.regencia = { regente, ate: novo.nasceu! + MAIORIDADE * ANO }; else delete L.regencia;
  // a nova pessoa começa a semana do zero; uma viagem em curso volta para a capital
  delete w.agenda;
  if (w.viagem && !w.viagem.voltou) { w.viagem.voltou = true; w.viagem.pendente = false; w.viagem.ultima = w.day; }
  const fN = fact(w, 'reinado:inicio', `Começa o reinado ${doTitulo(w)}`, [{ label: `Sucede ${velho.name}, ${ep}` }, ...(regente ? [{ label: `Regência de ${regente} até os ${MAIORIDADE}` }] : [])], { source: 'a Crônica' });
  chron(w, { kind: 'reinado', weight: 3, fact: fN, title: `Começa o reinado ${doTitulo(w)}`, text: texto });
  lembranca.herdeiro = { nome: nomeTitulo(w), texto };
  w.pauseRequest = `${nomeVelho}: a despedida`; // a cerimônia abre por cima de tudo, com o tempo parado
  return `${como === 'morreu' ? `${velho.name} morreu.` : `${velho.name} passou a coroa.`} A Crônica ${fem ? 'a' : 'o'} chama de ${nomeVelho}. ${texto}`;
}

