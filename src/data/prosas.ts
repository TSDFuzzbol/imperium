// Prosas: muitos assuntos de conversa a sós (PROPOSTA de 11/12/2026). O Tales pediu "papo de MUITA coisa pra acontecer
// no jogo, pra nunca ficar repetitivo", e que cada partida tenha "alguma parte randômica no meio disso".
// Cada prosa é de uma pessoa da corte e tem um gatilho: o estado do mundo em que ela faz sentido (a estação, a fome, o
// rival, o casamento, o cargo que a pessoa ocupa, o que ela lembra do soberano...). Prosa vista não volta na partida.
// O que muda de uma partida para outra (sorteado pela semente, sem gastar o RNG do mundo):
//   - quais prosas do dia a dia ('sempre') entram (uma parte fica de fora);
//   - a ordem em que aparecem;
//   - as variantes escritas como {isto|aquilo|outro}, em qualquer texto.
// Marcas extras, só na fala de abertura e nas reações: {lembra} (a lembrança mais forte que a pessoa guarda do soberano,
// entre aspas), {cargo} (o cargo que ela ocupa), {forasteiro} (um forasteiro na corte), {viagem} (a província da última
// viagem). Valem também as marcas de src/data/conversas.ts e src/data/assuntos.ts ({prov}, {rival}, {filho}...).
// Só dados: as regras ficam em src/engine/systems/conversas.ts.
import type { Cena } from './conversas';
import type { PersonId } from '../engine/types';
import { OTAVIANO } from './prosas/otaviano';
import { BRASIA } from './prosas/brasia';
import { PARDAL } from './prosas/pardal';
import { ROSALVA } from './prosas/rosalva';
import { YSOLENE } from './prosas/ysolene';
import { CLEMENCIA } from './prosas/clemencia';
import { LISANDRO } from './prosas/lisandro';
import { VHALMAR } from './prosas/vhalmar';

export type Gatilho =
  | 'sempre' // dia a dia: cabe a qualquer hora
  | 'inverno' | 'primavera' | 'verao' | 'outono'
  | 'fome' // os relatórios mostram fome numa província
  | 'fartura' // sem fome e com o celeiro real cheio
  | 'rival' // o rival ameaça (antes da guerra)
  | 'guerra'
  | 'cofre-baixo' | 'cofre-cheio'
  | 'trama' // há uma trama na corte que o soberano ainda não descobriu (e quem fala não é o líder)
  | 'crise' // uma crise com rosto aberta
  | 'solteiro' | 'casado' | 'filho'
  | 'cargo' // quem fala ocupa um cargo
  | 'grato' | 'magoado' // a lembrança mais forte que a pessoa guarda do soberano é boa (ou ruim)
  | 'forasteiro' // há um forasteiro na corte
  | 'viagem' // o soberano voltou de viagem há pouco
  | 'comeco' // os primeiros meses do reinado
  | 'veterano'; // depois do primeiro ano

export interface Prosa extends Cena {
  quem: PersonId;
  gatilho: Gatilho;
}

export const PROSAS: Prosa[] = [...OTAVIANO, ...BRASIA, ...PARDAL, ...ROSALVA, ...YSOLENE, ...CLEMENCIA, ...LISANDRO, ...VHALMAR];
