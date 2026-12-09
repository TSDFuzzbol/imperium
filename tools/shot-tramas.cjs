// Capturas do cartão da trama no Salão, em tela de celular. Precisa do build e de um salvamento com trama.
// Uso: npx tsx tools/trama-save.ts 4 > /tmp/trama.json && node tools/shot-tramas.cjs /tmp/trama.json [pasta]
const { chromium } = require('playwright');
const fs = require('fs');
const save = fs.readFileSync(process.argv[2] || '/tmp/trama.json', 'utf8');
const out = process.argv[3] || 'dist/tramas';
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
  await tap('[data-a=view][data-v=quarto]');
  await tap('[data-a=import]');
  await p.evaluate((t) => { document.getElementById('imp').value = t; }, save);
  await tap('[data-a=doimport]');
  for (let i = 0; i < 4; i++) await tap('.sheet [data-a=closecarta], .sheet [data-a=closerecap], .sheet .x');
  await tap('[data-a=view][data-v=salao]');
  const card = async (n) => { await p.waitForTimeout(300); const el = await p.$('#trama, .trama'); if (!el) { console.log('sem cartão da trama'); return; } await el.scrollIntoViewIfNeeded(); await p.evaluate(() => document.querySelector('#trama, .trama').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/${n}.png` }); };
  await card('1-trama');
  await tap('.tr-s[data-a=suspeito]');
  await card('2-suspeito');
  await tap('.tr-sel [data-a=agir][data-v=prender]');
  await tap('.reacao [data-a], #reacao [data-a]');
  await card('3-prendeu');
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(errs.length ? errs.join('\n') : 'sem erros', 'largura', sw);
  await b.close();
})();
