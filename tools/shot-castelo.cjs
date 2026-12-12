// Capturas da maquete do castelo: a corte andando e o toque na imagem (13/12/2026).
// Uso: node tools/shot-castelo.cjs  (precisa do build)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.setContent('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body style="margin:0">' + fs.readFileSync('dist/imperium.html', 'utf8') + '</body></html>');
  await p.waitForTimeout(800);
  const click = (sel) => p.evaluate((s) => document.querySelector(s)?.dispatchEvent(new MouseEvent('click', { bubbles: true })), sel);
  for (let i = 0; i < 40 && await p.$('[data-a^=cx], [data-a=crstart]'); i++) {
    if (await p.$('[data-a=crstart]')) { await click('[data-a=crstart]'); break; }
    for (const s of ['[data-a=cxpick]', '[data-a=cxok]', '[data-a=cxnext]']) await click(s);
  }
  await click('[data-a=closehelp]');
  fs.mkdirSync('out/castelo', { recursive: true });
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'out/castelo/a.png' });
  await p.waitForTimeout(4000);
  await p.screenshot({ path: 'out/castelo/b.png' });
  // toque na imagem, no telhado vermelho da sala do trono
  const r = await p.evaluate(() => { const m = document.querySelector('.ct-maq').getBoundingClientRect(); return [m.left, m.top, m.width, m.height]; });
  await p.mouse.click(r[0] + r[2] * 0.62, r[1] + r[3] * 0.36);
  await p.waitForTimeout(400);
  const sala = await p.evaluate(() => document.querySelector('.ct-folha h3')?.textContent);
  await p.screenshot({ path: 'out/castelo/c.png' });
  console.log(JSON.stringify({ errs, sala, andantes: await p.evaluate(() => document.querySelectorAll('.ct-andante').length) }));
  await b.close();
})();
