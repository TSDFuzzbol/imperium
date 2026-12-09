// Capturas das tropas na Sala de guerra (cartão, camada Tropas do mapa, folha da fronteira), em tela de celular.
// Uso: npm run build && node tools/shot-tropas.cjs [pasta]   (W e H no ambiente mudam o tamanho da tela)
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || 'dist/tropas';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +(process.env.W ?? 390), height: +(process.env.H ?? 844) }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const html = fs.readFileSync('dist/imperium.html', 'utf8');
  await p.setContent('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body style="margin:0">' + html + '</body></html>');
  await p.waitForTimeout(500);
  for (let i = 0; i < 30 && !(await p.$('[data-a=crstart]')); i++) await p.click('[data-a=cxok],[data-a=cxnext]').catch(() => {});
  await p.click('[data-a=crstart]');
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#help [data-a]')?.click());
  const tap = async (sel) => { await p.evaluate((s) => document.querySelector(s)?.click(), sel); await p.waitForTimeout(350); };
  const shot = async (n, sel) => { if (sel) await p.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'start' }), sel); await p.waitForTimeout(250); await p.screenshot({ path: `${out}/${n}.png` }); };
  await tap('[data-a=view][data-v=reino]');
  await shot('1-abas', '.layers');
  await tap('[data-a=layer][data-v=tropas]');
  await shot('2-mapa-tropas', '.mapwrap');
  await shot('3-cartao', '#c-tropas');
  await p.evaluate(() => { const c = document.querySelector('#c-tropas'); c.scrollIntoView({ block: 'end' }); });
  await shot('4-cartao-fim');
  // manda tropas de Valtheris para a fronteira e vê o "a caminho"
  const borda = await p.evaluate(() => document.querySelector('#c-tropas .t-linha small')?.closest('.t-lista') && [...document.querySelectorAll('#c-tropas .t-linha')].find((b) => /fronteira com/.test(b.textContent))?.dataset.v);
  await tap('#c-tropas [data-v=valtheris]');
  await tap('.sheet [data-a=draft][data-v=enviar_tropas]');
  if (borda) await p.evaluate((v) => { const s = document.getElementById('d-to'); if (s) { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); s.dispatchEvent(new Event('input', { bubbles: true })); } }, borda);
  await tap('[data-a=sign]');
  await tap('[data-a=view][data-v=reino]');
  await tap('.sheet .x');
  await shot('5-a-caminho', '#c-tropas');
  if (borda) { await tap(`#c-tropas [data-v=${borda}]`); await shot('6-folha-fronteira'); await p.evaluate(() => document.querySelector('.sheet')?.scrollTo(0, 400)); await shot('7-folha-fronteira-meio'); }
  // o mapa com cada um dos cinco rivais possíveis (troca o rival num salvamento)
  if (borda) await tap('.sheet .x');
  await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__save = t; return Promise.resolve(); } }, configurable: true }); });
  await tap('[data-a=view][data-v=quarto]');
  await tap('[data-a=export]');
  const base = await p.evaluate(() => window.__save);
  for (const rv of ['karsk', 'mordane', 'valedorn', 'edria', 'theryn']) {
    const sv = JSON.parse(base); sv.rival = rv;
    await tap('[data-a=view][data-v=quarto]');
    if (!(await p.$('#imp'))) await tap('[data-a=import]');
    await p.evaluate((t) => { document.getElementById('imp').value = t; }, JSON.stringify(sv));
    await tap('[data-a=doimport]');
    for (let i = 0; i < 4; i++) await tap('.sheet [data-a=closecarta], .sheet [data-a=closerecap], .sheet .x');
    await tap('[data-a=view][data-v=reino]');
    await tap('[data-a=layer][data-v=tropas]');
    const el = await p.$('.mapwrap'); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${out}/8-mapa-${rv}.png` });
  }
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(errs.length ? errs.join('\n') : 'sem erros', 'largura', sw, 'fronteira', borda);
  await b.close();
})();
