// Galeria de retratos pixel do soberano, para conferir variações (uso: npx tsx tools/arte/galeria-retratos.ts saida.html)
import { writeFileSync } from 'node:fs';
import { pixelPortrait } from '../../src/ui/pixelPortrait';
import type { Face } from '../../src/ui/portrait';
const base: Face = { skin: 1, hair: 1, hairStyle: 1, beard: 1, scar: false, build: 1, age: 34, female: false, mood: 10, wear: 'nada', mantle: 'simples' };
const v: Partial<Face>[] = [
  {}, { wear: 'coroa', mantle: 'real' }, { hairStyle: 0, beard: 0 }, { hairStyle: 2, beard: 2, hair: 5 }, { hairStyle: 3, hair: 3, skin: 0 },
  { hairStyle: 4, beard: 2, age: 58, skin: 3 }, { skin: 4, hair: 0, hairStyle: 0, beard: 1, build: 2, scar: true }, { age: 50, hair: 2, wear: 'coroa', mantle: 'real', mood: -60 },
  { female: true, hairStyle: 0, beard: 0, hair: 4, skin: 0 }, { female: true, hairStyle: 1, skin: 2, hair: 0 }, { female: true, hairStyle: 2, skin: 4, hair: 1, wear: 'coroa', mantle: 'real' }, { female: true, hairStyle: 3, hair: 5, age: 55, scar: true },
];
const html = `<body style="background:#0d1729;display:flex;flex-wrap:wrap;gap:10px;padding:10px;margin:0">${v.map((p) => pixelPortrait({ ...base, ...p }, Number(process.env.PX ?? 4))).join('')}<div style="display:flex;gap:8px;align-items:end">${pixelPortrait({ ...base, wear: 'coroa', mantle: 'real' }, 2, 'cabeca')}${pixelPortrait(base, 1)}</div></body>`;
writeFileSync(process.argv[2] ?? 'galeria.html', html);
