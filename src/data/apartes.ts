// "Também na sala" (PROPOSTA de 11/12/2026; pedido do Tales: "pode ja fazer os eventos usarem a memoria da corte").
// Quando um acontecimento do baralho chega à sala do trono e toca a vida de alguém da corte que gosta muito
// ou guarda mágoa do soberano, essa pessoa está lá, assistindo, e diz uma frase com a voz dela.
// Só dados: quem aparece e quando fica em src/engine/systems/apartes.ts.
// Regras de escrita (docs/design/ESCRITA.md e ADR-0017): a frase mostra o que a pessoa sente por causa do que você já fez,
// nunca o que vai acontecer com cada resposta. Rosalva não fala: o gesto mostra, e a frase diz o que ela quer dizer.
// "o senhor" vira "a senhora" sozinho quando quem reina é rainha. Cada frase aparece uma vez só na partida.
import type { PersonId } from '../engine/types';

export interface Aparte { gesto: string; fala: string }

/** Frases de quem assiste: `boa` quando gosta do soberano, `ma` quando guarda mágoa. */
export const APARTES: Record<PersonId, { boa: Aparte[]; ma: Aparte[] }> = {
  ulric: {
    boa: [
      { gesto: 'Ulric Daskar está perto da porta, de pé, como quem guarda a sala.', fala: 'Pode resolver com calma, Majestade. Rhovan sabe que o senhor cumpre.' },
      { gesto: 'Ulric Daskar balança a cabeça devagar enquanto escuta.', fala: 'O senhor já fez bem pelos meus homens. Esta gente merece o mesmo cuidado.' },
      { gesto: 'Ulric Daskar coça o lugar onde faltava a orelha, um costume dele quando está tranquilo.', fala: 'Com o senhor a gente sabe onde pisa. Isso vale mais que prata.' },
      { gesto: 'Ulric Daskar sorri de canto para o soberano.', fala: 'Na fronteira dizem que o rei novo escuta. Eu digo que é verdade.' },
    ],
    ma: [
      { gesto: 'Ulric Daskar está encostado na coluna, de braços cruzados.', fala: 'Quero ver se para isto o senhor tem tempo. Para os meus homens não teve.' },
      { gesto: 'Ulric Daskar olha para o chão e não para o trono.', fala: 'Eu sei como termina quando o senhor não escuta. Lembro bem.' },
      { gesto: 'Ulric Daskar resmunga baixo, mas a sala inteira ouve.', fala: 'Em Rhovan a gente aprendeu a não contar com a coroa.' },
      { gesto: 'Ulric Daskar bate a bota no chão, impaciente.', fala: 'Promessa de rei eu já ouvi. Quero ver o que o senhor faz.' },
    ],
  },
  isaura: {
    boa: [
      { gesto: 'Isaura Penhalva anota alguma coisa no caderno dela, sem pressa.', fala: 'O senhor costuma decidir com as contas na mão. Fico tranquila.' },
      { gesto: 'Isaura Penhalva ergue os olhos do caderno e faz que sim com a cabeça.', fala: 'Da última vez o senhor me ouviu, e Veyra agradeceu. Confio no senhor de novo.' },
      { gesto: 'Isaura Penhalva guarda a pena atrás da orelha.', fala: 'Já vi o senhor fazer conta melhor que muito tesoureiro.' },
      { gesto: 'Isaura Penhalva se aproxima um passo do trono.', fala: 'Se precisar dos números de Veyra para isto, Majestade, eu tenho todos.' },
    ],
    ma: [
      { gesto: 'Isaura Penhalva fecha o caderno com força.', fala: 'Eu já avisei o senhor uma vez e ninguém leu. Vou anotar esta também.' },
      { gesto: 'Isaura Penhalva olha para o soberano por cima dos papéis.', fala: 'Guardo cópia do que o senhor decide. Quando der errado, vão perguntar.' },
      { gesto: 'Isaura Penhalva suspira e não esconde o suspiro.', fala: 'O senhor não me ouviu antes. Duvido que ouça esta gente.' },
      { gesto: 'Isaura Penhalva cruza os braços sobre o caderno.', fala: 'Já sei que a última palavra é do senhor. Só não esqueço o que o senhor fez com a minha.' },
    ],
  },
  teseu: {
    boa: [
      { gesto: 'Teseu Marravel cheira a maresia e tem o chapéu na mão.', fala: 'No porto dizem que o senhor tem palavra. Eu digo que tem mesmo.' },
      { gesto: 'Teseu Marravel faz um aceno de marinheiro, dois dedos na testa.', fala: 'O senhor já foi bom com Altamar. Os armadores não esquecem.' },
      { gesto: 'Teseu Marravel ri baixo de alguma coisa que ninguém mais entendeu.', fala: 'Vento a favor, Majestade. Com o senhor ele costuma vir.' },
      { gesto: 'Teseu Marravel está sentado num banco, à vontade, como em casa.', fala: 'Resolva do seu jeito, Majestade. Até aqui o seu jeito deu certo para nós.' },
    ],
    ma: [
      { gesto: 'Teseu Marravel bate o chapéu na perna.', fala: 'Os navios lembram de quem fechou o porto para eles, Majestade. Eu também.' },
      { gesto: 'Teseu Marravel olha pela janela, para os lados do mar.', fala: 'Tem porto bom em outros reinos. Só digo isso.' },
      { gesto: 'Teseu Marravel conversa baixo com um criado e para quando o soberano olha.', fala: 'Nada, Majestade. Só lembrava do que o senhor fez com Altamar.' },
      { gesto: 'Teseu Marravel cruza os braços grossos de quem puxou corda a vida inteira.', fala: 'Já vi capitão afundar navio por não escutar a tripulação.' },
    ],
  },
  lisandro: {
    boa: [
      { gesto: 'Lisandro Quell gira um anel no dedo e sorri.', fala: 'A Liga confia no senhor, Majestade. É o que de mais caro eu posso dizer.' },
      { gesto: 'Lisandro Quell faz uma reverência curta e bem medida.', fala: 'O senhor já foi bom negócio para nós. Pode decidir sem pressa.' },
      { gesto: 'Lisandro Quell tira o chapéu de veludo.', fala: 'Em Merovan já se aposta no seu reinado. Eu apostei alto.' },
      { gesto: 'Lisandro Quell escuta com atenção, contando alguma coisa nos dedos.', fala: 'Se faltar dinheiro para isto, Majestade, a Liga conversa. Com o senhor, conversa.' },
    ],
    ma: [
      { gesto: 'Lisandro Quell olha as unhas, como se o assunto não fosse com ele.', fala: 'A Liga tem boa memória, Majestade. Principalmente para dívidas.' },
      { gesto: 'Lisandro Quell sorri sem mostrar os dentes.', fala: 'O senhor já nos custou caro uma vez. Vamos ver quanto custa hoje.' },
      { gesto: 'Lisandro Quell escreve um bilhete curto e entrega a um criado.', fala: 'Nada de mais. Só aviso Merovan do que o senhor anda decidindo.' },
      { gesto: 'Lisandro Quell fica no fundo da sala, longe do trono.', fala: 'De longe se vê melhor um mau negócio, Majestade.' },
    ],
  },
  clemencia: {
    boa: [
      { gesto: 'A Madre Clemência reza baixinho, de olhos fechados.', fala: 'Peço luz para o senhor. Até aqui ela não faltou.' },
      { gesto: 'A Madre Clemência faz o sinal da Ordem na direção do trono.', fala: 'O senhor já foi generoso com a Ordem. Seja assim com esta gente também.' },
      { gesto: 'A Madre Clemência sorri, coisa rara de se ver.', fala: 'Os irmãos rezam pelo senhor toda noite. Por vontade, não por obrigação.' },
      { gesto: 'A Madre Clemência pousa a mão no ombro de quem fala, para dar coragem.', fala: 'Fale sem medo. Este trono escuta.' },
    ],
    ma: [
      { gesto: 'A Madre Clemência aperta o rosário com força.', fala: 'Rezo pelo senhor também. Talvez o senhor precise mais do que eles.' },
      { gesto: 'A Madre Clemência não olha para o trono.', fala: 'A Ordem lembra do que o senhor fez com ela. Deus também.' },
      { gesto: 'A Madre Clemência suspira alto o bastante para todos ouvirem.', fala: 'Um soberano sem unção decidindo de novo. Que os céus ajudem esta gente.' },
      { gesto: 'A Madre Clemência sussurra alguma coisa para uma irmã ao lado.', fala: 'Disse só que já vi esta cena antes, Majestade. E não terminou bem.' },
    ],
  },
  otaviano: {
    boa: [
      { gesto: 'Otaviano Lume segura o livro do tesouro junto ao peito.', fala: 'O cofre está em boas mãos, Majestade. As do senhor, quero dizer.' },
      { gesto: 'Otaviano Lume ajeita os óculos e faz que sim.', fala: 'O senhor já me tratou bem. Posso fazer a conta do que for preciso.' },
      { gesto: 'Otaviano Lume sorri, cansado, mas sorri.', fala: 'Servi a Teodoro trinta anos. Com o senhor tem sido mais leve.' },
      { gesto: 'Otaviano Lume se inclina para o trono, prestativo.', fala: 'Qualquer moeda que o senhor decidir gastar, eu acho onde ela está.' },
    ],
    ma: [
      { gesto: 'Otaviano Lume fecha o livro do tesouro devagar, com cuidado demais.', fala: 'Eu só cuido das contas, Majestade. Das que o senhor me deixa cuidar.' },
      { gesto: 'Otaviano Lume olha para os lados antes de falar.', fala: 'Teodoro me ouvia. O senhor, nem sempre.' },
      { gesto: 'Otaviano Lume enxuga a testa com um lenço.', fala: 'Não é nada, Majestade. Lembrei de uma conta antiga que o senhor me fez pagar.' },
      { gesto: 'Otaviano Lume murmura números, baixinho, sem parar.', fala: 'Faço a conta do que o senhor decidir. Como sempre. Sem que ninguém agradeça.' },
    ],
  },
  brasia: {
    boa: [
      { gesto: 'A Tia Brásia espia da porta da cozinha, de avental.', fala: 'Faz o que o seu coração mandar. Ele nunca te enganou.' },
      { gesto: 'A Tia Brásia trouxe um pão para quem veio falar com você.', fala: 'Gente que vem de longe chega com fome. Você sabe disso melhor que ninguém.' },
      { gesto: 'A Tia Brásia pisca para você do fundo da sala.', fala: 'Você continua o mesmo. É isso que eu conto lá embaixo.' },
      { gesto: 'A Tia Brásia limpa as mãos no avental e fica para ouvir.', fala: 'Não vou me meter. Só vim ver você fazer bonito de novo.' },
    ],
    ma: [
      { gesto: 'A Tia Brásia está na porta da cozinha, de braços cruzados.', fala: 'Vamos ver se para esta gente você desce a escada. Para mim não desceu.' },
      { gesto: 'A Tia Brásia balança a cabeça, como fazia quando você aprontava na cozinha.', fala: 'Lembra de onde você veio. Eu lembro, mesmo que você não lembre.' },
      { gesto: 'A Tia Brásia vira as costas antes de você terminar de ouvir.', fala: 'Eu já vi o que você faz com quem pede. Não preciso ver de novo.' },
      { gesto: 'A Tia Brásia mexe uma colher num caldo que nem está ali.', fala: 'A cozinha toda comenta, sabia? E não é coisa boa.' },
    ],
  },
  pardal: {
    boa: [
      { gesto: 'O Pardal está sentado na escada, comendo uma maçã.', fala: 'Vai lá, Majestade! O senhor sempre acha um jeito.' },
      { gesto: 'O Pardal acena da janela da galeria.', fala: 'Contei pra todo mundo do que o senhor fez da outra vez. Todo mundo mesmo.' },
      { gesto: 'O Pardal imita o jeito do soberano sentar, sem maldade.', fala: 'Quando eu crescer quero decidir que nem o senhor.' },
      { gesto: 'O Pardal corre para buscar água para quem veio pedir.', fala: 'Pode falar sem medo, aqui escutam a gente!' },
    ],
    ma: [
      { gesto: 'O Pardal está escondido atrás de uma cortina e só os olhos aparecem.', fala: 'Eu não vim pedir nada, não. Não adianta pedir.' },
      { gesto: 'O Pardal chuta uma pedrinha pelo corredor.', fala: 'O senhor prometeu e não lembrou. Eu lembro.' },
      { gesto: 'O Pardal cochicha com um guarda e os dois riem baixo.', fala: 'Nada não, Majestade. Só uma história do senhor que o povo conta.' },
      { gesto: 'O Pardal fica na porta, pronto para correr.', fala: 'Se for igual da outra vez, eu nem fico pra ver.' },
    ],
  },
  rosalva: {
    boa: [
      { gesto: 'Rosalva, a Muda, está num canto com um cesto de roupa. Quando você olha, ela leva a mão ao peito.', fala: 'Ela quer dizer que confia em você.' },
      { gesto: 'Rosalva aponta para quem veio pedir e depois junta as mãos, como quem agradece.', fala: 'Ela quer dizer: trate esta gente como você a tratou.' },
      { gesto: 'Rosalva sorri e faz que sim com a cabeça, devagar.', fala: 'Ela quer dizer que você vai acertar.' },
      { gesto: 'Rosalva dobra um lençol sem tirar os olhos de você, tranquila.', fala: 'Ela quer dizer que, perto de você, ninguém precisa ter medo.' },
    ],
    ma: [
      { gesto: 'Rosalva, a Muda, está num canto com um cesto de roupa. Quando você olha, ela desvia os olhos.', fala: 'Ela quer dizer que não esqueceu o que você fez.' },
      { gesto: 'Rosalva aperta o cesto contra o corpo e recua um passo.', fala: 'Ela quer dizer que tem medo do que você pode fazer com esta gente.' },
      { gesto: 'Rosalva bate de leve no próprio ouvido e aponta para você.', fala: 'Ela quer dizer que ouve tudo, e que ouviu o que você fez.' },
      { gesto: 'Rosalva balança a cabeça, triste, e vai embora com a roupa.', fala: 'Ela quer dizer que já sabe como isso termina com você.' },
    ],
  },
  bento: {
    boa: [
      { gesto: 'Bento Cardo, de Três Moinhos, está no fundo da sala, de chapéu na mão.', fala: 'O senhor já salvou o inverno da minha aldeia. Escute esta gente também.' },
      { gesto: 'Bento Cardo cutuca o vizinho e aponta para o trono.', fala: 'Quem está no trono veio de baixo, igual a gente. E conversa igual.' },
      { gesto: 'Bento Cardo ri alto e depois tampa a boca, envergonhado.', fala: 'Desculpe, Majestade. É que lá em Veyra o senhor é assunto bom.' },
      { gesto: 'Bento Cardo encosta na parede, sem pressa de ir embora.', fala: 'Eu vim ver o rei trabalhar. Da outra vez deu gosto de ver.' },
    ],
    ma: [
      { gesto: 'Bento Cardo está no fundo da sala, torcendo o chapéu nas mãos.', fala: 'Em Três Moinhos a gente lembra de quem nos deixou passar fome.' },
      { gesto: 'Bento Cardo cospe de lado e depois pede desculpa a ninguém.', fala: 'Quem sobe do chão esquece rápido o caminho, pelo visto.' },
      { gesto: 'Bento Cardo resmunga com outros camponeses perto da porta.', fala: 'A gente só está vendo, Majestade. Ver não é proibido.' },
      { gesto: 'Bento Cardo baixa a cabeça, mas não tira o chapéu.', fala: 'O fiscal do senhor passou lá em casa. A gente não esqueceu.' },
    ],
  },
  vhalmar: {
    boa: [
      { gesto: 'O Duque Vhalmar Rhovar está sentado como se a cadeira fosse dele.', fala: 'Contra o que eu esperava, o senhor tem sido justo com Rhovan. Prossiga.' },
      { gesto: 'O Duque Vhalmar Rhovar ergue a taça na direção do trono.', fala: 'A quem veio de baixo e aprendeu a reinar. Não digo isso a qualquer um.' },
      { gesto: 'O Duque Vhalmar Rhovar escuta com o queixo apoiado na mão.', fala: 'O senhor já mostrou que sabe ouvir um duque. Ouça esta gente também.' },
      { gesto: 'O Duque Vhalmar Rhovar faz um gesto largo, de quem dá licença.', fala: 'Decida, Majestade. Rhovan ficará do seu lado. Desta vez.' },
    ],
    ma: [
      { gesto: 'O Duque Vhalmar Rhovar ri baixo, sem nenhuma alegria.', fala: 'Gente de baixo decidindo a vida dos outros. Rhovan já viu o que o senhor faz com quem pede.' },
      { gesto: 'O Duque Vhalmar Rhovar olha para os seus homens, não para o trono.', fala: 'Meu avô não esperava ordem de ninguém. Eu também não vou esperar.' },
      { gesto: 'O Duque Vhalmar Rhovar bate os dedos no punho da espada.', fala: 'A Casa Rhovar tem boa memória, Majestade. Principalmente para ofensas.' },
      { gesto: 'O Duque Vhalmar Rhovar boceja de propósito.', fala: 'Termine logo, Majestade. Já sei o tipo de resposta que o senhor dá.' },
    ],
  },
  ysolene: {
    boa: [
      { gesto: 'A Dama Vaelmont está perto do trono, num lugar que poucos ousam ocupar.', fala: 'O senhor tem bom gosto para decisões, Majestade. Raramente erra.' },
      { gesto: 'A Dama Vaelmont abana o leque devagar e sorri.', fala: 'A Casa Vaelmont aprova o soberano. A corte inteira percebeu.' },
      { gesto: 'A Dama Vaelmont inclina a cabeça, como uma aliada.', fala: 'Se precisar de uma palavra da nobreza sobre isto, a minha é sua.' },
      { gesto: 'A Dama Vaelmont cochicha com as damas e todas riem, gentis.', fala: 'Diziam que o senhor não ia durar um verão. Eu ganhei a aposta.' },
    ],
    ma: [
      { gesto: 'A Dama Vaelmont fecha o leque com um estalo.', fala: 'A Casa Vaelmont guarda tudo, Majestade. Inclusive o que o senhor fez conosco.' },
      { gesto: 'A Dama Vaelmont sussurra com as damas e todas olham para o trono.', fala: 'Falávamos dos tempos de Teodoro. Ele sabia quem eram os amigos dele.' },
      { gesto: 'A Dama Vaelmont fica de costas para o trono, olhando um quadro.', fala: 'Este quadro é antigo, Majestade. Da época em que a corte era ouvida.' },
      { gesto: 'A Dama Vaelmont sorri, mas só com a boca.', fala: 'Decida como quiser. A nobreza vai lembrar, como lembrou da outra vez.' },
    ],
  },
};
