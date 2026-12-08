// Capturas das cenas do casamento e do herdeiro (systems/linhagem.ts) em tela de celular. Precisa do build.
// Uso: npx tsx tools/linhagem-saves.ts dist/linhagem && node tools/shot-linhagem.cjs dist/linhagem
const { chromium } = require('playwright');
const fs = require('fs');
const dir = process.argv[2] || 'dist/linhagem';
(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const nome of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => errs.push(`${nome}: ${e.message}`));
    const html = fs.readFileSync('dist/imperium.html', 'utf8');
    await p.setContent('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body style="margin:0">' + html + '</body></html>');
    await p.waitForTimeout(400);
    for (let i = 0; i < 30 && !(await p.$('[data-a=crstart]')); i++) await p.click('[data-a=cxok],[data-a=cxnext]').catch(() => {});
    await p.click('[data-a=crstart]');
    await p.waitForTimeout(300);
    const tap = async (sel) => { await p.evaluate((s) => document.querySelector(s)?.click(), sel); await p.waitForTimeout(300); };
    await p.evaluate(() => document.querySelector('#help [data-a]')?.click());
    await tap('[data-a=view][data-v=quarto]');
    await tap('[data-a=import]');
    await p.fill('#imp', fs.readFileSync(`${dir}/${nome}`, 'utf8'));
    await tap('[data-a=doimport]');
    await tap('[data-a=speed][data-v="1"]');
    for (let i = 0; i < 40 && !(await p.$('.cena-s')); i++) await p.waitForTimeout(250);
    await tap('[data-a=speed][data-v="0"]');
    const base = nome.replace('.json', '');
    await p.screenshot({ path: `${dir}/${base}-a.png` });
    const sc = await p.$('.cena-s');
    if (!sc) { errs.push(`${nome}: a cena não abriu`); await p.close(); continue; }
    await tap('.cena-s .opt');
    await tap('[data-a=closecheck]');
    await p.screenshot({ path: `${dir}/${base}-b.png` });
    await tap('.cena-s [data-a=cena][data-v=continuar]');
    for (let i = 0; i < 3; i++) await tap('.sheet [data-a=closecarta], .sheet [data-a=closerecap], .sheet .x');
    await tap('[data-a=view][data-v=quarto]');
    const fam = await p.$('.filho-row, .card h2');
    await p.evaluate(() => [...document.querySelectorAll('h2')].find((h) => h.textContent === 'Coração')?.scrollIntoView());
    await p.screenshot({ path: `${dir}/${base}-c.png` });
    const txt = await p.evaluate(() => document.body.innerText);
    if (/undefined|NaN/.test(txt)) errs.push(`${nome}: undefined/NaN na tela`);
    void fam;
    await p.close();
  }
  console.log(errs.length ? errs.join('\n') : 'sem erros');
  await b.close();
})();
