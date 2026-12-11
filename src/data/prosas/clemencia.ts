// Prosas da Madre Clemência de Vey, voz da Ordem da Fé (PROPOSTA, 11/12/2026). Mania: reza baixinho no meio das frases e
// conta nos dedos os pecados dos outros, nunca os dela. Bordão: "Que a Ordem nos perdoe. A mim, principalmente."
// Cria cabras de corrida no mosteiro; a Brava é a dela. Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const CLEMENCIA: Prosa[] = [
  {
    id: 'prosa:clemencia:sermao', quem: 'clemencia', gatilho: 'sempre', cena: 'Madre Clemência folheia um caderno cheio de riscos e setas.',
    abre: 'Estou escrevendo o sermão de domingo, Majestade. É sobre {a gula|a preguiça|a inveja}. Tenho {sete|cinco|nove} exemplos da corte. Todos verdadeiros. Vou dizer os nomes? Que a Ordem nos perdoe. Estou tentada.',
    respostas: [
      { tom: 'brincar', texto: 'Diga só as iniciais. Todo mundo vai adivinhar.', peso: 3, reage: 'Ela riu, um riso curto e santo. "Iniciais." Anotou. "O senhor tem talento para o pecado, Majestade. Rezo por isso também."' },
      { tom: 'direto', texto: 'Sem nomes. A Ordem não precisa de inimigos.', peso: 2, reage: '"Sem nomes." Ela riscou uma página inteira com tristeza. "Que sermão mais sem graça vai ser."' },
      { tom: 'provocar', texto: 'E algum exemplo é seu, Madre?', peso: 1, reage: 'Ela contou nos dedos e parou no terceiro. "Não estamos falando dos meus, Majestade." Fechou o caderno. Corou um pouco.' },
    ],
  },
  {
    id: 'prosa:clemencia:brava-corrida', quem: 'clemencia', gatilho: 'sempre', cena: 'Madre Clemência tem lama na barra do hábito e um brilho nos olhos.',
    abre: 'A Brava ganhou {de novo|por meio corpo|de uma cabra de Merovan}, Majestade. (baixinho) Por graça divina. E por eu ter dado aveia extra. (normal) Mas mais por graça divina.',
    respostas: [
      { tom: 'brincar', texto: 'Graça divina com aveia extra. Funciona sempre.', peso: 3, reage: '"Sempre." Ela piscou, coisa que madre não faz. "Não conte ao bispo. Ele tem uma cabra também. Perdedora."' },
      { tom: 'acolher', texto: 'Quero ver a Brava correr um dia.', peso: 4, reage: '"O senhor iria?" Ela juntou as mãos. "Em Esteren, no dia de São Ivo. Vou reservar o melhor lugar. Atrás da cerca, onde respinga lama."' },
      { tom: 'direto', texto: 'Madre pode ter cabra de corrida?', peso: 0, reage: '"Pode ter cabra." Ela pensou. "A corrida é que é da cabra, não minha. Eu só torço. Em silêncio. Bem alto."' },
    ],
  },
  {
    id: 'prosa:clemencia:sino', quem: 'clemencia', gatilho: 'sempre', cena: 'Madre Clemência entra com as mãos tapando os ouvidos.',
    abre: 'O sineiro novo toca o sino {fora de hora|com raiva|como quem bate em tapete}, Majestade. Hoje acordou a cidade inteira às três da madrugada. Disse que foi o espírito santo. Foi o vinho.',
    respostas: [
      { tom: 'direto', texto: 'Troque o sineiro.', peso: 1, reage: '"Trocar?" Ela tirou as mãos dos ouvidos. "Ele tem sete filhos, Majestade. Que a Ordem nos perdoe. Vou só esconder o vinho."' },
      { tom: 'brincar', texto: 'O espírito santo tem horário estranho.', peso: 2, reage: '"Tem." Ela sorriu de lado. "Mas nunca bebe. É assim que se sabe que não era ele."' },
      { tom: 'acolher', texto: 'Ele precisa de ajuda, Madre. Não de bronca.', peso: 3, reage: 'Ela contou nos dedos algum pecado e parou. "O senhor tem razão." Uma pausa. "Detesto quando o senhor tem razão antes de mim."' },
    ],
  },
  {
    id: 'prosa:clemencia:milagre', quem: 'clemencia', gatilho: 'sempre', cena: 'Madre Clemência tem uma carta de Esteren e uma sobrancelha levantada.',
    abre: 'Um aldeão diz que viu o rosto de São Ivo {numa batata|na mancha de uma parede|numa nuvem}, Majestade. Já tem fila para rezar. A Ordem quer que eu diga se é milagre. Eu acho que é uma batata.',
    respostas: [
      { tom: 'brincar', texto: 'Diga que é milagre, mas cobre entrada.', peso: -1, reage: '"Majestade!" Ela fez o sinal da Ordem. Depois, muito baixo: "Já cobram. O aldeão vende pão na fila." Ela não estava contente.' },
      { tom: 'direto', texto: 'Diga a verdade: é uma batata.', peso: 2, reage: '"A verdade." Ela suspirou. "Vão me odiar em Esteren." Guardou a carta. "Que a Ordem nos perdoe. É uma batata."' },
      { tom: 'acolher', texto: 'Se dá esperança ao povo, deixe a batata em paz.', peso: 3, reage: 'Ela pensou muito, contando nos dedos. "A batata fica. Mas eu não abençoo." Ficou claro que ela estava aliviada.' },
    ],
  },
  {
    id: 'prosa:clemencia:jejum', quem: 'clemencia', gatilho: 'sempre', cena: 'Madre Clemência está pálida, e a barriga dela ronca alto. Ela finge que não.',
    abre: 'É dia de jejum, Majestade. Três dias. A Tia Brásia está fazendo {torta de carne|pão de mel|assado de porco} lá embaixo, e o cheiro sobe pela escada. Acho que é de propósito. Que a Ordem a perdoe. A ela, principalmente.',
    respostas: [
      { tom: 'brincar', texto: 'Eu como a sua parte, Madre. Por caridade.', peso: 2, reage: '"Que generoso." Ela apertou os lábios. "Rezo para que tenha dor de barriga, Majestade. Com todo o carinho."' },
      { tom: 'acolher', texto: 'Peço à Brásia para cozinhar outra coisa.', peso: 3, reage: '"Não!" Ela segurou a sua manga. Depois soltou, envergonhada. "O cheiro é a provação. Sem ele, que mérito tem o jejum?"' },
      { tom: 'provocar', texto: 'Três dias de jejum é vaidade, Madre.', peso: 1, reage: 'Ela contou nos dedos. Parou no quarto. "Talvez seja." Uma pausa sofrida. "Dois dias, então. E meio."' },
    ],
  },
  {
    id: 'prosa:clemencia:primavera', quem: 'clemencia', gatilho: 'primavera', cena: 'Madre Clemência tem um cabritinho no colo, embrulhado como um bebê.',
    abre: 'Filho da Brava, Majestade. Nasceu esta semana. Já corre de lado, que é sinal de campeão. Os irmãos querem chamar de {Frei Pulo|Abençoado|Ligeiro}. Eu queria que o senhor escolhesse o nome.',
    respostas: [
      { tom: 'acolher', texto: 'Teodoro. Ele ia gostar.', peso: 4, reage: 'Ela ficou com os olhos molhados. "Teodoro." O cabrito espirrou. "Ele aceitou, Majestade. Que a Ordem nos perdoe: vai ser o primeiro rei cabra."' },
      { tom: 'brincar', texto: 'Madre Clemência Segunda.', peso: 2, reage: '"Majestade!" Ela fingiu escândalo. Mas na semana seguinte o cabrito tinha uma fitinha com "C. II" bordado.' },
      { tom: 'direto', texto: 'Frei Pulo. Já tem cara.', peso: 2, reage: '"Tem mesmo." Ela levantou o cabrito para você ver. Ele lambeu o seu nariz. "Frei Pulo abençoou o senhor. Que a Ordem aceite."' },
    ],
  },
  {
    id: 'prosa:clemencia:inverno', quem: 'clemencia', gatilho: 'inverno', cena: 'Madre Clemência conta nos dedos, mas hoje conta gente, não pecados.',
    abre: 'O mosteiro abriu as portas para quem dorme na rua, Majestade. {Trinta e dois|Quarenta|Vinte e oito} esta noite. Os irmãos reclamam do cheiro. Eu disse que o cheiro de frio é pior. Que a Ordem nos perdoe.',
    respostas: [
      { tom: 'acolher', texto: 'Mando cobertores do castelo hoje.', peso: 4, reage: '"Hoje?" Ela juntou as mãos. Naquela noite, três carroças subiram ao mosteiro. Ela rezou pelo senhor sem contar nos dedos nenhum pecado.' },
      { tom: 'direto', texto: 'Quantos cabem, no máximo?', peso: 3, reage: '"Sessenta, se os irmãos dormirem de lado." Ela respondeu sem hesitar. Já tinha feito a conta, e já tinha posto os irmãos de lado.' },
      { tom: 'brincar', texto: 'Põe os irmãos que reclamam para dormir na rua.', peso: 2, reage: '"Que ideia." Ela fingiu horror. Depois sorriu. "Uma noite. Para aprenderem. Que a Ordem me perdoe pela ideia, e o senhor por ter dito."' },
    ],
  },
  {
    id: 'prosa:clemencia:cargo', quem: 'clemencia', gatilho: 'cargo', cena: 'Madre Clemência fecha a porta e fala mais baixo que o costume.',
    abre: 'Como {cargo}, eu ouço confissões da corte, Majestade. Não posso contar nenhuma. Mas posso dizer que hoje eu rezei {seis|oito|onze} vezes pela alma de um conselheiro. Não pergunte qual.',
    respostas: [
      { tom: 'direto', texto: 'Não pergunto. Mas devo me preocupar?', peso: 2, reage: 'Ela contou nos dedos e parou. "Com a alma dele, sim. Com o reino, ainda não." Fez o sinal da Ordem. "Ainda."' },
      { tom: 'acolher', texto: 'Deve ser pesado ouvir tudo e não poder dizer.', peso: 3, reage: '"É." Ela sentou, coisa rara. "Por isso eu falo tanto do resto, Majestade. O que eu não posso dizer pesa menos se o resto sai."' },
      { tom: 'brincar', texto: 'Onze vezes? Ele deve ter feito coisa feia.', peso: 1, reage: '"Ou é muito devoto." Ela piscou. "Não posso dizer qual dos dois. Que a Ordem nos perdoe."' },
    ],
  },
  {
    id: 'prosa:clemencia:guerra', quem: 'clemencia', gatilho: 'guerra', cena: 'Madre Clemência tem as mãos sujas de sangue seco. Não é dela.',
    abre: 'Vim do hospital da Ordem, Majestade. Chegaram feridos da fronteira com {rival}. Um rapaz perguntou se vai para o céu. Eu disse que sim. Não sei se menti. Que a Ordem me perdoe. A mim, principalmente.',
    respostas: [
      { tom: 'acolher', texto: 'Ir com ela ao hospital, agora.', acao: true, peso: 5, reage: 'Você foi. Segurou baldes, rasgou panos, ouviu nomes. O rapaz ainda estava vivo. Ele não sabia quem você era. A Madre não contou a ele.' },
      { tom: 'direto', texto: 'Do que o hospital precisa?', peso: 3, reage: 'Ela disse uma lista sem pausa: panos, vinho para lavar ferida, mãos. "Mãos, sobretudo, Majestade. Os irmãos desmaiam."' },
      { tom: 'provocar', texto: 'A Ordem abençoou essa guerra, Madre?', peso: 0, reage: '"A Ordem não abençoa guerras." Ela lavou as mãos na bacia, devagar. "Abençoa quem volta delas. E quem não volta. É o que sobra para abençoar."' },
    ],
  },
  {
    id: 'prosa:clemencia:filho', quem: 'clemencia', gatilho: 'filho', cena: 'Madre Clemência olha {filho} dormir, contando nos dedos sem perceber.',
    abre: 'Estou contando as virtudes, Majestade, não os pecados. Já tem duas: dorme bem e não chora na missa. O senhor tinha zero nessa idade, imagino. Que a Ordem me perdoe pela suposição.',
    respostas: [
      { tom: 'brincar', texto: 'Eu chorava na missa, sim. Era muito longa.', peso: 3, reage: '"Era longa." Ela concordou com gravidade. "Eu as faço curtas agora. Por causa do senhor. Pela criança, também."' },
      { tom: 'acolher', texto: 'Reze por {filho} toda manhã, Madre.', peso: 3, reage: '"Já rezo." Ela fez o sinal da Ordem sobre o berço. "Depois do senhor e antes do reino. A ordem certa."' },
      { tom: 'direto', texto: 'Qual virtude a senhora quer ensinar primeiro?', peso: 2, reage: '"Paciência." Ela não hesitou. "Os reis sempre aprendem tarde demais. Vamos começar cedo com esta."' },
    ],
  },
  {
    id: 'prosa:clemencia:grato', quem: 'clemencia', gatilho: 'grato', cena: 'Madre Clemência entrega uma vela pequena, de cera clara.',
    abre: 'Acendi uma igual na capela, Majestade. Por causa daquilo: {lembra}. A Ordem agradece. Eu agradeço. Esta é para o senhor acender quando duvidar de si mesmo.',
    respostas: [
      { tom: 'acolher', texto: 'Vou guardar para a noite mais difícil.', peso: 4, reage: '"Ela vai vir." A Madre segurou a sua mão um instante. "E a vela vai estar lá. Eu também."' },
      { tom: 'brincar', texto: 'Só uma? Eu duvido de mim toda noite.', peso: 2, reage: '"Então mando uma caixa." Ela sorriu. "Que a Ordem nos perdoe pelo gasto de cera."' },
      { tom: 'direto', texto: 'A Ordem vai lembrar disso na hora certa?', peso: 1, reage: '"A Ordem lembra de tudo, Majestade." Ela recolheu a mão. "Eu lembro mais."' },
    ],
  },
  {
    id: 'prosa:clemencia:magoado', quem: 'clemencia', gatilho: 'magoado', cena: 'Madre Clemência conta nos dedos. Hoje, os pecados são seus.',
    abre: 'Eu rezei pelo senhor, Majestade. Por causa disto: {lembra}. Rezei para entender. Ainda não entendi. A Ordem me pede para perdoar. Eu estou tentando. Devagar.',
    respostas: [
      { tom: 'acolher', texto: 'Posso ajudar a senhora a entender?', peso: 3, reage: 'Ela ouviu tudo sem contar nos dedos. No fim, fez o sinal da Ordem. "Entendi metade. A outra metade eu rezo."' },
      { tom: 'direto', texto: 'Não preciso de perdão para governar, Madre.', peso: -2, reage: '"Não precisa." Ela se levantou. "Mas vai precisar um dia. Todos precisam. Até eu, principalmente."' },
      { tom: 'brincar', texto: 'Conte nos dedos. Quantos pecados eu tenho?', peso: -1, reage: 'Ela contou. Passou dos dez. Parou. "Faltam dedos, Majestade." Não sorriu.' },
    ],
  },
  {
    id: 'prosa:clemencia:viagem', quem: 'clemencia', gatilho: 'viagem', cena: 'Madre Clemência espera você na porta da capela.',
    abre: 'O senhor voltou de {viagem}. Rezei pela estrada. As estradas desse reino precisam de reza, Majestade, porque de conserto não recebem nada. Conte: as igrejas de lá estão de pé?',
    respostas: [
      { tom: 'direto', texto: 'Metade. A outra metade é só parede.', peso: 3, reage: 'Ela contou nos dedos, sombria. "Então metade do povo reza ao vento." Anotou. "Vou mandar dois irmãos. Com pedreiros, que reza não segura telhado."' },
      { tom: 'brincar', texto: 'Estão. E todas cobram para entrar.', peso: 0, reage: '"Majestade." Ela fez o sinal da Ordem com força. "Isso eu vou investigar." E vai mesmo.' },
      { tom: 'acolher', texto: 'O povo de lá pediu que a senhora fosse visitar.', peso: 3, reage: '"Pediu?" Ela juntou as mãos, emocionada. "Então eu vou. Com a Brava. Ela precisa de estrada para treinar."' },
    ],
  },
  {
    id: 'prosa:clemencia:fartura', quem: 'clemencia', gatilho: 'fartura', cena: 'Madre Clemência tem um ar culpado e um pedaço de bolo na mão.',
    abre: 'O celeiro está cheio e a corte está comendo demais, Majestade. Pecado da gula. Eu vim pregar contra ela. (olha o bolo) Isto é para dar o exemplo do que não se faz.',
    respostas: [
      { tom: 'brincar', texto: 'Então me dê o bolo, antes que a senhora peque.', peso: 3, reage: 'Ela hesitou. Partiu o bolo ao meio. "Metade do pecado para cada um. Que a Ordem nos perdoe. A mim, principalmente." Comeu a metade dela muito rápido.' },
      { tom: 'direto', texto: 'O que sobra devia ir para quem não tem.', peso: 3, reage: '"Era isso que eu ia dizer." Ela largou o bolo, envergonhada. "O senhor disse antes. Melhor. Mais pecado meu."' },
      { tom: 'acolher', texto: 'Um ano bom merece um bolo, Madre.', peso: 2, reage: '"Um bolo." Ela concordou, aliviada. "Um. Não sete, como a Casa Dorn."' },
    ],
  },
];
