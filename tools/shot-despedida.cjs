// Capturas da despedida do soberano (fim do reinado) em tela de celular. Precisa do build.
// Uso: node tools/shot-despedida.cjs [pasta] [salvamento.json]
// Sem salvamento: começa uma partida, deixa correr um pouco e passa a coroa em vida pelo Quarto.
// Com salvamento (um World em JSON, por exemplo de um soberano de 90 anos): carrega e deixa o tempo correr até a morte.
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || 'dist/despedida';
const salvo = process.argv[3];
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: Number(process.env.LARGURA || 390), height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const html = fs.readFileSync('dist/imperium.html', 'utf8');
  await p.setContent('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body style="margin:0">' + html + '</body></html>');
  await p.waitForTimeout(500);
  for (let i = 0; i < 30 && !(await p.$('[data-a=crstart]')); i++) await p.click('[data-a=cxok],[data-a=cxnext]').catch(() => {});
  await p.click('[data-a=crstart]');
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#help [data-a]')?.click());
  const tap = async (sel) => { await p.evaluate((s) => document.querySelector(s)?.click(), sel); await p.waitForTimeout(350); };
  const shot = async (n) => { await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${n}.png` }); };
  const fechar = async () => { for (let i = 0; i < 4; i++) await tap('.sheet [data-a=closecarta], .sheet [data-a=closerecap], .sheet [data-a=closepapo], [data-a=closecheck]'); };
  if (salvo) {
    await tap('[data-a=view][data-v=quarto]');
    await tap('[data-a=import]');
    await p.evaluate((t) => { document.getElementById('imp').value = t; }, fs.readFileSync(salvo, 'utf8'));
    await tap('[data-a=doimport]');
    await tap('[data-a=view][data-v=salao]');
    await tap('[data-a=speed][data-v="3"]');
    for (let i = 0; i < 600 && !(await p.$('.desp')); i++) { await p.waitForTimeout(100); if (i % 10 === 0) { await fechar(); await tap('[data-a=speed][data-v="3"]'); } }
  } else {
    await tap('[data-a=speed][data-v="3"]'); await p.waitForTimeout(6000); await tap('[data-a=speed][data-v="0"]');
    await fechar();
    await tap('[data-a=view][data-v=quarto]');
    await tap('[data-a=abdicarask]');
    await p.evaluate(() => document.querySelector('.apagar')?.scrollIntoView({ block: 'center' }));
    await shot('0-confirma');
    await tap('[data-a=agir][data-v=abdicar]');
  }
  for (let pag = 1; pag <= 5; pag++) {
    await shot(`${pag}-pagina`);
    // checagens da auditoria: nada transborda para o lado e todo botão tem 44 px de altura
    const prob = await p.evaluate(() => {
      const s = document.querySelector('.desp'); if (!s) return ['a despedida não abriu'];
      const out = [];
      if (s.scrollWidth > s.clientWidth + 1) out.push('transbordo lateral');
      for (const b of s.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.height < 44 && !b.classList.contains('why')) out.push(`botão baixo: ${b.textContent.trim()} (${Math.round(r.height)} px)`); }
      if (/undefined|NaN/.test(s.textContent)) out.push('undefined/NaN no texto');
      return out;
    });
    if (prob.length) errs.push(`página ${pag}: ${prob.join('; ')}`);
    const alto = await p.evaluate(() => { const s = document.querySelector('.desp'); return s ? s.scrollHeight - s.clientHeight : -1; });
    if (alto > 0) { await p.evaluate(() => { const s = document.querySelector('.desp'); s.scrollTop = s.scrollHeight; }); await shot(`${pag}-pagina-fim`); }
    await tap('.desp [data-a=desp].pri');
  }
  await shot('6-depois');
  await tap('[data-a=view][data-v=cronica]');
  await shot('7-livro');
  await tap('.livro [data-a=desp]');
  await shot('8-reler');
  console.log(errs.length ? errs.join('\n') : 'sem erros');
  await b.close();
})();
