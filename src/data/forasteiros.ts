// Forasteiros: gente montada de peças, diferente a cada partida (PROPOSTA de 02/12/2026, PR 2 do plano
// "partidas imprevisíveis" aprovado pelo Tales). Cada partida sorteia seis: ofício, mania, bordão, ambição e segredo.
// Só dados: as regras ficam em src/engine/systems/forasteiros.ts.
// Textos: {nome} o nome inteiro, {curto} o primeiro nome, {oficio} o ofício (no gênero certo), {de} de onde vem,
// {rival}/{capital} o rival da partida, {o/a} a palavra no gênero da pessoa. "o senhor" vira "a senhora" sozinho quando quem reina é rainha.
import type { Dispatch, GroupId } from '../engine/types';

/** 'casa' = a casa nobre sorteada para esta pessoa (a que se ofende com o título, a do segredo de sangue). */
export type Grupo = GroupId | 'casa';

/** O que a pessoa faz pela coroa enquanto está na corte, todo mês (simulação de verdade, nada decorativo). */
export interface Servico {
  texto: string; // como aparece no bloco da corte: "Canta o nome do soberano nas tavernas"
  grupo?: [Grupo, string, number]; // lembrança que um grupo ganha por mês
  povo?: [string, number]; // humor do povo da capital
  coin?: number; // coroas por mês (pode ser negativo: o custo de manter)
  moral?: number; // moral da guarnição da fronteira do rival
  rival?: number; // pressão do rival por mês
  estoque?: ['ferro' | 'tecido' | 'sal' | 'madeira', number]; // fração somada ao estoque de Valtheris
}

export interface Oficio {
  id: string;
  m: string; f: string; // "alquimista", "trovador"/"trovadora"
  face: Dispatch['face'];
  chegada: string; // a primeira fala: como se apresenta
  servico: Servico;
}

export const OFICIOS: Oficio[] = [
  { id: 'alquimista', m: 'alquimista', f: 'alquimista', face: 'intendente', chegada: 'Transformo chumbo em ouro. Quase. Por enquanto, transformo chumbo em fumaça, mas a fumaça já está mais dourada.', servico: { texto: 'Vende tinturas e remédios do laboratório; às vezes rende, às vezes explode', coin: 350 } },
  { id: 'trovador', m: 'trovador', f: 'trovadora', face: 'mercador', chegada: 'Canto em sete línguas e desafino em todas com o mesmo charme. Um rei sem canção, Majestade, é um rei que ninguém lembra.', servico: { texto: 'Canta o nome do soberano nas tavernas de Valtheris', povo: ['As canções da corte nas tavernas', 1] } },
  { id: 'mercenario', m: 'mercenário veterano', f: 'mercenária veterana', face: 'soldado', chegada: 'Lutei em onze guerras, nove do lado que ganhou. Estou cansado de lutar por quem paga mais. Quero lutar por quem vale mais.', servico: { texto: 'Treina os soldados da fronteira com truques de quem sobreviveu', moral: 0.01 } },
  { id: 'cartografo', m: 'cartógrafo', f: 'cartógrafa', face: 'intendente', chegada: 'Desenhei o mapa de {rival} inteiro, Majestade. Cada vau, cada trilha de cabra. Eles nem sabem que o mapa existe.', servico: { texto: 'Desenha os caminhos de {rival} para os comandantes', rival: -0.004 } },
  { id: 'monge', m: 'monge errante', f: 'monja errante', face: 'clerigo', chegada: 'Andei descalço de um mar ao outro rezando por reis que nunca vi. Desta vez quis ver um de perto.', servico: { texto: 'Reza na capela do castelo e escreve à Ordem bem do soberano', grupo: ['igreja', 'Uma pessoa santa fala bem do soberano', 1] } },
  { id: 'fidalgo', m: 'fidalgo arruinado', f: 'fidalga arruinada', face: 'nobre', chegada: 'Meu avô tinha três castelos. Meu pai, um. Eu tenho este chapéu. Mas sei de cor o nome do cachorro de cada nobre de Eldoria.', servico: { texto: 'Ensina a corte quem é primo de quem e evita gafes', grupo: ['casa:vaelmont', 'Gente de sangue antigo aconselha o soberano', 1] } },
  { id: 'inventor', m: 'inventor', f: 'inventora', face: 'mercador', chegada: 'Inventei um moinho que mói sozinho, um arado que ara sozinho e uma cadeira que cai sozinha. Dois de três, Majestade, é uma boa média.', servico: { texto: 'Melhora as oficinas de Valtheris com engenhocas', estoque: ['ferro', 0.02] } },
  { id: 'domador', m: 'domador de ursos', f: 'domadora de ursos', face: 'campones', chegada: 'Este é o Bigorna. Ele dança, cumprimenta e só morde quem merece. Viemos de longe para mostrar ao rei.', servico: { texto: 'Faz o urso dançar na praça aos domingos', povo: ['O urso que dança na praça', 1], coin: -60 } },
  { id: 'cozinheiro', m: 'cozinheiro de além-mar', f: 'cozinheira de além-mar', face: 'campones', chegada: 'Cozinhei para um sultão, um almirante e um bispo que depois virou santo. Diga uma comida, Majestade, que eu faço melhor.', servico: { texto: 'Faz banquetes que amaciam os nobres', grupo: ['casa:rhovar', 'Os banquetes da corte agora são famosos', 1], coin: -80 } },
  { id: 'contrabandista', m: 'contrabandista aposentado', f: 'contrabandista aposentada', face: 'espiao', chegada: 'Fiz trinta anos de sal sem selo, Majestade, e nunca fui pego. Por isso sei exatamente onde a coroa perde dinheiro.', servico: { texto: 'Mostra aos fiscais onde passa o contrabando', coin: 450, grupo: ['liga', 'Quem já foi contrabandista caça os nossos negócios', -1] } },
  { id: 'astrologo', m: 'astrólogo', f: 'astróloga', face: 'clerigo', chegada: 'As estrelas me mandaram, Majestade. Elas também mandaram dizer que o senhor vai ter um ótimo mês. Ou péssimo. Elas falam baixo.', servico: { texto: 'Lê as estrelas para o povo, que adora', povo: ['O astrólogo da corte promete bom ano', 1], grupo: ['igreja', 'Astrologia no castelo', -1] } },
  { id: 'espadachim', m: 'mestre de esgrima', f: 'mestra de esgrima', face: 'soldado', chegada: 'Nenhum nobre de Eldoria segura uma espada direito. Eu ensino. Começo pelos que mais se acham.', servico: { texto: 'Ensina esgrima aos oficiais da coroa', grupo: ['exercito', 'Aulas de esgrima para os oficiais', 1] } },
  { id: 'tecela', m: 'tecelão de tapeçarias', f: 'tecelã de tapeçarias', face: 'campones', chegada: 'Teci a tapeçaria que conta a vida do rei de Aurel. Ficou tão bonita que ele mandou me prender para eu não tecer outra igual. Fugi.', servico: { texto: 'Tece e ensina as tecelãs da capital', estoque: ['tecido', 0.03] } },
  { id: 'cacador', m: 'caçador de recompensas', f: 'caçadora de recompensas', face: 'soldado', chegada: 'Trago bandido pendurado pelo pé, Majestade. Vivo, se pagar mais. Ouvi dizer que Eldoria anda cheia de bandido.', servico: { texto: 'Caça bandidos nas estradas de Valtheris', povo: ['As estradas ficaram mais seguras', 1], coin: -100 } },
  { id: 'livreiro', m: 'livreiro ambulante', f: 'livreira ambulante', face: 'mercador', chegada: 'Tenho livro de tudo, Majestade: de leis, de plantas, de amor e um proibido que eu não mostro para qualquer um.', servico: { texto: 'Abastece a biblioteca e vende livros na feira', coin: 150, grupo: ['casa:vaelmont', 'Livros raros na corte', 1] } },
  { id: 'ervanaria', m: 'ervanário do norte', f: 'ervanária do norte', face: 'campones', chegada: 'Conheço setenta ervas. Cinquenta curam, quinze matam e cinco fazem cantar. Escolha bem, Majestade.', servico: { texto: 'Cuida dos doentes pobres com ervas baratas', povo: ['Ervas de graça para os pobres', 1] } },
];

/** Manias: uma frase que aparece no cartão da primeira vez. */
export const MANIAS = [
  'Fala com a própria bota esquerda como se fosse uma velha amiga.',
  'Conta tudo em dúzias, até as pessoas na sala.',
  'Nunca se senta de costas para uma porta.',
  'Carrega um galo debaixo do braço e diz que ele dá sorte.',
  'Pede desculpas aos móveis quando esbarra neles.',
  'Usa três anéis e explica a história de cada um sem ninguém pedir.',
  'Come uma cebola crua antes de qualquer conversa importante.',
  'Assobia quando mente, e não sabe disso.',
  'Escreve tudo num caderninho e diz que é para a posteridade.',
  'Chama todo mundo de "primo", inclusive o soberano.',
  'Cheira as cartas antes de abrir.',
  'Tem medo pavoroso de gatos e não esconde.',
  'Responde às perguntas com outra pergunta, e às vezes com duas.',
  'Jura que já viu um dragão. Muda o tamanho do dragão a cada vez.',
  'Coleciona botões de gente importante. Está de olho no seu.',
  'Ri antes de contar a piada, e depois não conta.',
  'Faz uma reverência exagerada, quase encostando o nariz no chão.',
  'Mastiga raiz de alcaçuz o dia inteiro e oferece a todos.',
  'Põe a mão no coração toda vez que fala o próprio nome.',
  'Nunca diz não. Diz "talvez amanhã", que é pior.',
  'Corrige a gramática de todo mundo, até a do soberano.',
  'Usa um chapéu enorme e não tira nem para dormir.',
  'Guarda pão no bolso para "quando a fome vier".',
  'Lembra o aniversário de todo mundo, menos o próprio.',
];

/** Bordões: uma expressão que a pessoa repete. */
export const BORDOES = [
  'Pelo sal da minha avó!', 'Ora, ora, ora.', 'Isso é coisa de três luas.', 'Nem que o rio corra para cima!', 'Que os corvos me levem!',
  'Palavra de quem já passou fome.', 'Fio de navalha, Majestade, fio de navalha.', 'Mais vale um pão hoje.', 'Por todas as estrelas tortas!',
  'Eu avisei, e aviso de novo.', 'É o que é, e o que é não muda.', 'Vamos com calma, que o andor é de barro.', 'Pela barba do meu pai!',
  'Quem tem boca vai a Aurel.', 'Coisa fina, coisa fina.', 'Nunca subestime um burro teimoso.', 'Dito e feito, feito e dito.',
  'Eu não minto, só enfeito.', 'Ai, que beleza de desgraça.', 'Isso merece um brinde. Ou dois.',
];

/** De onde vem, já com a preposição: "Sou Joana, das ilhas do Mar de Sal". */
export const ORIGENS = ['de Aurel', 'das ilhas do Mar de Sal', 'das montanhas de Mord', 'de Marévia', 'do deserto de Khem', 'de Valedorn', 'das terras do norte', 'de Theryn', 'de uma aldeia sem nome', 'de um navio que afundou'];

/** Uma ambição: o que a pessoa quer da coroa, em três pedidos ao longo da partida. */
export interface PassoAmbicao {
  title: string;
  text: string;
  sim: { label: string; cost?: number; gain?: number; grupo?: [Grupo, string, number]; povo?: number; estima: number; chron?: string };
  meio?: { label: string; cost?: number; estima: number; grupo?: [Grupo, string, number] };
  nao: { label: string; estima: number; grupo?: [Grupo, string, number] };
}
export interface Ambicao { id: string; nome: string; passos: [PassoAmbicao, PassoAmbicao, PassoAmbicao]; fim: string }

export const AMBICOES: Ambicao[] = [
  {
    id: 'titulo', nome: 'virar nobre', fim: '{nome} ganhou brasão, terra e um título comprido. A {casa} não foi ao banquete.',
    passos: [
      { title: '{curto} quer um pedaço de terra', text: '"Majestade, um nobre começa com terra. Não peço muito: um morro pequeno, com uma árvore. Eu cuido bem da árvore."', sim: { label: 'Dar o morro com a árvore (600)', cost: 600, estima: 4 }, nao: { label: 'Terra não se dá assim', estima: -3 } },
      { title: '{curto} quer ser apresentad{o/a} às casas', text: '"Tenho terra, tenho árvore. Falta que as casas me conheçam. Se o soberano me apresentar no salão, ninguém ousa rir."', sim: { label: 'Apresentar no salão', estima: 4, grupo: ['casa', 'O soberano empurra um arrivista para a nobreza', -3] }, meio: { label: 'Apresentar só num jantar pequeno', estima: 2 }, nao: { label: 'As casas não vão aceitar', estima: -3 } },
      { title: '{curto} pede o título', text: '"Majestade, é a última coisa que peço. Um título. Barão do Morro, Baronesa da Árvore, o que o senhor achar. Meu avô ia chorar."', sim: { label: 'Dar o título', estima: 8, grupo: ['casa', 'Mais um nobre de mentira', -4], povo: 2, chron: 'O soberano deu título de nobreza a {nome}, forasteir{o/a} sem sangue nenhum. O povo achou graça; as casas, não.' }, nao: { label: 'Título não se dá, nasce-se com ele', estima: -6 } },
    ],
  },
  {
    id: 'obra', nome: 'construir uma obra', fim: 'A obra de {nome} ficou pronta. Gente vem de longe para ver.',
    passos: [
      { title: '{curto} tem um plano no papel', text: '"Majestade, sonho com uma {obra} em Valtheris. Já desenhei. Só preciso de licença e de um terreno perto do rio."', sim: { label: 'Dar licença e terreno', estima: 4 }, nao: { label: 'Valtheris não precisa disso', estima: -3 } },
      { title: 'A {obra} de {curto} está pela metade', text: '"As paredes subiram, Majestade, e o dinheiro desceu. Com mais um tanto, a {obra} fica de pé antes do inverno."', sim: { label: 'Pagar a outra metade (1.500)', cost: 1500, estima: 5 }, meio: { label: 'Pagar uma parte (600)', cost: 600, estima: 2 }, nao: { label: 'Que termine com o que tem', estima: -4 } },
      { title: '{curto} convida para a inauguração', text: '"A {obra} está pronta! Falta o soberano cortar a fita. Se o senhor for, o povo inteiro vai."', sim: { label: 'Ir à inauguração', estima: 6, povo: 4, chron: 'O soberano inaugurou a {obra} de {nome} em Valtheris. A cidade fez fila para entrar.' }, nao: { label: 'Mandar um recado', estima: -3 } },
    ],
  },
  {
    id: 'vinganca', nome: 'vingar-se de {rival}', fim: '{nome} voltou da fronteira com a cabeça erguida e uma cicatriz nova.',
    passos: [
      { title: '{curto} conta por que veio', text: '"Majestade, gente de {rival} queimou minha casa e minha família está em {capital}, presa. Vim porque o senhor é o único que {rival} teme um pouco."', sim: { label: 'Prometer ajuda quando der', estima: 4 }, nao: { label: 'Eldoria não vai brigar por isso', estima: -4 } },
      { title: '{curto} pede homens para um resgate', text: '"Doze homens, Majestade, à noite, pelo vau. Eu conheço o caminho. Se der errado, ninguém fica sabendo que foi Eldoria."', sim: { label: 'Mandar doze homens', estima: 6, grupo: ['exercito', 'Soldados mandados numa missão secreta', -1] }, meio: { label: 'Dar dinheiro para contratar gente (700)', cost: 700, estima: 3 }, nao: { label: 'Arriscado demais', estima: -5 } },
      { title: '{curto} voltou de {capital}', text: '"Trouxe todos, Majestade. Minha mãe quer beijar a sua mão, e eu juro que, enquanto viver, {rival} vai ter um inimigo a mais."', sim: { label: 'Receber a família na corte', estima: 6, povo: 2, chron: '{nome} trouxe a família de volta de {capital}. Em Valtheris, contam que o rei ajudou por baixo do pano.' }, nao: { label: 'Pedir discrição e mandar seguir', estima: 0 } },
    ],
  },
  {
    id: 'monopolio', nome: 'ficar rico com um privilégio', fim: '{nome} ficou ric{o/a} com o privilégio do rei. Paga em dia, e reclama alto.',
    passos: [
      { title: '{curto} quer vender {produto} na corte', text: '"Majestade, ninguém em Eldoria faz {produto} como eu. Peço só licença para vender aos nobres. A coroa ganha a sua parte."', sim: { label: 'Dar licença', estima: 3, gain: 300 }, nao: { label: 'Não dar a licença', estima: -2 } },
      { title: '{curto} quer o privilégio só para si', text: '"Os outros copiam meu {produto}, Majestade, e fazem pior. Se o senhor me der o privilégio, só eu vendo, e a coroa leva um quinto."', sim: { label: 'Dar o privilégio', estima: 5, gain: 800, grupo: ['liga', 'O soberano deu privilégio a gente de fora', -4] }, nao: { label: 'Comércio é livre em Eldoria', estima: -3, grupo: ['liga', 'O soberano manteve o comércio livre', 2] } },
      { title: '{curto} traz a parte da coroa', text: '"O {produto} virou moda, Majestade. Está aqui a parte da coroa, e um presente: o primeiro {produto} feito com o brasão do senhor."', sim: { label: 'Aceitar a parte e o presente', estima: 4, gain: 2000 }, nao: { label: 'Aceitar só a parte', estima: 1 } },
    ],
  },
  {
    id: 'perdao', nome: 'apagar o passado', fim: '{nome} anda pela cidade sem olhar para trás. Dorme a noite inteira pela primeira vez em anos.',
    passos: [
      { title: '{curto} pede para conversar a sós', text: '"Majestade, há uma ordem de prisão contra mim na minha terra. Coisa velha, de quando eu era outra pessoa. Se vierem me buscar, o senhor me entrega?"', sim: { label: 'Prometer que não entrega', estima: 5 }, nao: { label: 'A lei vale para todos', estima: -4 } },
      { title: 'Vieram buscar {curto}', text: '"Majestade, dois homens da minha terra estão na porta do castelo, com papel e corrente. Eu não fujo mais. Faço o que o senhor mandar."', sim: { label: 'Mandar os homens embora', estima: 7 }, meio: { label: 'Pagar a dívida antiga (900)', cost: 900, estima: 5 }, nao: { label: 'Entregar aos homens', estima: -10 } },
      { title: '{curto} quer retribuir', text: '"O senhor me deu uma vida nova. Quero dar alguma coisa de volta: trabalho de graça por um ano, no que o senhor mandar."', sim: { label: 'Aceitar um ano de trabalho', estima: 5, gain: 1200, chron: '{nome} trabalhou um ano de graça para a coroa, para pagar uma dívida que ninguém cobrava.' }, nao: { label: 'Dizer que não precisa', estima: 3 } },
    ],
  },
  {
    id: 'fama', nome: 'ficar famoso', fim: 'Todo mundo em Valtheris sabe o nome de {nome}. Inclusive quem não queria saber.',
    passos: [
      { title: '{curto} quer se apresentar no salão', text: '"Uma noite, Majestade, só uma. A corte inteira, eu no meio, e o soberano na primeira fila. Garanto que ninguém dorme."', sim: { label: 'Dar a noite no salão', estima: 4, grupo: ['casa:vaelmont', 'Um espetáculo de gente de fora no salão', -1] }, nao: { label: 'O salão não é palco', estima: -3 } },
      { title: '{curto} quer levar o espetáculo às províncias', text: '"A corte gostou, Majestade! Agora quero levar às províncias, com o selo do rei na carroça. Selo de rei abre qualquer porta."', sim: { label: 'Dar o selo (e 400 para a carroça)', cost: 400, estima: 5, povo: 2 }, meio: { label: 'Dar só o selo', estima: 2 }, nao: { label: 'O selo do rei não é enfeite', estima: -3 } },
      { title: '{curto} voltou famos{o/a}', text: '"Em todo canto me pediram para falar do rei, Majestade. Eu falei bem. Bom, falei bem quase sempre."', sim: { label: 'Fazer uma festa de volta', estima: 5, povo: 3, chron: '{nome} voltou das províncias mais famoso que muito duque. Em toda praça, o nome do soberano veio junto.' }, nao: { label: 'Agradecer e encerrar', estima: 1 } },
    ],
  },
  {
    id: 'saber', nome: 'descobrir um segredo antigo', fim: '{nome} achou o que procurava, e não contou tudo a ninguém.',
    passos: [
      { title: '{curto} quer entrar na biblioteca fechada', text: '"Majestade, Teodoro trancou uma sala da biblioteca. Dizem que tem livros de antes de Eldoria. Eu só quero ler. Ler não estraga livro."', sim: { label: 'Dar a chave', estima: 4, grupo: ['igreja', 'Gente de fora mexe nos livros trancados', -2] }, nao: { label: 'Teodoro trancou por um motivo', estima: -3 } },
      { title: '{curto} achou um mapa', text: '"Achei, Majestade! Um mapa de uma gruta nas serras, com uma marca. Preciso de mulas, cordas e uns homens corajosos."', sim: { label: 'Pagar a expedição (800)', cost: 800, estima: 5 }, meio: { label: 'Mandar só dois guardas', estima: 2 }, nao: { label: 'Mapa velho, ideia velha', estima: -3 } },
      { title: '{curto} voltou da gruta', text: '"Não era tesouro, Majestade. Era melhor: uma biblioteca de pedra, com as contas de um reino que existiu aqui. Eles erraram onde nós estamos errando."', sim: { label: 'Guardar tudo na biblioteca real', estima: 5, gain: 0, grupo: ['casa:vaelmont', 'Um achado antigo na biblioteca do soberano', 2], chron: '{nome} voltou das serras com tábuas de pedra de um reino antigo. Os sábios da corte não dormem mais.' }, nao: { label: 'Dar à Ordem', estima: 1, grupo: ['igreja', 'O achado antigo ficou com a Ordem', 4] } },
    ],
  },
];
/** Peças para as ambições. */
export const OBRAS = ['casa de teatro', 'escola de letras', 'ponte de pedra nova', 'torre de relógio', 'casa de banhos', 'estufa de plantas raras'];
export const PRODUTOS = ['sabão perfumado', 'vinho de mel', 'tinta azul', 'queijo curado', 'vela que não pinga', 'perfume de laranja'];

/** Um segredo: aparece no meio da história da pessoa, como uma surpresa. */
export interface Segredo {
  id: string;
  title: string;
  text: string; // quem conta é o Pardal, que ouve tudo
  options: { label: string; estima: number; rival?: number; gain?: number; cost?: number; grupo?: [Grupo, string, number]; povo?: number; sai?: true; chron?: string }[];
}
export const SEGREDOS: Segredo[] = [
  {
    id: 'espia', title: 'O Pardal viu {curto} escrevendo para {capital}',
    text: '"Majestade, eu vi. {curto} escreve carta toda noite e manda por um pombo que voa para os lados de {capital}. Eu não sei ler, mas sei para onde pombo voa."',
    options: [
      { label: 'Expulsar {curto} do reino', estima: -20, sai: true, rival: -0.02, chron: '{nome} foi posto para fora de Eldoria ao amanhecer. O pombo ficou.' },
      { label: 'Fingir que não sabe e mandar cartas falsas pelo pombo', estima: 0, rival: -0.05, chron: 'O pombo de {nome} agora leva para {capital} cartas que o próprio soberano escreve.' },
      { label: 'Confrontar {curto} a sós', estima: -4, rival: -0.01, gain: 0 },
    ],
  },
  {
    id: 'bastardo', title: 'O Pardal ouviu um segredo de sangue',
    text: '"Majestade, a velha senhora da {casa} viu {curto} e desmaiou. Dizem na cozinha que tem o sangue escondido do falecido senhor da casa. Se for verdade, tem gente lá que vai querer {curto} longe."',
    options: [
      { label: 'Proteger {curto} e deixar a verdade aparecer', estima: 6, grupo: ['casa', 'O soberano protege o bastardo da casa', -5], povo: 1 },
      { label: 'Guardar segredo', estima: 2 },
      { label: 'Contar à casa e deixar que resolvam', estima: -8, grupo: ['casa', 'O soberano nos entregou o bastardo', 4] },
    ],
  },
  {
    id: 'generoso', title: 'O Pardal seguiu {curto} de noite',
    text: '"Majestade, eu segui {curto} pensando que era ladrão. Sabe o que faz? Leva pão para os órfãos da Rua do Poço. Toda noite. Com o dinheiro que ganha da coroa."',
    options: [
      { label: 'Dobrar o que a coroa paga a {curto} (300)', cost: 300, estima: 6, povo: 3, chron: 'Descobriu-se que {nome} alimentava os órfãos da Rua do Poço com o próprio dinheiro. O soberano mandou dobrar.' },
      { label: 'Contar à cidade, para todos saberem', estima: -2, povo: 4 },
      { label: 'Deixar quieto', estima: 1 },
    ],
  },
  {
    id: 'credor', title: 'Um credor da Liga procura {curto}',
    text: '"Majestade, tem um homem da Liga perguntando por {curto} no mercado. Diz que tem uma dívida de 1.500 coroas, e que cobra com juros ou com corda."',
    options: [
      { label: 'A coroa paga a dívida (1.500)', cost: 1500, estima: 8, grupo: ['liga', 'A coroa pagou a dívida de gente de fora', 2] },
      { label: 'Mandar o credor embora', estima: 4, grupo: ['liga', 'O soberano protege caloteiro', -4] },
      { label: 'Deixar que se entendam', estima: -5 },
    ],
  },
  {
    id: 'desertor', title: 'O Pardal reconheceu uma tatuagem',
    text: '"Majestade, {curto} tem no braço a marca da guarda de {rival}. Só quem desertou de lá tem a marca riscada assim. Se souberem em {capital}, vão pedir de volta."',
    options: [
      { label: 'Perguntar o que sabe de {rival}', estima: -1, rival: -0.03, chron: '{nome} contou tudo o que sabia da guarda de {rival}. Era mais do que parecia.' },
      { label: 'Dar a palavra de que não entrega', estima: 5 },
      { label: 'Devolver a {rival} em troca de paz', estima: -20, sai: true, rival: -0.04 },
    ],
  },
  {
    id: 'herege', title: 'A Ordem desconfia de {curto}',
    text: '"Majestade, a Madre perguntou quem é {curto}. Dizem que reza para a lua, de joelhos, no telhado. Eu vi. É verdade. Mas reza bonito."',
    options: [
      { label: 'Defender {curto} diante da Madre', estima: 5, grupo: ['igreja', 'O soberano defende quem reza para a lua', -3] },
      { label: 'Pedir a {curto} que reze em segredo', estima: 1 },
      { label: 'Entregar o caso à Ordem', estima: -8, grupo: ['igreja', 'O soberano respeitou a Ordem', 3] },
    ],
  },
  {
    id: 'nenhum', title: 'O Pardal não achou nada sobre {curto}',
    text: '"Majestade, segui, perguntei, olhei pela fechadura. {curto} é exatamente o que parece. Até me deu um pão. Eu fico desconfiado de gente assim, mas acho que é só boa mesmo."',
    options: [
      { label: 'Contar a {curto} que mandou seguir, e pedir desculpas', estima: 3 },
      { label: 'Deixar quieto', estima: 0 },
    ],
  },
];

/** Como a pessoa abre a conversa, conforme a estima. {bordao} é o bordão dela. */
export const FALAS = {
  boa: ['{bordao} Majestade, sempre bom ver o senhor.', 'Majestade! Trouxe uma boa notícia, para variar.', '{bordao} Vim correndo, Majestade.', 'O senhor não esqueceu de mim. Eu também não esqueci do senhor.'],
  neutra: ['{bordao} Majestade.', 'Majestade, peço um minuto.', 'Com licença, Majestade. {bordao}', 'Majestade, de novo eu.'],
  ma: ['{bordao} Vim, Majestade, mas confesso que pensei duas vezes.', 'Majestade. Da última vez saí daqui de mãos vazias.', 'Ainda estou aqui, Majestade. Não sei bem por quê.', 'Majestade. Vou ser breve, que o senhor anda ocupado com outros.'],
};

/** Reação na hora (PROPOSTA de 08/12/2026): como o forasteiro sai da sala, na voz dele, com o bordão.
 *  `boa` quando sai contente, `ma` quando sai magoado. O resto (contido, surpreso) usa as falas gerais. */
export const REACAO_FORASTEIRO = {
  boa: [
    '{bordao} Eu sabia que tinha acertado de porta, Majestade.',
    '(faz uma reverência torta, de quem aprendeu ontem) Não vou esquecer isso.',
    'Vou escrever para casa contando. Ninguém vai acreditar. {bordao}',
    'Obrigado, Majestade. De verdade, que eu não sou de dizer isso à toa.',
  ],
  ma: [
    '{bordao} Bom. Pelo menos agora eu sei onde piso.',
    '(guarda o chapéu devagar) Entendi, Majestade. Entendi direitinho.',
    'Lá de onde eu venho dizem que corte tem porta larga e coração estreito. Pensei que fosse exagero.',
    'Hum. {bordao}',
  ],
};
