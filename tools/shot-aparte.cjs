// Captura do cartão "Também na sala" e da reação depois da resposta, em tela de celular. Precisa do build.
// Uso: npx tsx tools/aparte-save.ts 4 ma > /tmp/aparte.json && node tools/shot-aparte.cjs /tmp/aparte.json [pasta] [nome]
const { chromium } = require('playwright');
const fs = require('fs');
const save = fs.readFileSync(process.argv[2] || '/tmp/aparte.json', 'utf8');
const out = process.argv[3] || 'dist/aparte';
const nome = process.argv[4] || 'aparte';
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
  // a audiência agora abre cara a cara: chama cada um da fila até achar quem tem alguém da corte assistindo
  const ids = await p.evaluate(() => [...document.querySelectorAll('.fila-p')].map((b) => b.dataset.v));
  let achou = false;
  for (const id of ids) {
    await p.evaluate((v) => document.querySelector(`.fila-p[data-v="${v}"]`)?.click(), id); await p.waitForTimeout(300);
    await tap('.pl-disp');
    if (await p.$('#palco .aparte')) { achou = true; break; }
    await tap('[data-a=audsair]');
  }
  if (!achou) { console.log('sem "Também na sala" no Salão'); await p.screenshot({ path: `${out}/${nome}-sem.png` }); await b.close(); return; }
  await p.evaluate(() => document.querySelector('#palco .aparte').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}/${nome}-1-cartao.png` });
  await p.evaluate(() => document.querySelector('#palco .opt').click());
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/${nome}-2-reacao.png` });
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(errs.length ? errs.join('\n') : 'sem erros', 'largura', sw);
  await b.close();
})();
