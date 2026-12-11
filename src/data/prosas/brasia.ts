// Prosas da Tia Brásia, a cozinheira (PROPOSTA, 11/12/2026). Mania: limpa as mãos no avental mesmo limpas e chama o
// soberano de {menino}. Bordão: "Coroa não enche barriga." Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const BRASIA: Prosa[] = [
  {
    id: 'prosa:brasia:galinha', quem: 'brasia', gatilho: 'sempre', cena: 'A Tia Brásia corre atrás de uma galinha pela cozinha, com a colher de pau erguida.',
    abre: 'Essa aí fugiu {três vezes|duas vezes|desde a lua passada}! Eu chamo ela de {Dama|Duquesa|Excelência}, porque se acha melhor que a panela. Não ri, {menino}. Me ajuda a pegar.',
    respostas: [
      { tom: 'acolher', texto: 'Correr atrás da galinha com ela.', acao: true, peso: 3, reage: 'Você escorregou na casca de cebola e foi parar no chão. A galinha subiu no seu colo. Brásia riu tanto que teve de se sentar também. A galinha ganhou um dia de vida.' },
      { tom: 'brincar', texto: 'Perdoo a galinha. Decreto real.', peso: 2, reage: '"Decreto real!" Ela pôs as mãos na cintura. "Então o decreto real janta nabo hoje." Mas a galinha ficou, e ganhou nome.' },
      { tom: 'direto', texto: 'Chama o Pardal. Ele é mais rápido.', peso: 1, reage: '"O Pardal? Ele come a galinha antes de mim." Ela limpou as mãos no avental. "Você ficou mole, {menino}. Antes você pegava galinha de olho fechado."' },
    ],
  },
  {
    id: 'prosa:brasia:receita', quem: 'brasia', gatilho: 'sempre', cena: 'A Tia Brásia está com um caderno de receitas engordurado aberto na mesa.',
    abre: 'Minha mãe escreveu isso aqui. Eu não sei ler, {menino}. Faço tudo de cabeça. Mas um dia eu esqueço. Você lê uma pra mim? A da {torta de maçã|sopa de abóbora|broa de milho}.',
    respostas: [
      { tom: 'acolher', texto: 'Ler a receita em voz alta, devagar.', acao: true, peso: 4, reage: 'Você leu. Ela fechou os olhos e mexeu os lábios junto, repetindo. No fim, enxugou o olho com o avental. "Era assim mesmo. Igualzinho."' },
      { tom: 'direto', texto: 'Quer que eu ensine a senhora a ler?', peso: 3, reage: '"Na minha idade?" Ela bufou. Depois, baixinho: "Às quintas. Depois do jantar. E ninguém fica sabendo."' },
      { tom: 'brincar', texto: 'Aqui diz: "dar o melhor pedaço ao rei".', peso: 1, reage: '"Não diz nada disso!" Ela tomou o caderno. Olhou a página de cabeça para baixo. "Diz?" Você não aguentou e riu. Ela jogou farinha em você.' },
    ],
  },
  {
    id: 'prosa:brasia:joelho', quem: 'brasia', gatilho: 'sempre', cena: 'A Tia Brásia sobe a escada da despensa devagar, com a mão no joelho.',
    abre: 'Não é nada. É o joelho. Ele avisa quando vai chover, avisa quando vai fazer frio, e agora avisa até quando a Dama Vaelmont vem jantar. Joelho esperto, {menino}.',
    respostas: [
      { tom: 'acolher', texto: 'A senhora vai ver o físico do castelo.', peso: 2, reage: '"Aquele que receita sanguessuga para tudo?" Ela fez cara feia. Mas foi. E voltou com um unguento que fede a hortelã. Agora a cozinha inteira fede a hortelã.' },
      { tom: 'brincar', texto: 'Esse joelho devia estar no Conselho.', peso: 3, reage: '"Ele acerta mais que o Conselho." Ela riu e esqueceu a dor por um instante. "E não cobra soldo."' },
      { tom: 'direto', texto: 'Deixa que o Pardal sobe a escada por você.', peso: 1, reage: '"E deixar o Pardal sozinho na despensa?" Ela olhou como se você tivesse enlouquecido. "Prefiro o joelho, {menino}."' },
    ],
  },
  {
    id: 'prosa:brasia:sopa-nobre', quem: 'brasia', gatilho: 'sempre', cena: 'A Tia Brásia bate a tampa da panela com força.',
    abre: 'Um nobre da Casa {Dorn|Avarenne|de Veyr} mandou dizer que a carne estava dura. Dura! Eu cozinhei aquela carne seis horas. Dura é a cabeça dele, {menino}. Eu não vou pedir desculpa.',
    respostas: [
      { tom: 'brincar', texto: 'Serve a ele a carne de sete horas, então.', peso: 2, reage: '"Sete horas e um pouco de pimenta a mais." Ela sorriu de um jeito perigoso. Você decidiu não jantar com essa casa tão cedo.' },
      { tom: 'direto', texto: 'Não precisa pedir. Eu falo com ele.', peso: 3, reage: '"Fala? Por mim?" Ela parou de bater a tampa. "Teodoro me mandava pedir desculpa. Você não muda mesmo." Disse como elogio.' },
      { tom: 'acolher', texto: 'A carne estava ótima. Eu comi dois pratos.', peso: 2, reage: '"Dois pratos e meio. Eu vi." Ela mexeu a panela mais calma. "Pelo menos alguém neste castelo tem dente."' },
    ],
  },
  {
    id: 'prosa:brasia:antigamente', quem: 'brasia', gatilho: 'sempre', cena: 'A Tia Brásia descasca batata com uma faca velha, sem olhar para as mãos.',
    abre: 'Lembra quando você {queimou o pão da ceia de Teodoro|deixou o cachorro comer o assado|dormiu em cima do saco de farinha}? Eu disse que tinha sido eu. Teodoro me deu bronca. Você nunca me agradeceu, {menino}.',
    respostas: [
      { tom: 'acolher', texto: '{Obrigado}, tia. Com trinta anos de atraso.', peso: 4, reage: 'Ela parou de descascar. "Atraso de rei não conta." Mas ficou um tempo olhando a batata, sem enxergar, sorrindo para ela.' },
      { tom: 'brincar', texto: 'Mas foi a senhora mesmo, eu lembro bem.', peso: 2, reage: '"Mentira!" Ela apontou a faca para você, rindo. "Coroa mentirosa. Era só o que faltava neste reino."' },
      { tom: 'direto', texto: 'Por que levou a culpa por mim?', peso: 3, reage: '"Porque você tinha cara de quem ia ser alguma coisa." Ela deu de ombros. "Eu já era cozinheira. Não tinha mais para onde cair."' },
    ],
  },
  {
    id: 'prosa:brasia:inverno', quem: 'brasia', gatilho: 'inverno', cena: 'A cozinha é o lugar mais quente do castelo. Metade dos criados está ali, com as mãos perto do fogo.',
    abre: 'Deixo eles ficarem. Frio desse jeito, ninguém trabalha direito. A Dama Vaelmont reclamou que a cozinha virou estalagem. Estalagem é onde se cobra, {menino}. Aqui é de graça.',
    respostas: [
      { tom: 'acolher', texto: 'Sentar perto do fogo com os criados.', acao: true, peso: 4, reage: 'Você sentou no banquinho de sempre. Ninguém sabia se devia levantar. Brásia passou uma caneca para você, e todo mundo relaxou. Alguém começou a cantar.' },
      { tom: 'direto', texto: 'Manda levar lenha também para a lavanderia.', peso: 3, reage: '"Já mandei." Ela piscou. "Pus na conta do Otaviano. Ele ainda não viu."' },
      { tom: 'brincar', texto: 'Cobra uma moeda da Dama Vaelmont para entrar.', peso: 2, reage: '"Duas", ela disse. "Uma pelo calor e uma pela cara feia." Os criados riram baixinho, olhando para a porta.' },
    ],
  },
  {
    id: 'prosa:brasia:outono', quem: 'brasia', gatilho: 'outono', cena: 'Há cestos de maçãs por toda parte. A Tia Brásia tem as mãos vermelhas de tanto cortar.',
    abre: 'Época de compota, {menino}. Lembra que você roubava a compota da prateleira de cima? Subia no banquinho. Eu fingia que não via. Hoje a prateleira é sua. Rouba se quiser.',
    respostas: [
      { tom: 'brincar', texto: 'Roubar um pote na frente dela.', acao: true, peso: 3, reage: 'Você subiu no banquinho e pegou o pote. Ela bateu na sua mão com a colher, por costume. Os dois riram. O pote ficou com você.' },
      { tom: 'acolher', texto: 'Me deixa ajudar a cortar.', peso: 3, reage: 'Você cortou maçã até a noite. Ela corrigiu o seu jeito de segurar a faca seis vezes. "Coroa que não corta maçã direito", resmungou, feliz.' },
      { tom: 'direto', texto: 'Manda um pote para cada casa do castelo.', peso: 2, reage: '"Até para a Dama?" Ela pensou. "Para a Dama mando o pote mais feio." E mandou.' },
    ],
  },
  {
    id: 'prosa:brasia:fartura', quem: 'brasia', gatilho: 'fartura', cena: 'A Tia Brásia canta alto enquanto sova o pão. Desafinada, e feliz.',
    abre: 'Celeiro cheio, {menino}! Faz anos que eu não vejo tanta farinha. Hoje faço pão com mel para o castelo inteiro, até para os guardas. Coroa não enche barriga, mas celeiro enche.',
    respostas: [
      { tom: 'acolher', texto: 'Faz um pão para levar à cidade também.', peso: 3, reage: 'Ela fez cinquenta. Saiu uma carroça para a praça, com o Pardal em cima, gritando "pão do rei". Ninguém pagou. Ninguém reclamou.' },
      { tom: 'brincar', texto: 'O primeiro é meu. Eu sou o rei.', peso: 2, reage: '"O primeiro é do forno." Ela deu o segundo. Estava quente demais. Você queimou a língua e não disse nada.' },
      { tom: 'direto', texto: 'Guarda um pouco. O inverno vem.', peso: 1, reage: '"Eu sei que vem." Ela limpou as mãos no avental. "Mas hoje é hoje. Deixa o povo comer hoje, {menino}."' },
    ],
  },
  {
    id: 'prosa:brasia:cofre-baixo', quem: 'brasia', gatilho: 'cofre-baixo', cena: 'A Tia Brásia conta batatas em voz alta, coisa que nunca faz.',
    abre: 'O Otaviano veio aqui e cortou o meu açúcar. O açúcar, {menino}! Eu entendo que o cofre está vazio. Mas sem açúcar a corte fica azeda. E corte azeda dá mais trabalho que cofre vazio.',
    respostas: [
      { tom: 'acolher', texto: 'Pode tirar o açúcar do meu prato primeiro.', peso: 3, reage: '"Do seu?" Ela olhou você de cima a baixo. "Você nunca gostou de doce mesmo." Mas guardou um pedaço de rapadura no seu bolso na saída.' },
      { tom: 'direto', texto: 'O Otaviano tem razão, tia. Por ora, sem açúcar.', peso: 1, reage: '"Por ora." Ela repetiu como quem faz conta. "Vou adoçar com mel do mato, então. O mel do mato ninguém cortou."' },
      { tom: 'brincar', texto: 'A Dama Vaelmont já é azeda sem açúcar.', peso: 2, reage: 'Ela riu tanto que deixou cair uma batata. "Isso eu não ouvi, {menino}." Mas repetiu a frase três vezes, saboreando.' },
    ],
  },
  {
    id: 'prosa:brasia:guerra', quem: 'brasia', gatilho: 'guerra', cena: 'A Tia Brásia enche sacos de pão duro, um atrás do outro, sem falar.',
    abre: 'Pão de viagem. Dura um mês. Vai para os meninos da fronteira, contra {rival}. Meu sobrinho está lá, {menino}. Não precisa dizer nada. Só me ajuda a amarrar os sacos.',
    respostas: [
      { tom: 'acolher', texto: 'Amarrar os sacos ao lado dela, em silêncio.', acao: true, peso: 4, reage: 'Vocês amarraram cento e vinte sacos. Ela não chorou. Você também não. No último, ela escreveu com carvão: "volta".' },
      { tom: 'direto', texto: 'Qual o nome do seu sobrinho?', peso: 3, reage: 'Ela disse o nome. "Por quê?" Você não respondeu. Ela entendeu, e apertou a sua mão com a mão cheia de farinha.' },
      { tom: 'provocar', texto: 'A senhora acha que eu devia ter evitado?', peso: 1, reage: '"Acho que você fez o que deu." Ela apertou o nó com força. "Agora faz o que dá para eles voltarem."' },
    ],
  },
  {
    id: 'prosa:brasia:solteiro', quem: 'brasia', gatilho: 'solteiro', cena: 'A Tia Brásia põe dois pratos na mesa da cozinha e espera.',
    abre: 'O segundo prato é para quem você trouxer, {menino}. Faz meses que ponho e ninguém vem. Não precisa ser nobre. Precisa comer direito e rir das minhas piadas.',
    respostas: [
      { tom: 'brincar', texto: 'A senhora não ri nem das próprias piadas.', peso: 2, reage: '"Eu rio por dentro." Ela tirou o segundo prato, fingindo raiva. Depois pôs de volta. "Vai que alguém chega."' },
      { tom: 'acolher', texto: 'Quando eu achar, a senhora é a primeira a saber.', peso: 3, reage: '"Antes da corte?" Você assentiu. Ela limpou as mãos no avental três vezes. "Antes da corte. Promessa da coroa."' },
      { tom: 'direto', texto: 'Não tenho tempo para isso agora, tia.', peso: -1, reage: '"Tempo." Ela tirou o prato. "Teodoro também não tinha. Morreu sem ninguém para pôr o segundo prato." Não disse mais nada.' },
    ],
  },
  {
    id: 'prosa:brasia:magoado', quem: 'brasia', gatilho: 'magoado', cena: 'A Tia Brásia mexe a panela de costas para você.',
    abre: 'Ouvi falar, {menino}. {lembra}. Eu te criei nessa cozinha. Não te criei para isso. Come e vai. Hoje eu não quero conversa.',
    respostas: [
      { tom: 'acolher', texto: 'Tia, me escuta. Deixa eu explicar.', peso: 3, reage: 'Ela não virou. Mas parou de mexer a panela, e ouviu até o fim. "Explicou." Uma pausa. "Não concordei. Mas explicou."' },
      { tom: 'direto', texto: 'Rei não pode decidir pelo coração, tia.', peso: 0, reage: '"Então decide pelo quê?" Ela virou, com a colher na mão. "Pela barriga é que não é. A barriga do povo está vazia."' },
      { tom: 'provocar', texto: 'A senhora não entende de reino.', peso: -3, reage: 'Ela tirou o avental e pendurou no prego. Ficou um tempo parada. Depois pôs de novo. "Entendo de gente, {menino}. Já foi mais do que você."' },
    ],
  },
  {
    id: 'prosa:brasia:viagem', quem: 'brasia', gatilho: 'viagem', cena: 'A Tia Brásia segura o seu rosto com as duas mãos e olha bem.',
    abre: 'Emagreceu! Em {viagem} não dão comida, não? Conta: o que comeu lá? Se for melhor que o meu, eu não quero saber. Se for pior, eu quero saber tudo.',
    respostas: [
      { tom: 'brincar', texto: 'Comi um ensopado que a senhora ia invejar.', peso: 1, reage: '"Invejar?" Ela largou o seu rosto. "Me diz o que tinha. Tudo. Agora." Você inventou metade. Ela anotou tudo de cabeça.' },
      { tom: 'acolher', texto: 'Nada lá chega perto do seu caldo.', peso: 3, reage: '"Mentira." Ela já estava servindo um prato. "Mas uma mentira educada. Senta e come."' },
      { tom: 'direto', texto: 'Comi pouco. O povo de lá come menos ainda.', peso: 3, reage: 'Ela ficou séria. "Então você viu." Pôs o prato na sua frente e sentou do outro lado. "Conta o que viu. E come enquanto conta."' },
    ],
  },
  {
    id: 'prosa:brasia:forasteiro', quem: 'brasia', gatilho: 'forasteiro', cena: 'A Tia Brásia espia a porta da cozinha com desconfiança.',
    abre: '{forasteiro} desceu aqui pedindo comida da terra dele. Eu nem sei o que é. Fiz o que sei fazer. Comeu dois pratos e pediu a receita. Bom sinal, {menino}. Quem come bem não trai.',
    respostas: [
      { tom: 'brincar', texto: 'Então a senhora acaba de garantir a lealdade dele.', peso: 2, reage: '"Lealdade se faz com caldo." Ela sorriu, satisfeita. "Já fiz isso com três reis e um bispo."' },
      { tom: 'direto', texto: 'O que mais ele contou enquanto comia?', peso: 3, reage: 'Ela baixou a voz. Contou tudo: de onde veio, quanto tempo pretende ficar, e que dorme com a faca embaixo do travesseiro. Cozinheira ouve muito.' },
      { tom: 'acolher', texto: 'Ensina a ele a receita. É um presente.', peso: 2, reage: '"Receita minha não sai do castelo." Ela cruzou os braços. Depois, mais baixo: "Ensino a metade. A outra metade fica para ele voltar."' },
    ],
  },
];
