// Captura de uma conversa a sós (prosa) em tela de celular. Precisa do build.
// Uso: npx tsx tools/prosa-save.ts 4 brasia > /tmp/prosa.json && node tools/shot-prosa.cjs /tmp/prosa.json [pasta] [nome]
const { chromium } = require('playwright');
const fs = require('fs');
const save = fs.readFileSync(process.argv[2] || '/tmp/prosa.json', 'utf8');
const out = process.argv[3] || 'dist/prosa';
const nome = process.argv[4] || 'prosa';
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
  for (const v of ['salao', 'quarto', 'mesa']) { await tap(`[data-a=view][data-v=${v}]`); if (await p.$('[data-a=papo]')) break; }
  await tap('[data-a=papo]');
  const quote = await p.$('.sheet.papo p.quote');
  console.log('conversa na tela:', !!quote);
  if (quote) await p.evaluate(() => document.querySelector('.sheet.papo p.quote').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}/${nome}-1-conversa.png` });
  if (quote) { await p.evaluate(() => document.querySelector('.sheet.papo [data-a=responder], .sheet.papo button')?.click()); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${nome}-2-reacao.png` }); }
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(errs.length ? errs.join('\n') : 'sem erros', 'largura', sw);
  await b.close();
})();
