// Interface: só lê o mundo e emite decretos. Toda regra está no motor (src/engine).
import { quemLeva } from '../engine/systems/execucao';
import { deLinha } from '../data/rivais';
import { GOOD_DATA, HOUSES, PROV_DATA, START_OFFSET, STRATUM_NAMES } from '../data/eldoria';
import { clamp, dateOf, fmtDate, fmtMonth, monthIndex, quando } from '../engine/core';
import { cost, describe, issue, travelDays, target, validate, POSTPONE_DAYS } from '../engine/decrees';
import { bootstrap, OFICIO_TEXT, stepDay } from '../engine/sim';
import { lowerHumor, totalPop } from '../engine/systems/people';
import { groupName, RUNG_NAMES } from '../engine/systems/politics';
import { createWorld } from '../engine/world';
import { migrate } from '../engine/save';
import { markSession, recap, type RecapItem } from '../engine/systems/recap';
import { disposition, memoLine } from '../engine/systems/elenco';
import { porqueTexto, voltas } from '../engine/systems/ecos';
import { porqueDoMotivo } from '../engine/systems/eventos';
import { tituloCarta } from '../engine/systems/carta';
import { antessala, canReceive, WEEK_DAYS, weekDispatches } from '../engine/systems/triagem';
import { ambicaoAtual } from '../engine/systems/ambicoes';
import { placar } from '../engine/systems/conselho';
import { CARGOS, CARGO_DATA, candidatos, cargos, curtoDe, quemDe, estimaDe, faceDe, femDe, idadeDe as idadeGente, nomeCargo, nomeDe, ocupante, papelDe, type CargoId } from '../engine/systems/cargos';
import { VAGO_DESDE } from '../data/cargos';
import { rotuloEstima } from '../engine/systems/reacao';
import { acoesAgora, crisesAbertas, crisesRecentes, nomeCrise, respostas, rostoDe, type Crise } from '../engine/systems/crises';
import { PRETENDENTES, PRET_IDS, type PretId } from '../data/pretendentes';
import { afetoTexto, fase, idadeDe } from '../engine/systems/familia';
import { femNaTrama, nomeNaTrama, pista, suspeitos, tramaAberta, tramaRecente, type Pista } from '../engine/systems/tramas';
import { ARES } from '../data/tramas';
import { anosDeReinado, AVISO, chanceMorte, epiteto, idadeSoberano, MORTE_DESDE, SINAIS_DESDE, sucessorAtual, sucessores } from '../engine/systems/legado';
import { avisoDePausa, novasPendencias, pendencias } from '../engine/systems/pendencias';
import { ACOES, acoesDaLista, ESCOLHAS, investigacoes, naCorte as naCorteAgenda, nomeAcao, textoAcao, viajando, alvos, bloqueio, chancePraca, papoAberto, papoDaSemana, podeAgir, TARDES, tardesLivres, roupa, type AcaoId } from '../engine/systems/agenda';
import { abertura, AFETO_PESO, cenaPorId, falante, maniaDe, textoDe } from '../engine/systems/conversas';
import { CONVERSAS } from '../data/conversas';
import { AMEACA, rivalOf, stageOf } from '../engine/systems/karsk';
import { PEOPLE_DATA } from '../data/elenco';
import { PROVS } from '../engine/types';
import type { CheckResult, ChronEntry, Decree, Dispatch, HouseId, PersonId, ProvId, Sovereign, World } from '../engine/types';
import { esc, fmtAmount, fmtValue, humorWord, hungerWord, n0, n2, pct, UNREST_WORD } from './fmt';
import { LAYERS, mapSvg, paintMap } from './map';
import { linhaFronteira, tropasCard } from './tropas';
import type { Layer } from './map';
import { portrait, roleFace } from './portrait';
import { estima, maniaDeForasteiro, naCorte, oficioDe, oficioNome, texto } from '../engine/systems/forasteiros';
import { tutorialHtml } from './tutorial';
import { creationClick, creationInput, newCreating, renderCreation } from './creation';
import type { Creating } from './creation';
import { cena, cenaDeFora } from './salas';
import { casaDoConjuge, linhagemDoFilho } from '../engine/systems/linhagem';
import { cenaAberta, herdeiroQuePodeIr } from '../engine/systems/cenas';
import { retratoDoFilho } from '../engine/systems/herdeiro';
import { pixelPortrait } from './pixelPortrait';
import { despedidaHtml, livroDosReinados, PAGINAS } from './despedida';
import { reacaoHtml, ROSTO_DO_TOM, rostosAntesDepois } from './reacao';
import type { Reacao } from '../engine/systems/reacao';
import { icone } from './icones';
import { deOndeVem, ondeEsta, tardeExtra, type SalaCastelo } from '../engine/systems/castelo';
import { MAQUETE } from './castelo-mapa';
import { castelo, salaNoPonto } from './castelo';
import { acordar, ligarSom, somLigado, tocar, vibrar } from './som';
import { falaDoToque, TOQUES } from './toques';
import type { Sala } from './salas';
import { brasaoId } from './salas';
import { escudo } from './escudos';
import { ATTR_NAMES, dispatchChecks, SKILL_DATA, SKILL_MAX, skillOf } from '../engine/skills';
import { SKILLS } from '../engine/types';
import type { Face } from './portrait';

type View = 'castelo' | 'salao' | 'reino' | 'cronica' | 'mesa' | 'tesouro' | 'quarto';
interface Draft { verb: Decree['verb']; prov: ProvId | 'reino'; rate: number; months: number; qty: number; share: number; from: ProvId; to: ProvId; amount: number; house: HouseId; accept: boolean; text: string }

const S = {
  w: null as World | null,
  view: 'castelo' as View,
  speed: 0,
  layer: 'humor' as Layer,
  prov: null as ProvId | null,
  fios: [] as string[],
  draft: null as Draft | null,
  autoPause: true,
  toast: '',
  creating: null as null | Creating,
  importing: false,
  apagando: false, // confirmação de apagar o salvamento
  abdicando: false, // confirmação de passar a coroa
  desp: null as null | { i: number; pag: number; reler: boolean }, // a despedida de um reinado (aberta sozinha quando ele acaba, ou relida no livro)
  skOpen: false,
  lastMonth: -1,
  recap: [] as RecapItem[], // "Enquanto você estava fora", mostrado ao abrir
  agenda: null as AcaoId | null, // ação da agenda aberta, esperando o alvo
  crise: null as string | null, // crise aberta no Salão (as outras ficam em uma linha)
  criseTodas: false,
  papo: false, // a folha da conversa a sós aberta
  cargo: null as CargoId | null, // a folha de um cargo aberta (quem ocupa, quem pode ocupar)
  escolhido: null as string | null, // candidato tocado, esperando confirmar
  suspeito: null as string | null, // suspeito aberto no cartão da trama
  aud: null as string | null, // audiência aberta cara a cara, no palco da sala do trono
  sala: null as SalaCastelo | null, // sala tocada na maquete do castelo
  ouviu: null as SalaCastelo | null, // sala de cuja porta o soberano já ouviu hoje
  ouviuDia: -1,
};

// ---------------- salvamento ----------------
const DB = 'imperium', STORE = 'saves';
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
}
async function save() {
  if (!S.w) return;
  try {
    const db = await idb();
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(JSON.stringify(S.w), 'atual');
  } catch { /* sem armazenamento: o jogo continua */ }
}
/** Apaga a partida guardada neste aparelho. */
async function wipe() {
  try {
    const db = await idb();
    await new Promise<void>((res) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete('atual'); tx.oncomplete = () => res(); tx.onerror = () => res(); });
  } catch { /* sem armazenamento: nada a apagar */ }
}
async function load(): Promise<World | null> {
  try {
    const db = await idb();
    return await new Promise((res) => {
      const r = db.transaction(STORE).objectStore(STORE).get('atual');
      r.onsuccess = () => { try { res(r.result ? JSON.parse(r.result) : null); } catch { res(null); } };
      r.onerror = () => res(null);
    });
  } catch { return null; }
}

// ---------------- relógio ----------------
// Milissegundos por dia em cada velocidade (PROPOSTA; mais lento a pedido do Tales em 30/11/2026, antes 700/220/60).
const SPEEDS = [0, 2500, 900, 250];
let timer: number | undefined;
function setSpeed(s: number) {
  S.speed = s;
  if (timer) clearInterval(timer);
  timer = undefined;
  if (s > 0) timer = window.setInterval(tick, SPEEDS[s]);
  renderHeader();
}
function tick() {
  const w = S.w;
  if (!w) return;
  w.pauseRequest = null;
  const antes = new Set(pendencias(w).map((p) => p.chave)); // o que já esperava o soberano antes deste dia
  const semana0 = w.week.index;
  const cycled = stepDay(w);
  if (cycled && cartaAberta(w)) w.pauseRequest = w.pauseRequest ?? 'Carta do escrivão'; // a carta do mês sempre para o tempo
  // tudo que chegou pedindo resposta para o tempo (Tales, 11/12/2026: "pra não perder nada")
  const novas = novasPendencias(antes, pendencias(w));
  // o palácio soa: tambor quando chega uma crise, sino quando a semana abre as portas da sala do trono
  if (novas.some((n) => n.chave.startsWith('crise:'))) tocar('tambor');
  else if (w.week.index !== semana0 && weekDispatches(w).length) tocar('sino');
  else if (cycled) tocar('pagina');
  if ((w.pauseRequest || novas.length) && (S.autoPause || cartaAberta(w) || !!cenaAberta(w) || !!despAberta(w))) {
    // a carta, as cenas e a despedida abrem por cima e já dizem o que são: o aviso de pausa só cobriria o texto
    if (!cartaAberta(w) && !cenaAberta(w) && !despAberta(w)) { S.toast = `Pausado: ${avisoDePausa(novas, w.pauseRequest)}`; closeReacao(); } // a reação antiga sai: o aviso novo fica no mesmo lugar
    setSpeed(0);
  }
  if (cycled) save();
  if (cycled || S.speed < 3 || w.day % 6 === 0 || S.speed === 0) render();
  else renderHeader();
}

// ---------------- auxiliares ----------------
const $ = (id: string) => document.getElementById(id)!;
function sovFace(w: World): Face {
  const s = w.sovereign;
  return { ...s.look, age: idadeSoberano(w), female: s.title === 'rainha', mood: lowerHumor(w.provinces.valtheris), wear: 'coroa', mantle: 'real' };
}
function title(w: World) { return `${w.sovereign.title === 'rainha' ? 'Rainha' : 'Rei'} ${w.sovereign.name}`; }
function thread(id: string | undefined, label = 'por quê?') {
  return id ? `<button class="why" data-a="fios" data-v="${id}" aria-label="Ver os fios">${label}</button>` : '';
}
const RUNG_CLASS = ['r0', 'r1', 'r2', 'r3', 'r4', 'r5'];

// ---------------- cabeçalho ----------------
// O número das coroas rola até o valor novo quando o soberano paga ou recebe (PROPOSTA, 12/12/2026).
let moedaVista: number | null = null;
let rolo: { de: number; para: number; t0: number } | null = null;
let diaVisto = -1;
function girarMoedas() {
  if (!rolo) return;
  const k = Math.min(1, (performance.now() - rolo.t0) / 750);
  const v = rolo.de + (rolo.para - rolo.de) * (1 - Math.pow(1 - k, 3));
  const el = document.querySelector('#hdr .moeda-n');
  if (el) el.textContent = n0(Math.round(v));
  if (k < 1) requestAnimationFrame(girarMoedas);
  else { rolo = null; document.querySelector('#hdr .cai, #hdr .sobe')?.classList.remove('cai', 'sobe'); }
}
function renderHeader() {
  const w = S.w;
  const h = $('hdr');
  if (!w) { h.innerHTML = ''; return; }
  const coin = w.treasury.coin;
  if (moedaVista !== null && Math.abs(coin - moedaVista) >= 1) {
    if (S.speed === 0 && !rolo) { rolo = { de: moedaVista, para: coin, t0: performance.now() }; tocar('moedas'); requestAnimationFrame(girarMoedas); }
    else if (rolo) rolo.para = coin;
  }
  moedaVista = coin;
  const virou = diaVisto >= 0 && diaVisto !== w.day;
  diaVisto = w.day;
  const d = dateOf(w.day);
  const reign = w.day - (w.legado?.inicio ?? 0) + 1; // o dia do reinado atual, não da partida
  h.innerHTML = `
    <button class="hdr-who" data-a="view" data-v="quarto">${pixelPortrait(sovFace(w), 1.5, 'cabeca', esc(title(w)))}<span><b>${esc(title(w))}</b><small>dia ${reign} do reinado</small></span></button>
    <div class="hdr-date"><span class="dd${virou ? ' vira' : ''}">${d.dom}</span><span class="mm">${fmtMonth(w.day).replace(/ de (\d+)$/, '<small>$1</small>')}</span><button class="help-b" data-a="help" aria-label="Como jogar">?</button></div>
    <div class="speed" role="group" aria-label="Velocidade">
      ${['❚❚', '▶', '▶▶', '▶▶▶'].map((t, i) => `<button class="${S.speed === i ? 'on' : ''}" data-a="speed" data-v="${i}" aria-label="${['Pausar', 'Normal', 'Rápido', 'Muito rápido'][i]}">${t}</button>`).join('')}
    </div>
    <div class="hdr-res">
      <button data-a="fios" data-v="${w.factIndex.tesouro}"${rolo ? ` class="${rolo.para < rolo.de ? 'cai' : 'sobe'}"` : ''}><i class="ico coin"></i><span class="moeda-n">${n0(rolo ? rolo.de : w.treasury.coin)}</span><small>coroas</small></button>
      <button data-a="fios" data-v="${w.factIndex.divida}"><i class="ico debt"></i>${n0(w.treasury.debt)}<small>dívida</small></button>
      <span><i class="ico grain"></i>${n0(w.granary)}<small>celeiro</small></span>
    </div>`;
}

// ---------------- Salão ----------------
/** Rosto, nome e lembrança de quem pede, quando é alguém do elenco. */
function speaker(w: World, d: Dispatch, mood: number) {
  if (!d.person || !w.people?.[d.person]) return { face: d.female === undefined ? roleFace(d.who, d.face, mood) : { ...roleFace(d.who, d.face, mood), female: d.female, ...(d.female ? { beard: 0 } : {}) }, head: `<small>${esc(d.who)}${d.prov ? ` · ${PROV_DATA[d.prov].name}` : ''}</small>`, memo: '' };
  const P = PEOPLE_DATA[d.person];
  const disp = disposition(w, d.person);
  const face: Face = { ...roleFace(P.name, P.face, clamp(mood + disp * 4, -100, 100)), female: P.female, age: P.age };
  const m = d.memo ?? memoLine(w, d.person); // a lembrança com que a pessoa chegou, para combinar com a fala
  const mania = w.people[d.person].met === 0 && !d.letter ? `<p class="mania">${esc(maniaDe(w, d.person))}</p>` : '';
  const memo = mania + (m ? `<p class="lembra ${m.weight >= 0 ? 'boa' : 'ma'}"><b>Lembra:</b> ${esc(lowerFirst(m.label))} <small>(${esc(quando(m.day))})</small></p>` : '');
  const head = `<button class="quem" data-a="fios" data-v="${w.factIndex[`pessoa:${d.person}`] ?? ''}" ${w.factIndex[`pessoa:${d.person}`] ? '' : 'disabled'}><b>${esc(P.name)}</b>${P.short.includes(P.name) ? '' : `, ${esc(P.short)}`}</button>
    <small>${d.letter ? 'Por carta · ' : ''}${esc(papelDe(w, d.person))}${d.prov ? ` · ${PROV_DATA[d.prov].name}` : ''}</small>`;
  return { face, head, memo };
}
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** A primeira frase da pessoa entra dentro das aspas da fala. */
function quoteText(d: Dispatch) {
  if (!d.opener) return d.text;
  return d.text.startsWith('"') ? `"${d.opener} ${d.text.slice(1)}` : `"${d.opener}" ${d.text}`;
}

/** A conversa a sós: a pessoa fala com a voz dela e você escolhe o que responder. */
function renderPapo(w: World) {
  const p = papoDaSemana(w);
  if (!p) return '';
  const achado = cenaPorId(p.cena)!;
  const F = falante(w, p);
  const face: Face = { ...roleFace(F.nome, F.face, clamp(F.humor, -100, 100)), female: F.female, age: F.age };
  const eyebrow = F.sobre;
  const aberto = p.resp === undefined;
  const ops = aberto ? alvos(w, 'responder').map((a) => `<button class="opt" data-a="agir" data-v="responder" data-p="${esc(a.id)}"><span>${esc(a.nome)}</span><small>${esc(a.dica)}</small></button>`).join('') : '';
  const r = !aberto ? achado.cena.respostas[p.resp!] : null;
  const peso = p.peso ?? 0;
  const gostou = peso >= 4 ? 'Gostou muito' : peso >= 2 ? 'Gostou' : peso >= 0 ? 'Achou graça, e só' : peso >= -1 ? 'Não gostou' : 'Não gostou nada';
  const conta = p.de === 'rua' ? (peso >= 0 ? `${F.nome.split(' ').pop()} vai falar bem da coroa por aí` : `${F.nome.split(' ').pop()} vai torcer o nariz para a coroa`) : `${F.quanto} ${peso >= 0 ? '+' : '−'}${Math.abs(p.de === 'pret' ? peso * AFETO_PESO : peso)}`;
  return `<div class="sheet-h"><div><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(F.nome)}</h2></div><button class="x" data-a="closepapo" aria-label="Fechar">✕</button></div>
    <div class="papo-top">${aberto ? `<div class="disp-face">${pixelPortrait(face, 3, 'cabeca', `Retrato de ${F.nome}`)}</div>` : rostoDoPapo(face, peso, p.de === 'pret' ? peso * AFETO_PESO : peso * 4, F.nome)}<p class="mania">${p.de ? `<b>${esc(F.papel)}.</b> ` : ''}${esc(F.mania)}</p></div>
    ${achado.cena.cena ? `<p class="papo-cena">${esc(textoDe(w, achado.cena.cena))}</p>` : ''}
    <p class="quote">"${esc(abertura(w, achado.cena))}"</p>
    ${aberto ? `<p class="ag-pergunta">O que você responde?</p><div class="opts papo-opts" role="group" aria-label="O que você responde">${ops}</div>`
      : `<p class="papo-voce">${r!.acao ? `<b>Você escolheu:</b> ${esc(lowerFirst(textoDe(w, r!.texto)))}` : `<b>Você:</b> “${esc(textoDe(w, r!.texto))}”`}</p>
    <p class="papo-reage ${peso >= 0 ? 'boa' : 'ma'}">${esc(p.reage ?? '')}</p>
    <p class="papo-estima ${peso >= 0 ? 'boa' : 'ma'}">${gostou} <small>(${esc(conta)})</small></p>
    ${p.premio ? `<p class="papo-premio"><b>Fim da história.</b> ${esc(p.premio)}</p>` : ''}
    <div class="acts fora-ok"><button data-a="closepapo">Continuar</button></div>`}`;
}

/** Depois da resposta, o rosto da conversa a sós muda na hora: do humor de antes para a expressão de agora. */
function rostoDoPapo(face: Face, peso: number, mudou: number, nome: string) {
  const tom = peso >= 2 ? ROSTO_DO_TOM.encantado : peso >= 1 ? ROSTO_DO_TOM.grato : peso >= 0 ? ROSTO_DO_TOM.contido : peso >= -2 ? ROSTO_DO_TOM.magoado : ROSTO_DO_TOM.furioso;
  return `<div class="papo-rosto ${peso <= -3 ? "tom-furioso" : peso >= 2 ? "tom-encantado" : ""}">${rostosAntesDepois(face, face.mood - mudou, tom, 3, `Retrato de ${nome}`)}</div>`;
}

/** Uma cena de fora do palácio (disfarce, viagem, a pergunta do herdeiro): o lugar, a situação e o que fazer. */
function renderCenaFora(w: World) {
  const v = cenaAberta(w);
  if (!v) return '';
  const ops = v.opcoes.map((o) => `<button class="opt" data-a="cena" data-v="${esc(o.id)}"><span>${esc(o.nome)}</span>${o.chance !== undefined && o.skill ? `<small>${esc(SKILL_DATA[o.skill].name)} · ${Math.round(o.chance * 100)}%</small>` : ''}</button>`).join('');
  return `<div class="sheet-h"><div><p class="eyebrow">${esc(v.eyebrow)}</p><h2>${esc(v.titulo)}</h2></div></div>
    ${cenaDeFora(v.ambiente, w)}
    <p class="cf-texto">${esc(v.texto)}</p>
    ${v.feito ? `<p class="cf-reage">${esc(v.feito.texto)}</p><div class="acts fora-ok"><button class="pri" data-a="cena" data-v="continuar">${v.ultimo ? esc(v.fechar) : 'Continuar'}</button></div>`
      : `<p class="ag-pergunta">O que você faz?</p><div class="opts cf-opts" role="group" aria-label="O que você faz">${ops}</div>`}`;
}

/** A carta do escrivão: o que as escolhas do mês causaram, cada linha com o porquê (src/engine/systems/carta.ts). */
const cartaAberta = (w: World) => !!w.carta && !w.carta.lida && w.carta.linhas.length > 0;
/** A despedida que a tela deve mostrar: a do reinado que acabou e ninguém viu ainda, ou a que se abriu no livro. */
function despAberta(w: World) {
  const xs = w.legado?.reinados ?? [];
  if (!S.desp) { const i = xs.length - 1; if (i >= 0 && xs[i].lembranca && !xs[i].lembranca!.vista) S.desp = { i, pag: 0, reler: false }; }
  return S.desp && xs[S.desp.i]?.lembranca ? S.desp : null;
}
function renderCarta(w: World) {
  const c = w.carta!;
  const rows = c.linhas.map((l) => `<li class="fora-item carta-l ${l.bom ? 'boa' : 'ma'}"><span class="carta-s" aria-hidden="true">${l.bom ? '▲' : '▼'}</span>
      <div><p class="fora-txt">${esc(l.texto)}</p>${l.porque ? `<p class="fora-causa">${/^Porque /.test(l.porque) ? esc(l.porque) : `<b>Por quê:</b> ${esc(lowerFirst(l.porque))}`}${l.fact ? ` <button class="why" data-a="fios" data-v="${esc(l.fact)}">ver os fios</button>` : ''}</p>` : ''}</div></li>`).join('');
  return `<div class="sheet-h"><div><p class="eyebrow">A carta do escrivão</p><h2>${esc(tituloCarta(c))}</h2></div><button class="x" data-a="closecarta" aria-label="Fechar">✕</button></div>
    <ul class="fora-lista">${rows}</ul>
    <div class="acts fora-ok"><button data-a="closecarta">Seguir reinando</button></div>`;
}

/** "Enquanto você estava fora": quem mudou o que sente, e por quê. */
function renderRecap(w: World) {
  const rows = S.recap.map((it) => {
    const P = PEOPLE_DATA[it.person];
    const face: Face = { ...roleFace(P.name, P.face, clamp(it.delta * 4, -100, 100)), female: P.female, age: P.age };
    return `<li class="fora-item ${it.delta >= 0 ? 'boa' : 'ma'}">
      <div class="disp-face">${pixelPortrait(face, 2, 'cabeca', `Retrato de ${P.name}`)}</div>
      <div><p class="fora-txt">${esc(it.text)}</p>
      <p class="fora-causa"><b>Por quê:</b> ${esc(lowerFirst(it.cause))} <small>(${esc(quando(it.causeDay))})</small>${it.fact ? ` <button class="why" data-a="fios" data-v="${esc(it.fact)}">ver os fios</button>` : ''}</p></div>
    </li>`;
  }).join('');
  return `<div class="sheet-h"><div><p class="eyebrow">${esc(fmtMonth(w.day))}</p><h2>Enquanto você estava fora</h2></div><button class="x" data-a="closerecap" aria-label="Fechar">✕</button></div>
    <p class="note">A corte não parou de falar de você.</p>
    <ul class="fora-lista">${rows}</ul>
    <div class="acts fora-ok"><button data-a="closerecap">Voltar ao trono</button></div>`;
}

function dispatchCard(w: World, d: Dispatch, palco = false) {
  const mood = d.group ? w.groups[d.group]?.acceptance ?? 0 : -10;
  const who = speaker(w, d, mood);
  const busy = canReceive(w, d); // a semana já não tem lugar para receber esta pessoa
  const opts = d.options.map((o) => {
    // fica apagada se o decreto não vale mais (sem dinheiro, oferta da Liga já aceita etc.)
    const dis = !!busy || (o.decree.verb !== 'esperar' && !!validate(w, o.decree));
    const falta = o.decree.verb !== 'esperar' ? cost(w, o.decree) - w.treasury.coin : 0;
    const dica = falta > 0.5 ? ` <small class="falta">· faltam ${n0(falta)} coroas</small>` : '';
    return `<button class="opt ${o.decree.verb === 'esperar' ? 'wait' : ''}" ${dis ? 'disabled' : ''} data-a="decree" data-d="${esc(d.id)}" data-v='${esc(JSON.stringify(o.decree))}'>${esc(o.label)}${dica}</button>`;
  });
  // testes: só a chance em porcentagem; uma tentativa por audiência
  const checks = dispatchChecks(w, d).map((c) => {
    const p = Math.round(c.chance * 100);
    const tone = p >= 70 ? 'hi' : p >= 40 ? 'mid' : 'lo';
    return `<button class="opt check ${tone}" ${busy ? 'disabled' : ''} data-a="decree" data-d="${esc(d.id)}" data-v='${esc(JSON.stringify({ verb: 'persuadir', dispatch: d.id, check: c.id }))}'>
      <span class="ck-tag">${esc(SKILL_DATA[c.skill].name)} · <b>${p}%</b></span><span>${esc(c.label)}</span></button>`;
  });
  const wi = d.options.findIndex((o) => o.decree.verb === 'esperar');
  const wait = wi >= 0 ? opts.splice(wi, 1)[0] : '';
  const allOpts = [...opts, ...checks, wait].join('');
  const voices = (d.voices ?? []).map((v) => `<p class="voice ${v.skill === 'memoria' ? 'mem' : 'a-' + SKILL_DATA[v.skill].attr}"><b>${v.skill === 'memoria' ? `Você lembra do tempo de ${roupa(w)}` : `Você percebe · ${SKILL_DATA[v.skill].name}`}</b> ${esc(v.text)}</p>`).join('');
  const eco = d.eco ? `<p class="porque ${d.eco.bom ? 'boa' : 'ma'}"><span class="eyebrow">Por que isto aconteceu</span>${esc(porqueTexto(d.eco))}</p>` : '';
  // acontecimento que nasceu da memória do mundo: de uma escolha, do passado do soberano ou do começo da partida
  const mv = d.motivo;
  const mvCls = mv ? (mv.tipo === 'passado' ? 'passado' : mv.bom ? 'boa' : 'ma') : '';
  const mvTit = !mv ? '' : mv.tipo === 'passado' ? 'Do seu passado' : mv.tipo === 'inicio' ? 'Vem do começo do reinado' : 'Por que isto aconteceu';
  const motivo = mv && !d.eco ? `<p class="porque ${mvCls}"><span class="eyebrow">${mvTit}</span>${esc(porqueDoMotivo(mv))}${mv.fact && w.facts[mv.fact] ? ` <button class="why" data-a="fios" data-v="${esc(mv.fact)}">ver os fios</button>` : ''}</p>` : '';
  return `<article class="disp ${palco ? 'pl-disp digitando ' : ''}${d.urgent ? 'urgent' : ''}${d.eco ? ` eco ${d.eco.bom ? 'boa' : 'ma'}` : mv ? ` eco ${mvCls}` : ''}">
    <div class="disp-face">${d.topic?.startsWith('trama:carta') ? `<span class="disp-carta">${icone('carta', 48)}</span>` : pixelPortrait(who.face, palco ? 4 : 2, 'cabeca', 'Retrato')}</div>
    <div class="disp-body">
      <header>${who.head}<h3>${esc(d.title)}</h3></header>
      ${eco || motivo || who.memo}
      <p class="quote">${esc(quoteText(d)).replace(/\n/g, '<br>')}</p>
      ${aparteBlock(w, d)}
      ${voices ? `<div class="voices">${voices}</div>` : ''}
      ${conselhoBlock(w, d)}
      ${busy ? `<p class="lotado">${esc(busy)}</p>` : ''}
      <div class="opts">${allOpts}</div>
      <div class="disp-act">
        <button data-a="decree" data-v='${esc(JSON.stringify({ verb: 'adiar', dispatch: d.id }))}' ${d.postponed ? 'disabled' : ''}>${d.postponed ? 'Já adiada' : `Adiar ${POSTPONE_DAYS} dias`}</button>
        <button data-a="decree" data-v='${esc(JSON.stringify({ verb: 'dispensar', dispatch: d.id }))}'>Dispensar</button>
      </div>
      <footer>${thread(d.fact, 'ver os fios')}<small>espera até ${fmtDate(d.expires, false)}</small></footer>
    </div></article>`;
}

/** Rosto de qualquer pessoa com nome (elenco, forasteiro ou gente nova), no humor de agora. */
function rostoGente(w: World, id: string, mood = estimaDe(w, id) * 4): Face {
  const fem = femDe(w, id), idade = idadeGente(w, id);
  return { ...roleFace(nomeDe(w, id), faceDe(w, id), clamp(mood, -100, 100)), female: fem, ...(fem ? { beard: 0 } : {}), ...(idade !== undefined ? { age: idade } : {}) };
}

/** "Também na sala": alguém da corte assiste ao acontecimento e diz o que sente, pelo que lembra de você. */
function aparteBlock(w: World, d: Dispatch) {
  const a = d.aparte;
  if (!a || !PEOPLE_DATA[a.quem]) return '';
  const P = PEOPLE_DATA[a.quem];
  const est = estimaDe(w, a.quem);
  const fio = w.factIndex[`pessoa:${a.quem}`];
  const nome = fio ? `<button class="quem" data-a="fios" data-v="${esc(fio)}"><b>${esc(P.name)}</b></button>` : `<b>${esc(P.name)}</b>`;
  const memo = a.memo ? `<p class="lembra ${a.memo.weight >= 0 ? 'boa' : 'ma'}"><b>Lembra:</b> ${esc(lowerFirst(a.memo.label))} <small>(${esc(quando(a.memo.day))})</small></p>` : '';
  return `<div class="aparte ${a.bom ? 'boa' : 'ma'}"><span class="eyebrow">Também na sala</span>
    <div class="ap-l"><div class="ap-f">${pixelPortrait(rostoGente(w, a.quem), 1, 'cabeca', `Retrato de ${P.name}`)}</div>
    <div><p class="ap-q">${nome} <small>${esc(rotuloEstima(est, P.female))}</small></p>
    <p class="ap-g">${esc(a.gesto)}</p><p class="ap-fala"><i>"${esc(a.fala)}"</i></p>${memo}</div></div></div>`;
}

/** O Conselho discute: uma linha por conselheiro (quem, o que defende, placar); o porquê abre ao tocar. */
function conselhoBlock(w: World, d: Dispatch) {
  const cs = (d.conselho ?? []).filter((c) => d.options[c.opcao]);
  if (!cs.length) return '';
  const unanime = cs.length > 1 && cs.every((c) => c.opcao === cs[0].opcao);
  const linha = (c: (typeof cs)[number]) => {
    const [ok, err] = placar(w, c.quem);
    return `<div class="cons"><div class="cons-f">${pixelPortrait(rostoGente(w, c.quem), 1, 'cabeca', `Retrato de ${nomeDe(w, c.quem)}`)}</div><p><b>${esc(curtoDe(w, c.quem))}</b> → ${esc(d.options[c.opcao].label)}${ok + err ? ` <small>· acertou ${ok} de ${ok + err}</small>` : ''}</p></div>`;
  };
  const cargoDaFala = (c: (typeof cs)[number]) => (c.cargo ? `, ${nomeCargo(c.cargo, femDe(w, c.quem)).toLowerCase()}` : '');
  return `<details class="conselho"><summary><span class="eyebrow">O Conselho ${unanime ? 'concorda' : 'discute'}</span>${cs.map(linha).join('')}<span class="cons-mais">por quê?</span></summary>
    ${cs.map((c) => `<p class="cons-fala"><b>${esc(curtoDe(w, c.quem))}${esc(cargoDaFala(c))}:</b> <i>"${esc(c.fala)}"</i></p>`).join('')}
    <button class="cons-trocar" data-a="tocargos">Trocar quem senta no Conselho</button></details>`;
}

// ---------------- Cargos: quem serve à coroa ----------------
/** Os cargos do Conselho Real e da casa do rei, no Gabinete. Tocar num cargo abre quem pode ocupar. */
function cargosBlock(w: World) {
  const linha = (c: CargoId) => {
    const id = ocupante(w, c);
    const nomeC = id ? nomeCargo(c, femDe(w, id)) : CARGO_DATA[c].m;
    const quem = id ? `<b>${esc(nomeDe(w, id))}</b><small>${esc(rotuloEstima(estimaDe(w, id), femDe(w, id)))}</small>` : '<b class="vago">Vago</b>';
    const rosto = id ? pixelPortrait(rostoGente(w, id), 1, 'cabeca', `Retrato de ${nomeDe(w, id)}`) : '<span class="cg-vazio" aria-hidden="true"></span>';
    return `<li><button class="cg-item${id ? '' : ' vago'}" data-a="cargo" data-v="${c}" aria-label="${esc(nomeC)}: ${id ? esc(nomeDe(w, id)) : 'vago'}. Trocar"><span class="cg-f">${rosto}</span><span class="cg-t"><span class="eyebrow">${esc(nomeC)}</span>${quem}</span><span class="cg-seta" aria-hidden="true">›</span></button></li>`;
  };
  const conselho = CARGOS.filter((c) => !CARGO_DATA[c].casa), casa = CARGOS.filter((c) => CARGO_DATA[c].casa);
  const vagos = conselho.filter((c) => !ocupante(w, c));
  const deTeodoro = vagos.every((c) => !w.cargos?.vago?.[c]);
  return `<section class="card cargos" id="cargos"><h2>O Conselho Real</h2>
      <p class="note">Quem se senta à mesa nas decisões grandes. ${vagos.length ? `${vagos.length === 1 ? 'Uma cadeira está vazia' : `${vagos.length} cadeiras estão vazias`}${deTeodoro ? ' desde que Teodoro adoeceu' : ''}. ` : ''}Toque num cargo para trocar quem ocupa.</p>
      <ul class="cg-lista">${conselho.map(linha).join('')}</ul>
    </section>
    <section class="card cargos"><h2>A casa do rei</h2>
      <p class="note">Quem cuida do castelo, da mesa, das portas e da sua saúde.</p>
      <ul class="cg-lista">${casa.map(linha).join('')}</ul>
    </section>`;
}

/** A folha de um cargo: o que faz, quem ocupa e quem pode ocupar (com o que a corte diz de cada um). */
function cargoSheet(w: World, c: CargoId) {
  const D = CARGO_DATA[c];
  const atual = ocupante(w, c);
  const nomeC = atual ? nomeCargo(c, femDe(w, atual)) : D.m;
  const xs = candidatos(w, c);
  const sel = S.escolhido && (S.escolhido === '-' ? atual : xs.find((x) => x.id === S.escolhido)) ? S.escolhido : null;
  const item = (x: (typeof xs)[number]) => `<li><button class="cg-cand${sel === x.id ? ' on' : ''}" data-a="escolher" data-v="${x.id}" aria-pressed="${sel === x.id}">
      <span class="cg-f">${pixelPortrait(rostoGente(w, x.id), 1, 'cabeca', `Retrato de ${x.nome}`)}</span>
      <span class="cg-t"><span class="cg-nome"><b>${esc(x.nome)}</b> <small>· ${esc(x.humor)}</small></span><span class="cg-quem">${esc(x.quem)}</span>${x.cargo ? `<span class="cg-hoje">Hoje é ${esc(nomeCargo(x.cargo, x.fem).toLowerCase())}.</span>` : ''}<i>${esc(x.dizem)}</i></span></button></li>`;
  const grupo = (titulo: string, tipo: string) => { const g = xs.filter((x) => x.tipo === tipo); return g.length ? `<h4>${titulo}</h4><ul class="cg-cands">${g.map(item).join('')}</ul>` : ''; };
  let confirma = '';
  if (sel === '-' && atual) {
    confirma = `<p><b>Tirar ${esc(quemDe(w, atual))} e deixar o cargo vago?</b> ${esc(cap(quemDe(w, atual)))} vai lembrar disso.</p>`;
  } else if (sel) {
    const x = xs.find((y) => y.id === sel)!;
    const linhas = [`<b>Nomear ${esc(x.nome)} ${esc(nomeCargo(c, x.fem).toLowerCase())}?</b>`];
    if (atual) linhas.push(`${esc(cap(quemDe(w, atual)))} sai do cargo, e vai lembrar disso.`);
    if (x.cargo) linhas.push(`O cargo de ${esc(nomeCargo(x.cargo, x.fem).toLowerCase())} fica vago.`);
    confirma = `<p>${linhas.join(' ')}</p>`;
  }
  const barra = sel ? `<div class="cg-ok" role="group" aria-label="Confirmar">${confirma}<div class="acts"><button data-a="escolher" data-v="">Cancelar</button><button class="${sel === '-' ? 'danger' : 'pri'}" data-a="nomear" data-v="${c}">${sel === '-' ? 'Deixar vago' : 'Nomear'}</button></div></div>` : '';
  return `<div class="sheet-h"><div><p class="eyebrow">${D.casa ? 'A casa do rei' : 'O Conselho Real'}</p><h2>${esc(nomeC)}</h2></div><button class="x" data-a="closecargo" aria-label="Fechar">✕</button></div>
    <p class="cg-faz">${esc(D.faz)}</p>
    <div class="cg-atual">${atual ? `<span class="cg-f">${pixelPortrait(rostoGente(w, atual), 2, 'cabeca', `Retrato de ${nomeDe(w, atual)}`)}</span><p><small>Hoje</small><b>${esc(nomeDe(w, atual))}</b><span>${esc(rotuloEstima(estimaDe(w, atual), femDe(w, atual)))}${w.cargos?.desde[c] !== undefined ? ` · desde ${esc(fmtDate(w.cargos.desde[c]!, false))}` : ''}</span></p>${sel ? '' : `<button class="cg-tirar" data-a="escolher" data-v="-">Deixar vago</button>`}` : `<p class="vago">${esc(w.cargos?.vago?.[c] ? `Vago desde ${fmtDate(w.cargos.vago[c]!.dia, false)}, quando ${quemDe(w, w.cargos.vago[c]!.quem)} saiu.` : VAGO_DESDE)}</p>`}</div>
    ${barra}
    ${grupo('Da corte', 'elenco')}${grupo('Forasteiros acolhidos', 'forasteiro')}${grupo('Pedem para servir', 'novo')}`;
}

function legitimacyBlock(w: World) {
  const order = ['igreja', 'exercito', 'liga', ...Object.keys(HOUSES).map((h) => `casa:${h}`)];
  const chips = order.map((id) => {
    const g = w.groups[id];
    return `<button class="leg ${RUNG_CLASS[g.rung]}" data-a="fios" data-v="${w.factIndex[`grupo:${id}`]}">
      <span class="leg-n">${esc(groupName(id))}${g.id.startsWith('casa:') && !g.present ? ' <em>ausente</em>' : ''}</span>
      <span class="leg-r">${RUNG_NAMES[g.rung]}</span><span class="leg-bar"><i style="left:${50 + g.acceptance / 2}%"></i></span></button>`;
  }).join('');
  const povo = PROVS.map((id) => {
    const g = w.groups[`povo:${id}`];
    return `<button class="leg small ${RUNG_CLASS[g.rung]}" data-a="fios" data-v="${w.factIndex[`grupo:povo:${id}`]}"><span class="leg-n">${PROV_DATA[id].name}</span><span class="leg-r">${RUNG_NAMES[g.rung]}</span></button>`;
  }).join('');
  return `<section class="card"><h2>Quem aceita seu direito de reinar</h2>
    <p class="lede">Não há prazo nem julgamento. Cada grupo decide sozinho, pelo que quer e pelo que sabe. ${w.anointed ? 'A Ordem da Fé já ungiu você.' : 'A Ordem da Fé ainda não ungiu você.'}${w.pretender > 0.2 ? ' Fala-se de um pretendente.' : ''}</p>
    <div class="legs">${chips}</div><h4>O povo das províncias</h4><div class="legs povo">${povo}</div></section>`;
}

function ordersBlock(w: World) {
  const open = w.orders.filter((o) => !o.done);
  if (!open.length) return '';
  return `<section class="card"><h2>Ordens a caminho</h2><ul class="orders">${open.map((o) => {
    const tot = Math.max(1, o.arrives - o.issued), done = w.day - o.issued;
    return `<li><span>${esc(o.label)}</span><span class="prog"><i style="width:${Math.min(100, (done / tot) * 100)}%"></i></span><small>${(() => { const q = quemLeva(w, o); return q ? `${esc(q)} · ` : ''; })()}chega em ${fmtDate(o.arrives, false)}</small></li>`;
  }).join('')}</ul></section>`;
}

/** Audiências que aparecem no Salão: abertas e não adiadas. */
function visibleDispatches(w: World) {
  return weekDispatches(w);
}
/** A linha da semana: quantos já foram recebidos, quem espera e quando a semana vira. */
function weekLine(w: World) {
  const got = w.week.received.length;
  const wait = antessala(w).length;
  const turn = fmtDate((w.week.index + 1) * WEEK_DAYS, false);
  const sala = weekDispatches(w).length;
  const feito = got ? `Você já recebeu ${got === 1 ? 'uma pessoa' : `${got} pessoas`} esta semana. ` : '';
  const head = sala
    ? `${feito}Pode receber todos. Quem não for recebido até ${turn} fica de fora e lembra.`
    : `${feito}Ninguém mais espera na sala do trono até ${turn}.`;
  const livres = tardesLivres(w);
  return `<p class="semana">${head}${wait ? ` ${wait === 1 ? 'Mais uma pessoa espera' : `Mais ${wait} pessoas esperam`} na antessala.` : ''}</p>
    ${livres ? `<button class="ag-atalho" data-a="toagenda">Suas tardes: ${livres === 1 ? 'uma livre' : `${livres} livres`} ›</button>` : ''}`;
}

/** A ambição do reinado e a próxima etapa, para o jogador saber para onde está levando o reino. */
function ambicaoLine(w: World) {
  const a = ambicaoAtual(w);
  if (!a) return '';
  const seq = a.months > 1 ? ` · ${a.streak} de ${a.months} meses seguidos` : '';
  return `<p class="ambicao"><b>Ambição:</b> ${esc(a.name)} · etapa ${a.stage + 1} de 3<br><small>${esc(a.goal)}. Agora: ${esc(a.now)}${seq}.</small></p>`;
}

/** O rival e o degrau da ameaça, com o que cada degrau quer dizer. */
function rivalLine(w: World) {
  const rv = rivalOf(w), st = stageOf(w), pn = PROV_DATA[rv.border].name;
  const what = [
    `Só olha. Uma guarnição forte em ${pn} mantém assim.`,
    `Pede tributo. Pagar acalma por uns meses, mas o preço sobe.`,
    `Ataca aldeias de ${pn} quando acha a guarnição fraca.`,
    `Ameaça guerra. Pagar, armar ${pn} ou recusar.`,
    `Guerra na fronteira de ${pn}.`,
  ][st];
  return `<p class="ambicao rival${st >= 2 ? ' perigo' : ''}"><b>${esc(rv.name)}:</b> ${esc(AMEACA[st].toLowerCase())} · degrau ${st + 1} de 5<br><small>${esc(what)} Cerca de ${n0(Math.round(w.karsk.estimate / 100) * 100)} homens do outro lado ${esc(deLinha(rv))}.</small></p>`;
}

/** A maquete do castelo, o menu do jogo (src/ui/castelo.ts). */
function renderCastelo(w: World) {
  if (S.ouviu && S.ouviuDia !== w.day) S.ouviu = null; // o que se ouviu vale para o dia
  const andando = (naCorteAgenda(w) as PersonId[]).flatMap((id) => {
    const para = ondeEsta(w, id), de = deOndeVem(w, id) ?? para;
    return para && de ? [{ id, de, para }] : [];
  });
  return castelo(w, { sala: S.sala, ouviu: S.ouviu, fila: filaOrdenada(w).length }, (id) => pixelPortrait(rostoGente(w, id), 1, 'cabeca', nomeDe(w, id)), (id) => rostoGente(w, id), andando);
}
/** A ordem da fila: urgentes na frente, depois quem tem menos tempo. */
function filaOrdenada(w: World) {
  return visibleDispatches(w).sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.expires - b.expires);
}
/** Uma pessoa na fila do tapete: rosto, nome e o assunto. Tocar chama para a frente do trono. */
function filaItem(w: World, d: Dispatch, i: number) {
  const mood = d.group ? w.groups[d.group]?.acceptance ?? 0 : -10;
  const who = speaker(w, d, mood);
  const nome = d.person && PEOPLE_DATA[d.person] ? PEOPLE_DATA[d.person].name : d.who;
  const rosto = d.topic?.startsWith('trama:carta') ? `<span class="disp-carta fl-carta">${icone('carta', 28)}</span>` : pixelPortrait(who.face, 1.5, 'cabeca', `Retrato de ${nome}`);
  return `<li><button class="fila-p${d.urgent ? ' urgent' : ''}" data-a="aud" data-v="${esc(d.id)}" style="--i:${i}">
    <span class="fl-face">${rosto}</span>
    <span class="fl-txt"><small>${d.letter ? 'Por carta · ' : ''}${esc(nome)}</small><b>${esc(d.title)}</b></span>
    <span class="fl-ir" aria-hidden="true">›</span></button></li>`;
}
function renderSalao(w: World) {
  const later = w.dispatches.filter((d) => !d.answered && (d.hiddenUntil ?? 0) > w.day);
  const open = filaOrdenada(w);
  return `${cena('trono', w, `Sala do trono · ${esc(title(w))}`)}
    ${crisesBlock(w)}
    ${tramaBlock(w)}
    <section class="card"><h2>Pedem audiência <span class="count">${open.length}</span></h2>
      ${weekLine(w)}
      ${ambicaoLine(w)}
      ${rivalLine(w)}
      ${open.length ? `<button class="pri chamar" data-a="audnext">${open.length === 1 ? 'Mandar entrar' : 'Chamar o primeiro da fila'}</button>
      <ol class="fila">${open.map((d, i) => filaItem(w, d, i)).join('')}</ol>` : '<p class="empty">Ninguém espera por você agora. Deixe o tempo correr.</p>'}
      ${later.length ? `<p class="later">${later.length === 1 ? `Uma audiência adiada volta em ${fmtDate(later[0].hiddenUntil!, false)}` : `${later.length} audiências adiadas. A primeira volta em ${fmtDate(Math.min(...later.map((d) => d.hiddenUntil!)), false)}`}.</p>` : ''}
    </section>
    ${agendaBlock(w)}
    ${forasteirosBlock(w)}
    ${ordersBlock(w)}
    ${legitimacyBlock(w)}`;
}

// ---------------- Tramas da corte: o que o soberano sabe, com rostos ----------------
/** Rosto de quem aparece numa trama (inclui o criado sem nome no elenco), sempre neutro: a cara não entrega ninguém. */
function rostoTrama(w: World, id: string): Face {
  if (id !== 'criado') return rostoGente(w, id, 0);
  const fem = femNaTrama(w, id);
  return { ...roleFace(nomeNaTrama(w, id), 'campones', 0), female: fem, ...(fem ? { beard: 0 } : {}) };
}
const COMO_NOME: Record<Pista['como'], string> = { rede: '', carta: 'Carta sem assinatura', boato: 'O que a cidade cochicha', segredos: '', confissao: '', pardal: 'O Pardal', disfarce: 'Você, disfarçado', corte: 'A corte cochicha' };
const COMO_ICONE: Partial<Record<Pista['como'], string>> = { carta: 'carta', boato: 'boato', corte: 'boato', disfarce: 'vela' };
function pistaItem(w: World, p: Pista) {
  const rosto = p.de && !COMO_ICONE[p.como] ? `<span class="tr-pf">${pixelPortrait(rostoTrama(w, p.de), 1, 'cabeca', `Retrato de ${nomeNaTrama(w, p.de)}`)}</span>` : `<span class="tr-pf tr-ic">${icone(COMO_ICONE[p.como] ?? 'vela', 22)}</span>`;
  const quem = COMO_NOME[p.como] || (p.de ? nomeNaTrama(w, p.de) : 'Alguém');
  return `<li class="tr-p${p.descartada ? ' fora' : ''}">${rosto}<div><small><b>${esc(quem)}</b> · ${esc(fmtDate(p.dia, false))}${p.descartada ? ' · você disse que era intriga' : ''}</small>
    <p>${esc(p.texto.replace(/^\([^)]*\)\s*/, ''))}</p>${p.nota ? `<p class="tr-nota">${esc(p.nota)}</p>` : ''}</div></li>`;
}
function tramaBlock(w: World) {
  const t = tramaAberta(w);
  if (!t) {
    const r = tramaRecente(w);
    if (!r?.fim || !r.pistas) return '';
    const como = r.fim.como === 'estourou' ? 'estourou' : r.fim.como === 'presa' ? 'acabou na cela' : r.fim.como === 'exposta' ? 'acabou diante da corte' : 'acabou numa conversa';
    return `<section class="card trama fim"><h2>A trama de ${esc(nomeNaTrama(w, r.lider))} ${como}</h2>
      <p class="tr-ar">${esc(r.fim.como === 'estourou' ? 'O castelo dorme de novo, mas ficou o estrago. Dá para consertar com tempo e com gestos.' : 'As reuniões da meia-noite acabaram. O castelo dorme de novo, por enquanto.')}</p>
      <footer>${thread(w.factIndex[r.fim.como === 'estourou' ? 'trama:fim' : 'trama'], 'ver os fios')}</footer></section>`;
  }
  if (!t.pistas) return ''; // trama de save antigo: a linha da agenda basta
  const sus = suspeitos(w).sort((a, b) => Number(b.id === t.lider && !!t.revelada) - Number(a.id === t.lider && !!t.revelada)); // quem chama as reuniões, quando se sabe, vem primeiro
  const sel = sus.find((x) => x.id === S.suspeito)?.id ?? null;
  const ultimo = w.lastAgenda && (w.lastAgenda.acao === 'prender' || w.lastAgenda.acao === 'denunciar') && w.day - w.lastAgenda.day <= 7 ? w.lastAgenda.text : '';
  const cartao = (x: { id: string; pistas: number }) => `<li><button class="tr-s${sel === x.id ? ' on' : ''}${x.id === t.lider && t.revelada ? ' lider' : ''}" data-a="suspeito" data-v="${esc(x.id)}" aria-pressed="${sel === x.id}">
      <span class="tr-sf">${pixelPortrait(rostoTrama(w, x.id), 2, 'cabeca', `Retrato de ${nomeNaTrama(w, x.id)}`)}</span>
      <b>${esc(x.id === 'criado' ? nomeNaTrama(w, x.id).split(',')[0] : curtoDe(w, x.id))}</b><small>${x.id === 'criado' ? `${esc(t.criado!.oficio)} · ` : ''}${x.id === t.lider && t.revelada ? 'chama as reuniões' : x.pistas === 1 ? '1 pista' : `${x.pistas} pistas`}</small></button></li>`;
  const oculto = t.revelada ? '' : `<li><div class="tr-s tr-q" aria-label="Quem chama as reuniões ainda não se sabe"><span class="tr-sf">?</span><b>Quem chama?</b><small>ninguém sabe</small></div></li>`;
  let acoes = '';
  if (sel) {
    const btn = (acao: AcaoId, label: string) => { const err = podeAgir(w, acao, sel); return `<button class="opt" ${err ? 'disabled' : ''} data-a="agir" data-v="${acao}" data-p="${esc(sel)}">${esc(label)}<small>${esc(err ?? `${ACOES[acao].tardes} tarde`)}</small></button>`; };
    const conversa = (naCorteAgenda(w) as string[]).includes(sel) ? btn('conversa', `Chamar ${nomeNaTrama(w, sel).split(' ')[0]} para conversar a sós`) : '';
    const sobre = t.pistas.filter((p) => p.aponta === sel && !p.descartada);
    acoes = `<div class="tr-sel"><p class="eyebrow">O que se diz ${femNaTrama(w, sel) ? 'dela' : 'dele'}</p><ol class="tr-lista">${sobre.map((p) => pistaItem(w, p)).join('')}</ol><div class="opts">${conversa}${btn('denunciar', 'Contar à corte, diante de todos')}${btn('prender', 'Mandar a guarda buscar')}</div></div>`;
  }
  const pardal = investigacoes(w).includes('trama') ? (() => { const a = alvos(w, 'investigar').find((x) => x.id === 'trama')!; const err = podeAgir(w, 'investigar', 'trama'); return `<button class="opt" ${err ? 'disabled' : ''} data-a="agir" data-v="investigar" data-p="trama">Mandar o Pardal seguir quem sai das reuniões<small>${esc(err ?? a.dica)}</small></button>`; })() : '';
  const lista = t.pistas.slice().reverse();
  return `<section class="card trama e${t.etapa}" id="trama"><h2>Algo se trama no castelo <span class="count">${t.pistas.filter((p) => !p.descartada).length}</span></h2>
    <div class="tr-topo"><span class="tr-vela" aria-hidden="true">${icone('vela', 32)}</span><p class="tr-ar">${esc(ARES[t.etapa])}</p></div>
    ${ultimo ? `<p class="ag-feito">${esc(ultimo)}</p>` : ''}
    <p class="eyebrow">Suspeitos</p>
    ${sus.length || !t.revelada ? `<ul class="tr-sus">${sus.map(cartao).join('')}${oculto}</ul>` : ''}
    ${sus.length ? '' : '<p class="note">Ainda nenhuma pista aponta um rosto. Quem gosta de você conta o que vê; cartas e boatos também chegam.</p>'}
    ${acoes}
    ${pardal ? `<div class="opts">${pardal}</div>` : ''}
    ${lista.length ? `<details class="tr-todas"${sel ? '' : ' open'}><summary><span class="eyebrow">Todas as pistas (${lista.length})</span></summary><ol class="tr-lista">${lista.map((p) => pistaItem(w, p)).join('')}</ol></details>` : ''}
    <footer>${thread(w.factIndex.trama, 'ver os fios')}<small>desde ${esc(fmtMonth(t.desde))}</small></footer>
  </section>`;
}

/** Forasteiros acolhidos: quem são, a mania, o que fazem pela coroa e como andam com o soberano. */
function forasteirosBlock(w: World) {
  const fs = w.forasteiros ? naCorte(w) : [];
  if (!fs.length) return '';
  const humor = (e: number) => (e >= 10 ? 'grato' : e >= 3 ? 'contente' : e <= -6 ? 'pensando em ir embora' : e < 0 ? 'magoado' : 'esperando para ver');
  const humorF = (e: number, fem: boolean) => (fem ? humor(e).replace('grato', 'grata').replace('contente', 'contente').replace('magoado', 'magoada') : humor(e));
  return `<section class="card fora-corte"><h2>Forasteiros na corte <span class="count">${fs.length}</span></h2>
    <p class="note">Gente que só existe nesta partida. Cada um trabalha para a coroa, quer alguma coisa e guarda um segredo.</p>
    <ul class="fora-lista">${fs.map((f) => `<li class="fora-item ${estima(f) >= 3 ? "boa" : estima(f) < 0 ? "ma" : ""}"><div class="fl-face">${pixelPortrait({ ...roleFace(`${f.nome}, ${oficioNome(f)}`, oficioDe(f).face, estima(f) * 4), female: f.fem, ...(f.fem ? { beard: 0 } : {}) }, 1, 'cabeca', esc(f.nome))}</div>
      <div><b>${esc(f.nome)}</b>, ${esc(oficioNome(f))} <small>· ${esc(humorF(estima(f), f.fem))}</small>
      <p class="mania">${esc(maniaDeForasteiro(f))}</p>
      <small>${esc(texto(w, f, oficioDe(f).servico.texto))}.</small></div></li>`).join('')}</ul>
  </section>`;
}

/** Crises com rosto: o que está pegando fogo no reino, quem fala por isso e o que dá para fazer agora. */
function crisesBlock(w: World) {
  const abertas = crisesAbertas(w).sort((a, b) => b.etapa - a.etapa || a.desde - b.desde);
  const fim = crisesRecentes(w);
  if (!abertas.length && !fim.length) return '';
  return `<section class="card crises"><h2>Crises no reino <span class="count">${abertas.length}</span></h2>
    ${abertas.length ? '' : '<p class="semana">Nenhuma crise aberta agora.</p>'}
    ${(() => {
      // a aberta primeiro; depois as outras, até 5 linhas, para não afogar o Salão
      const sel = abertas.find((c) => c.id === S.crise) ?? abertas[0];
      const resto = abertas.filter((c) => c !== sel);
      const mais = S.criseTodas ? 0 : Math.max(0, resto.length - 5);
      return (sel ? criseCard(w, sel) : '') + resto.slice(0, resto.length - mais).map((c, i) => criseLinha(w, c, i)).join('')
        + (mais ? `<button class="ag-atalho" data-a="crisetodas">Ver mais ${mais} ${mais === 1 ? 'crise' : 'crises'}</button>` : '');
    })()}
    ${fim.length ? `<ul class="crise-fim">${fim.map((c) => `<li>${thread(c.fact, `Acabou ${fmtDate(c.fim!, false)}`)} ${esc(nomeCrise({ ...c, etapa: 0 }))}${c.acoes ? ', com a coroa ajudando' : ', sem a coroa'}.</li>`).join('')}</ul>` : ''}
  </section>`;
}
/** Crise fechada: uma linha que abre o cartão ao tocar. */
function criseLinha(w: World, c: Crise, _i: number) {
  const r = rostoDe(c, w);
  return `<button class="crise-linha e${c.etapa}" data-a="crise" data-v="${esc(c.id)}"><span class="etapas">${[0, 1, 2].map((i) => `<i class="${i <= c.etapa ? 'on' : ''}"></i>`).join('')}</span><b>${esc(nomeCrise(c))}</b><small>${esc(r.nome)}${acoesAgora(w, c) ? '' : ' · a coroa não fez nada'}</small></button>`;
}
function criseCard(w: World, c: Crise) {
  const r = rostoDe(c, w);
  const feitas = acoesAgora(w, c);
  const P = r.person ? PEOPLE_DATA[r.person] : null;
  const face: Face = P ? { ...roleFace(P.name, P.face, -40), female: P.female, age: P.age } : roleFace(r.nome, r.face, -40);
  const btns = respostas(w, c).map((o) => {
    if (o.decree.verb === 'agenda') {
      const err = podeAgir(w, o.decree.acao, o.decree.alvo);
      return `<button class="opt" ${err ? `disabled title="${esc(err)}"` : ''} data-a="agir" data-v="${o.decree.acao}" ${o.decree.alvo ? `data-p="${esc(o.decree.alvo)}"` : ''}>${esc(o.label)}<small>${err ? esc(err) : `${ACOES[o.decree.acao].tardes} tarde${ACOES[o.decree.acao].tardes > 1 ? 's' : ''}`}</small></button>`;
    }
    const err = validate(w, o.decree), c0 = cost(w, o.decree);
    const preco = o.decree.verb === 'distribuir_grao' ? `sai do celeiro real (${n0(w.granary)} sacas)` : o.decree.verb === 'isentar' ? 'o tesouro perde o imposto de lá' : o.decree.verb === 'enviar_tropas' ? 'sai da guarda da capital' : c0 ? `${n0(c0)} coroas` : 'sem custo';
    return `<button class="opt" ${err ? 'disabled' : ''} data-a="decree" data-v='${esc(JSON.stringify(o.decree))}'>${esc(o.label)}<small>${err ? esc(err) : preco}</small></button>`;
  }).join('');
  return `<article class="disp crise e${c.etapa}">
    <div class="disp-face">${pixelPortrait(face, 2, 'cabeca', `Retrato de ${r.nome}`)}</div>
    <div class="disp-body">
      <header><small>${esc(r.nome)} · ${esc(r.papel)}</small><h3>${esc(nomeCrise(c))}</h3>
        <p class="etapas" aria-label="Etapa ${c.etapa + 1} de 3">${[0, 1, 2].map((i) => `<i class="${i <= c.etapa ? 'on' : ''}"></i>`).join('')}<span>etapa ${c.etapa + 1} de 3 · desde ${esc(fmtMonth(c.desde))}${c.motins ? ' · com motins' : ''}</span></p></header>
      <p class="quote">"${esc(c.fala)}"</p>
      <p class="lotado">${feitas ? `A coroa agiu ${feitas === 1 ? 'uma vez' : `${feitas} vezes`} até agora. Só acaba quando ${c.tipo === 'fome' ? 'a fome baixar' : c.tipo === 'desordem' ? 'a ordem voltar' : 'a moral subir'} por dois meses.` : `A coroa ainda não fez nada. Se piorar assim, ${esc(r.nome)} vai lembrar.`}</p>
      <div class="opts">${btns}</div>
      <footer>${thread(c.fact, 'ver os fios')}</footer>
    </div></article>`;
}

/** As tardes do soberano: o que ele escolhe fazer, além de ouvir quem pede. */
function agendaBlock(w: World) {
  const livres = tardesLivres(w);
  const ultimo = w.lastAgenda && Math.floor(w.lastAgenda.day / WEEK_DAYS) === w.week.index ? w.lastAgenda : null;
  // escolhas pendentes: reconheceram o disfarce, falta o regente da viagem, o regente decidiu coisas
  const escolhas = ESCOLHAS.filter((e) => e.acao !== 'saida' || !cenaAberta(w)).map((e) => ({ ...e, ops: alvos(w, e.acao) })).filter((e) => e.ops.length).map((e) => `<p class="ag-pergunta">${esc(e.titulo)}</p><div class="ag-alvos ag-saida" role="group" aria-label="${esc(e.titulo)}">${e.ops.map((a) => `<button class="opt" data-a="agir" data-v="${e.acao}" data-p="${esc(a.id)}"><span>${esc(a.nome)}</span><small>${esc(a.dica)}</small></button>`).join('')}</div>`).join('');
  const fora = viajando(w) ? bloqueio(w, 'praca') : null;
  const rows = acoesDaLista(w).map((id) => {
    const def = ACOES[id];
    const err = bloqueio(w, id);
    const open = S.agenda === id && !err;
    const extra = id === 'praca' ? ` · Encanto ${Math.round(chancePraca(w) * 100)}%` : '';
    const head = id === 'praca'
      ? `<button class="ag-acao" data-a="agir" data-v="praca" ${err ? 'disabled' : ''}><b>${esc(def.nome)}</b><small>${def.tardes} tarde${extra}. ${esc(err ?? def.texto)}</small></button>`
      : `<button class="ag-acao${open ? ' on' : ''}" data-a="agopen" data-v="${id}" ${err ? 'disabled' : ''} aria-expanded="${open}"><b>${esc(nomeAcao(w, id))}</b><small>${def.tardes} tarde${def.tardes > 1 ? 's' : ''}. ${esc(err ?? textoAcao(w, id))}</small></button>`;
    const list = open ? `<div class="ag-alvos">${alvos(w, id).map((a) => `<button class="opt" ${podeAgir(w, id, a.id) ? 'disabled' : ''} data-a="agir" data-v="${id}" data-p="${esc(a.id)}"><span>${esc(a.nome)}</span><small>${esc(a.dica)}</small></button>`).join('')}</div>` : '';
    return head + list;
  }).join('');
  return `<section class="card agenda" id="agenda"><h2>Suas tardes <span class="count">${livres}</span></h2>
    <p class="semana">${livres ? `As manhãs são das audiências. As tardes são suas: ${livres === TARDES ? 'as três estão livres' : livres === TARDES + 1 ? 'as quatro estão livres' : livres === 1 ? 'sobra uma' : `sobram ${livres}`} esta semana.${tardeExtra(w) ? ` ${tardeExtra(w)}` : ''}` : fora ?? 'As tardes desta semana já têm dono. Na semana que vem, você escolhe de novo.'}</p>
    ${ultimo ? `<p class="ag-feito">${esc(ultimo.text)}</p>` : ''}
    ${pista(w) ? `<p class="ag-trama">${esc(pista(w)!)}</p>` : ''}
    ${papoAberto(w) ? `<button class="ag-papo" data-a="papo"><b>${esc(falante(w, papoAberto(w)!).nome)} espera a sua resposta</b><small>A conversa ficou no meio. Toque para voltar.</small></button>` : ''}
    ${escolhas}
    ${livres ? `<div class="ag-lista">${rows}</div>` : ''}</section>`;
}

// ---------------- Reino ----------------
/** O que suas escolhas fizeram nesta província (os últimos ecos e cobranças daqui). */
function ecosDaProv(w: World, id: ProvId) {
  const hs = voltas(w).filter((h) => h.prov === id && h.titulo).slice(-3).reverse();
  if (!hs.length) return '';
  return `<h4>Suas escolhas aqui</h4><ul class="prov-ecos">${hs.map((h) => `<li class="${h.bom ? 'boa' : 'ma'}">${esc(h.titulo!)}${h.porque ? `<small>${esc(h.porque)}</small>` : ''}</li>`).join('')}</ul>`;
}
function provSheet(w: World, id: ProvId) {
  const r = w.reports[id];
  const p = w.provinces[id];
  const d = PROV_DATA[id];
  if (!r) return '';
  const age = w.day - r.madeDay;
  const house = w.groups[`casa:${d.house}`];
  const row = (k: string, v: string, f?: string, cls = '') => `<button class="row ${cls}" data-a="fios" data-v="${f ?? ''}" ${f ? '' : 'disabled'}><span>${k}</span><b>${v}</b><i>›</i></button>`;
  const exempt = p.exemptUntilMonth >= monthIndex(w.day);
  return `<div class="sheet-h"><div><p class="eyebrow">${esc(d.role)}</p><h2>${d.name}</h2></div><button class="x" data-a="closeprov" aria-label="Fechar">✕</button></div>
    <p class="seal ${r.certainty}">${r.certainty === 'visto' ? 'Visto com os próprios olhos' : `Relatório do intendente · ${age <= 0 ? 'chegou hoje' : `feito há ${age} dias`}`}</p>
    <div class="rows">
      ${row('População', n0(r.pop), r.facts.pop)}
      ${row('Humor do povo', humorWord(r.humor), r.facts.humor, r.humor < -40 ? 'bad' : r.humor > 15 ? 'good' : '')}
      ${row('Fome', hungerWord(r.hunger), r.facts.fome, r.hunger > 0.05 ? 'bad' : '')}
      ${row('Grão nos mercados', `${n0(r.grainStock)} sacas · ${r.grainMonths.toFixed(1).replace('.', ',')} meses`, r.facts.estoque, r.grainMonths < 1.5 ? 'bad' : '')}
      ${row('Preço do grão', `${n2(r.grainPrice)} coroas/saca`, r.facts.preco, r.grainPrice > 1.6 ? 'bad' : '')}
      ${row('Ordem', UNREST_WORD[r.unrest], r.facts.ordem, r.unrest === 'motins' || r.unrest === 'revolta' ? 'bad' : '')}
      ${row('Guarnição', `${n0(r.soldiers)} soldados · moral ${pct(r.morale)}${p.garrison.monthsUnpaid > 0 ? ` · ${p.garrison.monthsUnpaid.toFixed(1).replace('.', ',')} meses sem soldo` : ''}`, r.facts.guarnicao, p.garrison.monthsUnpaid > 0 ? 'bad' : '')}
      ${((l) => (l ? row(l.k, l.v, l.f, w.karsk.stage && w.karsk.stage >= 2 ? 'bad' : '') : ''))(linhaFronteira(w, id))}
      ${row('Imposto', exempt ? 'isenta' : w.treasury.history.length ? `${pct(p.taxRate)} · último mês ${n0(w.facts[r.facts.imposto]?.value ?? 0)} coroas` : `${pct(p.taxRate)} · primeira coleta no fim do mês`, r.facts.imposto)}
      ${row('Produção do mês', w.treasury.history.length ? `${n0(w.facts[r.facts.producao]?.value ?? 0)} coroas` : 'conta no fim do mês', r.facts.producao)}
      ${row(HOUSES[d.house].name, `${RUNG_NAMES[house.rung]}${house.present ? '' : ' · ausente da corte'}`, w.factIndex[`grupo:${house.id}`], house.rung >= 2 ? 'bad' : '')}
    </div>
    ${ecosDaProv(w, id)}
    <h4>Grupos da província</h4>
    <div class="strata">${(['camponeses', 'artesaos', 'mercadores', 'clero', 'nobreza'] as const).map((s) => {
      const st = p.strata[s];
      return `<button data-a="fios" data-v="${w.factIndex[`humor:${id}:${s}`] ?? ''}"><b>${STRATUM_NAMES[s]}</b><span>${n0(st.pop)}</span><span class="${st.humor < -40 ? 'bad' : ''}">${humorWord(st.humor)}</span></button>`;
    }).join('')}</div>
    <h4>Ordenar</h4>
    <div class="acts">
      <button data-a="draft" data-v="taxar" data-p="${id}">Mudar o imposto</button>
      <button data-a="draft" data-v="isentar" data-p="${id}">Isentar</button>
      <button data-a="draft" data-v="distribuir_grao" data-p="${id}">Distribuir grão</button>
      <button data-a="draft" data-v="comprar_grao" data-p="${id}">Comprar grão</button>
      <button data-a="draft" data-v="enviar_tropas" data-p="${id}">Enviar tropas</button>
      ${p.garrison.arrears > 100 ? `<button data-a="draft" data-v="pagar_soldo" data-p="${id}">Pagar soldo</button>` : ''}
    </div>
    <p class="note">Os números da província chegam por mensageiro e podem estar errados. O imposto é a sua lei, e você sabe exatamente qual é.</p>`;
}

function renderReino(w: World) {
  return `${cena('guerra', w, 'Sala de guerra · o mapa de Eldoria')}<div class="layers" role="tablist">${LAYERS.map((l) => `<button role="tab" class="${S.layer === l.id ? 'on' : ''}" data-a="layer" data-v="${l.id}">${l.name}</button>`).join('')}</div>
    <div class="mapwrap">${mapSvg()}</div>
    <p class="map-cap">Linhas douradas: grão que andou pelas estradas no último mês. Toque numa província.</p>
    <div id="reino-cards">${S.prov ? '' : reinoCards(w)}</div>`;
}

function reinoCards(w: World) {
  return `${tropasCard(w)}<section class="card"><h2>Eldoria em números</h2>${kingdomTable(w)}</section>`;
}

function kingdomTable(w: World) {
  return `<div class="tbl"><table><thead><tr><th>Província</th><th>Povo</th><th>Humor</th><th>Grão</th><th>Pão</th></tr></thead><tbody>${PROVS.map((id) => {
    const r = w.reports[id]!;
    return `<tr data-a="prov" data-v="${id}"><td>${PROV_DATA[id].name}</td><td>${n0(r.pop / 1000)} mil</td><td class="${r.humor < -40 ? 'bad' : ''}">${humorWord(r.humor)}</td><td class="${r.grainMonths < 1.5 ? 'bad' : ''}">${r.grainMonths.toFixed(1).replace('.', ',')} m</td><td>${n2(r.grainPrice)}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}

// ---------------- Crônica ----------------
const KIND_ICON: Record<ChronEntry['kind'], string> = { clima: '☁', economia: '⚖', povo: '✶', tesouro: '◉', guerra: '⚔', decreto: '✒', politica: '♜', reinado: '♛' };
function renderCronica(w: World) {
  const items = [...w.chronicle].reverse();
  let cur = '';
  let html = `${cena('biblioteca', w, 'Biblioteca · a crônica do reinado')}${livroDosReinados(w)}<section class="chron"><h1>Crônica do reinado</h1>`;
  for (const c of items) {
    const m = fmtMonth(c.day);
    if (m !== cur) { cur = m; html += `<h3 class="chron-m">${m}</h3>`; }
    html += `<article class="ce w${c.weight} k-${c.kind}" ${c.fact ? `data-a="fios" data-v="${c.fact}"` : ''}>
      <span class="ce-i" aria-hidden="true">${KIND_ICON[c.kind]}</span>
      <div><small>${dateOf(c.day).dom} de ${fmtMonth(c.day).split(' ')[0]}${c.prov ? ` · ${PROV_DATA[c.prov].name}` : ''}</small><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p>${c.fact ? '<span class="why">seguir os fios ›</span>' : ''}</div></article>`;
  }
  return html + '</section>';
}

// ---------------- Mesa ----------------
const VERBS: { v: Decree['verb']; name: string }[] = [
  { v: 'taxar', name: 'Taxar' }, { v: 'isentar', name: 'Isentar' }, { v: 'tarifa', name: 'Tarifa do porto' }, { v: 'pedagio', name: 'Pedágios' },
  { v: 'comprar_grao', name: 'Comprar grão' }, { v: 'distribuir_grao', name: 'Distribuir grão' }, { v: 'importar_grao', name: 'Importar grão' },
  { v: 'pagar_soldo', name: 'Pagar soldo' }, { v: 'enviar_tropas', name: 'Enviar tropas' }, { v: 'doar_igreja', name: 'Doar à Ordem' }, { v: 'convocar_casa', name: 'Convocar casa' },
];
function newDraft(verb: Decree['verb'], prov?: ProvId): Draft {
  const w = S.w!;
  const pv: ProvId = prov ?? 'valtheris';
  return { verb, prov: pv, rate: verb === 'tarifa' ? w.port.tariff : verb === 'pedagio' ? w.tolls : w.provinces[pv].taxRate, months: 3, qty: verb === 'enviar_tropas' ? 500 : 10000, share: 1, from: pv === 'valtheris' ? 'merovan' : 'valtheris', to: pv, amount: 10000, house: 'rhovar', accept: true, text: '' };
}
function draftDecree(d: Draft): Decree {
  switch (d.verb) {
    case 'taxar': return { verb: 'taxar', prov: d.prov, rate: d.rate };
    case 'isentar': return { verb: 'isentar', prov: d.prov as ProvId, months: d.months };
    case 'tarifa': return { verb: 'tarifa', rate: d.rate };
    case 'pedagio': return { verb: 'pedagio', rate: d.rate };
    case 'comprar_grao': return { verb: 'comprar_grao', prov: d.prov as ProvId, qty: d.qty };
    case 'distribuir_grao': return { verb: 'distribuir_grao', prov: d.prov as ProvId, qty: d.qty };
    case 'importar_grao': return { verb: 'importar_grao', qty: d.qty };
    case 'pagar_soldo': return { verb: 'pagar_soldo', prov: d.prov as ProvId, share: d.share };
    case 'enviar_tropas': return { verb: 'enviar_tropas', from: d.from, to: d.to, qty: d.qty };
    case 'doar_igreja': return { verb: 'doar_igreja', amount: d.amount };
    case 'convocar_casa': return { verb: 'convocar_casa', house: d.house };
    default: return { verb: 'credito_liga', accept: d.accept };
  }
}
function provSelect(id: string, val: string, withReino = false) {
  return `<select id="${id}" data-in="${id}">${withReino ? `<option value="reino" ${val === 'reino' ? 'selected' : ''}>Reino inteiro</option>` : ''}${PROVS.map((p) => `<option value="${p}" ${p === val ? 'selected' : ''}>${PROV_DATA[p].name}</option>`).join('')}</select>`;
}
/** Previsão dos conselheiros: aproximada, às vezes errada, nunca o resultado real. */
function forecast(w: World, d: Decree): string {
  switch (d.verb) {
    case 'taxar': {
      const list = d.prov === 'reino' ? [...PROVS] : [d.prov];
      const delta = list.reduce((a, id) => a + (w.facts[w.factIndex[`imposto:${id}`]]?.value ?? 0) / Math.max(0.01, w.provinces[id].taxRate) * (d.rate - w.provinces[id].taxRate), 0);
      if (Math.abs(delta) < 1) return 'É a alíquota que já vale. Mova a barra para ver o que muda.';
      return `O tesoureiro estima ${delta >= 0 ? 'mais' : 'menos'} ${n0(Math.abs(delta))} coroas por mês. ${d.rate > 0.1 ? 'O intendente avisa que o povo vai sentir, e as casas também.' : 'O intendente acha que o povo vai agradecer.'}`;
    }
    case 'distribuir_grao': return 'O pároco diz que o pão vai chegar às mãos certas. O intendente lembra que grão de graça baixa o preço, e os donos de terra não gostam.';
    case 'comprar_grao': return 'Comprar agora tira grão do mercado: o preço local deve subir. O celeiro real fica mais cheio para os meses ruins.';
    case 'importar_grao': return `Navios levam cerca de três semanas. Preço lá fora: ${n2(w.port.world.grao)} coroas por saca.`;
    case 'tarifa': return d.rate < w.port.tariff ? 'Os armadores vão comemorar. A Casa Caldran teme tecido estrangeiro barato. O tesouro perde tarifa por saca, mas pode ganhar em volume.' : 'Mais receita por navio, menos navios. Altamar vai reclamar.';
    case 'pedagio': return d.rate > w.tolls ? 'A Casa Merrow aplaude. Os mercadores vão subir preços para pagar.' : 'O grão anda mais barato pelas estradas. Merrow perde renda.';
    case 'pagar_soldo': return 'O capitão diz que a moral sobe assim que a prata chegar.';
    case 'enviar_tropas': return 'Tropas acalmam ou esmagam uma revolta. O povo lembra dos mortos por muito tempo.';
    case 'doar_igreja': return 'O confessor acha que a Ordem vai olhar para você com outros olhos. Ninguém promete a unção.';
    case 'convocar_casa': return `Seu mestre de cerimônias não sabe se a ${HOUSES[d.house].name} vai obedecer. Se recusar, toda a corte vai saber.`;
    default: return '';
  }
}
function draftForm(w: World, d: Draft) {
  const dec = draftDecree(d);
  const c = cost(w, dec);
  const err = (() => { try { return issue({ ...JSON.parse(JSON.stringify(w)), log: [] }, { decree: dec, publico: true }); } catch { return null; } })();
  const days = d.verb === 'credito_liga' ? 0 : travelDays(d.verb === 'enviar_tropas' ? d.from : 'valtheris', target(dec)) + (d.verb === 'importar_grao' ? 18 : 0);
  let f = '';
  const pct0 = (x: number) => Math.round(x * 100);
  switch (d.verb) {
    case 'taxar': f = `<label>Onde ${provSelect('d-prov', d.prov, true)}</label><label>Alíquota <b>${pct0(d.rate)}%</b><input type="range" id="d-rate" data-in="d-rate" min="0" max="30" value="${pct0(d.rate)}"></label>`; break;
    case 'isentar': f = `<label>Onde ${provSelect('d-prov', d.prov)}</label><label>Por <b>${d.months} meses</b><input type="range" id="d-months" data-in="d-months" min="1" max="12" value="${d.months}"></label>`; break;
    case 'tarifa': case 'pedagio': f = `<label>Taxa <b>${pct0(d.rate)}%</b><input type="range" id="d-rate" data-in="d-rate" min="0" max="30" value="${pct0(d.rate)}"></label>`; break;
    case 'comprar_grao': case 'distribuir_grao': f = `<label>Onde ${provSelect('d-prov', d.prov)}</label><label>Quanto <b>${n0(d.qty)} sacas</b><input type="range" id="d-qty" data-in="d-qty" min="1000" max="60000" step="1000" value="${d.qty}"></label>${d.verb === 'distribuir_grao' ? `<p class="note">O celeiro real tem ${n0(w.granary)} sacas.</p>` : ''}`; break;
    case 'importar_grao': f = `<label>Quanto <b>${n0(d.qty)} sacas</b><input type="range" id="d-qty" data-in="d-qty" min="1000" max="40000" step="1000" value="${d.qty}"></label>`; break;
    case 'pagar_soldo': f = `<label>Guarnição ${provSelect('d-prov', d.prov)}</label><label>Quanto do atraso <b>${pct0(d.share)}%</b><input type="range" id="d-share" data-in="d-share" min="10" max="100" step="10" value="${pct0(d.share)}"></label><p class="note">Atraso: ${n0(w.provinces[d.prov as ProvId].garrison.arrears)} coroas.</p>`; break;
    case 'enviar_tropas': f = `<label>De ${provSelect('d-from', d.from)}</label><label>Para ${provSelect('d-to', d.to)}</label><label>Soldados <b>${n0(d.qty)}</b><input type="range" id="d-qty" data-in="d-qty" min="100" max="${Math.max(100, w.provinces[d.from].garrison.soldiers)}" step="100" value="${d.qty}"></label>`; break;
    case 'doar_igreja': f = `<label>Valor <b>${n0(d.amount)} coroas</b><input type="range" id="d-amount" data-in="d-amount" min="2000" max="60000" step="1000" value="${d.amount}"></label>`; break;
    case 'convocar_casa': f = `<label>Casa <select id="d-house" data-in="d-house">${Object.values(HOUSES).map((h) => `<option value="${h.id}" ${h.id === d.house ? 'selected' : ''}>${h.name}${w.groups[`casa:${h.id}`].present ? '' : ' (ausente)'}</option>`).join('')}</select></label>`; break;
  }
  return `<section class="card decree">
    <h2>Decreto</h2>
    <div class="verbs">${VERBS.map((v) => `<button class="${d.verb === v.v ? 'on' : ''}" data-a="verb" data-v="${v.v}">${v.name}</button>`).join('')}</div>
    <div class="form">${f}</div>
    <div class="scroll">
      <p class="sc-text">${esc(describe(dec))}.</p>
      <p class="sc-meta">${c > 0 ? `Custo: ${n0(c)} coroas · ` : ''}${days ? `chega em ${days} ${days === 1 ? 'dia' : 'dias'}` : 'vale na hora'}</p>
      <p class="sc-fore"><b>O conselho acha:</b> ${esc(forecast(w, dec))}</p>
      <label class="words">Nas suas palavras (opcional)<textarea id="d-text" data-in="d-text" rows="2" placeholder="Que o pão chegue antes do inverno.">${esc(d.text)}</textarea></label>
      ${err ? `<p class="err">${esc(err)}</p>` : ''}
      <button class="sign" data-a="sign" ${err ? 'disabled' : ''}>Assinar e selar</button>
    </div></section>`;
}
function renderMesa(w: World) {
  const d = S.draft ?? (S.draft = newDraft('taxar'));
  return `${cena('gabinete', w, 'Gabinete · decretos, cargos e o selo')}
    ${cargosBlock(w)}
    ${draftForm(w, d)}
    ${ordersBlock(w)}`;
}

// ---------------- Tesouro ----------------
function renderTesouro(w: World) {
  const T = w.treasury;
  const hist = T.history.slice(-12);
  const max = Math.max(1, ...hist.map((h) => Math.max(h.income, h.expense)));
  const bars = hist.map((h) => `<div class="hb"><i class="in" style="height:${(h.income / max) * 100}%"></i><i class="out" style="height:${(h.expense / max) * 100}%"></i></div>`).join('');
  return `${cena('tesouraria', w, 'Tesouraria · o cofre da coroa')}
    <section class="card"><h2>Tesouro</h2>
      <div class="kv"><button data-a="fios" data-v="${w.factIndex.tesouro}"><span>No cofre</span><b>${n0(T.coin)} coroas</b></button>
      <button data-a="fios" data-v="${w.factIndex.divida}"><span>Dívida</span><b>${n0(T.debt)} · ${(T.interest * 100).toFixed(2).replace('.', ',')}% ao mês</b></button>
      <div><span>Último mês</span><b>+${n0(T.lastIncome)} / −${n0(T.lastExpense)}</b></div>
      <div><span>Tarifa do porto · pedágios</span><b>${pct(w.port.tariff)} · ${pct(w.tolls)}</b></div>
      <div><span>Celeiro real</span><b>${n0(w.granary)} sacas</b></div></div>
      ${hist.length ? `<div class="hist" aria-label="Receitas e despesas dos últimos meses">${bars}</div><p class="note">Dourado: receitas. Vinho: despesas. Um mês por coluna.</p>` : '<p class="note">O primeiro balanço sai no fim do mês.</p>'}
    </section>
    ${livroDoMes(w)}
    ${cofreNoTempo(w)}`;
}

/** O livro do tesoureiro: as linhas do último fechamento, cada uma levando aos seus Fios. */
function livroDoMes(w: World) {
  const f = w.facts[w.factIndex.tesouro];
  if (!f || !w.treasury.history.length) return '';
  const linhas = f.factors.filter((x) => x.amount !== undefined && Math.abs(x.amount) >= 0.5 && !x.label.startsWith('Saldo'));
  const ent = linhas.filter((x) => x.amount! > 0).sort((a, b) => b.amount! - a.amount!);
  const sai = linhas.filter((x) => x.amount! < 0).sort((a, b) => a.amount! - b.amount!);
  const li = (x: (typeof linhas)[number]) => `<li ${x.ref ? `data-a="fios" data-v="${x.ref}" class="has"` : ''}><span>${esc(x.label)}${x.note ? ` <small class="bad">${esc(x.note)}</small>` : ''}</span><b class="${x.amount! < 0 ? 'neg' : 'pos'}">${x.amount! > 0 ? '+' : '−'}${n0(Math.abs(x.amount!))}</b></li>`;
  return `<section class="card livro"><h2>Livro do último mês</h2>
    <h4>Entrou</h4><ul class="ledger">${ent.map(li).join('')}</ul>
    <h4>Saiu</h4><ul class="ledger">${sai.map(li).join('')}</ul>
    <p class="note">Toque numa linha para seguir os fios até a causa.</p></section>`;
}

/** O cofre ao fim de cada mês: sobe ou desce, para o soberano ver a tendência. */
function cofreNoTempo(w: World) {
  const h = w.treasury.history.slice(-12);
  if (h.length < 2) return '';
  const max = Math.max(1, ...h.map((x) => x.coin));
  return `<section class="card"><h2>O cofre mês a mês</h2>
    <div class="cofre-t" aria-label="Saldo do cofre no fim de cada mês">${h.map((x) => `<div><i style="height:${Math.max(3, (x.coin / max) * 100)}%"></i><small>${fmtMonth(x.month * 30 - START_OFFSET).slice(0, 3)}</small></div>`).join('')}</div>
    <p class="note">Maior saldo do período: ${n0(max)} coroas.</p></section>`;
}

// ---------------- Quarto ----------------
function renderQuarto(w: World) {
  const s = w.sovereign;
  return `${cena('quarto', w, 'Quarto · quem é o soberano')}
    <section class="throne">
      <div class="throne-p">${pixelPortrait(sovFace(w), 2, 'busto', esc(title(w)))}</div>
      <div><p class="eyebrow">Castelo de Valtheris</p><h1>${esc(title(w))}</h1>
      <p class="lede">${esc(ledeSoberano(w))}</p>
      <p class="traits">${s.traits.map((t) => `<span>${esc(t)}</span>`).join('')}</p></div>
    </section>
    ${familiaBlock(w)}
    ${coroaBlock(w)}
    <section class="card sk-card"><h2>Suas habilidades</h2>
      <div class="sk-grid">${(Object.keys(ATTR_NAMES) as (keyof typeof ATTR_NAMES)[]).map((a) => `<div><h4>${ATTR_NAMES[a]}</h4>${SKILLS.filter((k) => SKILL_DATA[k].attr === a).map((k) => `<p><span>${SKILL_DATA[k].name}</span>${pips(skillOf(w, k))}</p>`).join('')}</div>`).join('')}</div>
    </section>
    <section class="card"><h2>O jogo</h2>
      <label class="tog"><input type="checkbox" id="autopause" data-in="autopause" ${S.autoPause ? 'checked' : ''}> Pausar quando algo exigir o soberano</label>
      <label class="tog"><input type="checkbox" id="som" data-in="som" ${somLigado() ? 'checked' : ''}> Sons do palácio</label>
      <p class="note">Semente desta partida: <b>${w.seed}</b>. Mesma semente e mesmas ordens contam a mesma história.</p>
      <div class="acts"><button data-a="help">Como jogar</button><button data-a="save">Salvar agora</button><button data-a="export">Copiar salvamento</button><button data-a="import">Colar salvamento</button><button data-a="newgame">Nova partida</button><button data-a="wipeask" class="danger">Apagar salvamento</button></div>
      ${S.apagando ? `<div class="apagar" role="alertdialog" aria-label="Apagar salvamento"><p><b>Apagar esta partida de vez?</b> ${esc(title(w))} e tudo o que aconteceu no reinado somem deste aparelho. Não tem como desfazer. Se quiser guardar, use antes "Copiar salvamento".</p>
        <div class="acts"><button data-a="wipeno">Cancelar</button><button data-a="wipeyes" class="danger">Apagar de vez</button></div></div>` : ''}
      ${S.importing ? `<textarea id="imp" rows="4" placeholder="Cole aqui o salvamento"></textarea><button data-a="doimport">Carregar</button>` : ''}
    </section>`;
}

/** Quem o soberano ama, namora ou casou. As ações ficam nas tardes do Salão. */
function familiaBlock(w: World) {
  const f = w.familia;
  const nome = (id: PretId) => PRETENDENTES[id].name;
  const linhas = f?.conjuge
    ? `<p>Casad${w.sovereign.title === 'rainha' ? 'a' : 'o'} com <b>${esc(nome(f.conjuge.id))}</b> desde ${fmtDate(f.conjuge.desde)}. ${esc(cap(afetoTexto(w, f.conjuge.id)))}${f.brigados ? '. Vocês brigaram: uma tarde juntos resolve.' : '.'}${casaDoConjuge(w) ? ` ${esc(casaDoConjuge(w)!)}` : ''}</p>`
    : f?.namoro ? `<p>Namora <b>${esc(nome(f.namoro.id))}</b>${f.namoro.segredo ? ', em segredo' : ''}.</p>` : '<p>Ninguém ainda. Nas tardes do Salão, dá para cortejar alguém.</p>';
  const conhecidos = PRET_IDS.filter((id) => f?.afeto[id] !== undefined && id !== f?.conjuge?.id);
  const filhos = f?.filhos ?? [];
  const espera = f?.espera ? `<p>${f.espera.adocao ? 'Uma criança vem morar no castelo' : 'Um bebê a caminho'}: chega por volta de ${fmtDate(f.espera.ate)}.</p>` : '';
  // o jeito de cada filho, em palavras: vai se formando com o que vê você fazer (systems/herdeiro.ts)
  const prole = filhos.length ? `<h4>Filhos</h4><div class="rows">${filhos.map((c, i) => `<div class="row filho-row" role="text"><span>${esc(c.nome)}${i === 0 ? ' · herdeir' + (c.female ? 'a' : 'o') : ''}</span><b>${esc(fase(w, c))}${idadeDe(w, c) ? `, ${idadeDe(w, c)}` : ''}</b><small class="jeito">${esc(retratoDoFilho(w, c))}</small>${linhagemDoFilho(w, c).length ? `<small class="jeito vida">${esc(linhagemDoFilho(w, c).join(' · '))}</small>` : ''}</div>`).join('')}</div>` : '';
  return `<section class="card"><h2>Coração</h2>${linhas}${espera}${prole}
    ${conhecidos.length ? `<h4>Quem você conhece</h4><div class="rows">${conhecidos.map((id) => `<div class="row" role="text"><span>${esc(nome(id))}</span><b>${esc(afetoTexto(w, id))}</b></div>`).join('')}</div>` : ''}</section>`;
}
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/** De onde veio o soberano: o escolhido de Teodoro, quem herdou, o cônjuge ou alguém do povo. */
function ledeSoberano(w: World) {
  const s = w.sovereign, i = idadeSoberano(w), a = s.title === 'rainha' ? 'a' : 'o', su = s.sucedeu;
  const antes = su && w.day - su.dia < 60 ? 'Até o mês passado' : 'Antes da coroa';
  if (!su) return `${antes}, ${OFICIO_TEXT[s.oficio]}. Nasceu em ${PROV_DATA[s.origem].name}. ${i} anos.`;
  if (su.como === 'herdeiro') return `Filh${a} de ${su.de}. Nasceu no castelo de Valtheris. ${i} anos.`;
  if (su.como === 'conjuge') return `Casou com ${su.de} e herdou a coroa. Nasceu em ${PROV_DATA[s.origem].name}. ${i} anos.`;
  return `${antes}, ${OFICIO_TEXT[s.oficio]}. Escolhid${a} pelo conselho depois de ${su.de}. Nasceu em ${PROV_DATA[s.origem].name}. ${i} anos.`;
}

/** A idade, o aviso do médico, quem herda, passar a coroa e os que reinaram antes. */
function coroaBlock(w: World) {
  const i = idadeSoberano(w), p = Math.round(chanceMorte(w) * 100), L = w.legado;
  const saude = p ? `O médico conta os invernos: chance de morrer este ano, ${p}%.` : i >= AVISO ? `A partir dos ${MORTE_DESDE}, o corpo pode faltar. O médico avisa a cada ano.` : i >= SINAIS_DESDE ? 'Os anos começam a pesar, mas o corpo ainda aguenta.' : 'Saúde boa. Ninguém morre de velhice antes dos 70, e o médico avisa antes.';
  const reg = L?.regencia && w.day < L.regencia.ate ? `<p>${esc(L.regencia.regente)} divide o governo até ${fmtDate(L.regencia.ate)} e toma uma tarde por semana.</p>` : '';
  const atual = sucessorAtual(w), xs = sucessores(w);
  const escolher = `<div class="acts herda">${xs.map((x) => `<button data-a="agir" data-v="sucessor" data-p="${x.id}" aria-pressed="${x.id === atual.id}" class="${x.id === atual.id ? 'on' : ''}">${esc(x.nome)}</button>`).join('')}</div><p class="note"><b>${esc(atual.nome)}</b>: ${esc(atual.dica)}.</p>`;
  const anos = anosDeReinado(w);
  const confirma = S.abdicando ? `<div class="apagar" role="alertdialog" aria-label="Passar a coroa"><p><b>Passar a coroa a ${esc(atual.id === 'povo' ? 'alguém do povo' : atual.nome)}?</b> A corte se reúne no salão do trono, e a Crônica fecha o seu reinado de ${anos < 1 ? 'menos de um ano' : `${anos} ano${anos === 1 ? '' : 's'}`}. A partida continua com quem herda. Não tem volta.</p>
    <div class="acts"><button data-a="abdicarno">Ainda não</button><button data-a="agir" data-v="abdicar" class="danger">Passar a coroa</button></div></div>` : '';
  const antes = L?.reinados.length ? `<h4>Quem reinou antes</h4><div class="rows">${L.reinados.map((r, ri) => `<${r.lembranca ? `button class="row livro-l" data-a="desp" data-v="ler:${ri}"` : 'div class="row" role="text"'}><span>${r.titulo === 'rainha' ? 'Rainha' : 'Rei'} ${esc(r.nome)}, ${esc(r.epiteto)}</span><b>${Math.floor((r.fim - r.inicio) / 360)} anos · ${r.como === 'morreu' ? (r.titulo === 'rainha' ? 'morta' : 'morto') : 'abdicou'}</b></${r.lembranca ? 'button' : 'div'}>`).join('')}</div>` : '';
  return `<section class="card coroa"><h2>A coroa</h2><p>${i} anos. ${esc(saude)}</p>${reg}
    <h4>Quem herda</h4>${escolher}
    <p class="note">Nos corredores, já há quem diga <b>${esc(epiteto(w))}</b> quando você passa. O nome de verdade, quem dá é a Crônica, no fim.</p>
    ${S.abdicando ? confirma : '<div class="acts"><button data-a="abdicarask">Passar a coroa em vida</button></div>'}${antes}</section>`;
}

// ---------------- Os Fios ----------------
function renderFios(w: World) {
  const stack = S.fios;
  const id = stack[stack.length - 1];
  const f = w.facts[id];
  if (!f) return `<div class="fios"><div class="sheet-h"><h2>Os Fios</h2><button class="x" data-a="closefios">✕</button></div><p class="empty">Esse fio se perdeu: o fato é antigo demais e a memória do reino não o guardou.</p></div>`;
  const trail = stack.map((s, i) => `<button data-a="fiosback" data-v="${i}">${esc(w.facts[s]?.label ?? '…')}</button>`).join('<span>›</span>');
  const facs = [...f.factors];
  const max = Math.max(1e-9, ...facs.filter((x) => !x.note && x.amount !== undefined).map((x) => Math.abs(x.amount!)));
  const rows = facs.map((x) => {
    const bar = x.amount !== undefined && !x.note;
    const w0 = bar ? (Math.abs(x.amount!) / max) * 100 : 0;
    return `<li class="${x.ref ? 'has' : ''}" ${x.ref ? `data-a="fios" data-v="${x.ref}"` : ''}>
      <span class="th" aria-hidden="true"></span>
      <div class="fl"><span class="fl-l">${esc(x.label)}</span>${x.note ? `<small>${esc(x.note)}</small>` : ''}
      ${bar ? `<span class="fbar ${x.amount! >= 0 ? 'pos' : 'neg'}"><i style="width:${Math.max(2, w0)}%"></i></span>` : ''}</div>
      <b class="fa">${x.amount !== undefined ? fmtAmount(x.amount, f) : ''}</b>${x.ref ? '<i class="go">›</i>' : ''}</li>`;
  }).join('');
  return `<div class="fios">
    <div class="sheet-h"><div><p class="eyebrow">Os Fios</p></div><button class="x" data-a="closefios" aria-label="Fechar">✕</button></div>
    <nav class="trail">${trail}</nav>
    <div class="knot"><h2>${esc(f.label)}</h2>${f.value !== undefined ? `<p class="kv-big">${fmtValue(f.value, f.unit)}</p>` : ''}${f.text ? `<p>${esc(f.text)}</p>` : ''}
    <p class="src">Fonte: ${esc(f.source ?? 'desconhecida')} · ${fmtDate(f.day)}</p></div>
    ${rows ? `<ul class="threads">${rows}</ul>` : '<p class="empty">Nenhuma causa registrada. É assim que o reino começou.</p>'}
    <p class="note">Toque num fio com › para segui-lo até a causa da causa.</p></div>`;
}

// ---------------- Criação do soberano: src/ui/creation.ts ----------------
function pips(n: number, base = 0) {
  return `<span class="pips" aria-label="${n} de ${SKILL_MAX}">${Array.from({ length: SKILL_MAX }, (_, i) => `<i class="${i < base ? 'b' : i < n ? 'on' : ''}"></i>`).join('')}</span>`;
}

// ---------------- render ----------------
/** Troca só as seções que mudaram. Assim um toque não se perde quando o dia vira no meio dele,
 * e nada pisca ou pula enquanto o tempo corre. */
function patch(main: HTMLElement, html: string, key: string) {
  const t = document.createElement('template');
  t.innerHTML = html;
  const next = [...t.content.children];
  const cur = [...main.children];
  if (main.dataset.k !== key || cur.length !== next.length) {
    main.dataset.k = key;
    main.replaceChildren(t.content);
    return;
  }
  next.forEach((n, i) => { if (!cur[i].isEqualNode(n)) cur[i].replaceWith(n); });
}

/** Aviso curto no pé da tela: entra uma vez, fica uns segundos e sai. Não é redesenhado a cada dia. */
let toastShown = '', toastTimer: number | undefined;
function syncToast() {
  if (S.toast === toastShown) return;
  toastShown = S.toast;
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); $('app').appendChild(el); }
  clearTimeout(toastTimer);
  if (!S.toast) { el.classList.remove('on'); return; }
  el.textContent = S.toast;
  el.classList.remove('on');
  void el.offsetWidth; // reinicia a animação só quando o texto muda
  el.classList.add('on');
  toastTimer = window.setTimeout(() => { S.toast = ''; toastShown = ''; el!.classList.remove('on'); }, 3800);
}

/** A corte anda pela maquete: cada um sai da porta da sala de ontem, passa pelo pátio e chega à de hoje, e volta. */
function animarAndantes() {
  const P = MAQUETE.portas as unknown as Record<SalaCastelo, [number, number]>, pat = MAQUETE.patio;
  const p = (x: number, y: number) => ({ left: `${(x / MAQUETE.w) * 100}%`, top: `${(y / MAQUETE.h) * 100}%` });
  document.querySelectorAll<HTMLElement & { _andou?: boolean }>('.ct-andante').forEach((el) => {
    if (el._andou) return;
    el._andou = true;
    const de = P[el.dataset.de as SalaCastelo], para = P[el.dataset.para as SalaCastelo], i = Number(el.dataset.i);
    if (reduzMov()) { Object.assign(el.style, p(...para)); return; }
    const meio = pat[i % pat.length];
    el.animate([p(...de), p(...de), p(meio[0], meio[1]), p(...para), p(...para)], { duration: 16000 + (i % 4) * 2300, delay: -((i * 3100) % 9000), iterations: Infinity, direction: 'alternate', easing: 'linear' });
  });
}

function render() {
  const main = $('main');
  const nav = $('nav');
  const over = $('over');
  if (S.creating) {
    $('hdr').innerHTML = '';
    nav.innerHTML = '';
    over.innerHTML = '';
    main.innerHTML = renderCreation(S.creating);
    return;
  }
  const w = S.w!;
  renderHeader();
  const open = visibleDispatches(w).length;
  nav.innerHTML = ([['castelo', 'Castelo', 0], ['salao', 'Salão', open], ['reino', 'Reino', 0], ['mesa', 'Mesa', w.orders.filter((o) => !o.done).length], ['tesouro', 'Tesouro', 0], ['cronica', 'Crônica', 0], ['quarto', 'Quarto', 0]] as [View, string, number][])
    .map(([v, n, c]) => `<button class="${S.view === v ? 'on' : ''}" data-a="view" data-v="${v}" ${S.view === v ? 'aria-current="page"' : ''}>${icone(v)}<span>${n}</span>${c ? `<span class="badge">${c}</span>` : ''}</button>`).join('');
  const scroll = main.scrollTop;
  if (S.view === 'reino') {
    if (!main.querySelector('#map')) main.innerHTML = renderReino(w);
    else {
      main.querySelectorAll('.layers button').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.v === S.layer));
      const cards = main.querySelector('#reino-cards');
      if (cards) cards.innerHTML = S.prov ? '' : reinoCards(w);
    }
    paintMap(w, S.layer, S.prov);
  } else {
    const V: Record<Exclude<View, 'reino'>, (w: World) => string> = { castelo: renderCastelo, salao: renderSalao, cronica: renderCronica, mesa: renderMesa, tesouro: renderTesouro, quarto: renderQuarto };
    patch(main, V[S.view](w), S.view);
    main.scrollTop = scroll;
    if (S.view === 'castelo') animarAndantes();
  }
  const desp = despAberta(w);
  if (desp && !S.fios.length) { // a despedida passa por cima de tudo o mais: é o fim de um reinado
    const xs = w.legado!.reinados;
    S.toast = ''; // nenhum aviso por cima da cerimônia
    over.innerHTML = `<div class="sheet fora cena-s desp" role="dialog" aria-label="A despedida">${despedidaHtml(w, xs[desp.i], desp.pag, desp.reler, desp.i === xs.length - 1, desp.i === xs.length - 1 ? pixelPortrait(sovFace(w), 2, 'cabeca', esc(title(w))) : '')}</div>`;
    syncToast();
    over.classList.add('dim');
    document.getElementById('reacao')?.classList.add('atras');
    return;
  }
  over.innerHTML = (S.prov && S.view === 'reino' ? `<div class="sheet prov">${provSheet(w, S.prov)}</div>` : '')
    + (S.fios.length ? `<div class="sheet fios-s">${renderFios(w)}</div>` : '')
    + (S.recap.length && !S.fios.length ? `<div class="sheet fora">${renderRecap(w)}</div>` : '')
    + (S.papo && !S.fios.length && !S.recap.length && papoDaSemana(w) ? `<div class="sheet papo">${renderPapo(w)}</div>` : '')
    + (S.cargo && S.view === 'mesa' && !S.fios.length ? `<div class="sheet cargo-s">${cargoSheet(w, S.cargo)}</div>` : '')
    + (cenaAberta(w) && !S.fios.length && !S.recap.length && !(S.papo && papoDaSemana(w)) ? `<div class="sheet fora cena-s">${renderCenaFora(w)}</div>` : '')
    + (cartaAberta(w) && !cenaAberta(w) && !S.fios.length && !S.recap.length && !(S.papo && papoDaSemana(w)) ? `<div class="sheet fora carta">${renderCarta(w)}</div>` : '');
  syncToast();
  over.classList.toggle('dim', !!S.fios.length || (!!S.cargo && S.view === 'mesa') || !!S.recap.length || (S.papo && !!papoDaSemana(w)) || (!!S.prov && S.view === 'reino') || cartaAberta(w) || !!cenaAberta(w));
  // com uma folha aberta (carta, fios, província...), o cartão de reação espera atrás dela em vez de cobrir o texto
  document.getElementById('reacao')?.classList.toggle('atras', over.classList.contains('dim'));
}

// ---------------- resultado de um teste ----------------
// Mostra a chance, segura um instante e revela. Sem dados na tela (decisão do Tales).
function showCheck(r: CheckResult) {
  if (S.speed) setSpeed(0);
  let el = document.getElementById('check');
  if (!el) { el = document.createElement('div'); el.id = 'check'; $('app').appendChild(el); }
  const p = Math.round(r.chance * 100);
  el.className = 'dim';
  el.innerHTML = `<div class="ck-card" role="dialog" aria-live="polite">
    <p class="eyebrow">${esc(SKILL_DATA[r.skill].name)}</p>
    <h3>${esc(r.title)}</h3>
    <div class="ck-meter"><i style="width:${p}%"></i><span>${p}%</span></div>
    <p class="ck-verdict" hidden>${r.success ? 'Conseguiu' : 'Falhou'}</p>
    <p class="ck-text" hidden>${esc(r.text)}</p>
    <button class="pri" data-a="closecheck" hidden>Continuar</button></div>`;
  const card = el.querySelector('.ck-card')!;
  const reveal = () => {
    tocar(r.success ? 'conseguiu' : 'falhou');
    card.classList.add(r.success ? 'ok' : 'fail');
    card.querySelectorAll('[hidden]').forEach((x) => ((x as HTMLElement).hidden = false));
  };
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce) reveal(); else { card.classList.add('rolling'); setTimeout(reveal, 900); }
}

// ---------------- reação na hora ----------------
// Camada própria, fora do redesenho de cada dia: o cartão não pisca quando o dia vira. Não para o tempo.
let reacaoTimer: number | undefined;
let reacaoDepoisDoTeste: Reacao | null = null;
function showReacao(r: Reacao | undefined) {
  if (!r) return;
  let el = document.getElementById('reacao');
  if (!el) { el = document.createElement('div'); el.id = 'reacao'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); $('app').appendChild(el); }
  clearTimeout(reacaoTimer);
  el.innerHTML = reacaoHtml(r);
  el.className = '';
  void el.offsetWidth; // reinicia as animações
  el.className = 'on';
  // a barra da estima anda depois que o cartão entrou
  requestAnimationFrame(() => requestAnimationFrame(() => el!.querySelector('.rc-estima')?.classList.add('foi')));
  const ler = 5200 + Math.min(4000, (r.fala.length + (r.gesto?.length ?? 0)) * 35); // tempo de leitura
  reacaoTimer = window.setTimeout(closeReacao, ler);
}
function closeReacao() {
  clearTimeout(reacaoTimer);
  const el = document.getElementById('reacao');
  if (!el || !el.innerHTML) return;
  el.className = 'sai';
  window.setTimeout(() => { if (el.className === 'sai') { el.innerHTML = ''; el.className = ''; } }, 200);
}

// ---------------- audiência cara a cara (PROPOSTA, 12/12/2026) ----------------
// Pedido do Tales: o jogo tem que ser gostoso de jogar, e não só apertar botões. A audiência deixa de ser um cartão
// numa lista: a pessoa atravessa o tapete, fala (a fala aparece aos poucos; um toque mostra tudo), o soberano decide,
// o selo bate na cera, a pessoa reage ali mesmo e sai. Depois, chama o próximo da fila.
// Camada própria (#palco), fora do redesenho de cada dia, para as animações não recomeçarem.
const reduzMov = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let digitar: number | undefined;
function palcoEl() {
  let el = document.getElementById('palco');
  if (!el) { el = document.createElement('div'); el.id = 'palco'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Audiência'); $('app').appendChild(el); }
  return el;
}
function abrirPalco(id: string) {
  const w = S.w;
  const d = w && visibleDispatches(w).find((x) => x.id === id);
  if (!w || !d) return;
  if (S.speed) setSpeed(0);
  closeReacao();
  S.aud = id;
  const el = palcoEl();
  const resto = filaOrdenada(w).length - 1;
  el.innerHTML = `<div class="pl-fundo" aria-hidden="true">${cena('trono', w, '', false)}</div>
    <div class="pl-rola">
      <p class="pl-topo"><span>Sala do trono</span><span>${resto > 0 ? `${resto === 1 ? 'mais uma pessoa' : `mais ${resto}`} na fila` : 'a última da fila'}</span></p>
      ${dispatchCard(w, d, true)}
    </div>
    <button class="pl-x" data-a="audsair" aria-label="Voltar ao salão">✕</button>`;
  el.className = 'on';
  el.querySelector('.pl-rola')!.scrollTop = 0;
  tocar('passos');
  const card = el.querySelector('.pl-disp') as HTMLElement;
  const q = card.querySelector('.quote') as HTMLElement | null;
  clearInterval(digitar);
  if (!q || reduzMov()) { revelar(card); return; }
  const cheio = q.innerHTML, txt = q.textContent ?? '';
  q.textContent = '';
  q.classList.add('pl-digita');
  // a fala aparece aos poucos, sem demorar mais que uns 2 segundos mesmo quando é longa
  const passo = Math.max(1, Math.ceil(txt.length / 90));
  let i = 0;
  window.setTimeout(() => {
    if (S.aud !== id) return;
    digitar = window.setInterval(() => {
      i += passo;
      if (i >= txt.length) { clearInterval(digitar); q.innerHTML = cheio; q.classList.remove('pl-digita'); revelar(card); return; }
      q.textContent = txt.slice(0, i);
    }, 22);
    (card as HTMLElement & { _fim?: () => void })._fim = () => { clearInterval(digitar); q.innerHTML = cheio; q.classList.remove('pl-digita'); revelar(card); };
  }, 520);
}
/** O resto do cartão (o que você percebe, o conselho, as opções) entra depois que a pessoa termina de falar. */
function revelar(card: HTMLElement) {
  if (!card.classList.contains('digitando')) return;
  card.classList.remove('digitando');
  card.classList.add('revela');
}
/** O selo bate: a decisão está tomada. Depois a pessoa reage e sai. */
function selar(depois: () => void) {
  const el = document.getElementById('palco');
  if (!el || !S.w) { depois(); return; }
  const selo = document.createElement('div');
  selo.className = 'pl-selo';
  selo.innerHTML = `<span class="pl-cera"><img alt="" src="${escudo(brasaoId(S.w), 'm')}"></span>`;
  el.appendChild(selo);
  el.classList.add('selando');
  window.setTimeout(() => { tocar('selo'); vibrar(18); el.classList.add('bateu'); }, reduzMov() ? 0 : 170);
  window.setTimeout(() => { el.classList.remove('selando', 'bateu'); selo.remove(); if (S.aud) depois(); }, reduzMov() ? 120 : 720);
}
/** Depois da resposta: a reação no palco e a porta para o próximo. */
function palcoDepois(r: Reacao | null | undefined, aviso = '') {
  const el = document.getElementById('palco');
  const w = S.w;
  if (!el || !w) return;
  const rola = el.querySelector('.pl-rola');
  if (!S.aud || !rola) return; // o soberano saiu do palco antes do selo terminar
  const prox = filaOrdenada(w);
  rola.innerHTML = `<p class="pl-topo"><span>Sala do trono</span><span>${prox.length ? `${prox.length} na fila` : 'fila vazia'}</span></p>
    ${r ? `<div class="pl-reage">${reacaoHtml(r)}</div>` : `<p class="pl-aviso">${esc(aviso)}</p>`}
    <div class="pl-acts">${prox.length ? `<button class="pri" data-a="audnext">Chamar o próximo</button>` : '<p class="pl-vazio">Ninguém mais espera no tapete.</p>'}
      <button data-a="audsair">Voltar ao salão</button></div>`;
  rola.scrollTop = 0;
  el.classList.add('depois');
  requestAnimationFrame(() => requestAnimationFrame(() => el.querySelector('.rc-estima')?.classList.add('foi')));
  window.setTimeout(() => tocar('saida'), 700);
}
function fecharPalco() {
  clearInterval(digitar);
  S.aud = null;
  const el = document.getElementById('palco');
  if (el) { el.innerHTML = ''; el.className = ''; }
}
/** Balãozinho de ambiente quando o soberano toca um canto do cômodo. */
const vezDoToque: Record<string, number> = {};
function balao(alvo: HTMLElement, texto: string) {
  const box = alvo.closest('.cena-box');
  if (!box || !texto) return;
  box.querySelector('.balao')?.remove();
  const b = document.createElement('p');
  b.className = 'balao';
  b.setAttribute('role', 'status');
  b.textContent = texto;
  const r = alvo.getBoundingClientRect(), br = box.getBoundingClientRect();
  const cx = ((r.left + r.width / 2 - br.left) / br.width) * 100;
  b.style.left = `${Math.min(58, Math.max(42, cx))}%`; // perto de onde tocou, sem sair da cena
  b.style.top = `${Math.max(4, ((r.top - br.top) / br.height) * 100 - 4)}%`;
  box.appendChild(b);
  window.setTimeout(() => b.classList.add('sai'), 3600);
  window.setTimeout(() => b.remove(), 4000);
}

// ---------------- tutorial ----------------
// Fica numa camada própria, fora do redesenho de cada dia, para as categorias não fecharem sozinhas.
function openHelp(cats: string[] = []) {
  if (S.speed) setSpeed(0);
  let el = document.getElementById('help');
  if (!el) { el = document.createElement('div'); el.id = 'help'; $('app').appendChild(el); }
  el.innerHTML = tutorialHtml(cats);
  el.className = 'dim';
}
function closeHelp() {
  const el = document.getElementById('help');
  if (el) { el.innerHTML = ''; el.className = ''; }
}

// ---------------- eventos ----------------
function startGame(s: Sovereign, seed = (Date.now() % 1000000)) {
  const w = createWorld(seed, s);
  bootstrap(w);
  S.w = w; S.creating = null; S.view = 'castelo'; S.prov = null; S.fios = []; S.draft = null;
  save();
  render();
}

function onClick(e: Event) {
  const fala = (e.target as HTMLElement).closest('.pl-disp.digitando') as (HTMLElement & { _fim?: () => void }) | null;
  if (fala) { fala._fim?.(); if (!fala._fim) revelar(fala); return; } // um toque enquanto a pessoa fala mostra a fala inteira
  const el = (e.target as HTMLElement).closest('[data-a]') as HTMLElement | null;
  if (!el) return;
  const a = el.dataset.a!, v = el.dataset.v ?? '';
  const w = S.w;
  if (a !== 'speed') S.toast = '';
  if (S.creating && (a.startsWith('cx') || a === 'crstart')) {
    const r = creationClick(S.creating, a, el);
    if (r === 'start') { startGame(S.creating.s); openHelp(['inicio']); return; }
    if (r) { render(); if (a === 'cxnext' || a === 'cxok' || a === 'cxback') $('main').scrollTop = 0; return; }
  }
  if (S.aud && ['view', 'tocargos', 'prov', 'draft', 'help', 'newgame'].includes(a)) fecharPalco(); // saiu do salão: a audiência fica para depois
  switch (a) {
    case 'aud': if (w) abrirPalco(v); return;
    case 'sala': S.sala = (v || null) as SalaCastelo | null; if (v) tocar('passos'); render(); return;
    case 'ouvir': if (!w) return; S.ouviu = v as SalaCastelo; S.ouviuDia = w.day; tocar('toque'); break;
    case 'ctpix': { // toque na maquete: a sala que está naquele ponto (fora delas, fecha a sala aberta)
      const r = el.getBoundingClientRect(), ev = e as MouseEvent;
      const sala = salaNoPonto((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
      if (sala === S.sala) return;
      S.sala = sala; if (sala) tocar('passos'); render(); return;
    }
    case 'audnext': { if (!w) return; const f = filaOrdenada(w); if (f.length) abrirPalco(f[0].id); else fecharPalco(); return; }
    case 'audsair': fecharPalco(); render(); return;
    case 'toque': {
      if (!w) return;
      const [sala, id] = v.split(':') as [Sala, string];
      const t = TOQUES[sala]?.find((x) => x.id === id);
      if (!t) return;
      if (t.som) tocar(t.som);
      el.classList.remove('tocou'); void el.offsetWidth; el.classList.add('tocou');
      if (t.ir === 'audiencia' && filaOrdenada(w).length) { abrirPalco(filaOrdenada(w)[0].id); return; }
      const k = `${sala}:${id}`;
      const vez = vezDoToque[k] = (vezDoToque[k] ?? -1) + 1;
      const ir = t.ir;
      const alvoDe: Record<string, string> = { mapa: '#map', livro: '.livro-mes, #livro', cronica: '.chron, .cronica', agenda: '#agenda', familia: '.familia, #familia' };
      if (ir === 'decreto') { S.draft = S.draft ?? newDraft('taxar'); render(); document.querySelector('.decree')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (ir && alvoDe[ir]) { const alvo = document.querySelector(alvoDe[ir]); if (alvo) { alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; } }
      balao(el, falaDoToque(w, sala, id, vez));
      return;
    }
    case 'view': if (S.view !== v) tocar(v === 'cronica' ? 'pagina' : 'toque'); S.view = v as View; S.fios = []; if (v !== 'reino') S.prov = null; $('main').scrollTop = 0; break;
    case 'speed': setSpeed(Number(v)); break;
    case 'layer': S.layer = v as Layer; break;
    case 'prov': S.prov = v as ProvId; if (S.view !== 'reino') { S.view = 'reino'; } break;
    case 'closeprov': S.prov = null; break;
    case 'fios': if (v) S.fios = [...S.fios, v]; break;
    case 'fiosback': S.fios = S.fios.slice(0, Number(v) + 1); break;
    case 'closefios': S.fios = []; break;
    case 'closerecap': S.recap = []; break;
    case 'closecarta': if (S.w?.carta) S.w.carta.lida = true; void save(); break;
    case 'closepapo': S.papo = false; break;
    case 'cargo': if (!w) return; cargos(w); S.cargo = v as CargoId; S.escolhido = null; break;
    case 'closecargo': S.cargo = null; S.escolhido = null; break;
    case 'tocargos': S.view = 'mesa'; S.prov = null; S.fios = []; render(); document.getElementById('cargos')?.scrollIntoView({ block: 'start' }); return;
    case 'escolher': S.escolhido = v || null; break;
    case 'nomear': {
      if (!w || !S.escolhido) return;
      const quem = S.escolhido === '-' ? '' : S.escolhido;
      const err = issue(w, { decree: { verb: 'nomear', cargo: v, quem }, publico: true });
      S.escolhido = null;
      if (err) { S.toast = err; break; }
      S.cargo = null;
      save(); render(); showReacao(w.reacao); return;
    }
    case 'papo': if (S.speed) setSpeed(0); S.papo = true; break;
    case 'cena': {
      if (!w) break;
      const cw = w;
      const err = issue(cw, { decree: { verb: 'agenda', acao: 'cena', alvo: v }, publico: true });
      if (err) { S.toast = err; break; }
      save();
      if (v === 'continuar' && !cenaAberta(cw) && papoAberto(cw)) S.papo = true; // a noite acabou e o freguês puxa conversa
      render();
      if (v !== 'continuar' && cw.lastCheck && cw.lastCheck.id.startsWith('cena:') && cw.lastCheck.day === cw.day && cw.cenaFora?.feito) showCheck(cw.lastCheck);
      return;
    }
    case 'help': openHelp(); return;
    case 'sktoggle': e.preventDefault(); S.skOpen = !S.skOpen; break;
    case 'closecheck': {
      const el2 = document.getElementById('check'); if (el2) { el2.innerHTML = ''; el2.className = ''; }
      if (S.aud && document.getElementById('palco')?.classList.contains('on')) { palcoDepois(reacaoDepoisDoTeste, 'A audiência acabou.'); reacaoDepoisDoTeste = null; return; }
      if (reacaoDepoisDoTeste) { showReacao(reacaoDepoisDoTeste); reacaoDepoisDoTeste = null; } return;
    }
    case 'closereacao': closeReacao(); return;
    case 'closehelp': closeHelp(); return;
    case 'decree': {
      if (!w) return;
      const d = JSON.parse(v) as Decree;
      const ck0 = w.lastCheck;
      const err = issue(w, { decree: d, publico: true, ...(el.dataset.d ? { dispatch: el.dataset.d } : {}) });
      if (S.aud && el.closest('#palco')) { // audiência cara a cara
        if (err) { S.toast = err; syncToast(); return; }
        const teste = (d.verb === 'persuadir' || (d.verb === 'gesto' && d.gesture.startsWith('evento:') && w.lastCheck !== ck0)) && w.lastCheck ? w.lastCheck : null;
        const r = w.reacao ?? null;
        const aviso = d.verb === 'adiar' ? `Você mandou voltar em ${POSTPONE_DAYS} dias.` : d.verb === 'dispensar' ? 'Você dispensou a audiência.' : d.verb === 'esperar' ? 'Você pediu paciência.' : `Assinado: ${describe(d)}.`;
        save(); render();
        selar(() => { if (teste) { reacaoDepoisDoTeste = r; showCheck(teste); } else palcoDepois(r, aviso); });
        return;
      }
      if (d.verb === 'persuadir' && !err && w.lastCheck) { reacaoDepoisDoTeste = w.reacao ?? null; save(); render(); showCheck(w.lastCheck); return; }
      if (d.verb === 'gesto' && d.gesture.startsWith('evento:') && !err && w.lastCheck && w.lastCheck !== ck0) { reacaoDepoisDoTeste = w.reacao ?? null; save(); render(); showCheck(w.lastCheck); return; } // risco de um acontecimento
      if (!err && w.reacao) { save(); render(); showReacao(w.reacao); return; } // a pessoa reage na hora, no lugar do aviso curto
      S.toast = err ?? (d.verb === 'esperar' ? 'Você pediu paciência.' : d.verb === 'adiar' ? `Audiência adiada por ${POSTPONE_DAYS} dias.` : d.verb === 'dispensar' ? 'Audiência dispensada. Quem pediu não gostou.' : `Assinado: ${describe(d)}.`);
      save();
      break;
    }
    case 'toagenda': document.getElementById('agenda')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
    case 'crise': S.crise = v; break;
    case 'crisetodas': S.criseTodas = true; break;
    case 'suspeito': S.suspeito = S.suspeito === v ? null : v; break;
    case 'agopen': S.agenda = S.agenda === v ? null : v as AcaoId; break;
    case 'agir': {
      if (!w) return;
      const err = issue(w, { decree: { verb: 'agenda', acao: v as AcaoId, ...(el.dataset.p ? { alvo: el.dataset.p } : {}) }, publico: true });
      S.agenda = null;
      if (v === 'abdicar') { S.abdicando = false; if (err) S.toast = err; else { if (S.speed) setSpeed(0); S.desp = null; } save(); render(); return; } // a despedida abre sozinha por cima
      if (v === 'sucessor') { S.toast = err ?? w.lastAgenda?.text ?? ''; save(); break; }
      if (!err && v === 'cortejar' && papoAberto(w)) { if (S.speed) setSpeed(0); S.papo = true; }
      if (!err && cenaAberta(w) && S.speed) setSpeed(0); // a noite disfarçada e a estrada da viagem abrem como cena // a pessoa fala logo depois (o teste, se houver, aparece por cima)
      if (!err && v === 'conversa' && papoAberto(w)) { if (S.speed) setSpeed(0); S.papo = true; save(); break; }
      if (v === 'responder') { save(); render(); if (!err && w.lastCheck && w.lastCheck.id.startsWith('papo:') && w.lastCheck.day === w.day && w.agenda?.papo?.ok !== undefined && cenaPorId(w.agenda.papo.cena)!.cena.respostas[w.agenda.papo.resp!].teste) showCheck(w.lastCheck); return; }
      if (!err && (v === 'praca' || v === 'investigar' || (v === 'cortejar' && !w.familia?.conjuge)) && w.lastCheck) { reacaoDepoisDoTeste = w.reacao ?? null; save(); render(); showCheck(w.lastCheck); return; }
      if (!err && w.reacao && !cenaAberta(w)) { save(); render(); showReacao(w.reacao); return; } // ir à província de uma crise: quem fala por ela reage na hora
      if (!err && (v === 'prender' || v === 'denunciar')) { S.suspeito = null; save(); break; } // o cartão da trama conta o que houve na cela
      S.toast = err ?? (v === 'viagem' ? (herdeiroQuePodeIr(w) ? `Falta decidir se ${herdeiroQuePodeIr(w)!.nome} vai junto.` : 'Falta escolher o regente.') : v === 'comitiva' ? 'Falta escolher o regente.' : v === 'disfarce' || v === 'regente' ? '' : w.lastAgenda?.text.split('. ')[0] + '.');
      save();
      break;
    }
    case 'draft': S.draft = newDraft(v as Decree['verb'], (el.dataset.p as ProvId) || undefined); S.view = 'mesa'; S.prov = null; $('main').scrollTop = 0; break;
    case 'verb': S.draft = newDraft(v as Decree['verb'], S.draft?.prov === 'reino' ? undefined : S.draft?.prov as ProvId); break;
    case 'sign': {
      if (!w || !S.draft) return;
      const d = draftDecree(S.draft);
      const err = issue(w, { decree: d, publico: true, text: S.draft.text.trim() || undefined });
      S.toast = err ?? `Assinado: ${describe(d)}.`;
      if (!err) S.draft = newDraft(S.draft.verb, S.draft.prov === 'reino' ? undefined : S.draft.prov as ProvId);
      save();
      break;
    }
    case 'save': save(); S.toast = 'Partida salva neste aparelho.'; break;
    case 'export': {
      const txt = JSON.stringify(w);
      navigator.clipboard?.writeText(txt).then(() => { S.toast = 'Salvamento copiado.'; render(); }, () => { S.toast = 'Não consegui copiar neste aparelho.'; render(); });
      break;
    }
    case 'import': S.importing = !S.importing; break;
    case 'doimport': {
      try {
        const t = (document.getElementById('imp') as HTMLTextAreaElement).value;
        const nw = migrate(JSON.parse(t));
        if (!nw) throw new Error();
        S.w = nw; S.importing = false; S.toast = 'Partida carregada.'; save();
      } catch { S.toast = 'Esse texto não é um salvamento do Imperium.'; }
      break;
    }
    case 'abdicarask': S.abdicando = true; break;
    case 'abdicarno': S.abdicando = false; break;
    case 'desp': {
      if (!w) return;
      if (v.startsWith('ler:')) { S.desp = { i: Number(v.slice(4)), pag: 0, reler: true }; break; }
      const d = despAberta(w);
      if (!d) break;
      if (v === 'prox') d.pag = Math.min(PAGINAS - 1, d.pag + 1);
      else if (v === 'ant') d.pag = Math.max(0, d.pag - 1);
      else { // fim ou fechar
        const r = w.legado!.reinados[d.i];
        if (!d.reler && r.lembranca) { r.lembranca.vista = true; S.view = 'castelo'; S.toast = `Longa vida ${w.sovereign.title === 'rainha' ? 'à rainha' : 'ao rei'} ${w.sovereign.name}!`; }
        S.desp = null;
        void save();
      }
      render();
      $('over').querySelector('.sheet')?.scrollTo({ top: 0 });
      return;
    }
    case 'wipeask': S.apagando = true; break;
    case 'wipeno': S.apagando = false; break;
    case 'wipeyes':
      setSpeed(0);
      void wipe().then(() => {
        S.apagando = false; S.w = null; S.view = 'castelo'; S.recap = []; S.fios = []; S.prov = null; S.draft = null;
        S.creating = newCreating(defaultSov()); S.toast = 'Salvamento apagado. Uma nova história começa.';
        render();
      });
      return;
    case 'newgame': setSpeed(0); S.creating = newCreating(w?.sovereign ?? defaultSov()); break;
  }
  render();
}

function onInput(e: Event) {
  const el = e.target as HTMLInputElement;
  const k = el.dataset.in;
  if (!k) return;
  if (S.creating && creationInput(S.creating, el)) return;
  if (k === 'autopause') { S.autoPause = el.checked; return; }
  if (k === 'som') { ligarSom(el.checked); tocar('toque'); return; }
  const d = S.draft;
  if (!d) return;
  switch (k) {
    case 'd-prov': d.prov = el.value as ProvId | 'reino'; if (d.verb === 'taxar' && d.prov !== 'reino') d.rate = S.w!.provinces[d.prov].taxRate; break;
    case 'd-rate': d.rate = Number(el.value) / 100; break;
    case 'd-months': d.months = Number(el.value); break;
    case 'd-qty': d.qty = Number(el.value); break;
    case 'd-share': d.share = Number(el.value) / 100; break;
    case 'd-from': d.from = el.value as ProvId; break;
    case 'd-to': d.to = el.value as ProvId; break;
    case 'd-amount': d.amount = Number(el.value); break;
    case 'd-house': d.house = el.value as HouseId; break;
    case 'd-text': d.text = el.value; return; // não re-renderiza enquanto digita
  }
  const form = $('main').querySelector('.decree');
  if (!form) return;
  if (el.type === 'range' && e.type === 'input') {
    // durante o arrasto, só troca os rótulos e o pergaminho; o controle fica intacto
    const tmp = document.createElement('div');
    tmp.innerHTML = draftForm(S.w!, d);
    const nb = tmp.querySelectorAll('.form label > b'), ob = form.querySelectorAll('.form label > b');
    ob.forEach((b, i) => { if (nb[i]) b.textContent = nb[i].textContent; });
    const ns = tmp.querySelector('.scroll'), os = form.querySelector('.scroll');
    const txt = os?.querySelector('textarea')?.value;
    if (ns && os) { os.replaceWith(ns); const ta = ns.querySelector('textarea'); if (ta && txt !== undefined) ta.value = txt; }
    const nf = tmp.querySelector('.form .note'), of = form.querySelector('.form .note');
    if (nf && of) of.textContent = nf.textContent;
    return;
  }
  if (el.type === 'range' || e.type === 'change') form.outerHTML = draftForm(S.w!, d);
}

function defaultSov(): Sovereign {
  return { name: 'Aldo', title: 'rei', age: 34, oficio: 'faxineiro', origem: 'caldris', laco: 'verdade', traits: ['honesto'], look: { skin: 1, hair: 1, hairStyle: 1, beard: 1, scar: false, build: 1 } };
}

declare global { interface Window { claude?: { hot?: { snapshot?: (f: () => unknown) => void; ready?: (f: (d: unknown) => void) => void; data?: unknown } } } }

/** Tela fixa: sem pinça, sem toque duplo para ampliar (o iPhone ignora user-scalable=no). */
function lockZoom() {
  const stop = (e: Event) => e.preventDefault();
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('gesturechange', stop, { passive: false });
  document.addEventListener('touchmove', (e) => { if ((e as TouchEvent).touches.length > 1) e.preventDefault(); }, { passive: false });
}

export async function boot() {
  lockZoom();
  document.addEventListener('click', onClick);
  document.addEventListener('pointerdown', acordar, { passive: true });
  document.addEventListener('input', onInput);
  document.addEventListener('change', onInput);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (S.fios.length) S.fios = []; else S.prov = null; render(); }
    if (e.key === ' ' && S.w && !S.creating && (e.target as HTMLElement).tagName !== 'TEXTAREA' && (e.target as HTMLElement).tagName !== 'INPUT') { e.preventDefault(); setSpeed(S.speed ? 0 : 1); render(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.claude?.hot?.snapshot?.(() => ({ w: S.w, view: S.view }));
  const start = async (data: unknown) => {
    const hot = data as { w?: World; view?: View } | undefined;
    const saved = migrate(hot?.w ?? (await load()));
    if (saved) {
      S.w = saved; S.view = hot?.view ?? 'castelo';
      if (!hot?.w) { S.recap = recap(saved); markSession(saved); void save(); }
      render();
    }
    else { S.creating = newCreating(defaultSov()); render(); }
  };
  if (window.claude?.hot?.ready) window.claude.hot.ready((d) => { void start(d); });
  else await start(window.claude?.hot?.data);
}
void GOOD_DATA; void totalPop;
