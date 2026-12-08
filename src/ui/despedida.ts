// A despedida do soberano (PROPOSTA, thread "Criar o fim do reinado e o legado", 08/12/2026).
// Uma cerimônia em cinco páginas, por cima de tudo, quando o reinado acaba: o momento, o que a corte diz, o que o reino
// conta, o nome que a Crônica dá e quem herda. Tudo vem pronto do motor (src/engine/systems/lembranca.ts); a tela só
// desenha. Também serve para reler um reinado antigo pelo Livro dos reinados, na Biblioteca.
import { fmtDate } from '../engine/core';
import { PROV_DATA } from '../data/eldoria';
import type { Reinado } from '../engine/systems/legado';
import type { Lembranca, Voz } from '../engine/systems/lembranca';
import { esc } from './fmt';
import { pixelPortrait } from './pixelPortrait';
import { roleFace, type Face } from './portrait';
import { cena, cenaDeFora } from './salas';
import type { World } from '../engine/types';

export const PAGINAS = 5;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const ano = (dia: number) => fmtDate(dia).split(' ').pop();

function rostoDaVoz(v: Voz): Face {
  return { ...roleFace(v.nome, v.face, clamp(v.humor * 4, -100, 100)), female: v.fem, ...(v.fem ? { beard: 0 } : {}), ...(v.idade !== undefined ? { age: v.idade } : {}) };
}
function rostoDeQuemSai(l: Lembranca, como: Reinado['como']): Face {
  return { ...l.retrato.look, age: l.retrato.idade, female: l.retrato.title === 'rainha', mood: como === 'morreu' ? 0 : 30, wear: 'coroa', mantle: 'real' } as Face;
}
const why = (fact?: string) => (fact ? ` <button class="why" data-a="fios" data-v="${esc(fact)}">ver os fios</button>` : '');

/** A página `pag` da despedida do reinado `r`. `reler`: aberto pelo Livro dos reinados (dá para fechar). */
export function despedidaHtml(w: World, r: Reinado, pag: number, reler: boolean, ultimo: boolean, rostoNovo = ''): string {
  const l = r.lembranca!;
  const Rei = r.titulo === 'rainha' ? 'Rainha' : 'Rei';
  const nome = `${Rei} ${r.nome}`;
  const pontos = `<p class="desp-pontos" aria-label="Página ${pag + 1} de ${PAGINAS}">${Array.from({ length: PAGINAS }, (_, i) => `<i class="${i === pag ? 'on' : i < pag ? 'lido' : ''}"></i>`).join('')}</p>`;
  const fechar = reler ? '<button class="x" data-a="desp" data-v="fechar" aria-label="Fechar">✕</button>' : '';
  const topo = (eyebrow: string, h2: string) => `<div class="sheet-h"><div><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(h2)}</h2></div>${fechar}</div>${pontos}`;
  const voltar = pag > 0 ? '<button data-a="desp" data-v="ant">Voltar</button>' : '';
  const seguir = (rotulo: string) => `<div class="acts fora-ok desp-acts">${voltar}<button class="pri" data-a="desp" data-v="${pag < PAGINAS - 1 ? 'prox' : 'fim'}">${esc(rotulo)}</button></div>`;
  switch (pag) {
    case 0: return `${topo(r.como === 'morreu' ? 'O fim do reinado' : 'A coroa passa de mãos', r.como === 'morreu' ? `Morre ${r.titulo === 'rainha' ? 'a rainha' : 'o rei'} ${r.nome}` : `${nome} passa a coroa`)}
      ${l.cena === 'leito' ? cenaDeFora('leito', w) : cena('trono', w)}
      <div class="desp-quem"><div class="disp-face">${pixelPortrait(rostoDeQuemSai(l, r.como), 2, 'cabeca', `Retrato ${r.titulo === 'rainha' ? 'da rainha' : 'do rei'} ${r.nome}`)}</div>
        <p class="cf-texto">${esc(l.momento)}</p></div>
      ${seguir('O que a corte diz')}`;
    case 1: {
      const vozes = l.vozes.length ? l.vozes.map((v) => `<li class="desp-voz ${v.humor >= 2 ? 'boa' : v.humor <= -2 ? 'ma' : ''}"><div class="disp-face">${pixelPortrait(rostoDaVoz(v), 2, 'cabeca', `Retrato de ${v.nome}`)}</div>
          <div><p class="desp-nome">${esc(v.nome)}</p><p class="quote">${/^(Ela|Ele|A Muda) /.test(v.fala) ? esc(v.fala) : `"${esc(v.fala)}"`}</p>${v.lembra ? `<p class="fora-causa"><b>Lembra:</b> ${esc(v.lembra)}${why(v.fact)}</p>` : ''}</div></li>`).join('')
        : '<li class="desp-voz"><div></div><p class="cf-texto">Ninguém da corte se aproximou. Quem não deixa marca também não deixa saudade.</p></li>';
      return `${topo('Na despedida', 'O que a corte diz')}<ul class="desp-vozes">${vozes}</ul>${seguir('O que o reino conta')}`;
    }
    case 2: {
      const marcos = l.marcos.length ? `<h4>A Crônica guarda</h4><ol class="desp-marcos">${l.marcos.map((m) => `<li><small>${esc(fmtDate(m.dia))}</small><span>${esc(m.titulo)}${why(m.fact)}</span></li>`).join('')}</ol>` : '';
      const povo = l.povo.map((p) => `<li class="fora-item ${p.bom ? 'boa' : 'ma'}"><span aria-hidden="true" class="desp-prov">${esc(PROV_DATA[p.prov].name.slice(0, 1))}</span><div><p class="fora-txt">"${esc(p.fala)}"</p><p class="fora-causa">${esc(p.quem)}</p></div></li>`).join('');
      return `${topo('Pelas províncias', 'O que o reino conta')}${marcos}<h4>Nas praças</h4><ul class="fora-lista">${povo}</ul>${seguir('Como a Crônica lembra')}`;
    }
    case 3: {
      const anos = Math.floor((r.fim - r.inicio) / 360);
      return `${topo('A Biblioteca', 'Como a Crônica lembra')}${cena('biblioteca', w)}
        <div class="desp-nome-grande"><p class="eyebrow">${esc(`${ano(r.inicio)} a ${ano(r.fim)} · ${anos < 1 ? 'menos de um ano' : `${anos} ano${anos === 1 ? '' : 's'}`}`)}</p><h3>${esc(nome)},<br><em>${esc(r.epiteto)}</em></h3></div>
        ${r.feitos.length ? `<p class="desp-feitos">${r.feitos.map((f) => `<span>${esc(f)}</span>`).join('')}</p>` : ''}
        <p class="cf-reage">${esc(l.sentenca)}</p>
        ${seguir('Quem herda')}`;
    }
    default: {
      const h = l.herdeiro;
      return `${topo('Quem herda', h ? `Longa vida ${h.nome.startsWith('Rainha') ? 'à rainha' : 'ao rei'} ${h.nome.split(' ').slice(1).join(' ')}` : 'Quem herda')}${cena('trono', w)}
        ${rostoNovo ? `<div class="desp-quem"><div class="disp-face">${rostoNovo}</div><p class="cf-texto">${esc(h?.texto ?? '')}</p></div>` : `<p class="cf-texto">${esc(h?.texto ?? '')}</p>`}
        ${reler ? `<div class="acts fora-ok desp-acts">${voltar}<button class="pri" data-a="desp" data-v="fechar">Fechar o livro</button></div>`
          : `<div class="acts fora-ok desp-acts">${voltar}<button class="pri" data-a="desp" data-v="fim">${ultimo ? 'Começar o novo reinado' : 'Seguir'}</button></div>`}`;
    }
  }
}

/** O Livro dos reinados: uma linha por reinado que acabou, para reler a despedida. */
export function livroDosReinados(w: World): string {
  const xs = w.legado?.reinados ?? [];
  if (!xs.length) return '';
  return `<section class="card livro"><h2>O livro dos reinados</h2><div class="rows">${xs.map((r, i) => {
    const anos = Math.floor((r.fim - r.inicio) / 360);
    const linha = `<span>${r.titulo === 'rainha' ? 'Rainha' : 'Rei'} ${esc(r.nome)}, ${esc(r.epiteto)}</span><b>${ano(r.inicio)} a ${ano(r.fim)} · ${anos} ano${anos === 1 ? '' : 's'}</b>`;
    return r.lembranca ? `<button class="row livro-l" data-a="desp" data-v="ler:${i}">${linha}</button>` : `<div class="row" role="text">${linha}</div>`;
  }).join('')}</div></section>`;
}
