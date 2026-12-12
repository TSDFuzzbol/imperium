// Auditoria de polimento: percorre todas as telas num celular e checa toque, letra, contraste e transbordo.
// Uso: node tools/audit.cjs [largura] [altura]   (padrão 390 844). Saída: out/audit/*.png (ou out/audit-LxA) e um relatório no console.
const { chromium } = require('playwright');
const fs = require('fs');
const W = Number(process.argv[2] || 390), H = Number(process.argv[3] || 844);
const OUT = W === 390 && H === 844 ? 'out/audit' : `out/audit-${W}x${H}`;
fs.mkdirSync(OUT, { recursive: true });

const CHECK = (W) => {
  const lum = (c) => {
    const m = c.match(/[\d.]+/g); if (!m) return null;
    const [r, g, b, a = 1] = m.map(Number);
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return { L: 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b), a };
  };
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && !cs.backgroundImage.startsWith('url')) return null; // gradiente: não dá pra medir
      const l = lum(cs.backgroundColor);
      if (l && l.a > 0.9) return l.L;
    }
    return lum('rgb(22,17,13)').L;
  };
  const key = (el) => (el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + (el.dataset.a ? `[${el.dataset.a}]` : ''));
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && cs.visibility !== 'hidden' && cs.opacity !== '0'; };
  const res = { small: {}, tap: {}, contrast: {}, overflow: {}, words: [] };
  // letra pequena e contraste: elementos com texto próprio
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg') || !vis(el)) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(' ');
    if (!own) continue;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    if (fs < 13) (res.small[key(el)] ??= { px: fs, ex: own.slice(0, 30) });
    const fg = lum(cs.color), bg = bgOf(el);
    if (fg && bg !== null) {
      const ratio = (Math.max(fg.L, bg) + 0.05) / (Math.min(fg.L, bg) + 0.05);
      const big = fs >= 24 || (fs >= 18.5 && Number(cs.fontWeight) >= 600);
      if (ratio < (big ? 3 : 4.5)) (res.contrast[key(el)] ??= { ratio: ratio.toFixed(2), ex: own.slice(0, 30) });
    }
    if (/\b(NaN|undefined|null|Infinity)\b/.test(own)) res.words.push(own.slice(0, 60));
  }
  // alvos de toque
  for (const el of document.querySelectorAll('button, [data-a], input, select, textarea, summary, a')) {
    if (el.closest('svg') || !vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 40) (res.tap[key(el)] ??= { w: Math.round(r.width), h: Math.round(r.height) });
  }
  // transbordo
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg') || el.closest('.tbl') || el.closest('.layers') || !vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 || r.left < -1) (res.overflow[key(el)] ??= { left: Math.round(r.left), right: Math.round(r.right) });
  }
  res.pageW = document.documentElement.scrollWidth;
  return res;
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: Number(process.env.DPR || 1) });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const html = fs.readFileSync('dist/imperium.html', 'utf8');
  await p.setContent('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body style="margin:0">' + html + '</body></html>');
  await p.waitForTimeout(1200);
  const report = {};
  const shot = async (name, scrollTo) => {
    if (scrollTo !== undefined) await p.evaluate((y) => { const m = document.querySelector('#main'); if (m) m.scrollTop = y; }, scrollTo);
    await p.waitForTimeout(450);
    await p.screenshot({ path: `${OUT}/${W}-${name}.png` });
    report[name] = await p.evaluate(CHECK, W);
  };
  const click = (sel) => p.evaluate((s) => document.querySelector(s)?.dispatchEvent(new MouseEvent('click', { bubbles: true })), sel);

  // criação em cena
  const frameTo = (y) => p.evaluate((y) => { const f = document.querySelector('.cx-box .cx-frame'); if (f) f.scrollTop = y; }, y);
  await shot('c01-abertura');
  await click('[data-a=cxnext]'); await shot('c01b-abertura-2');
  await click('[data-a=cxnext]'); await click('[data-a=cxnext]');
  await click('[data-a=cxpick][data-k=oficio][data-v=cozinheiro]'); await shot('c02-oficio');
  await click('[data-a=cxok]'); await shot('c02b-oficio-resposta');
  await click('[data-a=cxnext]'); await shot('c03-laco');
  await click('[data-a=cxok]'); await click('[data-a=cxnext]');
  await click('[data-a=cxpick][data-k=origem][data-v=dornhelm]'); await shot('c04-origem');
  await click('[data-a=cxok]'); await shot('c04b-origem-resposta'); await click('[data-a=cxnext]');
  for (const k of ['lingua', 'lingua', 'peso', 'encanto', 'faro', 'vela']) await click(`[data-a=cxskill][data-v=${k}][data-d="+"]`);
  await click('[data-a=cxskinfo][data-v=teia]'); await shot('c05-habilidades'); await frameTo(2000); await shot('c05b-habilidades-baixo');
  await click('[data-a=cxok]'); await shot('c05c-morte');
  await click('[data-a=cxnext]'); await shot('c06-espelho'); await frameTo(2000); await shot('c06b-espelho-baixo');
  await click('[data-a=cxok]'); await click('[data-a=cxpick][data-k=brasao][data-v=vassoura]'); await shot('c07-brasao');
  await click('[data-a=cxok]'); await shot('c08-coroacao');
  await click('[data-a=crstart]');
  await shot('07-tutorial');
  await click('summary'); await click('[data-a=closehelp]');
  // o castelo: a maquete inteira na tela, uma sala tocada, ouvir da porta, a cozinha
  await shot('07b-castelo');
  await click('.ct-rot[data-v=trono]'); await shot('07c-castelo-trono');
  await click('[data-a=ouvir]'); await shot('07d-castelo-ouvir');
  await click('.ct-rot[data-v=""]'); await click('.ct-rot[data-v=cozinha]'); await shot('07e-castelo-cozinha');
  await click('.ct-rot[data-v=""]');
  await click('#nav [data-v=salao]');
  await shot('08-salao', 0);
  await shot('09-salao-meio', 700);
  await shot('10-salao-fim', 5000);
  // audiência cara a cara: a pessoa entra, fala, o soberano decide, o selo bate e ela reage ali mesmo
  await click('[data-a=audnext]'); await p.waitForTimeout(300); await shot('10a-audiencia-entrando');
  await p.waitForTimeout(3200); await shot('10b-audiencia-falou');
  await click('#palco .opt.check'); await p.waitForTimeout(1000); await shot('10c-teste-rolando');
  await p.waitForTimeout(1200); await shot('10d-teste-resultado');
  await click('[data-a=closecheck]'); await p.waitForTimeout(1200); await shot('10e-reacao-ao-teste');
  await click('[data-a=audnext]'); await p.waitForTimeout(200); await click('.pl-disp');
  await click('#palco .opt:not(.check):not(.wait):not([disabled])'); await p.waitForTimeout(250); await shot('10f-selo');
  await p.waitForTimeout(1300); await shot('10g-reacao');
  await click('[data-a=audnext]'); await p.waitForTimeout(200); await click('.pl-disp');
  await click('#palco [data-a=decree][data-v*=dispensar]'); await p.waitForTimeout(1500); await shot('10h-reacao-dispensar');
  await click('[data-a=audsair]'); await p.waitForTimeout(300);
  await click('.toque[data-v="trono:janela"]'); await p.waitForTimeout(300); await shot('10i-toque-janela', 0);
  await click('[data-a=view][data-v=reino]'); await shot('11-reino', 0);
  await shot('12-reino-tabela', 2000);
  await click('[data-a=prov][data-v=dornhelm]'); await shot('13-provincia');
  await click('.sheet .row:not([disabled])'); await shot('14-fios');
  await click('.threads li.has'); await shot('15-fios-2');
  await click('[data-a=closefios]'); await click('[data-a=closeprov]');
  await click('[data-a=speed][data-v="3"]'); await p.waitForTimeout(5000); await click('[data-a=speed][data-v="0"]');
  await click('[data-a=view][data-v=cronica]'); await shot('16-cronica', 0);
  await click('[data-a=view][data-v=mesa]'); await shot('17-mesa', 0);
  // cargos: abrir o tesoureiro, escolher outra pessoa, nomear e ver a reação
  await click('[data-a=cargo][data-v=tesoureiro]'); await shot('17b-cargo');
  await click('[data-a=escolher][data-v=isaura]'); await shot('17c-cargo-escolhido');
  await click('.cargo-s [data-a=nomear]'); await p.waitForTimeout(1300); await shot('17d-cargo-reacao');
  await click('[data-a=closereacao]'); await p.waitForTimeout(300); await shot('17e-mesa-cargos', 0);
  await click('[data-a=cargo][data-v=cozinha]'); await click('[data-a=escolher][data-v="-"]'); await shot('17f-cargo-vago');
  await click('[data-a=escolher][data-v=""]'); await click('[data-a=closecargo]');
  await click('[data-a=verb][data-v=enviar_tropas]'); await shot('18-mesa-tropas', 0);
  await shot('18b-mesa-baixo', 5000);
  // assinar a ordem: "Ordens a caminho" mostra quem a leva (fato, sem previsão)
  await click('[data-a=sign]'); await p.waitForTimeout(600); await click('[data-a=closereacao]'); await p.waitForTimeout(3500); await shot('18c-ordem-a-caminho', 9000);
  await click('[data-a=view][data-v=tesouro]'); await shot('19-tesouro', 0);
  await click('[data-a=view][data-v=quarto]'); await shot('20-quarto', 0);
  await shot('20b-quarto-jogo', 5000);
  await click('[data-a=wipeask]'); await shot('20c-apagar-confirma', 5000); await click('[data-a=wipeno]');
  await click('[data-a=view][data-v=salao]'); await shot('21-salao-depois', 0);
  // conversa a sós: a cena com três respostas e a reação
  await click('[data-a=agopen][data-v=conversa]'); await click('[data-a=agir][data-v=conversa][data-p=otaviano]'); await shot('22-conversa');
  await click('.sheet.papo [data-v=responder]'); await shot('22b-conversa-reacao');
  await click('.sheet.papo [data-a=closepapo]');
  // uma resposta com teste de habilidade: a chance, o dado e a reação
  await click('[data-a=agopen][data-v=conversa]'); await click('[data-a=agir][data-v=conversa][data-p=ysolene]'); await shot('22c-conversa-teste');
  await p.evaluate(() => [...document.querySelectorAll('.sheet.papo [data-v=responder]')].find((b) => /%/.test(b.textContent))?.dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await p.waitForTimeout(1300); await shot('22d-conversa-teste-resultado');
  await click('[data-a=closecheck]'); await shot('22e-conversa-depois-do-teste'); await click('.sheet.papo [data-a=closepapo]');
  // cortejar: o teste aparece por cima e, depois, o encontro com a voz da pessoa
  await click('[data-a=agopen][data-v=cortejar]'); await click('[data-a=agir][data-v=cortejar][data-p=tobias]');
  await p.waitForTimeout(1300); await click('[data-a=closecheck]'); await shot('22f-encontro');
  await click('.sheet.papo [data-v=responder]'); await shot('22g-encontro-reacao'); await click('.sheet.papo [data-a=closepapo]');

  // resumo agrupado
  const agg = { small: {}, tap: {}, contrast: {}, overflow: {}, words: new Set(), pageW: new Set() };
  for (const [name, r] of Object.entries(report)) {
    for (const k of ['small', 'tap', 'contrast', 'overflow']) for (const [sel, v] of Object.entries(r[k])) (agg[k][sel] ??= { ...v, telas: [] }).telas.push(name.slice(0, name.startsWith('c') ? 3 : 2));
    r.words.forEach((x) => agg.words.add(x));
    agg.pageW.add(r.pageW);
  }
  const out = { largura: W, erros: errs, larguraDaPagina: [...agg.pageW], textoQuebrado: [...agg.words], letraPequena: agg.small, toquePequeno: agg.tap, contrasteBaixo: agg.contrast, transbordo: agg.overflow };
  fs.writeFileSync(`${OUT}/relatorio-${W}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
