// Prosas do Lisandro Quell, banqueiro da Liga Mercantil (PROPOSTA, 11/12/2026). Mania: aposta em tudo e anota tudo num
// caderninho vermelho. Bordão: "Quer apostar, Majestade?" Só perdeu uma aposta na vida, para Teodoro. Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const LISANDRO: Prosa[] = [
  {
    id: 'prosa:lisandro:besouros', quem: 'lisandro', gatilho: 'sempre', cena: 'Quell está agachado no pátio, de casaca fina, olhando o chão com o caderninho aberto.',
    abre: 'Corrida de besouros, Majestade. Os meninos da cozinha organizam. O do Pardal se chama Teodoro e ganhou {quatro|seis|cinco} seguidas. Eu banco as apostas. A menor banca de Eldoria, e a mais honesta.',
    respostas: [
      { tom: 'brincar', texto: 'Aposto uma coroa no besouro Teodoro.', peso: 3, reage: '"Favorito, Majestade. Paga pouco." Ele anotou. O besouro Teodoro correu para o lado errado e entrou num buraco. Quell pagou ao Pardal, que apostou contra o próprio besouro.' },
      { tom: 'direto', texto: 'Você cobra juros dos meninos?', peso: 1, reage: '"Juros de besouro?" Ele pareceu ofendido de verdade. "Majestade, até eu tenho princípios. Poucos. Mas tenho."' },
      { tom: 'acolher', texto: 'Ensina os meninos a fazer conta, já que está aqui.', peso: 3, reage: 'Ele ensinou. Com besouros. Na semana seguinte, o Pardal sabia calcular três para um melhor que metade do Conselho.' },
    ],
  },
  {
    id: 'prosa:lisandro:caderninho', quem: 'lisandro', gatilho: 'sempre', cena: 'Quell folheia o caderninho vermelho para trás, até as primeiras páginas, amareladas.',
    abre: 'Olhe, Majestade. Minha primeira aposta. Eu tinha {oito|nove|sete} anos. Apostei com o meu pai que a Liga ia me aceitar. Ele disse que eu era bobo demais. Ganhei. Ele nunca pagou.',
    respostas: [
      { tom: 'acolher', texto: 'Eu pago a aposta do seu pai.', peso: 4, reage: 'Ele ficou um tempo calado, sem anotar nada. Aceitou a moeda e não guardou: pôs dentro do caderninho, na primeira página. "Quitado. Depois de cinquenta anos."' },
      { tom: 'brincar', texto: 'Com juros, ele devia uma fortuna.', peso: 2, reage: '"Eu calculei uma vez." Ele riu. "Daria para comprar Merovan. Duas vezes. Ainda bem que ele morreu antes da cobrança."' },
      { tom: 'direto', texto: 'E quanto você ganhou desde então?', peso: 1, reage: 'Ele fechou o caderninho. "Mais do que a Coroa deve à Liga, Majestade." Um sorriso. "Isso é um segredo, mas também é uma ameaça."' },
    ],
  },
  {
    id: 'prosa:lisandro:dados', quem: 'lisandro', gatilho: 'sempre', cena: 'Quell rola dois dados de osso na mesa, de novo e de novo, sem olhar o resultado.',
    abre: 'Dados de {Teodoro|um capitão do porto|um bispo de Esteren}, Majestade. Viciados. Sempre dão sete. Eu ganhei num jogo. Nunca uso, claro. Só gosto de saber que existe algo certo no mundo.',
    respostas: [
      { tom: 'brincar', texto: 'Empresta para o Conselho de amanhã?', peso: 3, reage: '"Ah, Majestade." Ele estendeu os dados. Depois tirou de volta. "Não. O Conselho já é viciado o bastante."' },
      { tom: 'direto', texto: 'Quem eram os dados antes de serem seus?', peso: 2, reage: 'Ele contou a história. Envolvia um navio, uma dívida e uma janela. "O dono anterior saiu pela janela, Majestade. Não por minha causa. Quase."' },
      { tom: 'provocar', texto: 'E o seu caderninho, também é viciado?', peso: 1, reage: '"Todo caderno é, Majestade." Ele guardou os dados. "Só o meu é honesto sobre isso."' },
    ],
  },
  {
    id: 'prosa:lisandro:porto', quem: 'lisandro', gatilho: 'sempre', cena: 'Quell chega com o cheiro do porto na roupa: sal, alcatrão e peixe.',
    abre: 'Chegou um navio {do sul|das ilhas|do outro lado do mar} com um carregamento de {pimenta|seda|vinho doce}, Majestade. Aposto que a metade é falsa. Quer apostar qual metade?',
    respostas: [
      { tom: 'direto', texto: 'Mande os fiscais conferirem.', peso: 1, reage: '"Os fiscais?" Ele anotou alguma coisa. "Aposto que os fiscais já receberam a parte deles." Pausa. "Isso não é uma aposta. É um aviso."' },
      { tom: 'brincar', texto: 'A metade que você vai comprar mais barato.', peso: 3, reage: 'Ele bateu palmas, devagar. "Majestade, o senhor está ficando perigoso." Saiu assobiando. Comprou a metade falsa, por um terço do preço.' },
      { tom: 'acolher', texto: 'Me leva ao porto um dia, Quell.', peso: 2, reage: '"De disfarce?" Os olhos dele brilharam. "Aposto que ninguém reconhece o senhor. Aposto dez coroas."' },
    ],
  },
  {
    id: 'prosa:lisandro:outono', quem: 'lisandro', gatilho: 'outono', cena: 'Quell está de excelente humor, com o caderninho cheio de contas novas.',
    abre: 'Época de colheita, Majestade, que é a época das minhas apostas preferidas. Quanto o trigo vai valer no inverno. Eu acerto {quatro|três} anos em cada cinco. No quinto, eu fico em casa e rezo para a Madre.',
    respostas: [
      { tom: 'direto', texto: 'Quanto o trigo vai valer este inverno?', peso: 2, reage: 'Ele disse um número. Depois outro. "O primeiro é o que eu acho. O segundo é o que eu vou dizer na Liga." Piscou.' },
      { tom: 'brincar', texto: 'E a Madre reza para você acertar?', peso: 3, reage: '"Ela reza para eu errar." Ele riu. "E aposta comigo que eu erro. Discretamente. Com cabras."' },
      { tom: 'provocar', texto: 'Apostar no preço do pão é apostar na fome.', peso: 1, reage: 'O sorriso ficou parado. "É apostar no que vai acontecer de qualquer jeito, Majestade." Ele fechou o caderninho. "Mas eu entendo. Não é bonito."' },
    ],
  },
  {
    id: 'prosa:lisandro:cofre-baixo', quem: 'lisandro', gatilho: 'cofre-baixo', cena: 'Quell chega com um sorriso largo demais. Sempre um mau sinal.',
    abre: 'Ouvi dizer que o cofre real está {leve|vazio|com eco}, Majestade. A Liga está preocupada. Eu, pessoalmente, estou encantado. Uma Coroa sem dinheiro é a coisa mais interessante que existe para um banqueiro.',
    respostas: [
      { tom: 'direto', texto: 'O que a Liga quer em troca de ajuda?', peso: 1, reage: '"Ajuda é uma palavra bonita." Ele abriu o caderninho. "A Liga quer o porto. Eu quero só uma boa conversa. Comece por mim."' },
      { tom: 'provocar', texto: 'Aposto que a Liga precisa mais de mim.', peso: 2, reage: 'Ele parou de sorrir. Depois sorriu de verdade. "Aposta aceita, Majestade. Vamos ver quem paga." Anotou com cuidado especial.', teste: { skill: 'lingua', dc: 10, pesoFalha: -2, falha: '"Ah, é?" Ele riu baixinho. "Aceito a aposta. Pago dez para um." Pela cara dele, já tinha ganhado.' } },
      { tom: 'brincar', texto: 'Empresta a caixinha do Otaviano. Vale muito.', peso: 2, reage: '"As moedas tortas?" Ele ficou sério de repente. "Majestade, aquilo não tem preço. Até eu sei disso." Pela primeira vez, você o viu respeitar alguma coisa.' },
    ],
  },
  {
    id: 'prosa:lisandro:cofre-cheio', quem: 'lisandro', gatilho: 'cofre-cheio', cena: 'Quell está de mau humor. Ele nunca está de mau humor.',
    abre: 'O cofre real está cheio, Majestade. Parabéns. Sinceramente. Perdi {quarenta|sessenta|cem} coroas apostando que o senhor ia quebrar. A Liga também perdeu. Ela é menos esportiva do que eu.',
    respostas: [
      { tom: 'brincar', texto: 'Quer apostar que continua cheio?', peso: 3, reage: '"Não." Ele fechou o caderninho com força. Depois riu. "Talvez. Me dê uma semana para pensar em como o senhor vai gastar."' },
      { tom: 'acolher', texto: 'Você é bom perdedor, Quell.', peso: 2, reage: '"Eu sou ótimo perdedor, Majestade. Só pratico pouco." Ele sorriu de lado. "O senhor é o segundo que me faz praticar. O primeiro foi Teodoro."' },
      { tom: 'direto', texto: 'E o que a Liga vai fazer agora?', peso: 2, reage: '"Esperar." Ele bateu o caderninho na palma. "Cofre cheio é como estômago cheio, Majestade. Dura pouco."' },
    ],
  },
  {
    id: 'prosa:lisandro:guerra', quem: 'lisandro', gatilho: 'guerra', cena: 'Quell não tem o caderninho na mão. Ele parece outra pessoa sem ele.',
    abre: 'Eu não aposto em guerra, Majestade. Nunca. Nem contra {rival}. Meu irmão mais novo foi para uma, em {1409|1411|1404}. Foi a única coisa no mundo que eu não soube calcular.',
    respostas: [
      { tom: 'acolher', texto: 'Ele voltou?', peso: 4, reage: '"Voltou. Sem uma perna e sem vontade." Quell olhou pela janela. "Mora no porto. Conserta redes. Diz que está bem. Eu aposto que não está. É a única aposta que eu queria perder."' },
      { tom: 'direto', texto: 'A Liga pode ajudar a financiar a defesa?', peso: 2, reage: '"Pode." Ele respondeu sem o sorriso. "Com juros baixos. Os mais baixos que eu consigo." Uma pausa. "Não por bondade. Por meu irmão."' },
      { tom: 'provocar', texto: 'Nem uma apostinha? Quem ganha a guerra?', peso: -3, reage: 'Ele olhou para você um tempo longo. "Ninguém, Majestade." Saiu sem fazer reverência. Foi a primeira vez.' },
    ],
  },
  {
    id: 'prosa:lisandro:crise', quem: 'lisandro', gatilho: 'crise', cena: 'Quell está sério e fala sem olhar o caderninho.',
    abre: 'Na Liga a gente mede o medo pelo preço do sal, Majestade. Quando o povo tem medo, compra sal para guardar. O sal subiu {um quinto|um quarto|um terço} este mês. O reino está com medo.',
    respostas: [
      { tom: 'direto', texto: 'E o que faz o medo baixar, na sua conta?', peso: 3, reage: '"Ver o rei resolver alguma coisa. Qualquer coisa." Ele fechou o caderninho. "O sal baixa no dia seguinte. Já vi acontecer."' },
      { tom: 'provocar', texto: 'E a Liga está vendendo esse sal caro, imagino.', peso: 1, reage: '"Imagina certo." Ele não piscou. "Alguém vende, Majestade. Melhor eu, que conto ao senhor quanto subiu."' },
      { tom: 'acolher', texto: '{Obrigado} pelo aviso, Quell.', peso: 2, reage: '"Não é aviso. É informação, que é mais cara." Ele sorriu, de leve. "Hoje é de graça. Amanhã eu cobro."' },
    ],
  },
  {
    id: 'prosa:lisandro:forasteiro', quem: 'lisandro', gatilho: 'forasteiro', cena: 'Quell anota alguma coisa no caderninho e mostra a página para você.',
    abre: '{forasteiro}, Majestade. Aposto que fica menos de um ano na corte. A Dama Vaelmont aposta que fica para sempre, por teimosia. Os estrangeiros são as melhores apostas: ninguém sabe nada deles.',
    respostas: [
      { tom: 'direto', texto: 'E o que você sabe que os outros não sabem?', peso: 2, reage: '"Que veio com pouco dinheiro e gasta como se tivesse muito." Ele fechou o caderninho. "Alguém paga. Ainda não sei quem. Aposto que descubro antes da Dama."' },
      { tom: 'brincar', texto: 'Aposto que fica só para te irritar.', peso: 3, reage: '"Seria o melhor motivo." Ele anotou: "a coroa aposta em teimosia." "Pago cinco para um."' },
      { tom: 'acolher', texto: 'Seja gentil com quem chega de fora, Quell.', peso: 1, reage: '"Eu sou gentil com todo mundo, Majestade." Ele sorriu. "É mais barato que ser rude, e rende mais."' },
    ],
  },
  {
    id: 'prosa:lisandro:grato', quem: 'lisandro', gatilho: 'grato', cena: 'Quell mostra uma página do caderninho riscada com tinta dourada.',
    abre: 'Esta página é das coisas que eu não esperava, Majestade. Tem poucas. Pus aqui: {lembra}. Eu tinha apostado contra. Perdi com gosto. Isso quase nunca acontece.',
    respostas: [
      { tom: 'brincar', texto: 'Quanto você perdeu?', peso: 2, reage: '"Doze coroas." Ele sorriu. "E um pouco de cinismo. Esse vale mais, mas eu recupero até sexta."' },
      { tom: 'acolher', texto: 'Fico feliz de ter te surpreendido.', peso: 3, reage: '"Surpreender um banqueiro é raro, Majestade." Ele fechou o caderninho com cuidado. "Teodoro fez isso duas vezes. O senhor já empatou com ele."' },
      { tom: 'direto', texto: 'E agora você aposta a favor ou contra mim?', peso: 2, reage: '"A favor." Ele nem pensou. "Mas com pouco. Eu ainda sou banqueiro."' },
    ],
  },
  {
    id: 'prosa:lisandro:magoado', quem: 'lisandro', gatilho: 'magoado', cena: 'Quell anota uma coisa no caderninho na sua frente, sem esconder.',
    abre: 'Está anotado, Majestade: {lembra}. A Liga tem memória longa, e eu tenho caderninho. Não estou ameaçando. Só informando que o senhor está na coluna dos que me devem uma explicação.',
    respostas: [
      { tom: 'direto', texto: 'Então anote a explicação também.', peso: 2, reage: 'Você explicou. Ele anotou tudo, palavra por palavra. "Ainda devo uma resposta, Majestade." Fechou o caderninho. "Mas a dívida baixou."' },
      { tom: 'provocar', texto: 'Aposto que a Liga esquece antes de mim.', peso: 1, reage: '"Aposta aceita." Ele sorriu, frio. "Mas eu não sou a Liga, Majestade. Eu sou pior: eu sou o que anota."' },
      { tom: 'acolher', texto: 'O que posso fazer para sair dessa coluna?', peso: 2, reage: '"Um favor, quando eu pedir." Ele riscou a linha pela metade. "Pela metade, Majestade. O resto, quando o favor vier."' },
    ],
  },
  {
    id: 'prosa:lisandro:veterano', quem: 'lisandro', gatilho: 'veterano', cena: 'Quell paga uma moeda a você antes mesmo de dizer bom dia.',
    abre: 'É sua, Majestade. No dia em que o senhor foi coroado, apostei comigo mesmo que o senhor não passaria de um ano. Passou. Pago o que perco, até para mim mesmo.',
    respostas: [
      { tom: 'brincar', texto: 'E quanto você aposta no segundo ano?', peso: 3, reage: '"Dez contra um que passa." Ele anotou. "É a aposta mais segura do meu caderno. Por favor, não me faça perder."' },
      { tom: 'acolher', texto: 'Guardar a moeda junto com a moeda torta do Otaviano.', acao: true, peso: 3, reage: 'Ele viu onde você guardou. Ficou um instante calado. "Boa companhia, Majestade. A moeda do pior apostador e a do melhor."' },
      { tom: 'direto', texto: 'Por que apostou contra mim?', peso: 1, reage: '"Porque ninguém de baixo dura." Ele deu de ombros. "Eu tinha razão sobre todos os outros. O senhor estragou a minha estatística."' },
    ],
  },
];
