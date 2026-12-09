// Tramas da corte com rosto (PROPOSTA, 08/12/2026; a ideia das tramas foi CONFIRMADA pelo Tales em 30/11/2026).
// Só textos: as regras ficam em src/engine/systems/tramas.ts.
// Marcas: {suspeito} quem a pista aponta, com artigo ("a Dama Vaelmont", "Joana da Ponte");
// {Suspeito} o mesmo com maiúscula; {grupo} "da Casa Vaelmont", "da Liga"; {cargo} o cargo que querem.
import type { PersonId } from '../engine/types';

export type TramaTipo = 'cofre' | 'cargo' | 'rival' | 'panfleto' | 'ceia';

/** O que cada um pode tramar, na ordem em que prefere (PROPOSTA). O cargo é o que a pessoa quer para a gente dela. */
export const AFINIDADE: Record<string, { tipos: TramaTipo[]; cargo: string }> = {
  ysolene: { tipos: ['cargo', 'panfleto', 'ceia'], cargo: 'primeiro' },
  vhalmar: { tipos: ['cargo', 'ceia', 'cofre'], cargo: 'marechal' },
  lisandro: { tipos: ['cofre', 'rival', 'cargo'], cargo: 'tesoureiro' },
  otaviano: { tipos: ['cargo', 'cofre', 'rival'], cargo: 'tesoureiro' },
  clemencia: { tipos: ['panfleto', 'cargo', 'ceia'], cargo: 'confessor' },
};

/** Como a trama se mostra no castelo, etapa por etapa, sem dizer quem nem quando (o tom sobe). */
export const ARES: string[] = [
  'Passos no corredor depois da meia-noite. Alguém anda se reunindo às escondidas.',
  'As reuniões da meia-noite ganharam gente nova. O castelo cochicha mais do que fala.',
  'Alguém anda comprando coisas estranhas, que ninguém compra sem motivo. Quem trama já sabe o que quer fazer.',
  'O castelo está quieto demais. Quem trama parou de se esconder, como quem já vai agir.',
];

/** O que quem trama quer, contado pelas pistas (é por aí que o risco se anuncia). */
export const DETALHE: Record<TramaTipo, string[]> = {
  cofre: ['Falavam das chaves do tesouro e de quem tem a cópia.', 'Alguém pediu emprestado o livro das contas, à noite, e devolveu antes do sol.', 'Ouviram falar do cofre real três vezes, sempre baixinho, como quem planeja tirar dinheiro dele.'],
  cargo: ['Falavam de quem senta na cadeira de {cargo}, e de como tirar quem senta hoje.', 'Alguém juntava fofoca velha sobre {quem} tem o cargo de {cargo}.', 'Diziam que o cargo de {cargo} "já devia ter mudado de mãos".'],
  rival: ['Um mensageiro de botas estrangeiras saiu pelos fundos antes do amanhecer.', 'Alguém copiava os mapas da sala de guerra à luz de vela.', 'Falavam de {rival} como quem fala de um sócio.'],
  panfleto: ['Compraram papel e tinta demais para quem não escreve cartas.', 'Um impressor da rua dos Curtidores trabalhou de porta fechada três noites seguidas.', 'Ensaiavam versinhos sobre o soberano, e nenhum era elogio.'],
  ceia: ['Alguém perguntou ao boticário por erva-de-sono, "para um cavalo nervoso".', 'Um copeiro novo, que ninguém contratou, aprendeu onde fica o vinho da mesa real.', 'Falavam da próxima ceia do rei como quem planeja uma caçada. E a caça era o rei.'],
};

/** O que a pessoa viu, pela precisão: 0 só o grupo, 1 um rosto, 2 quem chama as reuniões. */
export const VISTO: string[][] = [
  ['Gente {grupo} anda se reunindo depois da meia-noite, na ala velha.', 'Vi lanternas na ala velha, e as librés eram {grupo}.', 'Quem entra nas reuniões da noite usa as cores {grupo}.'],
  ['{Suspeito} saiu duas noites seguidas pela porta da lavanderia, quando todo mundo dormia.', 'Vi {suspeito} entrar na ala velha com o capuz levantado.', '{Suspeito} anda com olheira de quem não dorme, e com pressa de quem tem segredo.'],
  ['É {suspeito} que recebe gente de porta fechada. Manda até um criado vigiar o corredor.', 'Todo mundo que sai das reuniões passa antes pelo quarto {de_suspeito}.', 'Quem chama as reuniões é {suspeito}. Ouvi a voz, e voz não se disfarça.'],
];

/** Como cada um do elenco conta o que viu (a voz de quem é da rede de confiança). */
export const COMO_CONTA: Record<PersonId, string> = {
  brasia: 'Meu filho, senta aí. Na cozinha a gente ouve tudo, e eu ouvi uma coisa que não gostei.',
  pardal: 'Majestade, ninguém repara num menino com um balde. Eu reparo em todo mundo.',
  rosalva: '(Rosalva não fala. Fecha a porta, olha o corredor e escreve devagar, com o dedo, na farinha da mesa.)',
  otaviano: 'Majestade, isto não está em livro nenhum, e eu prefiro que continue assim.',
  lisandro: 'Majestade, eu vivo de saber antes dos outros. Desta vez, saber me deu medo.',
  ysolene: 'Majestade, uma Vaelmont não faz fofoca. Mas também não deixa o rei dormir sem saber do perigo.',
  clemencia: 'Majestade, o que se ouve em confissão eu levo ao túmulo. Isto eu ouvi no corredor.',
  vhalmar: 'Majestade, eu não gosto de intriga. Prefiro inimigo que use espada. Mas vi o que vi.',
  ulric: 'Majestade, um soldado da guarda me escreveu de Valtheris. Eu confio nele como no meu braço.',
  isaura: 'Majestade, um escrivão meu foi à capital e voltou com isto anotado. Eu anoto tudo.',
  teseu: 'Majestade, marinheiro bebe e fala. Um dos meus bebeu na capital e falou.',
  bento: 'Majestade, desculpe a letra. Meu primo é carroceiro do castelo e me contou uma coisa.',
};
/** Forasteiros e gente nova contam sem voz própria. */
export const COMO_CONTA_OUTROS = ['Majestade, eu devo ao senhor o meu lugar aqui. Por isso conto.', 'Majestade, não sei se é nada. Mas se for alguma coisa, prefiro que o senhor saiba por mim.'];

/** Cartas sem assinatura: umas dizem a verdade, outras foram escritas por quem trama, para acusar outra pessoa. */
export const CARTA_ANONIMA: string[] = [
  'Uma folha dobrada em quatro, sem nome de quem manda, deixada no travesseiro do soberano: "Quem trama contra Vossa Majestade é {suspeito}. Não confie em mais ninguém para verificar."',
  'Um bilhete enfiado debaixo da porta do gabinete, com letra torta de propósito: "{Suspeito} conspira. Os outros só obedecem."',
  'Um papel sem assinatura, cheirando a vela: "Olhe para {suspeito}. Antes que seja tarde."',
];

/** Boatos da cidade: chegam pela Crônica, sem rosto, e às vezes erram de grupo. */
export const BOATO: string[] = [
  'Na feira de Valtheris dizem que gente {grupo} anda tramando contra a coroa. Feira diz muita coisa.',
  'Nas tavernas do porto apostam que {grupo} vai aprontar alguma antes do fim da estação.',
  'As lavadeiras do rio juram que as roupas {grupo} voltam com cheiro de vela de madrugada.',
];

/** O que o Mestre dos Segredos traz, pelo jeito dele para o cargo. */
export const SEGREDOS_TRAZ = {
  bom: 'Majestade, segui os criados certos. Quem anda nas reuniões da noite é {suspeito}. Tenho as datas.',
  meio: 'Majestade, ainda não sei quem chama. Sei que as reuniões são {grupo}. Continuo.',
  ruim: 'Majestade, tenho quase certeza: é {suspeito}. Quase.',
};

/** Quem faz parte da trama e fraqueja vem confessar. */
export const CONFISSAO: string[] = [
  'Majestade, eu entrei numa coisa da qual não sei sair. Se o senhor me ouvir até o fim, eu conto quem chama as reuniões.',
  'Não durmo há uma semana, Majestade. Me pediram uma coisa e eu disse que sim. Agora quero dizer que não.',
];

/** O que acontece quando a trama estoura, por tipo (sempre um revés que se conserta). */
export const ESTOURO_TITULO: Record<TramaTipo, string> = {
  cofre: 'Roubaram dinheiro do cofre real',
  cargo: 'Tramaram para tirar alguém do cargo',
  rival: 'Seus segredos foram vendidos ao inimigo',
  panfleto: 'Panfletos na capital',
  ceia: 'Puseram erva na ceia do soberano',
};

/** Criados sem nome no elenco que entram numa trama quando ninguém da corte topa. */
export const OFICIO_CRIADO = ['copeiro', 'escrivão', 'cavalariço', 'porteiro da ala velha'];
export const OFICIO_CRIADA = ['copeira', 'camareira', 'costureira', 'porteira da ala velha'];
