// Despedidas do elenco no fim de um reinado (PROPOSTA, thread "Criar o fim do reinado e o legado", 08/12/2026).
// O que cada pessoa da corte diz ao soberano que sai, conforme o que guarda dele. Servem para a morte e para a
// abdicação: falam com quem vai embora. A lembrança mais forte da pessoa vem junto, nas palavras dela.
// Só dados: as regras ficam em src/engine/systems/lembranca.ts.
import type { PersonId } from '../engine/types';

export interface Despedida { bem: string[]; mal: string[]; morno: string }

export const DESPEDIDAS: Record<PersonId, Despedida> = {
  ulric: {
    bem: ['Rhovan vai brindar outra vez, Majestade. Com a cerveja ruim de sempre, e de pé.', 'A guarnição bateu as lanças no chão três vezes. É o que a gente faz pelos nossos.'],
    mal: ['Vim porque a farda manda, Majestade. A fronteira não vai sentir falta.', 'Os homens perguntaram se era verdade. Eu disse que sim, e ninguém tirou o chapéu.'],
    morno: 'Na fronteira a gente não chora ninguém antes do degelo. Depois a gente vê.',
  },
  isaura: {
    bem: ['Anotei no livro de Veyra: "um soberano que lia os relatórios até o fim". Não é pouca coisa.', 'Fechei as contas do ano com o seu nome na primeira linha. Mereceu.'],
    mal: ['O livro de Veyra vai registrar a data. Só a data.', 'Deixei os relatórios que o senhor nunca leu em cima da mesa. Quem vier, que leia.'],
    morno: 'Vou registrar no livro, Majestade. O que escrever ainda não sei.',
  },
  teseu: {
    bem: ['Os navios de Altamar vão baixar as velas a meio mastro por uma semana inteira. Custa caro. Vale.', 'O senhor nunca entendeu de mar, mas nunca afundou um porto. Já é mais que muitos.'],
    mal: ['Altamar vai seguir com a maré, Majestade. Ela não espera rei nenhum.', 'Vim acertar as contas pendentes. Com quem eu falo agora?'],
    morno: 'Rei novo, vento novo. Os armadores vão esperar para ver de que lado sopra.',
  },
  lisandro: {
    bem: ['A Liga vai mandar uma coroa de flores. Pagamos à vista, o que diz muito.', 'Foi um bom devedor, Majestade. Na minha língua, isso é um elogio enorme.'],
    mal: ['A dívida não morre com quem assinou, Majestade. Só muda de mão.', 'A Liga anotou a data e os juros. O resto não é da nossa conta.'],
    morno: 'A Liga lamenta, e já mandou recalcular os juros. É o nosso jeito de rezar.',
  },
  clemencia: {
    bem: ['Vou acender as velas da capela antes das matinas, como o senhor fazia por mim.', 'A Ordem vai rezar três dias. Eu vou rezar mais um, por conta própria.'],
    mal: ['A Ordem reza por todos, Majestade. Até pelos que não rezaram por ela.', 'Que Deus julgue. Eu já fiz o meu juízo há muito tempo.'],
    morno: 'Deus sabe o que fez com o senhor. Eu ainda estou tentando entender.',
  },
  otaviano: {
    bem: ['Servi a Teodoro e servi ao senhor. Não sei se tenho forças para um terceiro.', 'As contas estão em ordem, Majestade. Quase todas. Pela primeira vez em trinta anos, quase todas.'],
    mal: ['Fiz o inventário do reinado, Majestade. A coluna da direita ficou maior.', 'Vou guardar os livros. Alguém vai querer saber para onde foi o ouro.'],
    morno: 'Mais um nome no livro dos reis. Eu é que vou escrever, como sempre.',
  },
  brasia: {
    bem: ['Fiz o caldo de cebola. Ninguém pediu, mas eu fiz. Era o seu.', 'Te dei caldo a vida inteira. Olha onde você foi parar. Tenho orgulho, viu?'],
    mal: ['A coroa mudou você. Eu avisei. Só não achei que ia mudar tanto.', 'Deixei o caldo no fogo. Hoje ninguém comeu.'],
    morno: 'Vou guardar sua tigela, a lascada. Ninguém mais come nela.',
  },
  pardal: {
    bem: ['Levei o último recado, Majestade. Correndo, como o senhor gostava.', 'Ninguém me chama de Tomé. O senhor chamava às vezes. Vou sentir falta disso.'],
    mal: ['Levei o recado. Ninguém me deu moeda nenhuma, como sempre.', 'Disseram para eu não correr no corredor hoje. Eu corri mesmo assim.'],
    morno: 'Fiquei na porta o dia todo. Ninguém me mandou levar nada.',
  },
  rosalva: {
    bem: ['A Muda não disse nada. Lavou o manto real à mão, uma última vez, e dobrou com cuidado.', 'A Muda deixou um ramo de alecrim na porta do quarto. Ninguém viu quando.'],
    mal: ['A Muda passou pelo corredor sem parar. Ouviu tudo o que se disse. Não guardou nada.', 'A Muda lavou os lençóis do quarto real como lava os de qualquer um.'],
    morno: 'A Muda ficou na porta, com a trouxa de roupa no braço, e depois seguiu.',
  },
  bento: {
    bem: ['Lá em Três Moinhos a gente vai plantar uma macieira. É o que se faz para quem ajudou.', 'Vim a pé de Veyra. Três dias. Valeu cada légua.'],
    mal: ['Três Moinhos não vai mandar ninguém. Eu vim porque estava de passagem.', 'O moinho do meio continua quebrado, Majestade. Agora vou pedir a outro.'],
    morno: 'A colheita não espera. Vim, olhei, e vou voltar para a terra.',
  },
  vhalmar: {
    bem: ['Não vim à sua coroação. Vim agora. A Casa Rhovar paga as suas dívidas.', 'Rhovan baixa o estandarte. Não faço isso por qualquer um, e o senhor sabe.'],
    mal: ['Vim porque a etiqueta manda. Tinha caçada marcada, e desmarquei. Anote isso.', 'Vim confirmar com os próprios olhos. Rhovan sobreviveu a reis piores. Não lembro quais.'],
    morno: 'Rhovan vai esperar o próximo. Somos bons nisso.',
  },
  ysolene: {
    bem: ['Os Vaelmont vestem luto por um mês. Pedi o veludo mais caro. Fica bem em mim, mas é pelo senhor.', 'Jogamos muitas partidas, Majestade. O senhor ganhou mais do que eu gostaria de admitir.'],
    mal: ['Os Vaelmont mandaram flores. Brancas, as mais baratas. Eu escolhi.', 'A corte vai esquecer depressa, Majestade. Eu vou ajudar.'],
    morno: 'Uma partida que acaba empatada. Que tédio, e que alívio.',
  },
};

/** Quem do povo fala pela província, sem nome: a voz muda de reinado para reinado. */
export const VOZES_DO_POVO = ['Uma lavadeira', 'Um ferreiro', 'Uma pastora', 'Um moleiro', 'Uma vendedora de peixe', 'Um carroceiro', 'Uma parteira', 'Um pedreiro', 'Uma tecelã', 'Um velho barqueiro'];
