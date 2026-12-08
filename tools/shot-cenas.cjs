// Capturas das cenas de fora (disfarce, viagem) em tela de celular. Precisa do build.
// Uso: node tools/shot-cenas.cjs [pasta]
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || 'dist/cenas';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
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
  const shot = async (n) => { await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${n}.png` }); };
  await tap('[data-a=view][data-v=salao]');
  await tap('[data-a=agopen][data-v=disfarce]');
  await tap('[data-a=agir][data-v=disfarce][data-p=taverna]');
  await shot('1-disfarce-chegada');
  await tap('.cena-s [data-a=cena]');
  await shot('2-disfarce-reacao');
  await tap('[data-a=closecheck]');
  await tap('.cena-s [data-a=cena][data-v=continuar]');
  await shot('3-disfarce-ouvir');
  for (let i = 0; i < 6; i++) { await tap('[data-a=closecheck]'); await tap('.cena-s [data-a=cena]'); }
  await shot('4-disfarce-fim');
  // a viagem: semana seguinte, três tardes livres
  await tap('[data-a=closepapo]');
  await tap('[data-a=speed][data-v="3"]'); await p.waitForTimeout(2500); await tap('[data-a=speed][data-v="0"]');
  for (let i = 0; i < 4; i++) await tap('.sheet [data-a=closecarta], .sheet [data-a=closerecap], .sheet .x');
  await tap('[data-a=view][data-v=salao]');
  await tap('[data-a=agopen][data-v=viagem]');
  await tap('[data-a=agir][data-v=viagem]');
  await tap('[data-a=agir][data-v=regente][data-p=brasia]');
  await shot('5-viagem-estrada');
  await tap('.cena-s [data-a=cena]'); await tap('[data-a=closecheck]');
  await shot('6-viagem-reacao');
  await tap('.cena-s [data-a=cena][data-v=continuar]');
  await tap('[data-a=speed][data-v="1"]');
  for (let i = 0; i < 40 && !(await p.$('.cena-s')); i++) await p.waitForTimeout(250);
  await shot('7-viagem-banquete');
  console.log(errs.length ? errs.join('\n') : 'sem erros');
  await b.close();
})();
