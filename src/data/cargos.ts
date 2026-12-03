// Cargos do Conselho Real e da casa do rei (o Tales pediu "controle total sobre o castelo", 03/12/2026).
// Os oito cargos do Conselho são CONFIRMADOS como ponto de partida (Memória Mestra 10.2). Os quatro da casa do rei,
// quem ocupa cada um no começo, as aptidões, os textos e os indicados são PROPOSTA.
// Só dados: as regras ficam em src/engine/systems/cargos.ts.
import type { PersonId, ProvId } from '../engine/types';

export const CARGOS = ['primeiro', 'chanceler', 'tesoureiro', 'marechal', 'leis', 'intendente', 'confessor', 'segredos', 'mordomo', 'guarda', 'cozinha', 'medico'] as const;
export type CargoId = (typeof CARGOS)[number];

export interface CargoData {
  id: CargoId;
  m: string; // nome do cargo para um homem
  f: string; // para uma mulher
  casa?: true; // casa do rei (o castelo); sem isto, é do Conselho Real
  faz: string; // o que o cargo faz, em palavras simples (sem número)
  /** O primeiro mês de quem chega: como foi, conforme o jeito da pessoa para o cargo (bem, dá conta, mal). */
  estreia: [string, string, string];
}

export const CARGO_DATA: Record<CargoId, CargoData> = {
  primeiro: {
    id: 'primeiro', m: 'Primeiro-ministro', f: 'Primeira-ministra', faz: 'Coordena o governo e fala com as casas nobres em nome da coroa.',
    estreia: [
      '{nome} jantou com cada casa da capital no primeiro mês. Os nobres saem dos jantares falando bem da coroa, o que não acontecia havia tempo.',
      '{nome} passou o primeiro mês aprendendo quem odeia quem na corte. Ainda não mudou nada, mas já não erra os nomes.',
      '{nome} chamou o chefe de uma casa pelo nome do primo e sentou outro perto da porta. As casas riem no salão, e não de alegria.',
    ],
  },
  chanceler: {
    id: 'chanceler', m: 'Chanceler', f: 'Chanceler', faz: 'Cuida das cartas, dos enviados e da paz com os vizinhos.',
    estreia: [
      '{nome} mandou três cartas e um presente certo para o outro lado da fronteira. A resposta veio mais educada do que qualquer uma do ano passado.',
      '{nome} pôs em ordem as cartas que Teodoro deixou sem resposta. O trabalho é lento, e ninguém do outro lado reclamou.',
      'A primeira carta de {nome} ao vizinho saiu com um insulto sem querer. Do outro lado, já dizem que a coroa de Eldoria não sabe escrever.',
    ],
  },
  tesoureiro: {
    id: 'tesoureiro', m: 'Tesoureiro', f: 'Tesoureira', faz: 'Cobra, paga e guarda o cofre. Também é quem avisa quando ele esvazia.',
    estreia: [
      '{nome} achou moedas esquecidas em três contas velhas no primeiro mês. Os escrivães do tesouro agora chegam cedo.',
      '{nome} passou o primeiro mês contando o que já estava contado. As contas fecham como antes.',
      '{nome} confundiu duas colunas do livro e pagou um fornecedor duas vezes. Os escrivães fingiram não ver, e o cofre sentiu.',
    ],
  },
  marechal: {
    id: 'marechal', m: 'Marechal', f: 'Marechal', faz: 'Comanda as guarnições, o soldo e a moral dos soldados.',
    estreia: [
      '{nome} visitou guarnição por guarnição no primeiro mês e comeu o que os soldados comem. Nos quartéis, já falam em ordem.',
      '{nome} conheceu os capitães e pediu os mapas. Os soldados esperam para ver que tipo de marechal veio.',
      '{nome} fez um discurso para a guarda de Valtheris e errou o nome do regimento duas vezes. Os soldados riram, e não com {nome}.',
    ],
  },
  leis: {
    id: 'leis', m: 'Mestre das Leis', f: 'Mestra das Leis', faz: 'Julga, escreve as leis e faz os tribunais das províncias funcionarem.',
    estreia: [
      '{nome} mandou juízes às províncias com os processos parados desde Teodoro. Nas vilas, já se diz que a justiça voltou a andar.',
      '{nome} leu as leis antigas e marcou as que ninguém cumpre. Ainda não mudou nada fora da capital.',
      '{nome} soltou um ladrão de cavalos e prendeu o dono do cavalo. A história correu as tavernas antes do fim do mês.',
    ],
  },
  intendente: {
    id: 'intendente', m: 'Intendente do reino', f: 'Intendente do reino', faz: 'Cuida do celeiro real, das estradas e do abastecimento.',
    estreia: [
      '{nome} mandou fechar as frestas do celeiro real e contou cada saca. Os ratos de Valtheris perderam o melhor emprego que tinham.',
      '{nome} conferiu o celeiro e as estradas. Achou tudo como estava: nem melhor, nem pior.',
      '{nome} deixou o celeiro aberto numa noite de chuva. Parte do grão mofou, e os carroceiros já não sabem a quem obedecer.',
    ],
  },
  confessor: {
    id: 'confessor', m: 'Confessor Real', f: 'Confessora Real', faz: 'Aconselha a alma do soberano e fala com a Ordem da Fé.',
    estreia: [
      '{nome} escreveu aos mosteiros no primeiro mês, e os mosteiros responderam com bênçãos. A Ordem olha para a coroa com menos desconfiança.',
      '{nome} rezou as missas do castelo como manda o costume. A Ordem não comentou, o que já é alguma coisa.',
      '{nome} esqueceu uma festa santa e trocou a ordem das orações. Os priores de Esteren escreveram reclamando.',
    ],
  },
  segredos: {
    id: 'segredos', m: 'Mestre dos Segredos', f: 'Mestra dos Segredos', faz: 'Sabe o que se diz nos corredores antes de virar trama.',
    estreia: [
      '{nome} pagou três criados, um cocheiro e um padre no primeiro mês. Nenhuma porta do castelo fecha mais sem alguém saber.',
      '{nome} ainda está aprendendo de quem ouvir e em quem não acreditar.',
      '{nome} perguntou de um jeito tão óbvio quem tramava contra a coroa que agora todo mundo sabe que a coroa quer saber.',
    ],
  },
  mordomo: {
    id: 'mordomo', m: 'Mordomo do castelo', f: 'Mordoma do castelo', casa: true, faz: 'Toca o castelo: velas, criados, lenha e as contas da casa.',
    estreia: [
      '{nome} trocou o fornecedor de velas e cortou a lenha que ninguém queimava. O castelo gasta menos e ninguém sentiu frio.',
      '{nome} aprendeu onde fica cada chave do castelo. A casa anda como andava.',
      '{nome} comprou vinho caro para a cozinha e velas para salas fechadas. A conta da casa veio mais alta.',
    ],
  },
  guarda: {
    id: 'guarda', m: 'Capitão da guarda do castelo', f: 'Capitã da guarda do castelo', casa: true, faz: 'Guarda as portas, os corredores e o sono do soberano.',
    estreia: [
      '{nome} trocou as fechaduras do tesouro, dobrou a ronda da noite e fez a guarda decorar quem entra. Até os ratos pedem licença.',
      '{nome} assumiu as rondas. Os guardas obedecem, e ninguém nota diferença.',
      '{nome} dorme na hora da ronda. Os guardas descobriram, e agora dormem também.',
    ],
  },
  cozinha: {
    id: 'cozinha', m: 'Cozinheiro-mor', f: 'Cozinheira-mor', casa: true, faz: 'Alimenta a corte e dá sopa no portão para quem tem fome.',
    estreia: [
      'A sopa do portão nunca foi tão boa, dizem na fila. {nome} pôs carne nela, e a fila agora dá a volta na praça.',
      '{nome} cozinha como se cozinhava. A corte come, e o portão também.',
      'A comida de {nome} voltou meio comida para a cozinha a semana inteira. No portão, a sopa ficou rala.',
    ],
  },
  medico: {
    id: 'medico', m: 'Médico da corte', f: 'Médica da corte', casa: true, faz: 'Cuida da saúde do soberano e da família.',
    estreia: [
      '{nome} mandou abrir as janelas do quarto, proibiu as sangrias e trouxe ervas do mercado. O soberano dorme melhor.',
      '{nome} examinou o soberano, mediu o pulso e receitou chá. Nada de novo.',
      '{nome} receitou sangria para uma dor de dente. O soberano sobreviveu ao dente e à sangria.',
    ],
  },
};

/** Quem ocupa cada cargo no começo da partida. Os outros ficaram vagos quando Teodoro adoeceu. */
export const CARGOS_INICIAIS: Partial<Record<CargoId, PersonId>> = { primeiro: 'ysolene', tesoureiro: 'otaviano', confessor: 'clemencia', cozinha: 'brasia' };
export const VAGO_DESDE = 'Vago desde que Teodoro adoeceu.';

/** Jeito de cada pessoa do elenco para cada cargo: 2 nasceu para isso, 0 fora do lugar; sem marca, dá conta (PROPOSTA). */
export const APTIDAO: Record<PersonId, Partial<Record<CargoId, 0 | 2>>> = {
  ulric: { marechal: 2, guarda: 2, chanceler: 0, tesoureiro: 0, leis: 0, confessor: 0, medico: 0, cozinha: 0 },
  isaura: { intendente: 2, tesoureiro: 2, mordomo: 2, marechal: 0, guarda: 0, medico: 0 },
  teseu: { chanceler: 2, marechal: 0, confessor: 0, medico: 0, guarda: 0 },
  lisandro: { tesoureiro: 2, chanceler: 2, marechal: 0, confessor: 0, guarda: 0, cozinha: 0 },
  clemencia: { medico: 2, marechal: 0, guarda: 0, segredos: 0 },
  otaviano: { mordomo: 2, marechal: 0, guarda: 0, confessor: 0, cozinha: 0 },
  brasia: { mordomo: 2, marechal: 0, chanceler: 0, leis: 0, tesoureiro: 0, medico: 0, primeiro: 0 },
  pardal: { segredos: 2, primeiro: 0, chanceler: 0, tesoureiro: 0, marechal: 0, leis: 0, intendente: 0, confessor: 0, mordomo: 0, guarda: 0, cozinha: 0, medico: 0 },
  rosalva: { segredos: 2, chanceler: 0, marechal: 0, primeiro: 0, tesoureiro: 0, guarda: 0 },
  bento: { marechal: 0, chanceler: 0, leis: 0, tesoureiro: 0, primeiro: 0, segredos: 0, medico: 0 },
  vhalmar: { marechal: 2, chanceler: 0, tesoureiro: 0, confessor: 0, cozinha: 0, medico: 0, mordomo: 0 },
  ysolene: { chanceler: 2, cozinha: 0, medico: 0, guarda: 0 },
};

/** Forasteiros: o ofício diz para que a pessoa leva jeito (PROPOSTA). */
export const APTIDAO_OFICIO: Record<string, Partial<Record<CargoId, 0 | 2>>> = {
  alquimista: { medico: 2, tesoureiro: 0, confessor: 0 },
  trovador: { chanceler: 2, marechal: 0, tesoureiro: 0 },
  mercenario: { marechal: 2, guarda: 2, confessor: 0, chanceler: 0 },
  cartografo: { segredos: 2, intendente: 2 },
  monge: { confessor: 2, marechal: 0, guarda: 0 },
  fidalgo: { primeiro: 2, chanceler: 2, cozinha: 0, tesoureiro: 0 },
  inventor: { intendente: 2, confessor: 0 },
  cozinheiro: { cozinha: 2, marechal: 0, leis: 0 },
  contrabandista: { tesoureiro: 2, segredos: 2, leis: 0, confessor: 0 },
  astrologo: { confessor: 0, medico: 0 },
  espadachim: { guarda: 2, marechal: 0, tesoureiro: 0 },
  tecela: { mordomo: 2, marechal: 0 },
  cacador: { guarda: 2, leis: 0, confessor: 0 },
  livreiro: { leis: 2, marechal: 0 },
  ervanaria: { medico: 2, marechal: 0 },
  domador: { cozinha: 0, chanceler: 0, tesoureiro: 0, leis: 0, confessor: 0, medico: 0, primeiro: 0 },
};

/** O que a corte diz de quem leva jeito, de quem dá conta e de quem está fora do lugar (sem número; PROPOSTA). */
export const COMO_DIZEM: Record<0 | 1 | 2, string[]> = {
  2: ['Na corte dizem que nasceu para isso.', 'Quem conhece diz que é a pessoa certa.', 'Tem fama nesse ofício.'],
  1: ['Na corte dizem que daria conta.', 'Ninguém sabe dizer se seria bom nisso.', 'Nunca fez isso, mas aprende rápido.'],
  0: ['Na corte riem só de imaginar.', 'Nunca fez nada parecido.', 'Quem conhece torce o nariz.'],
};

// ---------- gente nova: indicados que pedem para servir (PROPOSTA) ----------
/** Um perfil de indicado. Cada partida sorteia alguns, cada um bom para um cargo vago. */
export interface PerfilNovo { cargo: CargoId; m: string; f: string; quem: string; plebeu: boolean; face: 'soldado' | 'mercador' | 'campones' | 'clerigo' | 'nobre' | 'tesoureiro' | 'intendente' | 'espiao' }
export const PERFIS_NOVOS: PerfilNovo[] = [
  { cargo: 'chanceler', m: 'diplomata de Merova', f: 'diplomata de Merova', quem: 'Serviu vinte anos nas embaixadas da Liga e fala quatro línguas sem sotaque.', plebeu: false, face: 'nobre' },
  { cargo: 'marechal', m: 'sargento da ponte de Dornhelm', f: 'sargenta da ponte de Dornhelm', quem: 'Segurou a ponte de Dornhelm três dias com quarenta homens. Nasceu filho de ferreiro.', plebeu: true, face: 'soldado' },
  { cargo: 'leis', m: 'juiz de aldeia', f: 'juíza de aldeia', quem: 'Julgou brigas de vizinho em Caldris por quinze anos, e os dois lados sempre saíam conformados.', plebeu: true, face: 'clerigo' },
  { cargo: 'intendente', m: 'carroceiro-chefe de Valtheris', f: 'carroceira-chefe de Valtheris', quem: 'Sabe de cor quanto grão cabe em cada carroça e quanto tempo leva cada estrada.', plebeu: true, face: 'campones' },
  { cargo: 'segredos', m: 'antigo escrivão do correio', f: 'antiga escrivã do correio', quem: 'Leu, por ofício, as cartas de meio reino antes de selar. Não esqueceu nenhuma.', plebeu: true, face: 'espiao' },
  { cargo: 'mordomo', m: 'mordomo de uma casa falida', f: 'governanta de uma casa falida', quem: 'Manteve uma casa nobre de pé por dez anos com o dinheiro de uma.', plebeu: true, face: 'intendente' },
  { cargo: 'guarda', m: 'veterano da guarda de Teodoro', f: 'veterana da guarda de Teodoro', quem: 'Guardou a porta de Teodoro por trinta anos e nunca dormiu num turno.', plebeu: true, face: 'soldado' },
  { cargo: 'medico', m: 'físico formado em Aurel', f: 'física formada em Aurel', quem: 'Estudou com os físicos de Aurel e não acredita em sangria.', plebeu: false, face: 'intendente' },
  { cargo: 'tesoureiro', m: 'contador da Liga aposentado', f: 'contadora da Liga aposentada', quem: 'Fechou as contas de três casas de câmbio de Merova sem errar um tostão.', plebeu: false, face: 'tesoureiro' },
  { cargo: 'confessor', m: 'prior de Vey', f: 'priora de Vey', quem: 'Prior de um mosteiro pequeno, conhecido por perdoar fácil e jejuar muito.', plebeu: false, face: 'clerigo' },
];
export const ORIGENS_NOVOS: ProvId[] = ['valtheris', 'altamar', 'veyra', 'dornhelm', 'caldris', 'merovan', 'rhovan', 'esteren'];

// ---------- falas na hora (PROPOSTA) ----------
// {cargo} vira o nome do cargo; {o/a} escolhe pelo gênero de quem fala.
export const FALA_NOMEADO: Partial<Record<PersonId, string>> & { geral: string[]; plebeu: string[] } = {
  geral: ['Não vou envergonhar a coroa, Majestade.', 'Eu esperava tudo, menos isso. Aceito.', 'Majestade. Amanhã cedo começo.'],
  plebeu: ['Eu? Gente como eu não senta nessa mesa, Majestade.', 'Lá de onde eu venho, ninguém vai acreditar.', 'Vou precisar de uma roupa melhor. E de coragem.'],
  ulric: 'Vou precisar de um mapa maior. E de alguém que cuide dos meus homens em Rhovan.',
  isaura: 'Finalmente alguém vai ler os números antes da fome, e não depois.',
  teseu: 'Majestade, um armador no Conselho. Os cais vão beber por uma semana.',
  lisandro: 'A Liga vai gostar muito disso, Majestade. Eu também.',
  clemencia: 'Aceito, em nome da Ordem e da minha consciência. Nessa ordem.',
  otaviano: 'Majestade. Eu não esperava confiança. Vou fazer valer.',
  brasia: 'Eu? Vou ter que tirar o avental? Então tiro.',
  pardal: 'Eu?! Posso contar pros outros meninos?',
  rosalva: '(aperta as mãos contra o peito) Vou ouvir tudo, Majestade. Para o senhor.',
  bento: 'Majestade, eu nem sei ler direito. Mas sei quem passa fome.',
  vhalmar: 'Rhovan serve à coroa, então. Por enquanto.',
  ysolene: 'Nove gerações, Majestade. Finalmente alguém lembrou.',
};
export const FALA_TIRADO: Partial<Record<PersonId, string>> & { geral: string[] } = {
  geral: ['Servi como pude, Majestade. Lembre disso.', 'Entendo. Só não espere que eu esqueça.', 'Vou sair pela porta da frente, Majestade. De cabeça erguida.'],
  otaviano: 'Vinte anos de contas, e saio como um criado. Os números vão sentir a minha falta.',
  ysolene: 'A Casa Vaelmont serviu a este trono por nove gerações. Pelo visto, a décima pode descansar.',
  clemencia: 'A Ordem vai saber disso por mim, e não por boato. É o mínimo.',
  brasia: 'Trinta anos nessa cozinha. Vou para onde, agora? Para o portão, pedir sopa?',
  pardal: 'Mas eu fazia direito! Fazia, não fazia?',
  rosalva: '(abaixa a cabeça e não diz nada)',
  ulric: 'Sim, Majestade. Um soldado sabe quando é dispensado.',
  lisandro: 'A Liga anota tudo, Majestade. Até isto.',
  vhalmar: 'Rhovan lembra cada desfeita. O senhor acaba de nos dar mais uma.',
};
/** Quem recusa o cargo (estima baixa demais ou orgulho). */
export const FALA_RECUSA: Partial<Record<PersonId, string>> & { geral: string[] } = {
  geral: ['Agradeço, Majestade, mas não sirvo a quem me tratou como o senhor tratou.', 'Não, Majestade. Não depois de tudo.'],
  vhalmar: 'Um duque de Rhovan não recebe cargo de um plebeu, Majestade. Recebe de iguais.',
  ysolene: 'Hoje não, Majestade. A Casa Vaelmont escolhe quando volta.',
  otaviano: 'Não, Majestade. Já fui dispensado uma vez. Não dou ao senhor o prazer de outra.',
};
/** Quem volta ao cargo que tinha perdido. */
export const FALA_VOLTA = ['Voltei, então. Não pense que esqueci, Majestade.', 'O senhor mudou de ideia. Eu não mudei de ofício.', 'Achei que não ia mais pisar nesta sala. Obrigad{o/a}, eu acho.'];
