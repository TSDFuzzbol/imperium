// Vozes e conversas fora do elenco da corte (PROPOSTA de 30/11/2026, pedido do Tales: cuidado com os NPCs "na corte ou fora dela").
// Pretendentes: três encontros em sequência ao cortejar e duas cenas depois do casamento; a resposta mexe no afeto.
// Gente da rua: quem o soberano encontra disfarçado (sem saber quem ele é); a resposta mexe no que o lugar fala da coroa.
// Só dados: as regras ficam em src/engine/systems/conversas.ts.
import type { PretId } from './pretendentes';
import type { Cena, Voz } from './conversas';
import type { Dispatch, GroupId, PersonId } from '../engine/types';

export interface ConversasPret extends Voz { encontros: Cena[]; casados: Cena[] }
export interface GenteDaRua extends Voz {
  nome: string; short: string; papel: string; face: Dispatch['face']; female: boolean; age: number;
  grupo: GroupId; // quem ouve o que se fala ali
  lembra?: PersonId; // alguém do elenco que fica sabendo (o Joca conta tudo à Tia Brásia)
  cenas: Cena[];
}
/** Lugares onde o soberano vai disfarçado (o mesmo id de `Lugar` da agenda). */
export type LugarRua = 'taverna' | 'quartel' | 'cozinhas';

export const CONVERSAS_PRET: Record<PretId, ConversasPret> = {
  celene: {
    mania: "Responde pergunta com outra pergunta e ri antes do fim das próprias piadas. Cheira a maresia.",
    bordao: "E por que não?",
    encontros: [
      {
        id: 'celene:1', cena: "Celene chega com o vestido molhado de maresia e nenhuma pressa de se secar.",
        abre: "Disseram que o senhor era sem graça. Vim conferir. Por enquanto, estão perdendo a aposta. O senhor quer que eles ganhem?",
        respostas: [
          { tom: 'provocar', texto: "Depende. Quanto apostaram?", peso: 3, reage: "\"Trinta coroas e um barco.\" Ela riu antes de terminar. \"O barco era meu. Agora vou ter que ganhar, e o senhor vai ter que me ajudar.\"" },
          { tom: 'acolher', texto: "Quero que você ganhe. Fica para o jantar?", peso: 2, reage: "\"Para o jantar? Tão cedo?\" Aceitou, claro. Falou do mar a noite inteira e não deixou você pagar a sobremesa." },
          { tom: 'direto', texto: "Não vim aqui para ser engraçado.", peso: -1, reage: "\"E veio para quê, então?\" Ela esperou uma resposta de verdade. Não veio. \"Pena.\"" },
        ],
      },
      {
        id: 'celene:2', cena: "Celene aparece no jardim com duas varas de pescar. Não há lago no jardim.",
        abre: "Em Altamar, a gente conhece alguém pescando. Ninguém mente com uma vara na mão. O senhor já pescou? E por que não?",
        respostas: [
          { tom: 'brincar', texto: "Pesquei uma coroa. Serve?", peso: 3, reage: "\"Péssimo peixe. Espinhoso.\" Ela jogou a linha no chafariz. Pescaram uma moeda e uma bota. Ela guardou a bota." },
          { tom: 'acolher', texto: "Nunca. Me ensina?", peso: 3, reage: "Ela ensinou, no chafariz, com uma paciência que não combinava com ela. Os guardas fingiram não ver. A corte inteira soube no dia seguinte." },
          { tom: 'direto', texto: "Contar a ela o dia mais difícil do reinado.", acao: true, peso: 4, reage: "Você contou. Ela ficou em silêncio, a vara parada. \"Ninguém da minha casa me conta essas coisas.\" Pela primeira vez, ela não fez pergunta nenhuma.", teste: { skill: 'lingua', dc: 9, pesoFalha: 1, falha: "Você tentou contar e se enrolou. Ela sorriu de lado. \"Ainda não pesca bem, Majestade. Nem peixe, nem palavra.\"" } },
        ],
      },
      {
        id: 'celene:3', cena: "Celene está séria. Isso é raro o bastante para assustar.",
        abre: "A minha casa quer o porto. O senhor sabe, eu sei. A pergunta que eu me faço é: sou eu que quero o senhor, ou são eles que querem por mim?",
        respostas: [
          { tom: 'acolher', texto: "Só você pode responder. Eu espero.", peso: 4, reage: "Ela olhou para você um tempo enorme. \"Espera?\" Ninguém nunca tinha esperado por ela. Não respondeu naquele dia. Mas voltou no outro." },
          { tom: 'direto', texto: "Esquece o porto. Eu quero você.", peso: 3, reage: "\"Assim, sem negociar?\" Ela riu, nervosa. \"O senhor é péssimo comerciante.\" E ficou vermelha, coisa que nenhuma Avarenne admite." },
          { tom: 'provocar', texto: "E se eu quiser o porto também?", peso: -2, reage: "\"Então é aliança, e não outra coisa.\" Ela ajeitou o vestido. \"Tudo bem. Sei fazer aliança. Pensei que o senhor soubesse fazer outra coisa.\"" },
        ],
      },
    ],
    casados: [
      {
        id: 'celene:c1', cena: "Celene entra com as mãos sujas de terra e um sorriso de culpa.",
        abre: "Mandei cavar um lago no jardim. Para pescar. Não tinha lago, então agora vai ter. Por que não?",
        respostas: [
          { tom: 'brincar', texto: "Quanto custou o lago?", peso: 2, reage: "\"Não pergunte ao Otaviano. Ele chorou.\" Ela riu antes do fim. No domingo seguinte, vocês pescaram uma bota no lago novo." },
          { tom: 'acolher', texto: "Me leva para pescar lá.", peso: 3, reage: "Vocês pescaram até escurecer. Não pegaram nada. Ela disse que era o melhor dia de pesca da vida dela, e não estava mentindo." },
          { tom: 'direto', texto: "Sem lago. O cofre não aguenta.", peso: 1, reage: "\"O cofre nunca aguenta.\" Ela suspirou. \"Tudo bem. Uma poça, então. Uma poça real.\"" },
        ],
      },
      {
        id: 'celene:c2', cena: "Celene olha pela janela, para o lado do mar, que daqui não se vê.",
        abre: "Às vezes sinto falta do mar e não sei se falo ou se finjo que não. O senhor prefere qual das duas?",
        respostas: [
          { tom: 'acolher', texto: "Fala. Sempre.", peso: 4, reage: "\"Então vou falar todo dia, e o senhor vai se arrepender.\" Falou todo dia. Você não se arrependeu." },
          { tom: 'direto', texto: "Vamos a Altamar na primavera.", peso: 3, reage: "\"Promete? Na frente de testemunha?\" Chamou o Pardal como testemunha. Ele assinou com um X, e depois com o nome, por garantia." },
          { tom: 'brincar', texto: "Finge. Eu finjo que não ronco.", peso: 2, reage: "\"O senhor ronca como tempestade em Altamar.\" Ela riu. \"É por isso que eu durmo bem: parece o mar.\"" },
        ],
      },
    ],
  },
  dario: {
    mania: "Fica em posição de sentido até num passeio e responde tudo como quem recebe ordens. Fica vermelho com qualquer elogio.",
    bordao: "Às suas ordens. Quer dizer... não sei.",
    encontros: [
      {
        id: 'dario:1', cena: "Dário chega de armadura completa para um passeio no jardim.",
        abre: "Majestade. Minha mãe mandou eu vir. Minha mãe manda em muita coisa. Trouxe a espada, caso o senhor queira treinar. Ou conversar. Treinar é mais fácil.",
        respostas: [
          { tom: 'direto', texto: "Pegar uma espada e treinar com ele.", acao: true, peso: 4, reage: "Treinaram até escurecer. Você acertou o elmo dele uma vez. Ele riu, de verdade, e tirou o elmo. \"Ninguém acerta.\" Ficou olhando você como quem olha uma espada boa.", teste: { skill: 'aco', dc: 9, pesoFalha: 2, falha: "Você durou três golpes. Ele ajudou você a levantar, sem rir. \"Foi bom. Para quem não treina.\" Saiu achando que tinha sido grosso, e voltou para pedir desculpas." } },
          { tom: 'acolher', texto: "Vamos conversar. Tira essa armadura.", peso: 3, reage: "Demorou vinte minutos para tirar. Por baixo, um homem tímido de camisa remendada. \"A armadura é da família. A camisa é minha.\"" },
          { tom: 'brincar', texto: "Sua mãe manda até no seu coração?", peso: 1, reage: "Ele ficou vermelho até a gola. \"Ela tenta.\" Pausa. \"Ainda não conseguiu.\" Foi a frase mais ousada da vida dele, e ele sabia." },
        ],
      },
      {
        id: 'dario:2', cena: "Dário tira um papel dobrado do cinto e lê em voz alta, sem olhar para você.",
        abre: "\"Gosto do seu jeito de rir.\" Escrevi para não esquecer. Era só isso. Agora vou embora.",
        respostas: [
          { tom: 'acolher', texto: "Fica. E me dá esse papel.", peso: 4, reage: "Ele deu. A letra tremia. Você guardou. Ele ficou, sem saber o que fazer com as mãos sem a espada." },
          { tom: 'brincar', texto: "Tem mais alguma coisa escrita aí?", peso: 3, reage: "Ele virou o papel. Atrás: \"Não falar da mãe.\" Vocês dois riram até ele esquecer de ter vergonha." },
          { tom: 'direto', texto: "Por que não disse sem o papel?", peso: 1, reage: "\"Porque eu ia gaguejar.\" Gaguejou. \"Viu?\"" },
        ],
      },
      {
        id: 'dario:3', cena: "Dário segura uma carta lacrada com o brasão de Veyr e não abre.",
        abre: "Meu pai quer que eu volte para Veyra comandar a guarda. Eu disse que ia pensar. Nunca disse isso ao meu pai antes.",
        respostas: [
          { tom: 'acolher', texto: "O que você quer, Dário?", peso: 4, reage: "\"Ninguém nunca me perguntou isso.\" Demorou. \"Quero ficar.\" Disse como quem dá uma ordem a si mesmo, e cumpriu." },
          { tom: 'direto', texto: "Fica. A guarda de Veyra espera.", peso: 3, reage: "\"A guarda espera.\" Repetiu, aliviado de alguém decidir. Depois olhou para você: \"Mas eu fico porque quero. Não porque mandou.\"" },
          { tom: 'provocar', texto: "Vai. Se voltar, saberei o que sente.", peso: -2, reage: "Ele assentiu, como soldado. Não foi. Mas passou dias sem aparecer, magoado do jeito silencioso dele." },
        ],
      },
    ],
    casados: [
      {
        id: 'dario:c1', cena: "Dário volta da ronda às cinco da manhã, satisfeito consigo mesmo.",
        abre: "Os guardas do palácio seguravam a lança errado. Corrigi todos. Às cinco da manhã. Eles me odeiam. Fiz bem?",
        respostas: [
          { tom: 'brincar', texto: "Às cinco? Até eu te odeio agora.", peso: 2, reage: "Ele ficou preocupado de verdade. Depois viu sua cara. \"Está brincando.\" Aprendeu, enfim, a perceber quando você brinca." },
          { tom: 'acolher', texto: "Fez. Mas leva pão para eles amanhã.", peso: 3, reage: "Ele levou pão e queijo. Os guardas agora seguram a lança certo e chamam Dário de \"o do pão\"." },
          { tom: 'direto', texto: "Fez. Às seis, da próxima vez.", peso: 2, reage: "\"Às seis.\" Anotou num papel, como ordem. Cumpriu à risca. Os guardas ganharam uma hora de sono e uma admiração confusa." },
        ],
      },
      {
        id: 'dario:c2', cena: "Dário fecha a porta e fica de costas para ela, como quem guarda um segredo militar.",
        abre: "Aprendi a dançar. Escondido. Com a Dama Vaelmont, que cobrou caro. Quer ver? Não quer. Quer?",
        respostas: [
          { tom: 'acolher', texto: "Quero. Dança comigo.", peso: 4, reage: "Ele pisou no seu pé quatro vezes e pediu desculpa cinco. Na quinta música, não pisou mais. A Dama Vaelmont assistiu da porta e bateu o leque na palma, uma vez." },
          { tom: 'brincar', texto: "Quanto a Dama cobrou?", peso: 2, reage: "\"Um favor.\" Ele ficou vermelho. \"Acho que prometi um voto no Conselho.\" Vocês riram, e depois ficaram um pouco preocupados." },
          { tom: 'direto', texto: "Mostra.", peso: 2, reage: "Ele dançou sozinho, no meio do quarto, de olhos fechados, contando os passos em voz alta. Foi a coisa mais corajosa que você já viu um soldado fazer." },
        ],
      },
    ],
  },
  mirela: {
    mania: "Pesa tudo com os olhos e diz o valor em voz alta. Anda com uma lupa de mineiro pendurada no pescoço.",
    bordao: "Tem minério aí. Só precisa cavar.",
    encontros: [
      {
        id: 'mirela:1', cena: "Mirela examina o anel da sua mão com a lupa antes de dizer bom-dia.",
        abre: "Ouro de Dornhelm, mal lapidado. Onze quilates, talvez dez. Desculpe, faço isso com todo mundo. Com o senhor, ainda não decidi quanto vale.",
        respostas: [
          { tom: 'brincar', texto: "Avise quando decidir. Fico na espera.", peso: 3, reage: "\"Aviso.\" Ela apontou a lupa para o seu olho. \"Por enquanto: mais do que o anel.\" E saiu sem explicar se isso era muito." },
          { tom: 'direto', texto: "Corrigir a conta dela: são doze quilates.", acao: true, peso: 4, reage: "Ela pesou de novo. Doze. Ficou olhando você como quem acha um veio novo numa mina velha. \"Ninguém nunca me corrigiu.\"", teste: { skill: 'tinta', dc: 9, pesoFalha: 1, falha: "\"Doze?\" Ela riu. \"Dez, Majestade. Mas gostei da coragem.\"" } },
          { tom: 'acolher', texto: "Me ensina a ver o valor das coisas?", peso: 2, reage: "Ela emprestou a lupa. Você viu uma pulga no tapete. Ela riu tanto que perdeu a pose de Dorn." },
        ],
      },
      {
        id: 'mirela:2', cena: "Mirela traz três cadernos de conta debaixo do braço, como outros trazem flores.",
        abre: "Os mineiros de Dornhelm trabalham dezesseis horas. Meu tio diz que é o preço do ferro. Fiz as contas: com doze horas sai o mesmo ferro e morre menos gente. Ninguém quer ver as contas.",
        respostas: [
          { tom: 'acolher', texto: "Eu quero. Mostra as contas.", peso: 4, reage: "Ela abriu os três cadernos na sua mesa e explicou até a vela acabar. Você entendeu metade. Ela percebeu e explicou de novo, com paciência e um brilho no olho." },
          { tom: 'direto', texto: "Por que o seu tio não quer?", peso: 2, reage: "\"Porque quem morre não vota no Conselho.\" Ela fechou a lupa com força. \"Desculpe. Não é assunto de passeio.\"" },
          { tom: 'brincar', texto: "E se mandarmos o tio cavar doze horas?", peso: 3, reage: "\"Ele não aguentaria duas.\" Ela riu. Depois, séria: \"Mas é uma boa ideia para o jantar de família.\"" },
        ],
      },
      {
        id: 'mirela:3', cena: "Mirela abre a mão. Dentro, uma pedra cinzenta com um risco vermelho.",
        abre: "Achei nas minas, ano passado. Não vale nada. É só bonita. É a única coisa que tenho que não sei quanto vale. Quero dar ao senhor.",
        respostas: [
          { tom: 'acolher', texto: "Então eu também não vou saber. Guardo.", peso: 4, reage: "Ela fechou sua mão em volta da pedra e segurou um pouco mais do que precisava. \"Não deixe ninguém pesar.\"" },
          { tom: 'brincar', texto: "Me empresta a lupa para pesar?", peso: 3, reage: "Ela tirou a lupa do pescoço e pendurou no seu. \"Pesa. Mas pesa errado, por favor.\"" },
          { tom: 'direto', texto: "Por que eu?", peso: 2, reage: "\"Porque o senhor é a segunda coisa que eu não sei quanto vale.\" Disse e foi embora depressa, antes de se arrepender." },
        ],
      },
    ],
    casados: [
      {
        id: 'mirela:c1', cena: "Mirela entra com o caderno de contas do castelo aberto e o dedo numa linha.",
        abre: "Achei vinte e três coroas sumindo por mês. Na cozinha. A Tia Brásia diz que é para os gatos. O castelo não tem gatos.",
        respostas: [
          { tom: 'brincar', texto: "Agora tem: vinte e três coroas de gato.", peso: 3, reage: "\"Vou cobrar recibo dos gatos.\" A Tia Brásia, quando soube, mandou um gato de verdade para o seu quarto. Ele se chama Recibo." },
          { tom: 'direto', texto: "Deixa a Tia Brásia em paz.", peso: 2, reage: "\"Deixo.\" Fechou o caderno. \"Mas anoto.\" A Tia Brásia, quando soube, mandou um bolo. Mirela achou o bolo muito bem calculado." },
          { tom: 'acolher', texto: "Fala com ela. Ela vai gostar de você.", peso: 2, reage: "Vocês foram à cozinha juntos, sem guarda. A Tia Brásia mostrou os gatos: três, escondidos na despensa. Mirela fez as contas dos gatos também." },
        ],
      },
      {
        id: 'mirela:c2', cena: "Mirela gira a lupa entre os dedos sem olhar nada através dela.",
        abre: "Às vezes acho que o senhor casou comigo pelas minas. Eu teria feito o mesmo. Mas queria saber.",
        respostas: [
          { tom: 'acolher', texto: "Casei com quem pesa anel no bom-dia.", peso: 4, reage: "Ela pegou a lupa e fingiu examinar a sua cara. \"Hum. Verdade. Ouro bom.\" Guardou a lupa e não disse mais nada, nem precisava." },
          { tom: 'direto', texto: "Pelas minas também. Por você, mais.", peso: 3, reage: "\"Mais quanto?\" Ela queria o número. Você deu um. Ela achou baixo, e ficou feliz assim mesmo." },
          { tom: 'brincar', texto: "Pelas minas, claro. Você foi bônus.", peso: -2, reage: "\"Bônus.\" Ela riu, mas o riso saiu torto. Levou uma semana para você desfazer a piada." },
        ],
      },
    ],
  },
  tobias: {
    mania: "Ri antes, durante e depois das próprias piadas. Corrige a gramática dos outros sem perceber, e pede desculpa rindo. Tem giz até no cabelo.",
    bordao: "Isso dava uma aula!",
    encontros: [
      {
        id: 'tobias:1', cena: "Tobias chega com giz nas mangas e uma maçã que esqueceu de comer.",
        abre: "Majestade! Meus alunos fizeram uma redação sobre o soberano. Um escreveu que o senhor tem quatro braços. Vim conferir. Dois. Vou ter que corrigir.",
        respostas: [
          { tom: 'brincar', texto: "Os outros dois ficaram no trono.", peso: 4, reage: "Tobias riu tanto que a maçã caiu. \"Isso dava uma aula!\" Contou aos alunos. Agora a escola inteira acha que o trono tem braços." },
          { tom: 'acolher', texto: "Me leva para conhecer os alunos.", peso: 3, reage: "Você foi. Trinta crianças fizeram fila para contar os seus braços. Tobias ria no fundo da sala, com giz até no cabelo." },
          { tom: 'direto', texto: "Diga que são dois e muito trabalho.", peso: 1, reage: "\"Correto e sem graça. Nota sete.\" Ele riu. \"Mas vou dizer.\"" },
        ],
      },
      {
        id: 'tobias:2', cena: "Tobias torce a barra da camisa, que está molhada.",
        abre: "Uma parte da escola não tem telhado. Quando chove, a aula de gramática vira aula de natação. Não vim pedir. Vim reclamar com alguém que ri.",
        respostas: [
          { tom: 'brincar', texto: "Natação também é matéria importante.", peso: 3, reage: "\"É o que eu digo aos pais!\" Ele riu, e depois suspirou. \"Os pais não riem.\"" },
          { tom: 'acolher', texto: "Vou ver esse telhado com você.", peso: 4, reage: "Subiram no telhado juntos. Você quase caiu. Ele segurou o seu braço, e depois demorou para soltar." },
          { tom: 'direto', texto: "Por que não pediu ao intendente?", peso: 1, reage: "\"Pedi. Ele disse que a coroa não liga para escola de pobre.\" Tobias olhou você. \"Achei que o senhor ligasse.\"" },
        ],
      },
      {
        id: 'tobias:3', cena: "Tobias traz um maço de folhas rabiscadas e um pastel embrulhado.",
        abre: "Escrevi uma peça para os alunos. Sobre um soberano que foge do castelo para comer pastel na feira. Qualquer semelhança é coincidência. Quer fazer o papel do soberano?",
        respostas: [
          { tom: 'acolher', texto: "Quero. Mas o pastel fica por minha conta.", peso: 4, reage: "No dia da peça, você subiu no palco de tábuas da escola e esqueceu a fala. Tobias soprou do canto, rindo. O pastel acabou em dez minutos." },
          { tom: 'direto', texto: "Improvisar a peça inteira ali, só vocês dois.", acao: true, peso: 4, reage: "Você fez o soberano, ele fez o feirante. Riram tanto que um guarda veio ver se era um atentado. Era uma comédia.", teste: { skill: 'encanto', dc: 9, pesoFalha: 2, falha: "Você travou no meio do improviso. Tobias riu e fez os dois papéis sozinho. Fez bem os dois." } },
          { tom: 'brincar', texto: "Coincidência, é? E o pastel?", peso: 3, reage: "\"O pastel é real. A semelhança, inventada.\" Ele riu. \"O senhor nunca fugiu do castelo, não é?\" Você não respondeu. Ele riu mais." },
        ],
      },
    ],
    casados: [
      {
        id: 'tobias:c1', cena: "Tobias chega da escola rindo sozinho, com o Pardal pendurado no braço.",
        abre: "Ensinei o Pardal a fazer conta de dividir. Agora ele divide tudo: o pão, a cama, a coroa. Perguntou quanto da coroa é dele.",
        respostas: [
          { tom: 'brincar', texto: "Um quinto. O resto é do Otaviano.", peso: 3, reage: "Tobias contou ao Pardal. O Pardal foi cobrar o Otaviano. O Otaviano mandou uma carta muito séria ao soberano. Vocês leram juntos, chorando de rir." },
          { tom: 'acolher', texto: "Ensina ele a ler devagar, também.", peso: 2, reage: "\"Já estou ensinando!\" Tobias estava orgulhoso como se o Pardal fosse dele. \"Ele lê correndo, como fala.\"" },
          { tom: 'direto', texto: "A coroa não se divide.", peso: 1, reage: "\"Nota dez em política. Nota três em ensino.\" Ele riu. \"Vou dizer a ele que a coroa é indivisível. Ele vai querer saber o que é indivisível.\"" },
        ],
      },
      {
        id: 'tobias:c2', cena: "Tobias acorda rindo e não explica por quê.",
        abre: "Às vezes acordo e esqueço que casei com o soberano. Aí vejo a coroa na cadeira e penso: ah, é. E rio sozinho. É ruim?",
        respostas: [
          { tom: 'acolher', texto: "É o melhor jeito de acordar.", peso: 4, reage: "Ele riu de novo, mais baixo. Dali em diante, a coroa passou a dormir na cadeira de propósito, para ele ver de manhã." },
          { tom: 'brincar', texto: "Eu também esqueço. Aí vejo você e rio.", peso: 3, reage: "\"Isso dava uma aula!\" Ele riu tanto que acordou o guarda da porta. O guarda riu também, sem saber de quê." },
          { tom: 'direto', texto: "Esconde a coroa, então.", peso: 2, reage: "No dia seguinte a coroa estava na gaveta das meias. Ele riu a manhã inteira. A guarda procurou por uma hora." },
        ],
      },
    ],
  },
  lia: {
    mania: "Fala pouco e cheira as coisas antes de responder. Sempre tem uma erva atrás da orelha, e cada dia é uma diferente.",
    bordao: "Tem erva para isso.",
    encontros: [
      {
        id: 'lia:1', cena: "Lia está na banca da praça e não levanta os olhos quando você chega. Cheira um ramo de alecrim.",
        abre: "O senhor não veio comprar erva. Dá para ver. Veio porque disseram que eu sou estranha. Sou.",
        respostas: [
          { tom: 'direto', texto: "Ficar em silêncio, só olhando o que ela faz.", acao: true, peso: 4, reage: "Ela separou as ervas em silêncio por meia hora. No fim, pôs um raminho de alecrim na sua mão sem dizer nada. Foi uma conversa inteira.", teste: { skill: 'rostos', dc: 9, pesoFalha: 1, falha: "Você aguentou um minuto de silêncio e começou a falar do tempo. Ela sorriu de leve. \"Tem erva para isso também.\"" } },
          { tom: 'acolher', texto: "Vim porque dizem que você cura tudo.", peso: 2, reage: "\"Quase tudo.\" Ela cheirou o ar perto de você. \"O senhor dorme mal. Camomila.\" Deu um saquinho e não cobrou." },
          { tom: 'brincar', texto: "Estranho eu também sou. Somos dois.", peso: 2, reage: "Ela levantou os olhos, enfim. \"Dois estranhos.\" Pensou. \"Isso dá uma erva nova.\" Não explicou qual." },
        ],
      },
      {
        id: 'lia:2', cena: "Hoje a erva atrás da orelha de Lia é hortelã.",
        abre: "Minha avó dizia que quem sabe ouvir planta não precisa de rei. Eu concordava. Agora estou em dúvida.",
        respostas: [
          { tom: 'acolher', texto: "Me ensina a ouvir planta?", peso: 3, reage: "Ela levou você ao canteiro dos fundos e mandou fechar os olhos. Você não ouviu nada. Ela disse que você ouviu, sim, só não sabia ainda." },
          { tom: 'brincar', texto: "Em dúvida por minha causa?", peso: 3, reage: "Ela cheirou a hortelã por um tempo longo demais. \"Talvez.\" E corou, coisa que não fazia desde menina." },
          { tom: 'direto', texto: "Sua avó tinha razão. Quase sempre.", peso: 2, reage: "\"Quase.\" Ela sorriu. \"O senhor também fala pouco, quando quer.\"" },
        ],
      },
      {
        id: 'lia:3', cena: "Hoje não há erva nenhuma atrás da orelha de Lia.",
        abre: "Esqueci a erva. Não esqueço nunca. Pensei no senhor o caminho inteiro e esqueci a erva.",
        respostas: [
          { tom: 'acolher', texto: "Pôr uma flor do jardim atrás da orelha dela.", acao: true, peso: 4, reage: "Ela não disse nada. Tocou a flor. Cheirou os próprios dedos. Ficou com ela até murchar, e depois guardou num livro." },
          { tom: 'direto', texto: "Eu também penso em você.", peso: 3, reage: "Ela olhou para o chão, depois para você. \"Então tem erva para isso.\" Não disse qual. Não precisava." },
          { tom: 'brincar', texto: "Então agora eu sou erva?", peso: 3, reage: "\"Erva daninha.\" Ela riu baixinho, a primeira risada dela que você ouviu. \"Das que voltam sempre.\"" },
        ],
      },
    ],
    casados: [
      {
        id: 'lia:c1', cena: "Lia tem terra nas unhas e um ar de quem fez coisa proibida.",
        abre: "Plantei um canteiro no telhado do castelo. Sem pedir. O Otaviano diz que telhado não é horta. As ervas discordam.",
        respostas: [
          { tom: 'brincar', texto: "Diga ao Otaviano que é a horta real.", peso: 3, reage: "Ela disse. Otaviano anotou \"horta real\" no livro, com uma rubrica nova. Agora o telhado tem orçamento." },
          { tom: 'acolher', texto: "Me mostra o canteiro.", peso: 3, reage: "Subiram ao telhado no fim da tarde. Lia disse o nome de cada erva. A cidade lá embaixo, o cheiro de alecrim aqui em cima. Ninguém da corte soube onde vocês estavam." },
          { tom: 'direto', texto: "Tudo bem. Cuidado com as telhas.", peso: 1, reage: "\"As telhas gostam.\" Ela disse com tanta certeza que você não discutiu." },
        ],
      },
      {
        id: 'lia:c2', cena: "Hoje a erva atrás da orelha de Lia é lavanda. Ela traz uma xícara.",
        abre: "O senhor anda dormindo mal de novo. Não precisa contar o motivo. Mas precisa deixar eu fazer o chá.",
        respostas: [
          { tom: 'acolher', texto: "Faz o chá. E fica enquanto esfria.", peso: 4, reage: "Ela ficou. O chá esfriou e ninguém bebeu. Você dormiu a noite inteira, pela primeira vez em semanas." },
          { tom: 'direto', texto: "É o reino. Não tem erva para isso.", peso: 1, reage: "\"Tem.\" Ela pôs a lavanda no seu travesseiro. \"Não resolve o reino. Resolve você. Um de cada vez.\"" },
          { tom: 'brincar', texto: "Tem erva para ronco também?", peso: 2, reage: "\"Tem. Mas eu gosto do ronco.\" Fez o chá assim mesmo." },
        ],
      },
    ],
  },
  gaspar: {
    mania: "Nunca senta de costas para a porta e conta as saídas de cada sala. Fala pouco, e quando sorri parece que dói.",
    bordao: "Fique atrás de mim, Majestade.",
    encontros: [
      {
        id: 'gaspar:1', cena: "O capitão Gaspar faz a ronda pelo corredor e para quando vê você. Olha as duas saídas antes de falar.",
        abre: "Majestade. O senhor anda sem guarda de novo. Três vezes esta semana. Eu conto.",
        respostas: [
          { tom: 'direto', texto: "Tirar a adaga da bainha dele, rápido.", acao: true, peso: 4, reage: "Você tirou a adaga antes que ele visse. Ele ficou parado. Depois sorriu, e pareceu doer menos que de costume. \"Mão firme. Ainda vai precisar de guarda. Mas de outro jeito.\"", teste: { skill: 'mao', dc: 9, pesoFalha: 1, falha: "Ele segurou o seu pulso antes que você chegasse na adaga. Firme e com cuidado. Soltou devagar. \"Quase, Majestade.\"" } },
          { tom: 'acolher', texto: "Então anda comigo, capitão.", peso: 3, reage: "Ele andou. Atrás de você, como manda o regulamento. Depois do lado, quando ninguém olhava." },
          { tom: 'brincar', texto: "Você conta tudo, capitão?", peso: 2, reage: "\"Tudo.\" Pausa. \"O senhor sorriu quatro vezes hoje. Contei também.\" Ele voltou para a ronda, vermelho." },
        ],
      },
      {
        id: 'gaspar:2', cena: "Gaspar está na porta do salão de jantar, com uma taça na mão que não é dele.",
        abre: "Mudei a guarda da sua porta. Os novos não dormem em pé. Também troquei o vinho do jantar: o outro tinha cheiro estranho. Era só vinho ruim. Mas agora eu provo antes.",
        respostas: [
          { tom: 'acolher', texto: "Não precisa arriscar a vida por mim.", peso: 3, reage: "\"Preciso.\" Disse sem pensar. Depois pensou, e ficou com cara de quem falou demais. Saiu para a ronda mais cedo." },
          { tom: 'brincar', texto: "Então você bebe o meu vinho.", peso: 3, reage: "\"Só um gole.\" Ele quase sorriu. \"O seu vinho é melhor que o da guarda. É um risco que eu aceito.\"" },
          { tom: 'direto', texto: "Quem mandou provar o meu vinho?", peso: 1, reage: "\"Ninguém. Por isso é preciso.\" Ele bateu os calcanhares e foi. Você ainda não sabe se aquilo foi uma resposta." },
        ],
      },
      {
        id: 'gaspar:3', cena: "Gaspar entra e, pela primeira vez, senta de costas para a porta.",
        abre: "Majestade. Não conto as saídas quando estou com o senhor. Percebi ontem. É perigoso. Acho que é a coisa mais perigosa que já fiz.",
        respostas: [
          { tom: 'acolher', texto: "Eu vejo as saídas por nós dois.", peso: 4, reage: "Ele fechou os olhos um instante, coisa que um capitão da guarda nunca faz em serviço. \"Está bem.\" E ficou assim, de costas para a porta, a tarde inteira." },
          { tom: 'direto', texto: "Então pare de contar. Eu fico.", peso: 3, reage: "\"O senhor fica.\" Ele repetiu como quem confere uma ordem difícil. Depois sorriu, e não pareceu doer nada." },
          { tom: 'brincar', texto: "Quer que eu conte por você? São duas.", peso: 3, reage: "\"Três.\" Ele apontou a janela. \"Mas obrigado.\" E sorriu sem parecer que doía." },
        ],
      },
    ],
    casados: [
      {
        id: 'gaspar:c1', cena: "Gaspar aponta para um sino pendurado na cabeceira da cama.",
        abre: "Instalei um sino. Se alguém entrar à noite, ele toca. Tocou ontem quatro vezes. Era o senhor indo à cozinha.",
        respostas: [
          { tom: 'brincar', texto: "Era fome. A guarda não guarda pão?", peso: 3, reage: "\"A guarda agora guarda pão.\" Na noite seguinte, havia um pão na mesa de cabeceira e o sino estava mudo." },
          { tom: 'acolher', texto: "Tira o sino. Você está aqui.", peso: 3, reage: "Ele tirou o sino. Dormiu de costas para a porta. Acordou duas vezes de susto, e na terceira noite, nenhuma." },
          { tom: 'direto', texto: "Deixa o sino. Eu aprendo a andar baixo.", peso: 1, reage: "Você não aprendeu. O sino tocou toda noite por um mês. Ele nunca reclamou, e sempre acordou." },
        ],
      },
      {
        id: 'gaspar:c2', cena: "Gaspar está sem armadura, parado no meio do quarto, sem saber o que fazer.",
        abre: "Majestade. Pela primeira vez em vinte anos tirei uma folga. Não sei o que se faz numa folga.",
        respostas: [
          { tom: 'acolher', texto: "Passa comigo. Sem armadura, sem ronda.", peso: 4, reage: "Passaram o dia no jardim. Ele não olhou nenhuma saída. Dormiu na grama no meio da tarde, e você ficou de guarda." },
          { tom: 'brincar', texto: "Numa folga se contam nuvens.", peso: 3, reage: "Ele contou. Disse que eram quarenta e duas. Você disse quarenta. Ele recontou, sério. Vocês discutiram por nuvem uma hora inteira." },
          { tom: 'direto', texto: "Folga é longe da guarda. Vai à feira.", peso: 1, reage: "Ele foi à feira. Voltou com um bolo e com a lista de todas as saídas da feira." },
        ],
      },
    ],
  },
};

export const RUA: Record<LugarRua, GenteDaRua> = {
  taverna: {
    nome: "Dona Fausta", short: "a taverneira", papel: "Dona da taverna do porto", face: 'campones', female: true, age: 52, grupo: 'povo:valtheris', 
    mania: "Serve antes de perguntar e cobra antes de servir. Limpa o balcão com um pano mais sujo que o balcão.",
    bordao: "Aqui ninguém é rei. Só freguês.",
    cenas: [
      {
        id: 'taverna:1', cena: "A taverneira bate um caneco na sua frente antes de você pedir.",
        abre: "Novo por aqui? Tem cara de quem trabalha no castelo. Lá em cima o rei come faisão, e aqui a gente come o que sobra do peixe. Bebe ou vai só olhar?",
        respostas: [
          { tom: 'brincar', texto: "Bebo. Faisão é superestimado.", peso: 2, reage: "\"Superestimado!\" Ela repetiu para o balcão inteiro, e riram. Serviu dose dupla, e cobrou dupla." },
          { tom: 'acolher', texto: "O que a senhora pediria ao rei?", peso: 3, reage: "Ela pensou de verdade. \"Que o peixe não pagasse pedágio duas vezes.\" Depois riu: \"E que {ele} viesse beber aqui um dia, para ver.\" Você bebeu sem responder." },
          { tom: 'provocar', texto: "Eu acho que o rei é boa gente.", peso: -1, reage: "\"Boa gente!\" Ela bateu o pano no balcão. \"Todo rei é boa gente para quem mora no castelo.\" Serviu sua cerveja com mais espuma que cerveja." },
        ],
      },
      {
        id: 'taverna:2', cena: "Dona Fausta reconhece você de longe e aponta o banco de sempre com o pano.",
        abre: "Você de novo. Lembro de cara, não de nome. Sabe o que dizem do rei novo? Que foi criado lá embaixo, com a criadagem. Eu digo: por isso não sabe o que é fome de verdade. Esqueceu.",
        respostas: [
          { tom: 'acolher', texto: "Talvez não tenha esquecido. Só está ocupado.", peso: 2, reage: "\"Ocupado.\" Ela serviu sem cobrar, pela primeira vez. \"Se conhecer {ele}, diga que a Fausta espera. Com peixe bom.\"" },
          { tom: 'provocar', texto: "E se fosse eu o rei?", peso: 2, reage: "Ela olhou você de cima a baixo e riu tanto que precisou sentar. \"Você? Com essa roupa?\" A taverna riu junto. Ninguém desconfiou de nada." },
          { tom: 'brincar', texto: "A cozinha dele é ótima. Só não achou a sua.", peso: 2, reage: "\"Então que procure aqui.\" Ela empurrou um prato de peixe. \"Prova. Isso é comida de rei. De rei de verdade.\"" },
        ],
      },
      {
        id: 'taverna:3', cena: "Dona Fausta se debruça no balcão e baixa a voz, o que nela ainda é alto.",
        abre: "Dizem que o rei novo anda pela cidade à noite, disfarçado. Bobagem, né? Rei não sai do castelo. Você tem cara de quem sabe das coisas lá de cima.",
        respostas: [
          { tom: 'brincar', texto: "Bobagem. Rei não aguenta a cerveja daqui.", peso: 3, reage: "\"Não aguenta mesmo.\" Ela riu e serviu outra. \"Você aguenta. Por isso é freguês e não rei.\"" },
          { tom: 'acolher', texto: "E se fosse verdade? O que faria?", peso: 3, reage: "\"Servia a melhor cerveja e cobrava o dobro.\" Ela pensou. \"Depois contava do pedágio do peixe. Com calma. Rei disfarçado tem tempo.\" Ela não sabia o quanto acertava." },
          { tom: 'direto', texto: "Não é bobagem. {Ele} anda.", peso: 1, reage: "\"Anda?\" Meia taverna virou para você. Você riu e pediu outra rodada. Passou. Mas foi por pouco." },
        ],
      },
    ],
  },
  quartel: {
    nome: "Sargento Brum", short: "o sargento", papel: "Cozinheiro da cantina do quartel", face: 'soldado', female: false, age: 58, grupo: 'exercito', 
    mania: "Prova toda panela com o mesmo dedo e fala da coroa com a boca cheia.",
    bordao: "No meu tempo, rei passava fome junto.",
    cenas: [
      {
        id: 'quartel:1', cena: "Um sargento barrigudo enche a sua tigela sem perguntar se você quer.",
        abre: "Recruta novo? Senta. Sopa de feijão, a mesma desde Teodoro. Dizem que o rei novo não sabe segurar uma espada. Eu digo: sabe segurar o soldo, pelo menos?",
        respostas: [
          { tom: 'acolher', texto: "O soldo está atrasado?", peso: 2, reage: "\"Atrasado não. Atrasadíssimo.\" Ele contou nos dedos sujos de feijão. Depois serviu mais sopa, porque quem pergunta do soldo é gente boa." },
          { tom: 'brincar', texto: "Espada eu não sei. Colher, sei.", peso: 3, reage: "Ele riu de boca cheia e espirrou feijão na mesa. \"Esse é dos meus!\" Serviu a sua com um pedaço de toucinho, que ali vale medalha." },
          { tom: 'provocar', texto: "O rei deve saber mais que um sargento.", peso: -2, reage: "A cantina ficou em silêncio. Brum limpou a colher na camisa, devagar. \"Recruta. Come a sopa e fica quieto.\" Você comeu. Ficou quieto." },
        ],
      },
      {
        id: 'quartel:2', cena: "O Sargento Brum acena com a concha quando você entra.",
        abre: "Você de novo! Gostei da sua cara. Escuta: dizem que o rei vem inspecionar a tropa. Vou dizer na cara dele que essa sopa é uma vergonha. Você acha que ele aguenta?",
        respostas: [
          { tom: 'acolher', texto: "Aguenta. E acho que vai concordar.", peso: 3, reage: "\"Vai concordar.\" Brum riu. \"Rei não concorda com sargento.\" Mas ficou pensativo, mexendo a sopa." },
          { tom: 'brincar', texto: "Diga de boca cheia, para ele ver o feijão.", peso: 3, reage: "\"Boa ideia!\" Ensaiou ali mesmo, com feijão. A cantina aplaudiu. Você aplaudiu também, e anotou na cabeça: trocar o feijão." },
          { tom: 'direto', texto: "Diga também que o soldo atrasa.", peso: 2, reage: "\"Isso eu digo primeiro.\" Ele bateu a colher na mesa. \"Você é bom de estratégia, recruta. Devia ser cabo.\"" },
        ],
      },
      {
        id: 'quartel:3', cena: "O Sargento Brum senta na sua frente, apoia os cotovelos e estreita os olhos.",
        abre: "Recruta, apostei com o cabo que você é espião de alguém. O cabo diz que é do rival. Eu digo que é do castelo. De quem você é?",
        respostas: [
          { tom: 'brincar', texto: "Sou espião da sopa.", peso: 3, reage: "\"Espião da sopa!\" Brum riu até tossir. \"Ganhou a aposta para mim, recruta. Ninguém do rival tem tanto apetite.\"" },
          { tom: 'acolher', texto: "Do castelo. Lá em cima ouvem vocês.", peso: 2, reage: "Ele ficou sério. \"Então diga lá em cima: soldado não quer muito. Soldo em dia e sopa com carne.\" Bateu no seu ombro. \"E diga que foi o Brum que falou.\"" },
          { tom: 'direto', texto: "Desconversar e mudar de assunto.", acao: true, peso: 2, reage: "Você falou da sopa, do frio, da guarda nova. Quando viu, Brum estava contando da guerra de 1409 e esqueceu a aposta.", teste: { skill: 'lingua', dc: 9, pesoFalha: -1, falha: "Você desconversou mal. Brum estreitou os olhos. \"Espião ruim, então.\" Mas serviu a sopa, porque espião ruim também come." } },
        ],
      },
    ],
  },
  cozinhas: {
    nome: "Joca", short: "o Joca", papel: "Ajudante novo da cozinha do palácio", face: 'campones', female: false, age: 17, grupo: 'povo:valtheris', lembra: 'brasia', 
    mania: "Assobia desafinado e conta fofoca da corte achando que você é {novato}. Sempre começa com \"isso não saiu de mim\".",
    bordao: "Isso não saiu de mim, hein.",
    cenas: [
      {
        id: 'cozinhas:1', cena: "Um ajudante magrelo empurra um balde de batatas para você.",
        abre: "Ô, {novato}. Descasca essas que eu te conto uma. Isso não saiu de mim, hein: a Dama Vaelmont mandou devolver a sopa três vezes esta semana. A Tia Brásia jurou vingança. Vingança com alho.",
        respostas: [
          { tom: 'brincar', texto: "Alho é a arma mais perigosa do castelo.", peso: 3, reage: "\"Né?\" Joca assobiou, desafinado, admirado. \"Você entende das coisas, {novato}.\" Passou mais batata, como prêmio." },
          { tom: 'acolher', texto: "A Tia Brásia está bem?", peso: 2, reage: "\"A Tia? É de ferro.\" Ele baixou a voz. \"Mas fica triste quando o rei não desce. Diz que {ele} esqueceu a cozinha.\" Você descascou a batata mais devagar." },
          { tom: 'direto', texto: "E o que mais a Dama anda fazendo?", peso: 2, reage: "Ele contou: a Dama recebe cartas de Rhovan às terças. Ou às quintas. Ou foi um sonho. Joca não é a melhor fonte, mas é a mais animada." },
        ],
      },
      {
        id: 'cozinhas:2', cena: "Joca observa você descascar, de boca aberta.",
        abre: "Novato, você descasca melhor que eu. Onde aprendeu? Isso não saiu de mim, mas o rei novo também era daqui de baixo. Dizem que descascava rápido assim.",
        respostas: [
          { tom: 'brincar', texto: "Deve ser a água do castelo.", peso: 2, reage: "\"Deve.\" Joca bebeu um copo d’água, desconfiado. Depois outro. \"Continuo devagar. A água é fraca.\"" },
          { tom: 'acolher', texto: "Aprendi com uma mulher que é como mãe.", peso: 3, reage: "Joca parou de assobiar. \"Que bonito.\" Depois, mais baixo: \"Eu também tenho uma assim. Grita comigo o dia inteiro.\" Era a Tia Brásia." },
          { tom: 'provocar', texto: "E se eu for o rei novo?", peso: 1, reage: "Joca riu tanto que deixou cair a panela. \"{O rei}? Descascando batata comigo?\" Do outro lado da cozinha, a Tia Brásia não riu. Ficou olhando você." },
        ],
      },
      {
        id: 'cozinhas:3', cena: "Joca para de assobiar e fala sério, o que nele dura pouco.",
        abre: "Novato, uma pergunta. Eu queria ser cozinheiro do rei um dia. Não ajudante: cozinheiro. Alguém como eu chega lá?",
        respostas: [
          { tom: 'acolher', texto: "Chega. Começa pelo caldo da Tia.", peso: 4, reage: "Os olhos dele brilharam. \"O caldo! Ela nunca ensina!\" Você sabe que ela vai ensinar. Um dia. Quando ele parar de assobiar desafinado." },
          { tom: 'direto', texto: "Chega, se parar de contar fofoca.", peso: 2, reage: "\"Parar de contar fofoca?\" Ele pensou seriamente. \"Isso não vai sair de mim\", disse, e riu da própria piada." },
          { tom: 'brincar', texto: "Rei não come batata mal descascada.", peso: 2, reage: "\"Então eu treino!\" Descascou dez batatas com uma concentração assustadora. Uma ficou perfeita. Ele guardou a casca." },
        ],
      },
    ],
  },
};
