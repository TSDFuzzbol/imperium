// Brasões que o jogador pode escolher para Eldoria. Arte em assets/brasoes/<id>.png (36x50) e <id>-p.png (14x20).
// Lista e temas: PROPOSTA (29/11/2026). A escolha fica em sovereign.brasao; sem escolha, vale 'trigo'.
export interface Brasao { id: string; nome: string; tema: string }

export const BRASOES: Brasao[] = [
  { id: 'trigo', nome: 'Coroa e trigo', tema: 'O rei veio do campo; a coroa nasce da colheita.' },
  { id: 'arado', nome: 'Arado e estrela', tema: 'O arado de quem trabalhou a terra, guiado pela escolha do rei antigo.' },
  { id: 'torre', nome: 'Torre sobre o rio', tema: 'Valtheris de pé sobre as águas.' },
  { id: 'mao', nome: 'Mão que ergue a coroa', tema: 'A coroa foi entregue, não herdada.' },
  { id: 'carvalho', nome: 'Carvalho de raízes', tema: 'As raízes são do tamanho dos galhos.' },
  { id: 'vassoura', nome: 'Vassoura e chave', tema: 'Quem varria os corredores conhece todas as portas.' },
  { id: 'concha', nome: 'Concha e pão', tema: 'Quem serve a comida sabe quem come primeiro.' },
  { id: 'ferradura', nome: 'Cavalo na ferradura', tema: 'Dos estábulos para o trono.' },
  { id: 'pena', nome: 'Pena e tinteiro', tema: 'Toda queixa vira papel, e alguém precisa lê-lo.' },
  { id: 'tina', nome: 'Tina e gotas', tema: 'O ofício mais desprezado lava o sangue dos importantes.' },
  { id: 'vela', nome: 'A vela da noite', tema: 'Para quem trabalhava enquanto o castelo dormia.' },
  { id: 'remendada', nome: 'Coroa costurada', tema: 'Um reino herdado partido, remendado à mão.' },
];

export const BRASAO_PADRAO = 'trigo';
export const brasaoDe = (id: string | undefined): Brasao => BRASOES.find((b) => b.id === id) ?? BRASOES[0];
