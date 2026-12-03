// Retrato do soberano em pixel art (PROPOSTA, 29/11/2026): busto numa grade real de 40×48,
// desenhado pixel a pixel por regras, sem gerador de imagem. Mesma família de cores das maquetes
// (assets/salas/paleta.png); só os tons de pele e de cabelo saem da paleta, porque o jogador escolhe.
// Determinístico: o mesmo rosto dá sempre os mesmos pixels.
import type { Face } from './portrait';

export const PW = 40, PH = 48;

// tons de pele: luz, base, sombra, sombra funda
const SKINS = [
  ['#f2d2b2', '#deb08c', '#b98466', '#8a5a44'],
  ['#e4b68c', '#c99268', '#a06e4c', '#74482f'],
  ['#cc9064', '#a86f48', '#82522f', '#5c3720'],
  ['#a06c48', '#7c5034', '#5e3a24', '#3f2716'],
  ['#74503a', '#573826', '#42291b', '#2b1a10'],
];
// cabelo: luz, base, sombra
const HAIRS = [
  ['#3a2c24', '#1f1712', '#110c09'],
  ['#5e3e26', '#3f2819', '#26170e'],
  ['#8c5a32', '#6e4325', '#4a2b16'],
  ['#c4935a', '#a8763f', '#7a5228'],
  ['#e2cc9c', '#cdb48a', '#9e8660'],
  ['#a44a26', '#7a3219', '#52200f'],
];
const GRAY = ['#d8d2c6', '#b0aaa0', '#827c74'];
const C = {
  bg: '#111c33', bg2: '#16213b', out: '#170f0f',
  eyeW: '#e8dcc4', eye: '#170f0f',
  gold: '#c99657', goldL: '#f0cf86', goldD: '#9e6029', goldDD: '#69351a',
  wine: '#541c20', wineL: '#7a2a2c', wineD: '#3a1214',
  erm: '#e8dcc4', ermD: '#c0b2a2',
  tun: '#4d352b', tunL: '#6c5548', tunD: '#29130d',
  gem: '#364362', gemR: '#b33a30',
};

function hex(s: string) { return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); }
function mix(a: string, b: string, t: number) {
  const A = hex(a), B = hex(b);
  return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, '0')).join('');
}

type Grid = (string | null)[][];

/** Os pixels do retrato, linha a linha (null = fundo). Exportado para os testes. */
export function portraitPixels(f: Face): Grid {
  const g: Grid = Array.from({ length: PH }, () => Array<string | null>(PW).fill(null));
  const set = (x: number, y: number, c: string) => { if (x >= 0 && x < PW && y >= 0 && y < PH) g[y][x] = c; };
  const get = (x: number, y: number) => (x >= 0 && x < PW && y >= 0 && y < PH ? g[y][x] : null);

  const sk = SKINS[((f.skin % 5) + 5) % 5];
  const gray = Math.max(0, Math.min(1, (f.age - 42) / 26));
  const hb = HAIRS[((f.hair % 6) + 6) % 6].map((c, i) => mix(c, GRAY[i], gray * 0.85));
  const fem = f.female;
  const cx = 19.5; // centro entre as colunas 19 e 20
  const build = fem ? 0 : (f.build % 3);
  const rx = fem ? 7.3 : 7.6 + build * 0.6;
  const cy = 19, ry = 10;
  const crown = f.wear === 'coroa';
  const royal = f.mantle === 'real';
  const style = f.hairStyle % 5;

  // ---------- corpo ----------
  for (let y = 33; y < PH; y++) {
    const hw = Math.min(fem ? 16.5 : 18.5, 5 + (y - 32) * 2.4);
    for (let x = 0; x < PW; x++) {
      const dx = x + 0.5 - cx;
      if (Math.abs(dx) > hw) continue;
      const edge = hw - Math.abs(dx);
      let c: string;
      if (royal) c = dx > hw * 0.35 ? C.wineD : dx < -hw * 0.55 && edge > 1 ? C.wineL : C.wine;
      else c = dx > hw * 0.35 ? C.tunD : dx < -hw * 0.55 && edge > 1 ? C.tunL : C.tun;
      set(x, y, c);
    }
  }
  // gola: arminho na real, abertura em V na simples
  if (royal) {
    for (let y = 33; y <= 37; y++) {
      const hw = Math.min(17, 5.5 + (y - 32) * 2.6);
      for (let x = 0; x < PW; x++) {
        const dx = x + 0.5 - cx;
        if (Math.abs(dx) > hw || Math.abs(dx) < 2.5 + (y - 33) * 0.2) continue;
        if (y === 37 && Math.abs(dx) < hw - 3) continue;
        const spot = (x * 7 + y * 3) % 11 === 0 && y > 33 && y < 37;
        set(x, y, spot ? C.out : dx > 4 ? C.ermD : C.erm);
      }
    }
    // fecho de ouro e corrente
    set(19, 38, C.goldL); set(20, 38, C.gold); set(19, 39, C.gold); set(20, 39, C.goldD);
    for (let i = 0; i < 6; i++) { set(13 + i, 38 + Math.floor(i / 3), i % 2 ? C.goldD : C.gold); set(26 - i, 38 + Math.floor(i / 3), i % 2 ? C.goldD : C.gold); }
  } else {
    for (let y = 33; y <= 39; y++) {
      const w = Math.max(0, 3 - Math.floor((y - 33) / 2));
      for (let x = Math.round(cx - w - 0.5); x <= Math.round(cx + w - 0.5); x++) set(x, y, y < 36 ? sk[2] : sk[1]);
    }
    for (let y = 34; y <= 40; y++) { set(Math.round(cx - 4.5 + (y - 34) * 0.5), y, C.tunD); set(Math.round(cx + 3.5 - (y - 34) * 0.5), y, C.tunD); }
    set(19, 41, C.ermD); set(20, 41, C.ermD); // cordão
  }

  // ---------- pescoço ----------
  const nw = fem ? 2.6 : 3.2 + build * 0.3;
  for (let y = 26; y <= 34; y++) for (let x = 0; x < PW; x++) {
    const dx = x + 0.5 - cx;
    if (Math.abs(dx) > nw - (y > 30 ? 0 : 0.4)) continue;
    if (royal && y >= 33 && Math.abs(dx) > 1.5) continue;
    if (!royal && y >= 34 && get(x, y)) continue;
    set(x, y, y < 30 ? sk[3] : dx > 0.5 ? sk[2] : sk[1]);
  }

  // ---------- cabeça ----------
  const inHead = (x: number, y: number) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const k = dy > 0 ? 1 - 0.3 * Math.pow(dy / ry, 2) - (fem ? 0.05 : 0) : 1;
    return Math.pow(dx / (rx * k), 2) + Math.pow(dy / ry, 2) <= 1;
  };
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    if (!inHead(x, y)) continue;
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    let c = sk[1];
    if (dx > rx * 0.42 || dy > ry * 0.78) c = sk[2];
    if (dx > rx * 0.78 && dy > -ry * 0.5) c = sk[3];
    if (dx < -rx * 0.5 && dx > -rx * 0.85 && dy > ry * 0.12 && dy < ry * 0.38) c = sk[0];
    if (dx < -rx * 0.15 && dx > -rx * 0.6 && dy < -ry * 0.35 && dy > -ry * 0.7) c = sk[0];
    if (dx < -rx * 0.88) c = sk[2];
    set(x, y, c);
  }
  // orelhas
  const eL = Math.floor(cx - rx - 0.5), eR = Math.ceil(cx + rx - 0.5);
  for (let y = 19; y <= 22; y++) { set(eL, y, y === 19 || y === 22 ? sk[2] : sk[1]); set(eR, y, sk[3]); }
  set(eL, 20, sk[2]);

  // ---------- traços ----------
  const ey = 20;
  const mood = Math.max(-1, Math.min(1, f.mood / 70));
  // sobrancelhas
  const brow = hb[2];
  const ex = f.expr;
  const bt = mood < -0.4 ? 1 : 0; // franzidas: ponta de dentro desce
  // altura de cada pedaço da sobrancelha (fora, meio, dentro) conforme a expressão
  const browY: [number, number, number] = ex === 'bravo' ? [-4, -3, -2] : ex === 'triste' ? [-3, -3, -4] : ex === 'surpreso' ? [-4, -4, -4] : [-3, -3, -3 + bt];
  const browC = ex === 'bravo' ? mix(brow, C.out, 0.6) : brow;
  for (const [x0, dir] of [[15, 1], [24, -1]] as const) {
    for (let i = 0; i < 3; i++) set(x0 + i * dir, ey + browY[i], browC);
  }
  // olhos: pálpebra, branco e pupila
  for (const [ox, pup] of [[15, 16], [22, 23]]) {
    set(ox, ey - 1, sk[3]); set(ox + 1, ey - 1, sk[3]); set(ox + 2, ey - 1, sk[2]);
    set(ox, ey, C.eyeW); set(ox + 1, ey, C.eyeW); set(ox + 2, ey, sk[2]);
    set(pup, ey, C.eye);
  }
  set(17, ey, sk[1]); set(22, ey, C.eyeW);
  if (ex === 'alegre') {
    // olhos fechados de riso: dois arcos
    for (const ox of [15, 22]) { set(ox, ey, C.eye); set(ox + 1, ey - 1, C.eye); set(ox + 2, ey, C.eye); set(ox + 1, ey, sk[1]); set(ox, ey - 1, sk[1]); set(ox + 2, ey - 1, sk[1]); }
  } else if (ex === 'surpreso') {
    // olhos arregalados: o branco sobe uma linha
    for (const ox of [15, 22]) { set(ox, ey - 1, C.eyeW); set(ox + 1, ey - 1, C.eyeW); }
  } else if (ex === 'bravo') {
    // pálpebra pesada
    const lid = mix(sk[3], C.out, 0.5);
    for (const ox of [15, 22]) { set(ox, ey - 1, lid); set(ox + 1, ey - 1, lid); set(ox + 2, ey - 1, lid); }
    // rosto vermelho de raiva nas bochechas
    const flush = mix(sk[1], '#c0392b', 0.35);
    for (const [x, y] of [[15, ey + 2], [16, ey + 2], [15, ey + 3], [23, ey + 2], [24, ey + 2], [24, ey + 3]]) set(x, y, flush);
  } else if (ex === 'triste') {
    set(15, ey + 1, '#9cc4e4'); set(15, ey + 2, '#7aa6cc'); // uma lágrima
  }
  // nariz
  set(19, ey + 1, sk[0]); set(20, ey + 1, sk[2]); set(20, ey + 2, sk[2]); set(20, ey + 3, sk[3]);
  set(18, ey + 3, sk[2]); set(19, ey + 3, sk[3]);
  // boca
  const my = ey + 6;
  const lip = fem ? mix(sk[2], '#a0303a', 0.45) : sk[3];
  const inside = C.wineD;
  if (ex === 'alegre') {
    // riso aberto: cantos para cima, dentes e o escuro da boca
    set(16, my - 1, lip); set(22, my - 1, lip); set(16, my, lip); set(22, my, lip);
    for (let x = 17; x <= 21; x++) set(x, my, C.eyeW);
    set(17, my + 1, lip); set(21, my + 1, lip); for (let x = 18; x <= 20; x++) set(x, my + 1, inside);
    for (let x = 18; x <= 20; x++) set(x, my + 2, lip);
  } else if (ex === 'bravo') {
    // lábios apertados numa linha escura, cantos para baixo
    const tight = mix(lip, C.out, 0.45);
    for (let x = 17; x <= 21; x++) set(x, my, tight);
    set(16, my + 1, tight); set(22, my + 1, tight);
  } else if (ex === 'triste') {
    for (let x = 18; x <= 20; x++) set(x, my, lip);
    set(17, my + 1, lip); set(21, my + 1, lip);
  } else if (ex === 'surpreso') {
    // boca em O
    for (let x = 18; x <= 20; x++) { set(x, my, lip); set(x, my + 2, lip); }
    set(17, my + 1, lip); set(21, my + 1, lip); for (let x = 18; x <= 20; x++) set(x, my + 1, inside);
  } else {
    for (let x = 17; x <= 21; x++) set(x, my, lip);
    if (fem) { set(18, my + 1, mix(sk[1], '#b04050', 0.3)); set(19, my + 1, mix(sk[1], '#b04050', 0.3)); set(20, my + 1, sk[2]); }
    else set(19, my + 1, sk[2]);
    if (mood > 0.35) { set(16, my - 1, lip); set(22, my - 1, lip); set(17, my, sk[1]); }
    if (mood < -0.35) { set(16, my + 1, lip); set(22, my + 1, lip); }
  }
  const mouthRows = ex === 'alegre' || ex === 'surpreso' ? 2 : ex ? 1 : 0; // linhas abaixo da boca que a barba não cobre
  // idade
  if (f.age > 44) { set(15, ey + 1, sk[2]); set(23, ey + 1, sk[3]); set(16, ey + 3, sk[2]); set(22, ey + 4, sk[3]); set(16, ey + 4, sk[2]); }
  if (f.age > 56) { for (let x = 17; x <= 21; x++) if (x !== 19) set(x, ey - 5, sk[2]); set(14, ey + 2, sk[2]); }
  // cicatriz: corta a sobrancelha esquerda e desce pela bochecha
  if (f.scar) {
    const sc = mix(sk[0], '#d08a80', 0.5);
    [[16, ey - 4], [16, ey - 3], [15, ey + 2], [15, ey + 3], [14, ey + 4]].forEach(([x, y]) => set(x, y, sc));
    set(16, ey - 2, sk[3]);
  }

  // ---------- barba ----------
  if (!fem && f.beard > 0) {
    const full = f.beard >= 2;
    const [bl, bb, bd] = hb;
    for (let y = ey + 3; y < PH; y++) for (let x = 0; x < PW; x++) {
      const dx = x + 0.5 - cx;
      const head = inHead(x, y);
      const below = full && y <= 31 + build && Math.abs(dx) < (rx - 1.5) * (1 - (y - 28) / 9);
      if (!head && !below) continue;
      if (y === ey + 3 && Math.abs(dx) > rx - 1.2) { set(x, y, bd); continue; }
      if (y === ey + 3) continue;
      if (y === ey + 4 && Math.abs(dx) > 2.6 && Math.abs(dx) < rx - 1.5) continue; // bochecha livre
      if (y >= my && y <= my + mouthRows && Math.abs(dx) < (y === my ? 2.6 : 3.6)) continue; // boca
      if (!full && y > ey + 4 && Math.abs(dx) > rx - 1.2) { set(x, y, bd); continue; }
      set(x, y, dx > rx * 0.35 ? bd : dx < -rx * 0.4 ? bl : bb);
    }
    // bigode
    for (let x = 16; x <= 22; x++) set(x, ey + 5, x > 20 ? bd : bb);
    set(19, ey + 5, bd);
  }

  // ---------- cabelo ----------
  const [hl, hbse, hd] = hb;
  const capTop = cy - ry - 1.2;
  const inCap = (x: number, y: number, grow = 1.2) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    return Math.pow(dx / (rx + grow), 2) + Math.pow(dy / (ry + grow), 2) <= 1;
  };
  const hairPix = (x: number, y: number) => {
    const dx = x + 0.5 - cx;
    const c = dx > rx * 0.3 ? hd : dx < -rx * 0.3 && y < cy - 4 ? hl : hbse;
    set(x, y, ((x * 3 + (y >> 1)) % 7 === 0 && c === hbse) ? hd : ((x * 5 + y) % 11 === 0 && c === hd) ? hbse : c);
  };
  if (fem) {
    // 0 solta, 1 trança, 2 coque, 3 curta
    const fs = style % 4;
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const dx = x + 0.5 - cx;
      const top = inCap(x, y) && y < cy - 3.5 + (Math.abs(dx) > 3 ? 2 : 0) && y >= capTop;
      const sideLen = fs === 0 ? 40 : fs === 3 ? 27 : 24;
      const side = y >= cy - 4 && y <= sideLen && Math.abs(dx) > rx - 1.2 && Math.abs(dx) <= rx + (fs === 0 ? 2.4 : 1.2) - (y > 30 ? 0 : 0);
      const back = fs === 0 && y > 28 && y <= 40 && Math.abs(dx) > nw && Math.abs(dx) < rx + 2.4 - (y - 28) * 0.05 && !(royal && false);
      if (top || side || back) hairPix(x, y);
    }
    // repartido ao meio
    for (let y = Math.ceil(capTop) + 1; y < cy - 5; y++) set(19, y, hd);
    if (fs === 2) for (let y = 4; y <= 8; y++) for (let x = 16; x <= 23; x++) if (Math.pow((x + 0.5 - cx) / 4, 2) + Math.pow((y - 6) / 2.6, 2) <= 1) hairPix(x, y);
    if (fs === 1) for (let y = 23; y <= 42; y++) { const x = 27 + (y > 30 ? 1 : 0); set(x, y, y % 2 ? hbse : hd); set(x + 1, y, y % 2 ? hd : hl); }
  } else {
    // 0 curto, 1 franja, 2 médio, 3 longo, 4 calvo
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const dx = x + 0.5 - cx, adx = Math.abs(dx);
      let on = false;
      if (style === 4) on = inCap(x, y, 0.8) && y >= cy - 5 && y <= cy + 1 && adx > rx - 1.3;
      else {
        const line = style === 1 ? cy - 4 + (x % 3 === 0 ? 1 : 0) : style === 0 ? cy - 5.5 + (adx > 4.5 ? 2 : adx > 3 ? 1 : 0) : cy - 5 + (adx > 4 ? 2 : 0);
        on = inCap(x, y, style === 0 ? 0.9 : 1.3) && y >= capTop && y < line;
        const sideTo = style === 0 ? cy + 0.5 : style === 1 ? cy + 1 : style === 2 ? cy + 7 : 38;
        if (y >= line - 1 && y <= sideTo && adx > rx - (style >= 2 ? 1.2 : 0.8) && adx <= rx + (style >= 2 ? 1.6 : 1)) on = true;
        if (style === 3 && y > 28 && y <= 38 && adx > nw + 0.5 && adx < rx + 1.6) on = true;
      }
      if (on) hairPix(x, y);
    }
    if (style === 4) { set(16, Math.ceil(capTop) + 3, sk[0]); set(17, Math.ceil(capTop) + 2, sk[0]); }
  }

  // ---------- coroa ----------
  if (crown) {
    const by = Math.round(cy - ry + 1.5);
    const x0 = Math.round(cx - rx - 0.5), x1 = Math.round(cx + rx - 0.5);
    for (let x = x0; x <= x1; x++) {
      set(x, by, x > 23 ? C.goldD : C.gold);
      set(x, by + 1, x > 23 ? C.goldDD : C.goldD);
      set(x, by - 1, x > 23 ? C.goldD : C.goldL);
    }
    const tips = [x0, Math.round((x0 + 19) / 2), 19, 20, Math.round((x1 + 20) / 2), x1];
    for (const t of tips) { set(t, by - 2, t > 23 ? C.goldD : C.gold); set(t, by - 3, C.goldL); }
    set(19, by - 4, C.goldL); set(20, by - 4, C.gold);
    set(19, by, C.gemR); set(20, by, C.gemR); set(x0 + 3, by, C.gem); set(x1 - 3, by, C.gem);
  }

  // ---------- chapéus e elmos de quem pede audiência (arte da direção de arte, 29/11/2026) ----------
  const topo = Math.round(cy - ry); // primeira linha da cabeça
  const larg = (y: number) => { let n = 0; for (let x = 0; x < PW; x++) if (inHead(x, y)) n++; return n; };
  const linha = (y: number, x0: number, x1: number, cor: (x: number) => string) => { for (let x = x0; x <= x1; x++) set(x, y, cor(x)); };
  const metade = (x: number, luz: string, base: string, sombra: string) => (x < 16 ? luz : x > 23 ? sombra : base);
  if (f.wear === 'elmo') {
    const aco = ['#c9ccd2', '#8d939c', '#5b6069'];
    for (let y = topo - 1; y <= topo + 8; y++) {
      const w2 = Math.max(larg(Math.max(y, topo)), 8) / 2 + 1;
      linha(y, Math.round(cx - w2), Math.round(cx + w2 - 1), (x) => metade(x, aco[0], aco[1], aco[2]));
    }
    linha(topo + 8, Math.round(cx - rx - 1), Math.round(cx + rx), () => aco[2]); // aba
    for (let y = topo + 9; y <= topo + 13; y++) { set(19, y, aco[1]); set(20, y, aco[2]); } // proteção do nariz
    set(19, topo + 2, aco[0]); set(18, topo + 3, aco[0]);
  } else if (f.wear === 'capuz') {
    const pano = ['#5f6b4e', '#47513a', '#2f3626']; // lã verde-cinza: não se confunde com cabelo
    for (let y = topo - 1; y <= cy + 9; y++) {
      const w2 = (y <= topo + 7 ? Math.max(larg(Math.max(y, topo)), 8) / 2 + 1 : rx + 2);
      for (let x = Math.round(cx - w2); x <= Math.round(cx + w2 - 1); x++) {
        const dentro = y > topo + 6 && Math.abs(x + 0.5 - cx) < rx - 1.5; // o rosto aparece no meio
        if (!dentro) set(x, y, metade(x, pano[0], pano[1], pano[2]));
      }
    }
  } else if (f.wear === 'chapeu') {
    const feltro = ['#5a4a3a', '#3d3128', '#271f19'];
    for (let y = topo - 4; y <= topo + 2; y++) linha(y, Math.round(cx - 5), Math.round(cx + 4), (x) => metade(x, feltro[0], feltro[1], feltro[2]));
    linha(topo + 1, Math.round(cx - 5), Math.round(cx + 4), () => '#7a3a26'); // fita
    linha(topo + 3, Math.round(cx - rx - 3), Math.round(cx + rx + 2), (x) => metade(x, feltro[1], feltro[1], feltro[2]));
    linha(topo + 4, Math.round(cx - rx - 2), Math.round(cx + rx + 1), () => feltro[2]);
  } else if (f.wear === 'gorro') {
    const pano = ['#8e3a3f', '#6b2a30', '#4a1c21'];
    for (let y = topo - 2; y <= topo + 3; y++) {
      const w2 = Math.max(larg(Math.max(y, topo)), 9) / 2 + 0.5;
      linha(y, Math.round(cx - w2), Math.round(cx + w2 - 1), (x) => metade(x, pano[0], pano[1], pano[2]));
    }
  } else if (f.wear === 'diadema') {
    linha(topo + 4, Math.round(cx - rx + 1), Math.round(cx + rx - 2), (x) => (x > 23 ? C.goldD : C.gold));
    set(19, topo + 3, C.goldL); set(20, topo + 3, C.gold); set(19, topo + 4, C.gem);
  } else if (f.wear === 'tonsura') {
    for (let y = topo; y <= topo + 3; y++) { const w2 = larg(y) / 2 - 0.5; linha(y, Math.round(cx - w2), Math.round(cx + w2 - 1), (x) => (x > 22 ? sk[2] : sk[1])); }
  }

  // ---------- contorno ----------
  const filled = g.map((r) => r.map((c) => c !== null));
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    if (filled[y][x]) continue;
    const n = (filled[y - 1]?.[x]) || (filled[y + 1]?.[x]) || filled[y][x - 1] || filled[y][x + 1];
    if (n) g[y][x] = C.out;
  }
  return g;
}

/** SVG do retrato. `px` = tamanho de cada pixel na tela (inteiro); `crop` mostra só cabeça e ombros. */
export function pixelPortrait(f: Face, px = 4, crop: 'busto' | 'cabeca' = 'busto', label = 'Retrato do soberano'): string {
  const g = portraitPixels(f);
  const [vx, vy, vw, vh] = crop === 'cabeca' ? [6, 4, 28, 28] : [0, 0, PW, PH];
  let rects = '';
  for (let y = vy; y < vy + vh; y++) {
    let x = vx;
    while (x < vx + vw) {
      const c = g[y][x] ?? ((x + y) % 2 && y > 30 ? C.bg2 : C.bg);
      let x2 = x + 1;
      while (x2 < vx + vw && (g[y][x2] ?? ((x2 + y) % 2 && y > 30 ? C.bg2 : C.bg)) === c) x2++;
      rects += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" fill="${c}"/>`;
      x = x2;
    }
  }
  return `<svg class="pxp" role="img" aria-label="${label}" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw * px}" height="${vh * px}" shape-rendering="crispEdges">${rects}</svg>`;
}
