// O que espera uma resposta do soberano agora (pedido do Tales, 11/12/2026: "toda vez que aparecer coisa
// pro rei responder o tempo pare automaticamente, pra não perder nada").
//
// Cada coisa tem uma chave estável. A tela tira uma foto antes e depois de cada dia: se nasceu uma chave nova,
// o tempo para e o aviso diz o que chegou. Assim qualquer sistema novo que ponha algo no Salão entra aqui
// numa linha, e ninguém precisa lembrar de marcar `pauseRequest` à mão.
// Só leitura: nada aqui muda o mundo além do que a tela já faz ao desenhar (agendaDe vira a semana).
import type { World } from '../types';
import { ESCOLHAS, alvos, papoAberto } from './agenda';
import { cenaAberta } from './cenas';
import { falante } from './conversas';
import { crisesAbertas, nomeCrise } from './crises';
import { tramaAberta } from './tramas';
import { weekDispatches } from './triagem';

export interface Pendencia { chave: string; titulo: string; peso: number }

/** Tudo que pede resposta neste momento. `peso` ordena o aviso: o mais grave aparece primeiro. */
export function pendencias(w: World): Pendencia[] {
  const out: Pendencia[] = [];
  // audiências na sala do trono (inclui a adiada que voltou e o pedido urgente do meio da semana)
  for (const d of weekDispatches(w)) out.push({ chave: `aud:${d.id}`, titulo: d.title, peso: d.urgent ? 3 : 1 });
  // crises: abrir ou piorar de etapa pede resposta de novo
  for (const c of crisesAbertas(w)) out.push({ chave: `crise:${c.id}:${c.etapa}`, titulo: nomeCrise(c), peso: 2 + c.etapa });
  // trama da corte: começar e cada pista nova (com ela o rei pode chamar, prender ou contar à corte)
  const t = tramaAberta(w);
  if (t) {
    out.push({ chave: `trama:${t.desde}`, titulo: 'Algo se trama no castelo', peso: 2 });
    const n = t.pistas?.length ?? 0;
    if (n) out.push({ chave: `trama:${t.desde}:pista:${n}`, titulo: 'Uma pista nova da trama', peso: 1 });
  }
  // perguntas da agenda: reconheceram o disfarce, o regente, o parto, o nome do bebê...
  for (const e of ESCOLHAS) if (alvos(w, e.acao).length) out.push({ chave: `escolha:${e.acao}`, titulo: e.titulo, peso: 2 });
  // alguém espera a resposta numa conversa a sós
  const p = papoAberto(w);
  if (p) out.push({ chave: `papo:${p.id}:${p.cena}`, titulo: `${falante(w, p).nome} espera a sua resposta`, peso: 1 });
  // cenas que abrem por cima (filho, casamento, viagem, disfarce)
  const c = cenaAberta(w);
  if (c && w.cenaFora) out.push({ chave: `cena:${w.cenaFora.tipo}:${w.cenaFora.alvo}:${w.cenaFora.desde}:${w.cenaFora.passo}`, titulo: 'Uma cena espera você', peso: 3 });
  return out;
}

/** O que apareceu entre duas fotos, do mais grave para o mais leve. */
export function novasPendencias(antes: ReadonlySet<string>, depois: Pendencia[]): Pendencia[] {
  return depois.filter((p) => !antes.has(p.chave)).sort((a, b) => b.peso - a.peso);
}

/** O aviso curto: "X" ou "X. E mais 2 esperam resposta." */
export function avisoDePausa(novas: Pendencia[], pedido?: string | null): string {
  const primeiro = pedido || novas[0]?.titulo;
  if (!primeiro) return '';
  const resto = novas.filter((p) => p.titulo !== primeiro).length;
  return resto ? `${primeiro}${/[.?!…]$/.test(primeiro) ? '' : '.'} E mais ${resto === 1 ? 'uma coisa espera' : `${resto} esperam`} resposta.` : primeiro;
}
