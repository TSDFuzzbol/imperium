// O castelo como coração do jogo (direção CONFIRMADA pelo Tales em 12/12/2026; regras e números PROPOSTA).
// - Andar pelo castelo é livre; agir numa sala (conversar, investigar, estudar) gasta uma das tardes da semana.
// - A corte circula: cada dia, quem está na corte passa a tarde numa das salas de costume.
// - De vez em quando aparece uma tarde a mais na semana, com um motivo.
// Sem sorteio do mundo: tudo sai de um hash da semente com o dia, então olhar o castelo não muda nada.
import type { World } from '../types';
import type { PersonId } from '../types';
import { estimaDe } from './cargos';
import { naCorte } from './agenda';

export type SalaCastelo = 'trono' | 'gabinete' | 'guerra' | 'tesouraria' | 'biblioteca' | 'quarto' | 'cozinha';
export const SALAS_CASTELO: SalaCastelo[] = ['biblioteca', 'quarto', 'gabinete', 'trono', 'guerra', 'tesouraria', 'cozinha'];
export const NOME_SALA_CASTELO: Record<SalaCastelo, string> = {
  trono: 'Sala do trono', gabinete: 'Gabinete', guerra: 'Sala de guerra', tesouraria: 'Tesouraria',
  biblioteca: 'Biblioteca', quarto: 'Quarto', cozinha: 'Cozinha',
};

/** Onde cada pessoa da corte costuma passar as tardes (PROPOSTA). O quarto é do soberano: ninguém entra sem ser chamado. */
const COSTUME: Partial<Record<PersonId, SalaCastelo[]>> = {
  otaviano: ['tesouraria', 'tesouraria', 'gabinete'],
  brasia: ['cozinha', 'cozinha', 'cozinha'],
  pardal: ['cozinha', 'trono', 'guerra'],
  rosalva: ['cozinha', 'biblioteca', 'quarto'],
  ysolene: ['trono', 'biblioteca', 'gabinete'],
  clemencia: ['biblioteca', 'biblioteca', 'trono'],
  lisandro: ['tesouraria', 'trono', 'gabinete'],
  vhalmar: ['guerra', 'guerra', 'trono'],
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** A sala onde a pessoa está nesta tarde, ou nenhuma (fora da corte). */
export function ondeEsta(w: World, id: PersonId, dia = w.day): SalaCastelo | null {
  if (!naCorte(w).includes(id)) return null;
  const xs = COSTUME[id] ?? ['trono'];
  return xs[hash(`${w.seed}:${dia}:${id}`) % xs.length];
}

/** De onde a pessoa vem andando hoje: a sala de ontem (a mesma, se ela não mudou). Só para a maquete; não muda o mundo. */
export function deOndeVem(w: World, id: PersonId): SalaCastelo | null {
  return w.day > 0 ? ondeEsta(w, id, w.day - 1) : ondeEsta(w, id);
}

/** Quem está numa sala agora. */
export function quemNaSala(w: World, sala: SalaCastelo): PersonId[] {
  return naCorte(w).filter((id) => ondeEsta(w, id) === sala);
}

// ---------- ouvir da porta ----------
// O que se ouve antes de entrar: a pessoa falando de você, sem saber que você está ali. De graça; não muda o mundo.
// Dois tons, pela estima de agora (PROPOSTA de textos).
const OUVIR: Partial<Record<PersonId, { boa: string[]; ma: string[] }>> = {
  otaviano: {
    boa: ['Otaviano conta moedas em voz alta e, no meio da conta, diz: "Esse rei, pelo menos, pergunta antes de gastar."', 'Otaviano para de escrever: "Teodoro nunca leu um livro de contas inteiro. Este leu dois."'],
    ma: ['Otaviano resmunga sozinho: "Gasta como quem varria o chão. Sem olhar o que tem debaixo do tapete."', 'Otaviano fecha o livro com força: "Quando o cofre secar, vão lembrar de quem avisou."'],
  },
  brasia: {
    boa: ['Tia Brásia canta mexendo o caldeirão e, entre um verso e outro: "Meu menino virou rei e ainda come o que eu faço."', 'Tia Brásia fala alto com as ajudantes: "Separem o pão mais quente. Ele vem aqui hoje, eu sinto."'],
    ma: ['Tia Brásia bate a colher na panela: "Subiu a escada e esqueceu de onde veio. Acontece com todo mundo, dizem."', 'Tia Brásia, baixinho: "Faz semanas que ele não desce. A sopa esfria do mesmo jeito."'],
  },
  pardal: {
    boa: ['O Pardal conta para alguém, cheio de orgulho: "Eu levo recado do rei. Do REI."', 'O Pardal ri: "Ele me deu uma moeda e nem pediu nada em troca. Rei esquisito."'],
    ma: ['O Pardal reclama com a boca cheia: "Recado, recado, recado. Ninguém pergunta se o Pardal quer."', 'O Pardal cochicha: "Dizem na rua que o rei não escuta ninguém. Eu disse que é mentira. Acho."'],
  },
  rosalva: {
    boa: ['Só se ouve a água e o pano batendo. Rosalva cantarola uma música antiga, coisa rara.', 'Rosalva escreve alguma coisa num pedaço de giz e deixa à vista, como se fosse para você achar.'],
    ma: ['Só se ouve a água e o pano batendo, com força demais.', 'Rosalva apaga com a mão um recado de giz assim que ouve passos.'],
  },
  ysolene: {
    boa: ['A Dama Ysolène, rindo com alguém: "Aprende depressa, esse rei. Quase dá pena de quem aposta contra ele."', 'A Dama Ysolène, em voz baixa: "A Casa Vaelmont pode ganhar muito com um rei assim. Se ele continuar ouvindo."'],
    ma: ['A Dama Ysolène, seca: "Um faxineiro com coroa continua sendo um faxineiro. Só que mais caro."', 'A Dama Ysolène, para alguém que não dá para ver: "Paciência. Reis assim duram pouco."'],
  },
  clemencia: {
    boa: ['A Madre Clemência reza baixinho e, no meio da reza, diz o seu nome.', 'A Madre Clemência, para um noviço: "A coroa caiu numa cabeça humilde. Às vezes é assim que Deus trabalha."'],
    ma: ['A Madre Clemência conta nos dedos: "Mais um pecado do rei. Já perdi a conta."', 'A Madre Clemência, firme: "A Ordem não esquece quem esquece a Ordem."'],
  },
  lisandro: {
    boa: ['Lisandro Quell anota no caderninho vermelho: "Aposta: o rei paga em dia. Hoje eu ganharia."', 'Lisandro Quell, divertido: "Esse rei negocia como quem já passou fome. É o melhor tipo."'],
    ma: ['Lisandro Quell, para alguém da Liga: "Ponha os juros do rei no dobro. Ele não vai notar."', 'Lisandro Quell fecha o caderninho: "Apostei contra o rei esta semana. Odeio perder dinheiro."'],
  },
  vhalmar: {
    boa: ['O Duque Vhalmar, para um dos seus homens: "Esse rei sabe onde fica Rhovan. Já é mais do que o outro sabia."'],
    ma: ['O Duque Vhalmar, alto: "Um rei que não paga soldado não é rei. É hóspede."'],
  },
};
const VAZIA: Record<SalaCastelo, string> = {
  trono: 'Ninguém fala. Só os passos do guarda no fundo da sala.',
  gabinete: 'Silêncio. O cão de Teodoro ronca perto da mesa.',
  guerra: 'Silêncio. As peças do mapa estão onde você deixou.',
  tesouraria: 'Silêncio. Só o tique-taque da balança de pesar moedas.',
  biblioteca: 'Silêncio. Uma vela ficou acesa sobre um livro aberto.',
  quarto: 'Silêncio. O fogo está baixo.',
  cozinha: 'Panelas, água fervendo e alguém cortando cebola. Ninguém fala de você.',
};

/** O que se ouve da porta de uma sala hoje. */
export function ouvirDaPorta(w: World, sala: SalaCastelo): string {
  const quem = quemNaSala(w, sala).filter((id) => OUVIR[id]);
  if (!quem.length) return VAZIA[sala];
  const id = quem[hash(`${w.seed}:${w.day}:${sala}`) % quem.length];
  const xs = estimaDe(w, id) >= 0 ? OUVIR[id]!.boa : OUVIR[id]!.ma;
  return xs[hash(`${w.seed}:${w.week.index}:${id}`) % xs.length];
}

// ---------- uma tarde a mais ----------
// Cerca de uma semana em cada cinco sobra uma tarde, com um motivo (PROPOSTA).
const MOTIVOS_EXTRA = [
  'A chuva cancelou a missa do fim da tarde. Sobrou uma tarde.',
  'O conselho da quinta-feira foi adiado: Otaviano está de cama com tosse. Sobrou uma tarde.',
  'Ninguém pediu para falar com você na sexta. Sobrou uma tarde.',
  'A caçada dos nobres foi desmarcada por causa do vento. Sobrou uma tarde.',
  'Os embaixadores atrasaram dois dias na estrada. Sobrou uma tarde.',
];
export function tardeExtra(w: World): string | null {
  const h = hash(`${w.seed}:semana:${w.week.index}`);
  if (w.week.index < 1 || h % 5 !== 0) return null; // a primeira semana do reinado é cheia
  return MOTIVOS_EXTRA[(h >>> 3) % MOTIVOS_EXTRA.length];
}
