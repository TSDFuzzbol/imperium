// As cartas do rei antigo (PROPOSTA de 29/11/2026; o motivo da escolha espera o OK do Tales).
// Teodoro III deixou quatro cartas com a Tia Brásia, para entregar "quando a coroa começar a pesar".
// Só dados: as regras ficam em src/engine/systems/cartas.ts.
export interface Carta {
  n: number;
  minDay: number; // dia mínimo do reinado para a Brásia achar que chegou a hora
  title: string; // título do pedido de audiência
  hand: string; // o que a Brásia diz ao entregar
  text: string; // a carta, na voz de Teodoro
}

export const CARTAS: Carta[] = [
  {
    n: 1, minDay: 30,
    title: 'A Tia Brásia traz uma carta lacrada',
    hand: '"Ele me deu isto uma semana antes de morrer. Disse: quando a coroa começar a pesar. Acho que começou."',
    text: 'Se você está lendo isto, a Brásia achou que chegou a hora. Ela sempre soube mais que o meu Conselho. Você deve estar se perguntando por que você. Os duques também. Deixe que perguntem. Por enquanto, só uma coisa: não beba nada que não tenha visto servir. Eu bebi. — T.',
  },
  {
    n: 2, minDay: 100,
    title: 'A segunda carta de Teodoro',
    hand: '"Tem mais uma. Ele pediu que eu esperasse você ter tempo de conhecer a corte."',
    text: 'Fiquei doente na primavera em que recusei casar minha sobrinha com o filho mais velho dos Vaelmont. Não tenho prova. Tenho um gosto amargo no vinho desde então. Um herdeiro de sangue nobre seria de alguma casa em um ano. Você não é de ninguém. Isso é a sua fraqueza e a sua arma. — T.',
  },
  {
    n: 3, minDay: 170,
    title: 'A terceira carta de Teodoro',
    hand: '"Esta ele escreveu tremendo. A letra quase não dá pra ler."',
    text: 'O dinheiro. Otaviano deve à Liga mais do que ganha em dez anos. Quem paga as dívidas dele manda no meu tesouro. Deixei que continuasse, para ver quem pagava. Não descobri a tempo. Talvez você descubra. — T.',
  },
  {
    n: 4, minDay: 250,
    title: 'A última carta de Teodoro',
    hand: '"É a última. Depois desta, não sei mais nada que você não saiba."',
    text: 'Escolhi você porque, anos atrás, a cozinha me contou que o vinho do meu pai foi trocado na noite em que ele morreu, e ninguém acima da escada acreditou. Quem vê de baixo vê o que os de cima não olham. Não procure só nos Vaelmont. Procure quem ganhou com a minha morte e ainda sorri para você. — Teodoro',
  },
];
