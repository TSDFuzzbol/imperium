// O tempo para sozinho quando algo pede resposta (Tales, 11/12/2026). Corre em ▶▶▶ e fotografa cada parada.
// Uso: npm run build && node tools/shot-pausa.cjs [pasta]   (W e H no ambiente mudam o tamanho da tela)
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || 'dist/pausa';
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
  const tap = async (sel) => { await p.evaluate((s) => document.querySelector(s)?.click(), sel); await p.waitForTimeout(250); };
  const dia = () => p.evaluate(() => document.querySelector('.hdr-who small')?.textContent);
  const paradas = [];
  for (let k = 0; k < 8; k++) {
    // fecha o que estiver por cima (carta, cena, reação) e manda o tempo correr
    await tap('[data-a=cartaok],[data-a=fechacarta],.sheet .x');
    const d0 = await dia();
    await tap('[data-a=speed][data-v="3"]');
    let parou = false;
    for (let t = 0; t < 80; t++) { await p.waitForTimeout(250); if (await p.$('.speed button.on[data-v="0"]')) { parou = true; break; } }
    const toast = await p.evaluate(() => { const t = document.querySelector('.toast.on, #toast.on'); return t ? t.textContent : ''; });
    await p.waitForTimeout(400); // o aviso entra em 0,22 s
    paradas.push({ de: d0, ate: await dia(), parou, toast });
    await p.screenshot({ path: `${out}/${k + 1}-parada.png` });
    // responde a primeira audiência para a sala andar
    await tap('[data-a=audnext]'); await tap('.pl-disp');
    await tap('#palco .disp [data-a=decree]'); await p.waitForTimeout(900);
    await tap('[data-a=closecheck]'); await tap('[data-a=audsair]');
  }
  console.log(JSON.stringify(paradas, null, 1));
  console.log(errs.length ? `ERROS: ${errs.join(' | ')}` : 'sem erros');
  await b.close();
})();
