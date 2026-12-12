// Sons do palácio (PROPOSTA de 12/12/2026): tudo sintetizado na hora com Web Audio, sem arquivos.
// Só a interface toca som; o motor não sabe que ele existe. O jogador liga e desliga no Quarto.
// iOS só libera o áudio depois de um toque: o contexto nasce no primeiro toque na tela.

type Ctx = AudioContext;
let ctx: Ctx | null = null;
let mestre: GainNode | null = null;
let ligado = true;
const CHAVE = 'imperium-som';

try { ligado = localStorage.getItem(CHAVE) !== '0'; } catch { /* sem armazenamento: fica ligado */ }

export function somLigado() { return ligado; }
export function ligarSom(v: boolean) {
  ligado = v;
  try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch { /* ignora */ }
  if (v) acordar();
}

/** Cria (ou retoma) o áudio. Chamado no primeiro toque, porque o iOS exige um gesto. */
export function acordar() {
  if (!ligado) return;
  try {
    if (!ctx) {
      const AC = (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
      if (!AC) return;
      ctx = new AC();
      mestre = ctx.createGain();
      mestre.gain.value = 0.32; // volume geral (PROPOSTA)
      mestre.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { ctx = null; }
}

function pronto(): Ctx | null {
  if (!ligado || !ctx || !mestre || ctx.state !== 'running') return null;
  return ctx;
}

let ruidoBuf: AudioBuffer | null = null;
function ruido(c: Ctx) {
  if (!ruidoBuf) {
    ruidoBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = ruidoBuf.getChannelData(0);
    let s = 0x2f6e2b1; // ruído fixo (não precisa de sorteio)
    for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }
  }
  return ruidoBuf;
}

/** Um estouro de ruído filtrado: passos, papel, madeira. */
function sopro(c: Ctx, t: number, dur: number, freq: number, tipo: BiquadFilterType, vol: number, q = 1) {
  const src = c.createBufferSource();
  src.buffer = ruido(c);
  const f = c.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(mestre!);
  src.start(t, (t * 7.31) % 0.8); src.stop(t + dur + 0.02);
}

/** Uma nota curta: sino, moeda, corda. */
function nota(c: Ctx, t: number, freq: number, dur: number, vol: number, forma: OscillatorType = 'sine', desce = 1) {
  const o = c.createOscillator(); o.type = forma;
  o.frequency.setValueAtTime(freq, t);
  if (desce !== 1) o.frequency.exponentialRampToValueAtTime(freq * desce, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(mestre!);
  o.start(t); o.stop(t + dur + 0.02);
}

export type Som = 'passos' | 'saida' | 'selo' | 'moedas' | 'sino' | 'pagina' | 'tambor' | 'conseguiu' | 'falhou' | 'toque' | 'fogo' | 'latido' | 'madeira';

export function tocar(s: Som) {
  const c = pronto();
  if (!c) return;
  const t = c.currentTime + 0.01;
  switch (s) {
    case 'passos': // alguém atravessa o tapete até o trono
      for (let i = 0; i < 4; i++) sopro(c, t + i * 0.26, 0.09, 260 + (i % 2) * 40, 'lowpass', 0.5 - i * 0.05);
      break;
    case 'saida': // e vai embora, mais baixo
      for (let i = 0; i < 3; i++) sopro(c, t + i * 0.24, 0.08, 240, 'lowpass', 0.32 - i * 0.08);
      break;
    case 'selo': // o sinete bate na cera
      nota(c, t, 110, 0.22, 0.9, 'sine', 0.4);
      sopro(c, t, 0.05, 1800, 'bandpass', 0.35, 0.8);
      sopro(c, t + 0.03, 0.16, 500, 'lowpass', 0.25);
      break;
    case 'moedas': // moedas na mesa do tesoureiro
      [0, 0.05, 0.11, 0.15, 0.22].forEach((d, i) => { nota(c, t + d, 2400 + ((i * 523) % 1300), 0.16, 0.12, 'triangle'); nota(c, t + d, 3900 + ((i * 331) % 900), 0.08, 0.05, 'sine'); });
      break;
    case 'sino': // o sino da capela abre a semana
      [[523, 0.3, 2.4], [523 * 2.76, 0.08, 1.2], [523 * 5.4, 0.04, 0.6], [523 * 0.5, 0.12, 2.8]].forEach(([f, v, d]) => nota(c, t, f, d, v));
      break;
    case 'pagina': // papel que se vira
      sopro(c, t, 0.22, 3200, 'bandpass', 0.22, 0.6);
      sopro(c, t + 0.08, 0.14, 5200, 'highpass', 0.08);
      break;
    case 'tambor': // problema chegando
      [0, 0.32, 0.5].forEach((d, i) => { nota(c, t + d, 70, 0.35, 0.7 - i * 0.1, 'sine', 0.55); sopro(c, t + d, 0.08, 400, 'lowpass', 0.3); });
      break;
    case 'conseguiu':
      [[392, 0], [523, 0.11], [659, 0.22]].forEach(([f, d]) => nota(c, t + d, f, 0.5, 0.22, 'triangle'));
      break;
    case 'falhou':
      [[392, 0], [349, 0.14], [262, 0.3]].forEach(([f, d]) => nota(c, t + d, f, 0.55, 0.2, 'triangle'));
      break;
    case 'toque': // toque leve num botão
      nota(c, t, 900, 0.04, 0.06, 'square', 0.7);
      break;
    case 'fogo': // a lenha estala
      for (let i = 0; i < 7; i++) sopro(c, t + ((i * 0.137) % 0.9), 0.03, 2500 + i * 300, 'bandpass', 0.25, 2);
      break;
    case 'latido': // o cão velho resmunga
      nota(c, t, 260, 0.12, 0.25, 'sawtooth', 0.7);
      nota(c, t + 0.18, 240, 0.1, 0.18, 'sawtooth', 0.7);
      break;
    case 'madeira': // tábua que range, armadura que tilinta
      nota(c, t, 180, 0.25, 0.12, 'sawtooth', 1.3);
      sopro(c, t, 0.12, 900, 'bandpass', 0.15, 3);
      break;
  }
}

/** Vibra de leve onde o aparelho deixa (Android). O iPhone ignora sem erro. */
export function vibrar(ms = 12) {
  if (!ligado) return;
  try { navigator.vibrate?.(ms); } catch { /* ignora */ }
}
