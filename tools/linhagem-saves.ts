// Gera salvamentos de teste para olhar as cenas do casamento e do herdeiro na tela (tools/shot-linhagem.cjs).
// Uso: npx tsx tools/linhagem-saves.ts <pasta>
import fs from 'node:fs';
import { createWorld } from '../src/engine/world';
import { bootstrap, stepDays } from '../src/engine/sim';
import { aoCasar } from '../src/engine/systems/linhagem';
import { cenaAberta } from '../src/engine/systems/cenas';
import type { PretId } from '../src/data/pretendentes';
import type { Filho } from '../src/engine/systems/familia';
import type { World } from '../src/engine/types';

const out = process.argv[2] || 'dist/linhagem';
fs.mkdirSync(out, { recursive: true });
const base = (seed: number) => { const w = createWorld(seed); bootstrap(w); stepDays(w, 40); return w; };
const casar = (w: World, id: PretId, extra: Partial<Record<PretId, number>> = {}) => { w.familia = { afeto: { [id]: 80, ...extra }, conjuge: { id, desde: w.day } }; aoCasar(w); };
const filho = (w: World, anos: number, extra: Partial<Filho> = {}) => { (w.familia ??= { afeto: {} }).filhos = [{ id: 'f1', nome: 'Isolda', female: true, nasceu: w.day - anos * 360 - 5, tardes: 4, ensino: {}, temperamento: 'espelho', ...extra }]; };
const quase = (w: World) => { for (let i = 0; i < 40 && !cenaAberta(w); i++) stepDays(w, 1); }; // até a cena abrir
const salvar = (n: string, w: World) => fs.writeFileSync(`${out}/${n}.json`, JSON.stringify(w));

let w = base(21); casar(w, 'celene', { mirela: 40 }); filho(w, 0); quase(w); salvar('1-batizado', w);
w = base(22); casar(w, 'lia'); w.familia!.casas!.proximaDesfeita = w.day; quase(w); salvar('2-desfeita', w);
w = base(23); casar(w, 'mirela'); w.familia!.casas!.proximoPedido = w.day; quase(w); salvar('3-pedido', w);
w = base(24); casar(w, 'dario'); filho(w, 4, { crescer: { padrinho: 'casa:deveyr', marcos: ['batizado', 'palavra', 'febre'] } }); quase(w); salvar('4-preceptor', w);
w = base(25); casar(w, 'dario'); filho(w, 7, { jeito: { lado: 5 }, crescer: { padrinho: 'igreja', preceptor: 'mestre', marcos: ['batizado', 'palavra', 'febre', 'preceptor'] } }); quase(w); salvar('5-corte', w);
w = base(26); casar(w, 'celene'); filho(w, 9, { crescer: { padrinho: 'casa:dorn', preceptor: 'capitao', marcos: ['batizado', 'palavra', 'febre', 'preceptor', 'corte'] } }); quase(w); salvar('6-noivado', w);
w = base(27); casar(w, 'tobias'); filho(w, 13, { tardes: 1, temperamento: 'do-contra', crescer: { padrinho: 'povo:valtheris', preceptor: 'escrivao', noivo: 'casa:merrow', marcos: ['batizado', 'palavra', 'febre', 'preceptor', 'corte', 'noivado', 'noivado2'] } }); quase(w); salvar('7-fuga', w);
w = base(28); casar(w, 'mirela'); filho(w, 16, { tardes: 30, crescer: { padrinho: 'igreja', preceptor: 'frade', noivo: 'casa:dorn', marcos: ['batizado', 'palavra', 'febre', 'preceptor', 'corte', 'noivado', 'noivado2', 'treze'] } }); quase(w); salvar('8-maioridade', w);
w = base(29); casar(w, 'celene'); filho(w, 18, { tardes: 25, jeito: { lado: 5 }, crescer: { padrinho: 'povo:valtheris', preceptor: 'mestre', noivo: 'casa:caldran', tarefa: 'guarda', marcos: ['batizado', 'palavra', 'febre', 'preceptor', 'corte', 'noivado', 'noivado2', 'treze', 'maioridade'] } }); quase(w); salvar('9-casamento', w);
console.log('ok');
