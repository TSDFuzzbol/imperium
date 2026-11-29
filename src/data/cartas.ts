// As cartas do rei antigo (texto PROPOSTA de 29/11/2026; o motivo é CONFIRMADO pelo Tales em 29/11/2026:
// não há segredo, Teodoro escolheu o soberano porque gostava muito dele).
// Teodoro III deixou quatro cartas com a Tia Brásia, para entregar "quando a coroa começar a pesar".
// Só dados: as regras ficam em src/engine/systems/cartas.ts.
import type { Laco } from '../engine/types';

export interface Carta {
  n: number;
  minDay: number; // dia mínimo do reinado para a Brásia achar que chegou a hora
  title: string; // título do pedido de audiência
  hand: string; // o que a Brásia diz ao entregar
  text: string; // a carta, na voz de Teodoro; {laco} vira a lembrança do laço escolhido na criação
}

/** O que Teodoro lembra do laço que o jogador escolheu na criação do soberano. */
export const LACO_CARTA: Record<Laco, string> = {
  riso: 'Você me fazia rir quando nada mais tinha graça.',
  verdade: 'Você nunca mentiu para mim, nem quando mentir seria mais fácil.',
  cuidado: 'Quando eu ardia em febre, era você quem trazia a água.',
  salvou: 'Você me salvou a vida e nunca me cobrou nada por isso.',
};

export const CARTAS: Carta[] = [
  {
    n: 1, minDay: 30,
    title: 'A Tia Brásia traz uma carta lacrada',
    hand: '"Ele me deu isto uma semana antes de morrer. Disse: quando a coroa começar a pesar. Acho que começou."',
    text: 'Se você está lendo isto, a Brásia achou que chegou a hora. Ela sempre soube mais que o meu Conselho. Você deve estar se perguntando por que você. Os duques também, e vão perguntar alto. A resposta é mais simples do que eles aguentam ouvir. Fica para outra carta. Por enquanto, coma direito. Rei com fome assina besteira. — T.',
  },
  {
    n: 2, minDay: 100,
    title: 'A segunda carta de Teodoro',
    hand: '"Tem mais uma. Ele pediu que eu esperasse você ter tempo de conhecer a corte."',
    text: 'Já conheceu a corte? Então já viu que cada um ali quer uma coisa e chama isso de dever. Não é maldade. Eu também queria coisas. Escute todos e não prometa nada antes do jantar. Sabe do que eu sinto falta? Das tardes em que eu reclamava do Conselho e você ria. Sinto mais falta disso do que do trono. — T.',
  },
  {
    n: 3, minDay: 170,
    title: 'A terceira carta de Teodoro',
    hand: '"Esta ele escreveu tremendo. A letra quase não dá pra ler."',
    text: 'Uma coisa prática, porque sou velho mas não sou tonto. Otaviano deve à Liga mais do que ganha em dez anos. Não é mau homem. É fraco, e homem fraco com dívida vira ferramenta de quem paga. Eu nunca tive coragem de mexer nisso. Você tem. — T.',
  },
  {
    n: 4, minDay: 250,
    title: 'A última carta de Teodoro',
    hand: '"É a última. Ele chorou escrevendo, mas não conte a ninguém que eu disse."',
    text: 'Você vai querer um motivo grande. Não tenho. Os duques acham que foi loucura, a Ordem acha que foi castigo, a Liga acha que foi negócio. Foi só isto: de todo mundo neste castelo, era de você que eu gostava. {laco} Um velho sem filhos pode dar a coroa a quem quiser. Dei a quem eu queria ver feliz. Não deixe que ela tire isso de você. — Teodoro',
  },
];
