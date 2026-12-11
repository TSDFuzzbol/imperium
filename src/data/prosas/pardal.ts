// Prosas do Pardal (Tomé), o menino de recados (PROPOSTA, 11/12/2026). Mania: fala correndo, come metade das palavras e
// sempre tem alguma coisa da cozinha no bolso. Bordão: "Juro pela minha mãe, Majestade." Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const PARDAL: Prosa[] = [
  {
    id: 'prosa:pardal:gato', quem: 'pardal', gatilho: 'sempre', cena: 'O Pardal tem um gato magro enrolado no pescoço, como um cachecol.',
    abre: 'Esse é o {Bigode|Conde|Sardinha}, Majestade. Ele mora na torre velha. Pega rato melhor que os três gatos da cozinha juntos. Pode ficar no castelo? Ele já fica. Mas pode ficar de verdade?',
    respostas: [
      { tom: 'acolher', texto: 'Pode. Gato oficial do castelo.', peso: 4, reage: 'O Pardal gritou tão alto que o gato pulou e arranhou a orelha dele. Nem ligou. "Gato oficial! Ele vai ter um título? Pode ser Sir?"' },
      { tom: 'brincar', texto: 'Só se ele jurar pela mãe dele.', peso: 3, reage: 'O Pardal levantou a pata do gato, solene. "Ele jurou, Majestade." O gato bocejou. Para o Pardal, valeu como juramento.' },
      { tom: 'direto', texto: 'Se a Tia Brásia deixar, eu deixo.', peso: 1, reage: '"Ela não deixa nada." Ele murchou. Depois se animou: "Mas ela não precisa saber que o senhor deixou primeiro."' },
    ],
  },
  {
    id: 'prosa:pardal:apostas', quem: 'pardal', gatilho: 'sempre', cena: 'O Pardal está com os bolsos tilintando de um jeito suspeito.',
    abre: 'Ganhei {sete|cinco|nove} moedas, Majestade! Corrida de besouro, no pátio. O meu besouro chama Teodoro. Ganhou de todos. Não é aposta, é esporte. O senhor Quell que disse.',
    respostas: [
      { tom: 'brincar', texto: 'Teodoro sempre foi bom de corrida.', peso: 3, reage: 'O Pardal riu até cair sentado. "O besouro, Majestade! Não o rei!" Depois parou. "Mas ele corria, o rei? De verdade?"' },
      { tom: 'direto', texto: 'O Quell está te ensinando a apostar?', peso: 2, reage: '"Ensinando não. Ele só olha e anota." O Pardal baixou a voz. "Ele apostou em mim, Majestade. Ganhou mais que eu."' },
      { tom: 'acolher', texto: 'Guarda as moedas. Um dia você vai precisar.', peso: 2, reage: '"Guardo!" Ele bateu no bolso. Tirou duas e deu para você. "Isso é a parte do rei. Imposto. Aprendi com o Otaviano."' },
    ],
  },
  {
    id: 'prosa:pardal:espada', quem: 'pardal', gatilho: 'sempre', cena: 'O Pardal tem um galho na mão e faz pose de cavaleiro, de lado.',
    abre: 'Majestade, como é que segura espada de verdade? Os pajens riem de mim. Dizem que menino de recado não vai ser cavaleiro nunca. Eu digo que vou. Juro pela minha mãe que vou.',
    respostas: [
      { tom: 'acolher', texto: 'Ensinar o jeito certo de segurar o galho.', acao: true, peso: 4, reage: 'Você mostrou: a mão de baixo firme, a de cima leve. Ele repetiu cem vezes. No dia seguinte, deu um golpe no pajem mais alto. Só na sombra dele, mas deu.' },
      { tom: 'direto', texto: 'Cavaleiro precisa saber ler primeiro.', peso: 2, reage: '"Ler?" Ele largou o galho. "Ninguém falou isso." Pegou o galho de volta. "Então eu leio. Depois eu bato."' },
      { tom: 'brincar', texto: 'Sir Pardal, Cavaleiro dos Bolsos Cheios.', peso: 2, reage: 'Ele adorou. Repetiu o título para todo mundo no castelo até a hora do jantar. A Tia Brásia ameaçou tirar o "Sir" na colherada.' },
    ],
  },
  {
    id: 'prosa:pardal:segredo-cozinha', quem: 'pardal', gatilho: 'sempre', cena: 'O Pardal chega correndo, sem fôlego, e se esconde atrás da sua cadeira.',
    abre: 'Não tô aqui. Se a Tia Brásia perguntar, o senhor não me viu. Eu {quebrei a jarra azul|comi o bolo da Dama|soltei as galinhas sem querer}. Sem querer, Majestade. Juro pela minha mãe.',
    respostas: [
      { tom: 'brincar', texto: 'Não vi Pardal nenhum hoje.', peso: 3, reage: 'Ele ficou atrás da cadeira até a Tia Brásia passar, bufando. Depois saiu de fininho. Você ouviu um "valeu, Majestade" lá do corredor.' },
      { tom: 'direto', texto: 'Vai lá e conta a verdade para ela.', peso: 1, reage: 'Ele foi. Voltou meia hora depois com a orelha vermelha e um pedaço de bolo na mão. "Ela brigou. Depois me deu bolo. Não entendo gente grande."' },
      { tom: 'acolher', texto: 'Eu vou junto com você falar com ela.', peso: 3, reage: 'Vocês foram juntos. Ela brigou com os dois. "Você também, {menino}! Acobertando!" O Pardal nunca se sentiu tão importante.' },
    ],
  },
  {
    id: 'prosa:pardal:irmaos', quem: 'pardal', gatilho: 'sempre', cena: 'O Pardal está estranhamente quieto, mexendo numa pedrinha.',
    abre: 'Hoje é o dia que a minha mãe foi embora, Majestade. Faz {seis|cinco|sete} anos. Eu não lembro a cara dela direito. Lembro que ela cheirava a pão. Por isso eu fico na cozinha.',
    respostas: [
      { tom: 'acolher', texto: 'Sentar do lado dele, em silêncio.', acao: true, peso: 5, reage: 'Vocês ficaram sentados no degrau do pátio até escurecer. Ele não chorou. Encostou a cabeça no seu braço por um minuto, e depois fingiu que não tinha encostado.' },
      { tom: 'direto', texto: 'Você quer que eu mande procurar por ela?', peso: 3, reage: 'Ele pensou muito. "Não sei." Jogou a pedrinha. "Se ela quisesse me achar, sabia onde eu tava." Depois: "Talvez. Um dia. Não agora."' },
      { tom: 'brincar', texto: 'Ela ia gostar de saber que você virou cavaleiro.', peso: 2, reage: '"Ainda não virei." Mas ele sorriu um pouco. "Quando eu virar, o senhor manda avisar ela?"' },
    ],
  },
  {
    id: 'prosa:pardal:primavera', quem: 'pardal', gatilho: 'primavera', cena: 'O Pardal tem as mãos cheias de ninho, com cuidado de quem segura vidro.',
    abre: 'Caiu da torre, Majestade! Tem {três|quatro|dois} ovinhos. Inteiros. A mãe tá voando em volta gritando comigo. Como é que eu devolvo? Eu não alcanço.',
    respostas: [
      { tom: 'acolher', texto: 'Subir com ele na escada da torre e devolver o ninho.', acao: true, peso: 4, reage: 'Você segurou a escada. Ele subiu e encaixou o ninho na pedra. A mãe pousou na hora. O Pardal desceu tremendo de orgulho. "Pardal salvou pardal, Majestade!"' },
      { tom: 'direto', texto: 'Chama o cavalariço. Ele tem a escada grande.', peso: 2, reage: 'O cavalariço devolveu o ninho. O Pardal ficou olhando de baixo. "Eu ia conseguir", resmungou. Mas acenou para os ovinhos.' },
      { tom: 'brincar', texto: 'Um pardal grande resgatando pardais pequenos.', peso: 2, reage: '"Eu sou o pardal grande!" Ele estufou o peito e quase derrubou o ninho. Depois saiu correndo para achar uma escada.' },
    ],
  },
  {
    id: 'prosa:pardal:verao', quem: 'pardal', gatilho: 'verao', cena: 'O Pardal está encharcado da cabeça aos pés, e muito contente.',
    abre: 'Pulei no fosso, Majestade! Tá quente demais. Os guardas gritaram. Mas eles também queriam pular, eu vi na cara deles. Posso abrir o fosso pros meninos da cozinha? Só de tarde?',
    respostas: [
      { tom: 'brincar', texto: 'Só se os guardas puderem pular também.', peso: 3, reage: 'No dia seguinte, um guarda pulou no fosso de armadura. Tiveram de puxar com corda. O Pardal conta essa história até hoje.' },
      { tom: 'direto', texto: 'O fosso é sujo. Vão para o rio, com um adulto.', peso: 2, reage: '"Com a Rosalva! Ela lava roupa lá." Ele saiu pingando para avisar a meninada. A Rosalva não foi consultada.' },
      { tom: 'acolher', texto: 'Pode. Mas na parte rasa.', peso: 3, reage: '"Na parte rasa!" Ele repetiu como lei. À tarde, o fosso tinha onze meninos e uma cabra que ninguém sabe de onde veio.' },
    ],
  },
  {
    id: 'prosa:pardal:fome', quem: 'pardal', gatilho: 'fome', cena: 'O Pardal tem os bolsos cheios de casca de pão, e os olhos vermelhos.',
    abre: 'Tem gente de {prov} dormindo no muro da cidade, Majestade. Eu levo casca de pão. A Tia Brásia finge que não vê. Mas é pouco. Uma menina me perguntou se o rei sabe. O senhor sabe?',
    respostas: [
      { tom: 'direto', texto: 'Sei. E vou fazer mais do que casca de pão.', peso: 3, reage: 'Ele olhou para você um tempo, sério demais para doze anos. "Vou dizer pra ela que o senhor sabe. E que vai fazer." Saiu correndo para dizer.' },
      { tom: 'acolher', texto: 'Me leva até o muro. Quero ver.', peso: 4, reage: 'Ele levou você pelo atalho da despensa, de capuz. Você viu. Ninguém reconheceu o rei. A menina ganhou o seu pão.' },
      { tom: 'brincar', texto: 'O Pardal alimentando o reino.', peso: -1, reage: '"Não tem graça, Majestade." Ele chutou uma pedra. Foi a primeira vez que o Pardal não riu de uma piada sua.' },
    ],
  },
  {
    id: 'prosa:pardal:rival', quem: 'pardal', gatilho: 'rival', cena: 'O Pardal marcha pelo corredor com uma panela na cabeça.',
    abre: 'Tô treinando pra quando {rival} vier, Majestade! A panela é elmo. O Joca disse que eles comem criança. Não comem, né? Juro pela minha mãe que não tenho medo. Só pergunto.',
    respostas: [
      { tom: 'acolher', texto: 'Não comem. E ninguém vai chegar aqui.', peso: 3, reage: 'Ele tirou a panela. "Eu sabia." Pôs de volta. "Mas fico treinando. Vai que."' },
      { tom: 'brincar', texto: 'Comem. Mas só criança que fala rápido.', peso: 1, reage: 'Ele arregalou os olhos e falou devagar pela primeira vez na vida: "Isso. Não. É. Verdade." Depois desconfiou e saiu correndo, rápido.' },
      { tom: 'direto', texto: 'Quem é esse Joca que espalha isso?', peso: 2, reage: '"O das cozinhas da cidade." Ele pensou. "Ele também tem medo. Por isso fala." Você não esperava tanta sabedoria debaixo de uma panela.' },
    ],
  },
  {
    id: 'prosa:pardal:trama', quem: 'pardal', gatilho: 'trama', cena: 'O Pardal puxa a sua manga e fala baixo, o que nunca faz.',
    abre: 'Majestade, tem gente da corte se encontrando no {estábulo|corredor da capela|depósito de vinho} de noite. Eles param de falar quando eu passo. Ninguém para de falar quando o Pardal passa. Isso é estranho, né?',
    respostas: [
      { tom: 'direto', texto: 'Estranho, sim. Quem você viu?', peso: 3, reage: 'Ele não sabia os nomes. Só "um de capa boa" e "uma de sapato vermelho". Mas jurou pela mãe que reconhece se vir de novo.' },
      { tom: 'acolher', texto: 'Não chegue perto deles. Me prometa.', peso: 2, reage: '"Prometo." Ele cruzou os dedos atrás das costas. Você viu. Ele viu que você viu. Descruzou.' },
      { tom: 'brincar', texto: 'Talvez estejam planejando uma festa para mim.', peso: 0, reage: '"De noite? No escuro?" Ele fez uma careta. "Festa boa tem luz, Majestade. Isso aí não é festa."' },
    ],
  },
  {
    id: 'prosa:pardal:casado', quem: 'pardal', gatilho: 'casado', cena: 'O Pardal está com o cabelo penteado com água. Muita água.',
    abre: '{Conjuge} me chamou de "rapazinho" hoje, Majestade. Rapazinho! Ninguém nunca me chamou de rapazinho. Os pajens me chamam de pirralho. Eu penteei o cabelo. Ficou bom?',
    respostas: [
      { tom: 'acolher', texto: 'Ficou ótimo, rapazinho.', peso: 4, reage: 'Ele ficou tão vermelho que a água do cabelo quase ferveu. Saiu andando devagar, como um rapazinho, até virar o corredor. Depois correu.' },
      { tom: 'brincar', texto: 'Ficou parecendo um gato molhado.', peso: 1, reage: '"Gato molhado é bonito!" Ele sacudiu a cabeça e molhou você inteiro. Saiu rindo antes da bronca.' },
      { tom: 'direto', texto: 'Quer ser pajem de verdade?', peso: 3, reage: 'Ele parou de respirar. "De verdade? De roupa?" Você assentiu. Ele ficou mudo pela segunda vez na vida.' },
    ],
  },
  {
    id: 'prosa:pardal:grato', quem: 'pardal', gatilho: 'grato', cena: 'O Pardal traz uma flor amassada, meio murcha, com raiz e tudo.',
    abre: 'Pro senhor. Arranquei do jardim da Dama, mas ela tem muita. É porque {lembra}. Eu contei pra todo mundo da cozinha. Agora todo mundo sabe.',
    respostas: [
      { tom: 'acolher', texto: 'Plantar a flor num vaso, na janela.', acao: true, peso: 4, reage: 'Vocês plantaram juntos. Ele rega todo dia, às vezes duas vezes. A flor sobreviveu, por teimosia, igual a ele.' },
      { tom: 'brincar', texto: 'A Dama vai mandar prender nós dois.', peso: 2, reage: '"Ela não sabe contar flor." Ele piscou. "Eu sei. Ela tem trezentas e uma. Agora tem trezentas."' },
      { tom: 'direto', texto: 'Não precisava contar para todo mundo.', peso: 1, reage: '"Precisava sim." Ele ficou sério. "Na cozinha a gente conta quando o rei faz coisa boa. É pra lembrar que acontece."' },
    ],
  },
  {
    id: 'prosa:pardal:magoado', quem: 'pardal', gatilho: 'magoado', cena: 'O Pardal entrega o recado e fica parado na porta, sem correr.',
    abre: 'O pessoal da cozinha tá falando, Majestade. Que {lembra}. Eu disse que não era verdade. Era verdade, né? Eu não sabia o que dizer.',
    respostas: [
      { tom: 'direto', texto: 'Era. E eu posso explicar por quê.', peso: 3, reage: 'Você explicou. Ele ouviu de testa franzida, como quem tenta aprender a ler. "Entendi metade." Uma pausa. "A metade que entendi é justa."' },
      { tom: 'acolher', texto: 'Nem tudo que um rei faz é bonito, Pardal.', peso: 2, reage: '"Eu sei." Ele chutou o batente. "Só achei que o senhor era diferente." Ficou um tempo. "Talvez ainda seja."' },
      { tom: 'provocar', texto: 'Não é assunto de menino de recado.', peso: -3, reage: 'Ele ficou muito branco. "Sim, Majestade." Saiu andando. Andando. O Pardal nunca anda.' },
    ],
  },
  {
    id: 'prosa:pardal:veterano', quem: 'pardal', gatilho: 'veterano', cena: 'O Pardal parece mais alto. As calças acabam no meio da canela.',
    abre: 'A Tia Brásia me mediu na porta da despensa, Majestade. Cresci {um palmo|dois dedos e meio|quase um palmo} desde que o senhor virou rei. Ela disse que é do pão. Eu acho que é de correr.',
    respostas: [
      { tom: 'acolher', texto: 'Mandar fazer calças novas para ele.', acao: true, peso: 3, reage: 'O alfaiate da corte mediu o Pardal com cara de nojo. As calças ficaram boas. Ele usou até para dormir.' },
      { tom: 'brincar', texto: 'Mais um pouco e você passa de mim.', peso: 3, reage: 'Ele se esticou na ponta dos pés ao seu lado. Ainda faltava muito. "Ano que vem", decretou.' },
      { tom: 'direto', texto: 'E já sabe o que quer ser quando crescer?', peso: 2, reage: '"Cavaleiro. Ou cozinheiro. Ou o senhor." Ele pensou. "O senhor dá muito trabalho. Cavaleiro."' },
    ],
  },
];
