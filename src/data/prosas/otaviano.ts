// Prosas do Otaviano Lume, o tesoureiro (PROPOSTA, 11/12/2026). Mania: conta moedas de cobre na palma e perde a conta
// quando fica nervoso. Bordão: "As contas não perdoam ninguém, Majestade." Ver src/data/prosas.ts.
import type { Prosa } from '../prosas';

export const OTAVIANO: Prosa[] = [
  {
    id: 'prosa:otaviano:velas', quem: 'otaviano', gatilho: 'sempre', cena: 'Otaviano entra com um toco de vela na mão, {já quase no fim|torto de tanto ser reaproveitado}.',
    abre: 'O castelo gasta {trezentas|duzentas e oitenta|trezentas e doze} velas por mês, Majestade. Eu contei. Metade fica acesa em sala vazia. Eu passo apagando à noite. Os criados acham que é um fantasma.',
    respostas: [
      { tom: 'brincar', texto: 'Então o fantasma do castelo é você.', peso: 2, reage: 'Ele ficou vermelho. "Um fantasma econômico, Majestade." Na saída, apagou a vela do corredor com dois dedos, sem se queimar.' },
      { tom: 'direto', texto: 'Quanto a gente economiza se apagar tudo?', peso: 2, reage: '"{Quarenta|Trinta e oito} coroas por mês." Ele respondeu antes de você terminar. "Não muda o reino. Mas muda o meu sono."' },
      { tom: 'acolher', texto: 'Vá dormir, Otaviano. As velas aguentam.', peso: 1, reage: '"As velas aguentam, Majestade. O cofre é que não." Mas ele bocejou, e foi a primeira vez que você o viu bocejar.' },
    ],
  },
  {
    id: 'prosa:otaviano:sobrinho', quem: 'otaviano', gatilho: 'sempre', cena: 'Otaviano está com uma carta na mão e conta as moedas da outra, sem parar.',
    abre: 'Meu sobrinho {Cássio|Lúcio|Fábio} quer ser poeta, Majestade. Poeta. Pediu dinheiro para comprar papel. Eu disse que papel de conta serve. Ele disse que poema não cabe em coluna.',
    respostas: [
      { tom: 'brincar', texto: 'Ele tem razão. Poema não cabe em coluna.', peso: 1, reage: '"Tudo cabe em coluna, Majestade." Ele perdeu a conta das moedas. "Bom. Quase tudo."' },
      { tom: 'acolher', texto: 'Compre o papel. Eu pago.', peso: 3, reage: 'Ele olhou para você como quem confere uma soma estranha. "O senhor pagaria por um poema?" Guardou a carta no peito. "Ele vai ficar insuportável."' },
      { tom: 'direto', texto: 'Mande o rapaz trabalhar no tesouro um mês.', peso: 2, reage: '"Eu tentei. Ele escreveu um soneto sobre os juros da Liga." Uma pausa. "Era bom, Majestade. Eu chorei. Não conte a ninguém."' },
    ],
  },
  {
    id: 'prosa:otaviano:sonho', quem: 'otaviano', gatilho: 'sempre', cena: 'Otaviano tem olheiras fundas e o livro de contas aberto de cabeça para baixo.',
    abre: 'Sonhei de novo com o cofre, Majestade. {Eu abria e saíam pombos.|Eu abria e estava cheio de areia.|Eu abria e Teodoro estava lá dentro, contando moedas.} Acordei e fui conferir. Estava tudo certo. Conferi duas vezes.',
    respostas: [
      { tom: 'acolher', texto: 'Você carrega o cofre até dormindo.', peso: 3, reage: '"Alguém tem que carregar." Ele virou o livro do lado certo, devagar. "Mas é bom alguém notar."' },
      { tom: 'brincar', texto: 'E os pombos pagavam juros?', peso: 2, reage: 'Ele riu sem querer, um riso curto e seco. "Pagavam em penas, Majestade. Moeda fraca."' },
      { tom: 'direto', texto: 'Quando você tirou um dia de folga?', peso: 1, reage: 'Ele pensou muito. "Em {1409|1411}. Choveu." Ficou claro que ele não pretende repetir.' },
    ],
  },
  {
    id: 'prosa:otaviano:ladrao', quem: 'otaviano', gatilho: 'sempre', cena: 'Otaviano fecha a porta com cuidado e só então fala.',
    abre: 'Sumiram {três|duas|quatro} coroas do tesouro, Majestade. Três. Eu sei que é pouco. Mas sumir é sumir. Ou alguém pegou, ou eu errei a conta. E eu não erro a conta.',
    respostas: [
      { tom: 'direto', texto: 'Quem teve a chave esta semana?', peso: 2, reage: 'Ele disse dois nomes. Depois um terceiro, mais baixo: o dele mesmo. "Por justiça, Majestade. Eu também tenho a chave."' },
      { tom: 'brincar', texto: 'Foi o fantasma que apaga as velas.', peso: 1, reage: '"O fantasma sou eu, Majestade." Ele parou. "Ah. Entendi. Muito engraçado." Não achou engraçado.' },
      { tom: 'acolher', texto: 'Você erra, Otaviano. Todo mundo erra.', peso: -1, reage: '"Não com dinheiro." Ele saiu ofendido. No dia seguinte, mandou um bilhete: achou as coroas presas no fundo da gaveta. Pediu perdão em três linhas.' },
    ],
  },
  {
    id: 'prosa:otaviano:teodoro', quem: 'otaviano', gatilho: 'sempre', cena: 'Otaviano está diante do retrato de Teodoro, com o chapéu na mão.',
    abre: 'Teodoro nunca soube quanto custava um pão, Majestade. Perguntei uma vez. Ele disse "uma moeda". Era um quarto de moeda. O senhor sabe quanto custa um pão?',
    respostas: [
      { tom: 'direto', texto: 'Um quarto de moeda. Dois, no inverno.', peso: 4, reage: 'Ele fechou os olhos como quem ouve música. "Dois no inverno." Repetiu. "Finalmente alguém na coroa que sabe."' },
      { tom: 'brincar', texto: 'Uma moeda. Torta, claro.', peso: 2, reage: '"Torta vale onze." Ele quase sorriu. "Então o senhor pagaria caro pelo pão. Como Teodoro."' },
      { tom: 'provocar', texto: 'E você, sabe quanto custa uma coroa?', peso: 1, reage: 'Ele ficou um tempo olhando o retrato. "Sei. Custou a ele a vida inteira." E saiu sem contar moedas.' },
    ],
  },
  {
    id: 'prosa:otaviano:inverno', quem: 'otaviano', gatilho: 'inverno', cena: 'Otaviano está de luvas sem dedos, para continuar contando moedas no frio.',
    abre: 'Lenha subiu {um terço|metade} desde o outono, Majestade. Eu fiz uma tabela: quantas salas aquecer, quantas fechar. A sala do trono fica fria. O senhor pode usar duas capas.',
    respostas: [
      { tom: 'brincar', texto: 'Duas capas e uma Tia Brásia com caldo.', peso: 2, reage: '"A Tia Brásia não entra no orçamento, Majestade. Ela entra onde quer." Mas anotou "caldo" na tabela.' },
      { tom: 'direto', texto: 'Esquente primeiro os quartos dos criados.', peso: 3, reage: 'Ele parou de contar. "Os criados." Riscou a tabela inteira e começou outra. "Teodoro esquentava a biblioteca."' },
      { tom: 'acolher', texto: 'E você, esquenta a sua casa?', peso: 2, reage: '"Uma sala só. A da cozinha." Ele esfregou as luvas. "Desde que ela morreu, uma sala basta."' },
    ],
  },
  {
    id: 'prosa:otaviano:verao', quem: 'otaviano', gatilho: 'verao', cena: 'Otaviano sua na casaca de lã, mas não tira. Nunca tira.',
    abre: 'No verão os impostos chegam em grão, Majestade, e grão não cabe no cofre. Eu fico contando sacas no celeiro, de lanterna. Os ratos me conhecem pelo nome.',
    respostas: [
      { tom: 'brincar', texto: 'E como os ratos chamam você?', peso: 2, reage: '"Inimigo." Ele respondeu sério. Depois riu sozinho, olhando a lanterna. "Eles roubam doze sacas por ano. Eu sei quais."' },
      { tom: 'acolher', texto: 'Tire a casaca, Otaviano. Ninguém vai contar.', peso: 1, reage: 'Ele tirou um botão. Um só. "Teodoro dizia que tesoureiro de manga de camisa assusta o povo." Abotoou de novo.' },
      { tom: 'direto', texto: 'Quanto grão a gente tem guardado de verdade?', peso: 3, reage: 'Ele disse o número de cabeça, e depois a diferença do número do papel. "Os ratos, Majestade. E o capataz."' },
    ],
  },
  {
    id: 'prosa:otaviano:cofre-baixo', quem: 'otaviano', gatilho: 'cofre-baixo', cena: 'Otaviano conta as moedas da palma, perde a conta, começa de novo. Perde de novo.',
    abre: 'O cofre está no fundo, Majestade. Eu raspo com a unha e sinto a madeira. Não durmo. Vou dizer o que eu nunca disse a Teodoro: tenho medo.',
    respostas: [
      { tom: 'acolher', texto: 'Eu também. Vamos ter medo juntos, e fazer a conta.', peso: 4, reage: 'Ele soltou o ar que segurava fazia semanas. Abriram o livro na mesa e foram linha por linha, cortando, até a vela apagar.' },
      { tom: 'direto', texto: 'Diga o que cortar primeiro.', peso: 3, reage: 'Ele já tinha a lista no bolso, dobrada em oito. "Primeiro as festas. Depois as velas. Por último, o soldo. Nunca o soldo."' },
      { tom: 'provocar', texto: 'Medo não paga dívida, Otaviano.', peso: -2, reage: '"Não paga." Ele guardou as moedas. "Mas avisa. E eu avisei." Saiu mais curvado do que entrou.' },
    ],
  },
  {
    id: 'prosa:otaviano:cofre-cheio', quem: 'otaviano', gatilho: 'cofre-cheio', cena: 'Otaviano está tão feliz que conta as moedas devagar, para durar mais.',
    abre: 'O cofre está cheio, Majestade. Cheio. Fui lá três vezes hoje só para olhar. Isso não acontecia desde {1398|1401}. Por favor, não gaste. Ou gaste devagar. Muito devagar.',
    respostas: [
      { tom: 'brincar', texto: 'Vou dar uma festa de cem dias.', peso: -1, reage: 'Ele ficou branco como cera. Você precisou dizer duas vezes que era brincadeira. Na terceira ele acreditou, e se sentou.' },
      { tom: 'acolher', texto: 'O mérito é seu, Otaviano.', peso: 3, reage: '"Meu e do trigo." Mas ele estufou o peito como um pombo. Na saída, deu bom dia a um guarda. Ele nunca dá bom dia.' },
      { tom: 'direto', texto: 'Quanto disso é sobra de verdade, sem as dívidas?', peso: 3, reage: 'O sorriso diminuiu. "Menos." Ele fez a conta em voz alta, honesta. "Mas ainda sobra. Pela primeira vez, sobra."' },
    ],
  },
  {
    id: 'prosa:otaviano:cargo', quem: 'otaviano', gatilho: 'cargo', cena: 'Otaviano traz o selo do cargo pendurado no pescoço e mexe nele o tempo todo.',
    abre: 'Ser {cargo} cansa, Majestade. Todo mundo me olha como se eu escondesse dinheiro na manga. Eu não escondo. Só uma moeda torta, de sorte. Quer ver?',
    respostas: [
      { tom: 'acolher', texto: 'Quero. E ninguém mais vai olhar assim para você.', peso: 3, reage: 'Ele mostrou. Uma moeda com a coroa torta. "É a minha preferida." Guardou de volta, mais leve.' },
      { tom: 'brincar', texto: 'Só uma? Que tesoureiro modesto.', peso: 2, reage: '"Duas", ele confessou. "A outra está no sapato." Você não perguntou por quê. Ele explicou mesmo assim.' },
      { tom: 'direto', texto: 'Se alguém duvidar, mostre os livros.', peso: 2, reage: '"Mostro sempre, Majestade. Ninguém lê." Ele suspirou. "Ler conta é como comer nabo. Todo mundo diz que faz bem."' },
    ],
  },
  {
    id: 'prosa:otaviano:grato', quem: 'otaviano', gatilho: 'grato', cena: 'Otaviano não conta moedas hoje. As mãos estão quietas.',
    abre: 'Eu anotei, Majestade, numa página só minha: {lembra}. Teodoro nunca me deu uma página assim. Queria que o senhor soubesse que está anotado.',
    respostas: [
      { tom: 'acolher', texto: '{Obrigado} por guardar, Otaviano.', peso: 3, reage: 'Ele fez uma reverência mais funda que o costume. Na porta, voltou: "A página tem espaço para mais, Majestade."' },
      { tom: 'brincar', texto: 'Em que coluna? Crédito ou débito?', peso: 2, reage: '"Crédito, Majestade. Sempre crédito." Ele quase riu. "É a única conta do castelo que não me tira o sono."' },
      { tom: 'direto', texto: 'E o que mais tem nessa página?', peso: 1, reage: '"Por enquanto, só isso." Ele hesitou. "E uma conta de padaria que esqueci de passar a limpo."' },
    ],
  },
  {
    id: 'prosa:otaviano:magoado', quem: 'otaviano', gatilho: 'magoado', cena: 'Otaviano conta as moedas e não olha para você.',
    abre: 'Eu sou tesoureiro, Majestade. Eu não esqueço número nem desfeita. {lembra}. Está anotado. Não vou dizer mais nada sobre isso.',
    respostas: [
      { tom: 'acolher', texto: 'Errei com você. Posso consertar?', peso: 3, reage: 'Ele parou de contar. "Pode." Uma pausa longa. "Não hoje. Mas pode." Foi mais do que você esperava.' },
      { tom: 'direto', texto: 'Foi o que achei certo. Faria de novo.', peso: -1, reage: '"Então está anotado duas vezes." Ele fechou o livro com cuidado, como quem fecha uma porta sem bater.' },
      { tom: 'brincar', texto: 'Põe na coluna das moedas tortas.', peso: -2, reage: '"Não tem graça, Majestade." Ele saiu. A moeda torta que ele sempre traz ficou esquecida na mesa. Ou não tão esquecida.' },
    ],
  },
  {
    id: 'prosa:otaviano:comeco', quem: 'otaviano', gatilho: 'comeco', cena: 'Otaviano traz uma pilha de livros tão alta que você não vê o rosto dele.',
    abre: 'Estas são as contas de Teodoro, Majestade. Dezessete anos. Achei que o senhor quisesse ler. Ninguém nunca quis. Eu marquei com fita as páginas em que ele errou. São muitas fitas.',
    respostas: [
      { tom: 'acolher', texto: 'Leia comigo as páginas com fita.', peso: 3, reage: 'Leram até tarde. Ele explicou cada erro com carinho, como quem fala de um amigo que já morreu. Que é o caso.' },
      { tom: 'direto', texto: 'Me dê só o resumo: quanto devemos?', peso: 2, reage: 'Ele disse o número da dívida da Liga sem piscar. Depois tirou os óculos. "É isso. O resto é história."' },
      { tom: 'brincar', texto: 'Eu sei ler, mas não tanto.', peso: 1, reage: '"Ninguém sabe ler tanto, Majestade." Ele empurrou a pilha para o canto. "Eu leio por nós dois."' },
    ],
  },
  {
    id: 'prosa:otaviano:veterano', quem: 'otaviano', gatilho: 'veterano', cena: 'Otaviano traz duas folhas: uma velha, amarelada, e uma nova.',
    abre: 'Esta é a conta do reino no dia em que o senhor chegou, Majestade. Esta é a de hoje. Eu queria que olhasse as duas juntas. Não diga nada. Só olhe.',
    respostas: [
      { tom: 'acolher', texto: 'Olhar as duas folhas em silêncio.', acao: true, peso: 3, reage: 'Você olhou. Ele esperou. Quando você levantou os olhos, ele já estava guardando as folhas, satisfeito com o que viu no seu rosto.' },
      { tom: 'direto', texto: 'Melhoramos ou pioramos?', peso: 2, reage: '"Mudamos, Majestade." Ele dobrou as folhas. "Contas não dizem se foi bom. Dizem só o quanto. O resto é com o senhor."' },
      { tom: 'brincar', texto: 'A nova tem menos manchas de vinho.', peso: 2, reage: '"As de Teodoro tinham muitas." Ele sorriu, de lado. "As suas têm manchas de pão. Eu prefiro."' },
    ],
  },
];
