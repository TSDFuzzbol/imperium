// Petições do povo (PROPOSTA de 29/11/2026). Casos pequenos de gente comum, com nome e província,
// para a sala do trono ter gente bastante para escolher com 5 lugares por semana.
// Só dados: as regras ficam em src/engine/systems/peticoes.ts. {nome} e {prov} são trocados na hora.
import type { Dispatch, GroupId } from '../engine/types';

export interface PeticaoOpcao {
  label: string;
  cost?: number; // coroas que saem do cofre
  gain?: number; // coroas que entram
  grain?: number; // sacas que saem (negativo) ou entram no celeiro
  povo: number; // o que o povo da província lembra (entra no humor)
  povoLabel: string;
  groups?: [GroupId, string, number][]; // outros grupos que lembram
  chron?: string; // linha da Crônica, quando o caso vira história
}
/** O que está acontecendo na província de quem pede (calculado em src/engine/systems/peticoes.ts). */
export type Situacao = 'saque' | 'fome' | 'caro' | 'soldo' | 'fronteira' | 'irado' | 'farto';

export interface Peticao {
  id: string;
  quando?: Situacao; // só chega de uma província nessa situação (e chega antes das outras)
  nao?: Situacao[]; // não chega de uma província nessas situações (o texto não faria sentido)
  familia?: 'obra' | 'lei' | 'esmola'; // casos parecidos não chegam colados (pausa em src/engine/systems/peticoes.ts)
  tema?: string; // id do acontecimento do narrador com o mesmo assunto (sem isso, vale o próprio id)
  face: Dispatch['face'];
  who: string; // papel de quem pede
  /** Quem pede é mulher (true), homem (false) ou tanto faz (sem o campo): o nome, o retrato e a reação seguem o papel. */
  fem?: boolean;
  title: string;
  text: string;
  /** Outros casos do mesmo tipo, com as mesmas opções: cada um chega uma vez só na partida (Tales, 08/12/2026). */
  mais?: { title: string; text: string; ops: { label: string; povoLabel: string; chron?: string }[] }[];
  options: PeticaoOpcao[]; // a última opção "não pode agora" é posta pelo motor
}

/** Nomes de quem pede. Os femininos estão em NOMES_F (o nome segue o papel: viúva, mãe, pai de noiva). */
export const NOMES = ['Joana', 'Martim', 'Bertolina', 'Afonso', 'Guida', 'Tomé', 'Leonor', 'Bráulio', 'Inês', 'Gaspar', 'Ilda', 'Simão', 'Marta', 'Rufino', 'Clara', 'Anselmo', 'Dália', 'Vasco', 'Odete', 'Cosme'];
export const NOMES_F = new Set(['Joana', 'Bertolina', 'Guida', 'Leonor', 'Inês', 'Ilda', 'Marta', 'Clara', 'Dália', 'Odete']);
export const SOBRENOMES = ['do Moinho', 'da Ponte', 'Ferreira', 'Carvalhal', 'da Ribeira', 'Pedreira', 'do Vau', 'Trigueiro', 'da Fonte', 'Lameiro'];

export const PETICOES: Peticao[] = [
  {
    id: 'terra', face: 'campones', who: 'Lavrador', fem: false,
    title: '{nome} briga pela cerca do vizinho',
    text: '"O vizinho mudou a cerca três passos para o meu lado, Majestade. Três passos de trigo. O juiz de {prov} é primo dele."',
    mais: [
      { title: '{nome} e o marco de pedra que andou', text: '"O marco de pedra entre a minha terra e a do vizinho andou sozinho durante a noite, Majestade. Pedra não anda. O juiz de {prov} diz que andou."', ops: [{ label: 'Mandar medir a terra de novo (300)', povoLabel: 'O rei mandou medir a terra de um lavrador' }, { label: 'Dizer que o juiz decide', povoLabel: 'O rei deixou o primo do juiz ganhar' }] },
      { title: '{nome} perdeu o rego d\'água', text: '"O vizinho fechou o rego que rega o meu campo desde o tempo do meu avô. Agora a água dele sobra e o meu milho seca. Em {prov} ninguém mexe com ele."', ops: [{ label: 'Mandar um juiz de fora abrir o rego (300)', povoLabel: 'O rei devolveu a água a um lavrador' }, { label: 'Dizer que o juiz de lá decide', povoLabel: 'O rei deixou o vizinho ficar com a água' }] },
      { title: '{nome} e a árvore da divisa', text: '"A nogueira da divisa é minha, Majestade. Meu pai plantou. O vizinho colheu as nozes, vendeu e ainda quer cortar a árvore para lenha."', ops: [{ label: 'Mandar um juiz de fora ouvir os dois (300)', povoLabel: 'O rei mandou julgar a nogueira de um lavrador' }, { label: 'Dizer que o juiz de lá decide', povoLabel: 'O rei deixou o vizinho cortar a nogueira' }] },
      { title: '{nome} e o caminho fechado', text: '"O senhor de {prov} fechou com porteira o caminho que a aldeia usa para ir ao rio desde sempre. Agora a gente dá uma volta de meio dia. O juiz janta com ele."', ops: [{ label: 'Mandar um juiz de fora abrir o caminho (300)', povoLabel: 'O rei reabriu o caminho do rio' }, { label: 'Dizer que o juiz de lá decide', povoLabel: 'O rei deixou o senhor fechar o caminho' }] },
      { title: '{nome} e a terra do convento', text: '"Os monges de {prov} dizem que a minha terra era deles há cem anos, e mostram um papel que ninguém sabe ler. Meu avô morreu nela. O juiz é sobrinho do abade."', ops: [{ label: 'Mandar um escrivão do rei ler o papel (300)', povoLabel: 'O rei mandou ler o papel dos monges' }, { label: 'Dizer que o juiz decide', povoLabel: 'O rei deixou os monges ficarem com a terra' }] },
      { title: '{nome} e o pasto comum', text: '"O pasto da aldeia sempre foi de todos. Agora um vizinho rico cercou metade e diz que comprou do conselho. Ninguém em {prov} viu esse conselho reunir."', ops: [{ label: 'Mandar medir e devolver o pasto (300)', povoLabel: 'O rei devolveu o pasto comum' }, { label: 'Dizer que o juiz decide', povoLabel: 'O rei deixou o rico cercar o pasto' }] },
    ],
    options: [
      { label: 'Mandar medir a terra de novo (300)', cost: 300, povo: 3, povoLabel: 'O rei mandou medir a terra de um lavrador' },
      { label: 'Dizer que o juiz decide', povo: -1, povoLabel: 'O rei deixou o primo do juiz ganhar' },
    ],
  },
  {
    id: 'viuva', familia: 'esmola', face: 'campones', who: 'Viúva', fem: true,
    title: '{nome} ficou viúva e sem nada',
    text: '"Meu marido morreu na pedreira de {prov}. O dono diz que a culpa foi dele. Tenho quatro bocas em casa."',
    mais: [
      { title: '{nome} ficou viúva do barqueiro', text: '"Meu marido afogou levando a carga do patrão no rio de {prov}. A carga chegou, ele não. O patrão mandou a carga de volta e nem uma moeda."', ops: [{ label: 'Dar uma pensão (400)', povoLabel: 'O rei deu pensão a uma viúva' }, { label: 'Obrigar o patrão a pagar', povoLabel: 'O rei fez o patrão pagar a viúva' }, { label: 'Dizer que a coroa não pode', povoLabel: 'O rei deixou uma viúva sem nada' }] },
      { title: '{nome} ficou viúva do lenhador', text: '"Uma árvore caiu em cima do meu homem, na mata do senhor de {prov}. O senhor diz que ele estava cortando onde não devia. Ele cortava onde mandaram."', ops: [{ label: 'Dar uma pensão (400)', povoLabel: 'O rei deu pensão a uma viúva' }, { label: 'Obrigar o senhor a pagar', povoLabel: 'O rei fez o senhor pagar a viúva' }, { label: 'Dizer que a coroa não pode', povoLabel: 'O rei deixou uma viúva sem nada' }] },
      { title: '{nome} ficou viúva e com a casa penhorada', text: '"Meu marido morreu de febre e deixou a casa empenhada no armazém de {prov}. O dono quer a casa no fim do mês. Tenho três filhos e uma cabra."', ops: [{ label: 'Pagar o penhor da casa (400)', povoLabel: 'O rei salvou a casa de uma viúva' }, { label: 'Obrigar o dono do armazém a esperar', povoLabel: 'O rei fez o armazém esperar pela viúva' }, { label: 'Dizer que a coroa não pode', povoLabel: 'O rei deixou uma viúva perder a casa' }] },
      { title: '{nome} ficou viúva do mineiro', text: '"O meu homem ficou na mina de {prov}, debaixo de uma pedra. O capataz diz que ele entrou bêbado. Ele nunca bebeu, Majestade. Nem na nossa festa de casamento."', ops: [{ label: 'Dar uma pensão (400)', povoLabel: 'O rei deu pensão a uma viúva da mina' }, { label: 'Obrigar o dono da mina a pagar', povoLabel: 'O rei fez o dono da mina pagar a viúva' }, { label: 'Dizer que a coroa não pode', povoLabel: 'O rei deixou a viúva da mina sem nada' }] },
      { title: '{nome} ficou viúva do soldado', text: '"Meu marido morreu na fronteira, e o soldo dos últimos meses nunca veio. A guarnição diz que soldado morto não recebe. Tenho dois filhos e o uniforme dele."', ops: [{ label: 'Dar uma pensão (400)', povoLabel: 'O rei deu pensão à viúva de um soldado' }, { label: 'Obrigar a guarnição a pagar o atrasado', povoLabel: 'O rei fez pagar o soldo de um soldado morto' }, { label: 'Dizer que a coroa não pode', povoLabel: 'O rei esqueceu a viúva de um soldado' }] },
      { title: '{nome} ficou viúva e o cunhado quer a casa', text: '"Meu marido morreu, e o irmão dele diz que a casa é da família, não minha. Mora lá com a mulher e me deu o galinheiro. Em {prov}, ninguém se mete."', ops: [{ label: 'Dar uma pensão e uma casa (400)', povoLabel: 'O rei deu casa a uma viúva' }, { label: 'Obrigar o cunhado a devolver a casa', povoLabel: 'O rei devolveu a casa à viúva' }, { label: 'Dizer que a coroa não pode', povoLabel: 'O rei deixou a viúva no galinheiro' }] },
    ],
    options: [
      { label: 'Dar uma pensão (400)', cost: 400, povo: 4, povoLabel: 'O rei deu pensão a uma viúva' },
      { label: 'Obrigar o dono da pedreira a pagar', povo: 3, povoLabel: 'O rei fez o patrão pagar a viúva', groups: [['liga', 'O soberano obrigou um dono de pedreira a pagar', -1]] },
      { label: 'Dizer que a coroa não pode', povo: -2, povoLabel: 'O rei deixou uma viúva sem nada' },
    ],
  },
  {
    id: 'ladrao', familia: 'lei', face: 'soldado', who: 'Guarda da vila', fem: false,
    title: 'Pegaram {nome} roubando um cavalo',
    text: '"Pegamos {nome} com o cavalo do moleiro em {prov}. Diz que era para levar a mãe doente ao mosteiro. A lei manda cortar a mão."',
    mais: [
      { title: 'Pegaram {nome} roubando pão', text: '"Pegamos {nome} com seis pães do forno do mosteiro de {prov}. Não comeu nenhum: dividiu entre os filhos dos vizinhos. A lei manda o tronco e a marca na testa."', ops: [{ label: 'Cumprir a lei', povoLabel: 'O rei mandou marcar um homem que roubou pão para os outros', chron: 'Em {prov}, {nome} foi marcado na testa por seis pães. Ninguém comprou pão do mosteiro naquela semana.' }, { label: 'Perdoar e pagar os pães ao mosteiro', povoLabel: 'O rei perdoou quem roubou pão para os filhos dos outros' }, { label: 'Trabalho no forno do mosteiro por um mês', povoLabel: 'O rei trocou a marca por trabalho' }] },
      { title: 'Pegaram {nome} com uma galinha do senhor', text: '"{nome} pulou o muro do senhor de {prov} e levou uma galinha. Uma só. O senhor quer que sirva de exemplo, e exemplo, por lá, é chicote na praça."', ops: [{ label: 'Cumprir a lei', povoLabel: 'O rei mandou chicotear um homem por uma galinha', chron: 'Em {prov}, {nome} levou chicote na praça por causa de uma galinha. O senhor assistiu da janela.' }, { label: 'Perdoar e pagar a galinha', povoLabel: 'O rei perdoou o ladrão de galinha' }, { label: 'Trabalho no quintal do senhor por um mês', povoLabel: 'O rei trocou o chicote por trabalho' }] },
      { title: 'Pegaram {nome} com a lenha da coroa', text: '"{nome} cortou lenha na mata da coroa, em {prov}, para não deixar a mãe morrer de frio. A lei manda multa de dez coroas ou um mês de cadeia. Ela não tem nem uma."', ops: [{ label: 'Cumprir a lei', povoLabel: 'O rei mandou prender uma mulher por lenha', chron: 'Em {prov}, {nome} passou um mês na cadeia por um feixe de lenha. A mãe dela morreu no frio.' }, { label: 'Perdoar a multa', povoLabel: 'O rei perdoou quem cortou lenha para a mãe' }, { label: 'Trabalho na mata da coroa por um mês', povoLabel: 'O rei trocou a cadeia por trabalho' }] },
      { title: 'Pegaram {nome} com o sino da capela', text: '"Pegamos {nome} levando o sino da capela de {prov} numa carroça, para vender o bronze. Diz que o sino era do avô dele, que fundiu. A lei manda cortar a mão de quem rouba igreja."', ops: [{ label: 'Cumprir a lei', povoLabel: 'O rei mandou cortar a mão de quem levou o sino', chron: 'Em {prov}, {nome} perdeu a mão por um sino. O sino voltou para a capela e tocou no mesmo dia.' }, { label: 'Perdoar e mandar devolver o sino', povoLabel: 'O rei perdoou o neto do fundidor' }, { label: 'Trabalho na capela por um mês', povoLabel: 'O rei trocou a mão por trabalho' }] },
      { title: 'Pegaram {nome} com as ovelhas do vizinho', text: '"{nome} levou quatro ovelhas do vizinho em {prov} e já tinha tosquiado duas. Diz que o vizinho deve dinheiro a ele desde a outra colheita. A lei manda cortar a mão."', ops: [{ label: 'Cumprir a lei', povoLabel: 'O rei mandou cortar a mão de um ladrão de ovelha', chron: 'Em {prov}, {nome} perdeu a mão por quatro ovelhas. O vizinho nunca pagou o que devia.' }, { label: 'Perdoar e mandar acertar as contas', povoLabel: 'O rei mandou os dois acertarem as contas' }, { label: 'Trabalho no pasto por um mês', povoLabel: 'O rei trocou a mão por trabalho' }] },
      { title: 'Pegaram {nome} com a bolsa de um mercador', text: '"{nome} tem doze anos, Majestade, e cortou a bolsa de um mercador na feira de {prov}. É a terceira vez. A lei não manda cortar a mão de criança, mas o mercador manda."', ops: [{ label: 'Cumprir a lei', povoLabel: 'O rei deixou castigar um menino', chron: 'Em {prov}, o menino {nome} levou vinte varadas na praça. O mercador contou cada uma.' }, { label: 'Perdoar e devolver a bolsa', povoLabel: 'O rei perdoou um menino ladrão' }, { label: 'Mandar o menino servir o mercador por um mês', povoLabel: 'O rei mandou o menino trabalhar para quem ele roubou' }] },
    ],
    options: [
      { label: 'Cumprir a lei', povo: -2, povoLabel: 'O rei mandou cortar a mão de um ladrão de cavalo', groups: [['exercito', 'O soberano cumpre a lei', 1]], chron: 'Em {prov}, {nome} perdeu a mão por um cavalo. A praça ficou em silêncio.' },
      { label: 'Perdoar e mandar devolver o cavalo', povo: 3, povoLabel: 'O rei perdoou um ladrão que levava a mãe doente', groups: [['igreja', 'O soberano teve misericórdia', 1]] },
      { label: 'Trabalho forçado por um mês', povo: 1, povoLabel: 'O rei trocou a mão por trabalho' },
    ],
  },
  {
    id: 'ponte', familia: 'obra', face: 'campones', who: 'Gente da aldeia',
    title: 'A ponte de {prov} caiu',
    text: '"A ponte velha caiu com a cheia. Agora a feira fica do outro lado do rio, e o barqueiro cobra o dobro."',
    mais: [
      { title: 'A estrada de {prov} virou lama', text: '"A estrada para o mercado virou um lamaçal desde as chuvas. Carroça não passa, burro afunda. A gente leva o trigo nas costas, Majestade."', ops: [{ label: 'Pagar pedra e cascalho para a estrada (1.200)', povoLabel: 'O rei refez a estrada do mercado', chron: 'O rei pagou a estrada nova de {prov}. Os carreteiros já chamam de estrada do rei.' }, { label: 'Mandar a aldeia fazer com as próprias mãos', povoLabel: 'O rei mandou a aldeia arrumar a própria estrada' }] },
      { title: 'O moinho comunitário de {prov} quebrou', text: '"A roda do moinho da aldeia partiu ao meio. Agora a gente leva o grão para moer na vila do senhor, que cobra um terço. Um terço do pouco que a gente tem."', ops: [{ label: 'Pagar a roda nova do moinho (1.200)', povoLabel: 'O rei consertou o moinho da aldeia', chron: 'O rei pagou a roda nova do moinho de {prov}. O primeiro saco moído foi para o castelo, de presente.' }, { label: 'Mandar a aldeia fazer com as próprias mãos', povoLabel: 'O rei mandou a aldeia consertar o próprio moinho' }] },
      { title: 'O telhado da igreja de {prov} caiu', text: '"O telhado da igreja caiu em cima dos bancos, graças à Ordem num dia sem missa. Agora a gente reza na chuva. O padre diz que é penitência. A gente diz que é goteira."', ops: [{ label: 'Pagar o telhado novo da igreja (1.200)', povoLabel: 'O rei cobriu a igreja da aldeia', chron: 'O rei pagou o telhado novo da igreja de {prov}. O padre pôs o nome do soberano na primeira oração do domingo.' }, { label: 'Mandar a aldeia fazer com as próprias mãos', povoLabel: 'O rei mandou a aldeia cobrir a própria igreja' }] },
      { title: 'O muro de {prov} caiu', text: '"O muro velho que segura a encosta caiu com a chuva, e a terra desceu em cima de duas casas. Se cair o resto, leva a rua inteira."', ops: [{ label: 'Pagar o muro novo (1.200)', povoLabel: 'O rei refez o muro da encosta', chron: 'O rei pagou o muro novo de {prov}. As crianças escreveram o nome dele com carvão na primeira pedra.' }, { label: 'Mandar a aldeia fazer com as próprias mãos', povoLabel: 'O rei mandou a aldeia levantar o próprio muro' }] },
      { title: 'O cais de {prov} afundou', text: '"O cais de madeira afundou de podre, e os barcos de pesca agora encostam na lama. Peixe sem cais apodrece antes de chegar à feira."', ops: [{ label: 'Pagar o cais novo (1.200)', povoLabel: 'O rei refez o cais dos pescadores', chron: 'O rei pagou o cais novo de {prov}. O primeiro peixe descarregado foi para o castelo, ainda pulando.' }, { label: 'Mandar a aldeia fazer com as próprias mãos', povoLabel: 'O rei mandou os pescadores fazerem o próprio cais' }] },
      { title: 'O forno comunitário de {prov} rachou', text: '"O forno grande, onde a aldeia inteira assa o pão no sábado, rachou de lado a lado. Agora cada casa assa no fogo, e o pão sai cru por dentro."', ops: [{ label: 'Pagar o forno novo (1.200)', povoLabel: 'O rei refez o forno da aldeia', chron: 'O rei pagou o forno novo de {prov}. No primeiro sábado, a aldeia mandou um pão do tamanho de uma roda para o castelo.' }, { label: 'Mandar a aldeia fazer com as próprias mãos', povoLabel: 'O rei mandou a aldeia fazer o próprio forno' }] },
    ],
    options: [
      { label: 'Pagar a ponte nova (1.200)', cost: 1200, povo: 5, povoLabel: 'O rei fez a ponte nova', chron: 'O rei pagou a ponte nova de {prov}. O povo já chama de ponte do rei.' },
      { label: 'Mandar a aldeia fazer com as próprias mãos', povo: -1, povoLabel: 'O rei mandou a aldeia fazer a própria ponte' },
    ],
  },
  {
    id: 'casamento', face: 'campones', who: 'Pai de noiva', fem: false,
    title: '{nome} pede a bênção do rei para a filha',
    text: '"Minha filha casa no domingo, Majestade. Uma palavra sua e ninguém em {prov} vai esquecer esse casamento."',
    mais: [
      { title: '{nome} pede um padrinho para o neto', text: '"Meu neto foi batizado ontem, Majestade, e nasceu no dia em que o senhor foi coroado. Em {prov} dizem que é sinal. Basta uma palavra sua para o menino ter o rei de padrinho."', ops: [{ label: 'Mandar um presente e a bênção (150)', povoLabel: 'O rei abençoou o neto de gente simples' }, { label: 'Ir pessoalmente ao batizado', povoLabel: 'O rei foi padrinho de um menino de aldeia', chron: 'O soberano apareceu sem aviso em {prov} e segurou no colo o neto de {nome}. O menino chorou o tempo todo.' }] },
      { title: '{nome} quer casar a filha com o filho do inimigo', text: '"Minha filha quer casar com o filho da família com quem a nossa briga há três gerações em {prov}. Se o rei abençoar, ninguém briga mais. Se não, vai ter sangue no casamento."', ops: [{ label: 'Mandar um presente e a bênção (150)', povoLabel: 'O rei abençoou um casamento que juntou duas famílias' }, { label: 'Ir pessoalmente ao casamento', povoLabel: 'O rei dançou num casamento que acabou com uma briga velha', chron: 'O soberano foi ao casamento da filha de {nome}, em {prov}, e brindou com as duas famílias. Ninguém puxou faca.' }] },
      { title: '{nome} faz bodas de ouro', text: '"Cinquenta anos casado com a mesma mulher, Majestade, e ela ainda ri das minhas piadas. A aldeia de {prov} vai fazer festa no domingo. Um presente do rei, e ela morre feliz. Não agora, espero."', ops: [{ label: 'Mandar um presente e a bênção (150)', povoLabel: 'O rei mandou presente para as bodas de dois velhos' }, { label: 'Ir pessoalmente às bodas', povoLabel: 'O rei dançou nas bodas de ouro de dois velhos', chron: 'O soberano dançou com a mulher de {nome} nas bodas de ouro dos dois, em {prov}. Ela riu de tudo, como ele tinha prometido.' }] },
      { title: '{nome} quer o rei na festa do santo', text: '"Na festa do santo de {prov}, o mais honrado da vila carrega o andor. Este ano, a vila votou no rei, Majestade. Eu sou só o portador do recado."', ops: [{ label: 'Mandar um presente e a bênção (150)', povoLabel: 'O rei mandou presente para a festa do santo' }, { label: 'Ir pessoalmente carregar o andor', povoLabel: 'O rei carregou o andor do santo da vila', chron: 'O soberano carregou o andor na festa de {prov}, ombro a ombro com os ferreiros. Tropeçou uma vez. Ninguém contou.' }] },
      { title: '{nome} pede a bênção para o filho que vai para o mar', text: '"Meu filho embarca no domingo, no primeiro navio dele. Em {prov}, quem leva a bênção de alguém importante volta. Os outros, às vezes, não."', ops: [{ label: 'Mandar um presente e a bênção (150)', povoLabel: 'O rei abençoou um marinheiro novo' }, { label: 'Ir pessoalmente ao cais', povoLabel: 'O rei foi ao cais abençoar um marinheiro', chron: 'O soberano apareceu no cais de {prov} para abençoar o filho de {nome}. O navio saiu com o povo cantando.' }] },
      { title: '{nome} pede um nome para a filha', text: '"Minha filha nasceu na semana passada e ainda não tem nome, Majestade. A mulher quer que o rei escolha. Eu disse que o rei tem mais o que fazer. Ela disse que eu fosse perguntar."', ops: [{ label: 'Mandar um presente e escolher o nome (150)', povoLabel: 'O rei deu nome a uma menina de aldeia' }, { label: 'Ir pessoalmente ao batizado', povoLabel: 'O rei foi ao batizado de uma menina de aldeia', chron: 'O soberano batizou com as próprias mãos a filha de {nome}, em {prov}. A menina não chorou.' }] },
    ],
    options: [
      { label: 'Mandar um presente e a bênção (150)', cost: 150, povo: 3, povoLabel: 'O rei abençoou um casamento de gente simples' },
      { label: 'Ir pessoalmente ao casamento', povo: 5, povoLabel: 'O rei dançou num casamento de aldeia', groups: [['casa:vaelmont', 'O plebeu foi dançar com camponeses', -1]], chron: 'O soberano apareceu sem aviso no casamento da filha de {nome}, em {prov}, e dançou até a vela acabar.' },
    ],
  },
  {
    id: 'moinho', face: 'mercador', who: 'Moleiro', fem: false,
    title: 'O moleiro {nome} quer cobrar mais',
    text: '"O grão subiu, a pedra gastou e o rio baixou. Peço licença para cobrar um quinto a mais na moagem em {prov}."',
    mais: [
      { title: 'O moleiro {nome} quer fechar a represa', text: '"Quero subir a represa do moinho dois palmos, Majestade. Moo o dobro, cobro o mesmo. Os de baixo do rio, em {prov}, reclamam da água. Mas pão é pão."', ops: [{ label: 'Dar a licença', povoLabel: 'O rei deixou o moleiro tirar a água dos outros' }, { label: 'Negar', povoLabel: 'O rei não deixou o moleiro fechar o rio' }] },
      { title: 'O moleiro {nome} quer a moagem obrigatória', text: '"Em {prov} tem gente moendo grão em casa, com pedra de mão, para não pagar a moagem. Peço que a coroa obrigue todo mundo a moer no moinho. É a lei antiga."', ops: [{ label: 'Dar a licença', povoLabel: 'O rei obrigou todos a moer no moinho' }, { label: 'Negar', povoLabel: 'O rei deixou o povo moer em casa' }] },
      { title: 'O moleiro {nome} quer uma segunda pedra', text: '"Com uma segunda pedra eu moo para a vila inteira antes do inverno. A licença custa nada para a coroa e me deixa cobrar um pouco a mais até pagar a pedra."', ops: [{ label: 'Dar a licença', povoLabel: 'O rei deixou o moleiro cobrar mais pela pedra nova' }, { label: 'Negar', povoLabel: 'O rei não deixou subir a moagem' }] },
      { title: 'O ferreiro {nome} quer cobrar mais', text: '"O ferro subiu e o carvão também. Peço licença para cobrar um quinto a mais pela ferradura e pela enxada em {prov}."', ops: [{ label: 'Dar a licença', povoLabel: 'O rei deixou o ferreiro cobrar mais' }, { label: 'Negar', povoLabel: 'O rei não deixou subir a ferradura' }] },
      { title: 'O barqueiro {nome} quer cobrar mais', text: '"O rio está mais forte e a corda mais cara. Peço licença para cobrar um quinto a mais na travessia em {prov}. Quem quiser molhar o pé, que vá a nado."', ops: [{ label: 'Dar a licença', povoLabel: 'O rei deixou o barqueiro cobrar mais' }, { label: 'Negar', povoLabel: 'O rei não deixou subir a travessia' }] },
      { title: 'O taverneiro {nome} quer vender depois do sino', text: '"Em {prov} a taverna fecha no sino da noite, por ordem antiga. Os tropeiros chegam depois. Peço licença para ficar aberto até a meia-noite."', ops: [{ label: 'Dar a licença', povoLabel: 'O rei deixou a taverna aberta de noite' }, { label: 'Negar', povoLabel: 'O rei manteve a taverna fechando cedo' }] },
    ],
    options: [
      { label: 'Dar a licença', gain: 200, povo: -3, povoLabel: 'O rei deixou o moleiro cobrar mais', groups: [['liga', 'O soberano entende de custos', 1]] },
      { label: 'Negar', povo: 2, povoLabel: 'O rei não deixou subir a moagem' },
    ],
  },
  {
    id: 'febre', face: 'clerigo', who: 'Irmã do hospital', fem: true,
    title: 'Febre num bairro de {prov}',
    text: '"Doze casas com febre na rua dos curtumes. Faltam lençóis, caldo e gente que não tenha medo de entrar."',
    mais: [
      { title: 'Tosse ruim nas crianças de {prov}', text: '"As crianças de {prov} estão com uma tosse que não passa e que já levou duas. Precisamos de mel, de lenha e de quem fique acordado com elas de noite."', ops: [{ label: 'Mandar mel e lenha (500)', povoLabel: 'O rei mandou socorro às crianças da tosse' }, { label: 'Fechar as casas até a tosse passar', povoLabel: 'O rei trancou as crianças doentes em casa' }] },
      { title: 'Diarreia no bairro do porto de {prov}', text: '"Desde que a água do poço velho mudou de cor, metade do bairro anda de barriga solta. Já enterramos três velhos. Precisamos de caldo e de água limpa."', ops: [{ label: 'Mandar caldo e água limpa (500)', povoLabel: 'O rei mandou socorro ao bairro doente' }, { label: 'Fechar o bairro até passar', povoLabel: 'O rei fechou o bairro doente com as pessoas dentro' }] },
      { title: 'Sarna no asilo de {prov}', text: '"O asilo dos velhos pegou sarna, Majestade. Os velhos se coçam até sangrar. Precisamos de enxofre, lençol novo e de alguém que não tenha nojo."', ops: [{ label: 'Mandar enxofre e lençóis (500)', povoLabel: 'O rei mandou socorro aos velhos do asilo' }, { label: 'Fechar o asilo até passar', povoLabel: 'O rei fechou o asilo com os velhos dentro' }] },
      { title: 'Bexiga em {prov}', text: '"Apareceu bexiga numa aldeia de {prov}. Já são vinte com as bolhas. Quem pegou e sobreviveu pode cuidar dos outros, mas alguém tem de pagar o pão deles."', ops: [{ label: 'Mandar pão e panos (500)', povoLabel: 'O rei mandou socorro à aldeia da bexiga' }, { label: 'Fechar a aldeia até passar', povoLabel: 'O rei fechou a aldeia da bexiga' }] },
      { title: 'Febre das águas em {prov}', text: '"Depois da cheia veio a febre das águas, Majestade. Treme de dia e queima de noite. Precisamos de casca de salgueiro, cobertor e gente para cavar valas."', ops: [{ label: 'Mandar casca, cobertor e gente (500)', povoLabel: 'O rei mandou socorro depois da cheia' }, { label: 'Fechar as casas até passar', povoLabel: 'O rei trancou os doentes da cheia' }] },
      { title: 'Os partos difíceis de {prov}', text: '"Três mães morreram parindo em {prov} este mês. A parteira velha morreu e a nova não sabe. Uma parteira de Valtheris, Majestade, só por um tempo."', ops: [{ label: 'Pagar uma parteira da capital (500)', povoLabel: 'O rei mandou uma parteira para as mães' }, { label: 'Dizer que parto é coisa de mulher', povoLabel: 'O rei deixou as mães sem parteira' }] },
    ],
    options: [
      { label: 'Mandar lençóis e caldo (500)', cost: 500, povo: 4, povoLabel: 'O rei mandou socorro à rua da febre', groups: [['igreja', 'O soberano socorreu os doentes', 2]] },
      { label: 'Fechar a rua até a febre passar', povo: -2, povoLabel: 'O rei fechou a rua da febre com as pessoas dentro' },
    ],
  },
  {
    id: 'lobo', face: 'campones', who: 'Pastor', fem: false,
    title: 'Lobos em {prov}',
    text: '"Os lobos desceram do monte. Levaram onze ovelhas em duas semanas. {nome} perdeu tudo o que tinha."',
    mais: [
      { title: 'Um urso em {prov}', text: '"Um urso velho desceu da serra e anda pelos pomares. Já quebrou duas colmeias e uma porteira. O pastor {nome} viu de perto e ainda não parou de tremer."', ops: [{ label: 'Pagar caçadores pelo urso (400)', povoLabel: 'O rei pagou caçadores contra o urso' }, { label: 'Mandar soldados caçar', povoLabel: 'O rei mandou soldados atrás do urso' }, { label: 'Dizer que urso é coisa da serra', povoLabel: 'O rei deixou a aldeia sozinha com o urso' }] },
      { title: 'Raposas nos galinheiros de {prov}', text: '"As raposas acabaram com as galinhas da aldeia em um mês. Sem galinha não tem ovo, e sem ovo a gente vende o quê? {nome} perdeu trinta."', ops: [{ label: 'Pagar por cada pele de raposa (400)', povoLabel: 'O rei pagou pelas raposas' }, { label: 'Mandar soldados caçar', povoLabel: 'O rei mandou soldados atrás das raposas' }, { label: 'Dizer que raposa é coisa de galinheiro', povoLabel: 'O rei deixou a aldeia sozinha com as raposas' }] },
      { title: 'Javalis nas roças de {prov}', text: '"Os javalis da mata reviram a roça de noite. Plantamos três vezes, colhemos nenhuma. {nome} passou a noite em cima de uma árvore com uma lança e não dormiu nada."', ops: [{ label: 'Pagar por cada javali (400)', povoLabel: 'O rei pagou pelos javalis' }, { label: 'Mandar soldados caçar', povoLabel: 'O rei mandou soldados atrás dos javalis' }, { label: 'Dizer que javali é coisa de roça', povoLabel: 'O rei deixou a aldeia sozinha com os javalis' }] },
      { title: 'Cobras no trigal de {prov}', text: '"Neste calor, o trigal virou ninho de cobra. Já picaram dois ceifeiros, e um não acordou. {nome} não quer mais entrar no campo, e ninguém culpa ele."', ops: [{ label: 'Pagar quem queima o mato e caça cobra (400)', povoLabel: 'O rei pagou a limpeza do trigal' }, { label: 'Mandar soldados limpar o campo', povoLabel: 'O rei mandou soldados ao trigal' }, { label: 'Dizer que cobra é coisa de campo', povoLabel: 'O rei deixou os ceifeiros com as cobras' }] },
      { title: 'Ratos no celeiro de {prov}', text: '"Os ratos comeram um quarto do grão guardado em {prov}. Gato não dá conta, veneno a gente não tem. {nome} perdeu metade do que ia vender."', ops: [{ label: 'Pagar gatos, veneno e caixas de pedra (400)', povoLabel: 'O rei pagou a guerra contra os ratos' }, { label: 'Mandar soldados ajudar', povoLabel: 'O rei mandou soldados caçar rato' }, { label: 'Dizer que rato é coisa de celeiro', povoLabel: 'O rei deixou a aldeia com os ratos' }] },
      { title: 'Cães sem dono em {prov}', text: '"Uma matilha de cães sem dono anda pelas estradas de {prov}. Morderam uma criança e mataram um bezerro. {nome} anda com um pau na mão até para buscar água."', ops: [{ label: 'Pagar quem recolhe os cães (400)', povoLabel: 'O rei mandou recolher os cães' }, { label: 'Mandar soldados acabar com a matilha', povoLabel: 'O rei mandou soldados atrás dos cães' }, { label: 'Dizer que cachorro é coisa de aldeia', povoLabel: 'O rei deixou a aldeia com os cães' }] },
    ],
    options: [
      { label: 'Pagar por cada pele de lobo (400)', cost: 400, povo: 3, povoLabel: 'O rei pagou pelos lobos' },
      { label: 'Mandar soldados caçar', povo: 3, povoLabel: 'O rei mandou soldados atrás dos lobos', groups: [['exercito', 'Mandaram a gente caçar lobo', -1]] },
      { label: 'Dizer que lobo é coisa de pastor', povo: -2, povoLabel: 'O rei deixou os pastores sozinhos com os lobos' },
    ],
  },
  {
    id: 'divida', familia: 'esmola', face: 'campones', who: 'Devedor', fem: false,
    title: '{nome} vai perder a casa por uma dívida',
    text: '"Devo 250 coroas a um agiota de {prov}. Ele quer a casa onde meu avô nasceu. Eu pago, Majestade, só preciso de tempo."',
    mais: [
      { title: '{nome} vai perder o barco por uma dívida', text: '"Devo 250 coroas ao armador de {prov}, que me vendeu o barco fiado. Um ano ruim de peixe e ele quer o barco de volta, com o que eu já paguei junto."', ops: [{ label: 'Pagar a dívida (250)', povoLabel: 'O rei salvou o barco de um pescador' }, { label: 'Mandar o armador esperar um ano', povoLabel: 'O rei mandou o armador esperar' }, { label: 'Dívida é dívida', povoLabel: 'O rei deixou o armador levar o barco' }] },
      { title: '{nome} empenhou a ferramenta', text: '"Empenhei o meu martelo e a bigorna para pagar o enterro do meu pai, Majestade. Sem ferramenta não trabalho, sem trabalho não pago. O agiota de {prov} ri disso."', ops: [{ label: 'Pagar a dívida (250)', povoLabel: 'O rei devolveu a ferramenta de um ferreiro' }, { label: 'Mandar o agiota esperar um ano', povoLabel: 'O rei mandou o agiota esperar' }, { label: 'Dívida é dívida', povoLabel: 'O rei deixou o agiota com a bigorna' }] },
      { title: '{nome} assinou sem saber ler', text: '"Assinei com uma cruz um papel do agiota de {prov}. Disseram que eram 100 coroas. O papel diz 250. Eu não sei ler, Majestade, mas sei contar."', ops: [{ label: 'Pagar a dívida (250)', povoLabel: 'O rei pagou a dívida de quem não sabia ler' }, { label: 'Mandar o agiota cobrar só os 100', povoLabel: 'O rei mandou o agiota cobrar o que foi combinado' }, { label: 'Papel assinado é papel assinado', povoLabel: 'O rei deixou o agiota cobrar o que inventou' }] },
      { title: '{nome} deve o dote da filha', text: '"Prometi um dote que eu não tinha para casar a minha filha bem, Majestade. Agora o sogro dela quer o dote, ou devolve a moça. São 250 coroas e o orgulho da família inteira."', ops: [{ label: 'Pagar o dote (250)', povoLabel: 'O rei pagou o dote de uma filha de pobre' }, { label: 'Mandar o sogro esperar um ano', povoLabel: 'O rei mandou o sogro esperar' }, { label: 'Promessa é promessa', povoLabel: 'O rei deixou o sogro cobrar o dote' }] },
      { title: '{nome} deve ao armazém de sementes', text: '"Comprei semente fiada no armazém de {prov}. Veio a seca e não nasceu nada. O dono quer o dinheiro da semente que não nasceu, e com juros."', ops: [{ label: 'Pagar a dívida (250)', povoLabel: 'O rei pagou a semente que não nasceu' }, { label: 'Mandar o armazém esperar a colheita', povoLabel: 'O rei mandou o armazém esperar' }, { label: 'Dívida é dívida', povoLabel: 'O rei deixou o armazém cobrar' }] },
      { title: '{nome} deve o aluguel da oficina', text: '"Sou tecelã, e o dono da oficina de {prov} subiu o aluguel três vezes desde a coroação. Atrasei dois meses. Ele quer o tear como pagamento."', ops: [{ label: 'Pagar o atrasado (250)', povoLabel: 'O rei pagou o aluguel de uma tecelã' }, { label: 'Mandar o dono esperar um ano', povoLabel: 'O rei mandou o dono esperar' }, { label: 'Dívida é dívida', povoLabel: 'O rei deixou o dono ficar com o tear' }] },
    ],
    options: [
      { label: 'Pagar a dívida (250)', cost: 250, povo: 3, povoLabel: 'O rei pagou a dívida de um pobre' },
      { label: 'Mandar o agiota esperar um ano', povo: 3, povoLabel: 'O rei mandou o agiota esperar', groups: [['liga', 'O soberano mexeu num contrato', -2]] },
      { label: 'Dívida é dívida', povo: -2, povoLabel: 'O rei deixou o agiota levar a casa', groups: [['liga', 'O soberano respeita contratos', 1]] },
    ],
  },
  {
    id: 'aprendiz', face: 'campones', who: 'Mãe', fem: true,
    title: '{nome} quer o filho na guilda',
    text: '"Meu filho tem mão de ferreiro, mas a guilda de {prov} só aceita filho de mestre. Uma carta sua abre a porta."',
    mais: [
      { title: '{nome} quer a filha no convento das letras', text: '"Minha filha aprendeu a ler sozinha, nas pedras da igreja de {prov}. O convento só aceita moça com dote. Uma carta sua e ela entra sem dote."', ops: [{ label: 'Escrever a carta', povoLabel: 'O rei pôs uma filha de pobre no convento das letras' }, { label: 'Respeitar a regra do convento', povoLabel: 'O rei não quis mexer no convento' }] },
      { title: '{nome} quer o filho na guarda do rei', text: '"Meu filho é o mais forte de {prov} e o mais burro também, Majestade. Na lavoura ele quebra a enxada. Na guarda do rei, quem sabe, quebra o inimigo."', ops: [{ label: 'Escrever a carta', povoLabel: 'O rei pôs um filho de pobre na guarda' }, { label: 'Respeitar a regra da guarda', povoLabel: 'O rei não quis o rapaz na guarda' }] },
      { title: '{nome} quer o filho de volta da guilda', text: '"O mestre da guilda de {prov} prende o meu filho a trabalhar de graça há sete anos. Aprendiz é por cinco. Uma carta sua e ele volta para casa com ofício."', ops: [{ label: 'Escrever a carta', povoLabel: 'O rei tirou um aprendiz das mãos do mestre' }, { label: 'Respeitar a regra da guilda', povoLabel: 'O rei deixou o mestre ficar com o aprendiz' }] },
      { title: '{nome} quer o filho na escola de pilotos', text: '"Meu filho conhece as estrelas melhor que o padre. A escola de pilotos de Altamar só aceita filho de armador. Uma carta sua e ele vira piloto em vez de pescador."', ops: [{ label: 'Escrever a carta', povoLabel: 'O rei pôs um filho de pobre na escola de pilotos' }, { label: 'Respeitar a regra da escola', povoLabel: 'O rei deixou a escola só para os armadores' }] },
      { title: '{nome} quer a filha na guilda das tecelãs', text: '"Minha filha tece melhor que as mestras, Majestade, mas a guilda de {prov} cobra entrada de cinco anos de trabalho. Uma carta sua e ela entra pela porta da frente."', ops: [{ label: 'Escrever a carta', povoLabel: 'O rei pôs uma filha de pobre na guilda' }, { label: 'Respeitar a regra da guilda', povoLabel: 'O rei não quis mexer na guilda' }] },
      { title: '{nome} quer o filho de volta do mosteiro', text: '"Dei meu filho ao mosteiro de {prov} quando o pai morreu, para não morrer de fome. Agora tenho pão, e ele quer voltar. O abade diz que o que é dado a Deus não se pede de volta."', ops: [{ label: 'Escrever a carta', povoLabel: 'O rei devolveu um menino à mãe' }, { label: 'Respeitar a regra do mosteiro', povoLabel: 'O rei deixou o menino com os monges' }] },
    ],
    options: [
      { label: 'Escrever a carta', povo: 2, povoLabel: 'O rei pôs um filho de pobre na guilda', groups: [['liga', 'O soberano se meteu nas guildas', -1]] },
      { label: 'Respeitar a regra da guilda', povo: -1, povoLabel: 'O rei deixou a guilda fechada aos pobres' },
    ],
  },
  {
    id: 'colheita', tema: 'granizo', face: 'campones', who: 'Lavradores',
    title: 'Granizo nos campos de {prov}',
    text: '"O granizo deitou o trigo de três aldeias. Se a coroa mandar semente, a gente planta de novo antes do frio."',
    mais: [
      { title: 'A geada queimou {prov}', text: '"Uma geada fora de hora queimou o trigo de quatro aldeias numa noite só. Com semente da coroa, ainda dá para plantar cevada antes do frio."', ops: [{ label: 'Mandar 300 sacas do celeiro', povoLabel: 'O rei mandou semente depois da geada' }, { label: 'Perdoar o imposto dessas aldeias (600)', povoLabel: 'O rei perdoou o imposto das aldeias da geada' }, { label: 'Dizer que o celeiro é do reino todo', povoLabel: 'O rei não ajudou depois da geada' }] },
      { title: 'A cheia levou a semente de {prov}', text: '"O rio subiu e levou a terra boa junto com a semente. Onde tinha campo agora tem areia. Se vier semente, a gente planta mais para cima, na encosta."', ops: [{ label: 'Mandar 300 sacas do celeiro', povoLabel: 'O rei mandou semente depois da cheia' }, { label: 'Perdoar o imposto dessas aldeias (600)', povoLabel: 'O rei perdoou o imposto das aldeias da cheia' }, { label: 'Dizer que o celeiro é do reino todo', povoLabel: 'O rei não ajudou depois da cheia' }] },
      { title: 'Gafanhotos em {prov}', text: '"Veio uma nuvem de gafanhoto do sul e comeu tudo o que era verde em dois dias. O padre benzeu. Os gafanhotos não ligaram. Sem semente não tem segunda chance."', ops: [{ label: 'Mandar 300 sacas do celeiro', povoLabel: 'O rei mandou semente depois dos gafanhotos' }, { label: 'Perdoar o imposto dessas aldeias (600)', povoLabel: 'O rei perdoou o imposto das aldeias dos gafanhotos' }, { label: 'Dizer que o celeiro é do reino todo', povoLabel: 'O rei não ajudou depois dos gafanhotos' }] },
      { title: 'A ferrugem no trigo de {prov}', text: '"O trigo pegou ferrugem, Majestade, aquela que deixa a espiga vermelha e vazia. Se a coroa mandar semente limpa, a gente queima o campo e planta de novo."', ops: [{ label: 'Mandar 300 sacas do celeiro', povoLabel: 'O rei mandou semente limpa depois da ferrugem' }, { label: 'Perdoar o imposto dessas aldeias (600)', povoLabel: 'O rei perdoou o imposto das aldeias da ferrugem' }, { label: 'Dizer que o celeiro é do reino todo', povoLabel: 'O rei não ajudou depois da ferrugem' }] },
      { title: 'O incêndio no campo de {prov}', text: '"Uma faísca da forja pegou no trigal seco e o fogo correu três léguas. Sobrou cinza. Com semente, a gente planta na cinza, que dizem que é boa."', ops: [{ label: 'Mandar 300 sacas do celeiro', povoLabel: 'O rei mandou semente depois do fogo' }, { label: 'Perdoar o imposto dessas aldeias (600)', povoLabel: 'O rei perdoou o imposto das aldeias queimadas' }, { label: 'Dizer que o celeiro é do reino todo', povoLabel: 'O rei não ajudou depois do fogo' }] },
      { title: 'A seca nas aldeias altas de {prov}', text: '"Nas aldeias altas de {prov} não chove desde a semeadura. O trigo nasceu e morreu. Se vier semente quando a chuva voltar, a gente ainda salva o ano."', ops: [{ label: 'Mandar 300 sacas do celeiro', povoLabel: 'O rei mandou semente depois da seca' }, { label: 'Perdoar o imposto dessas aldeias (600)', povoLabel: 'O rei perdoou o imposto das aldeias da seca' }, { label: 'Dizer que o celeiro é do reino todo', povoLabel: 'O rei não ajudou depois da seca' }] },
    ],
    options: [
      { label: 'Mandar 300 sacas do celeiro', grain: -300, povo: 5, povoLabel: 'O rei mandou semente depois do granizo' },
      { label: 'Perdoar o imposto dessas aldeias (600)', cost: 600, povo: 4, povoLabel: 'O rei perdoou o imposto das aldeias do granizo' },
      { label: 'Dizer que o celeiro é do reino todo', povo: -2, povoLabel: 'O rei não ajudou depois do granizo' },
    ],
  },
  {
    id: 'soldado', familia: 'esmola', face: 'soldado', who: 'Soldado velho', fem: false,
    title: '{nome} serviu 20 anos e quer uma terra',
    text: '"Vinte anos de Dorn, Majestade, e duas cicatrizes. Teodoro prometia um pedaço de terra a quem voltava. Eu voltei."',
    mais: [
      { title: '{nome} perdeu a perna no Dorn e quer uma pensão', text: '"Deixei a perna esquerda no Dorn, Majestade, e o resto de mim voltou para {prov}. Com uma perna não se lavra. Teodoro dava pensão a quem voltava inteiro pela metade."', ops: [{ label: 'Dar uma pensão e um pedaço de terra (300)', povoLabel: 'O rei amparou um soldado sem perna' }, { label: 'Dizer que a promessa era de Teodoro', povoLabel: 'O rei esqueceu um soldado sem perna' }] },
      { title: '{nome} quer enterrar o companheiro', text: '"O meu companheiro de vinte anos morreu de velho, sem família. Quero enterrar ele em {prov} com honra de soldado, com tambor. O capitão diz que isso é para oficial."', ops: [{ label: 'Pagar um enterro com tambor (300)', povoLabel: 'O rei enterrou um soldado com honra' }, { label: 'Dizer que tambor é para oficial', povoLabel: 'O rei negou honra a um soldado velho' }] },
      { title: '{nome} quer de volta a espada', text: '"Quando dei baixa, a guarnição de {prov} ficou com a minha espada. Era do meu pai, Majestade, não da coroa. Tem o nome dele no punho."', ops: [{ label: 'Devolver a espada e pagar a bainha (300)', povoLabel: 'O rei devolveu a espada do pai de um soldado' }, { label: 'Dizer que o que entra na guarnição é da coroa', povoLabel: 'O rei ficou com a espada de um soldado velho' }] },
      { title: '{nome} quer que o filho não vá para a guerra', text: '"Servi vinte anos, Majestade. Agora chamaram o meu filho, o único. Teodoro dizia que de cada casa ia um só. Da minha casa já fui eu."', ops: [{ label: 'Dispensar o filho e dar uma terra (300)', povoLabel: 'O rei dispensou o filho de um veterano' }, { label: 'Dizer que a promessa era de Teodoro', povoLabel: 'O rei levou o filho de um veterano' }] },
      { title: '{nome} quer a medalha que nunca veio', text: '"Segurei a ponte do Dorn com doze homens, em 1419. O capitão prometeu uma medalha. O capitão morreu, e a medalha também, parece."', ops: [{ label: 'Dar a medalha e uma terra (300)', povoLabel: 'O rei deu a medalha a um veterano' }, { label: 'Dizer que a promessa era do capitão', povoLabel: 'O rei esqueceu a ponte do Dorn' }] },
      { title: '{nome} não tem onde morar', text: '"Voltei da guarnição de {prov} depois de vinte anos, e a minha casa tinha outro dono. O juiz diz que eu sumi. Eu não sumi, Majestade. Eu estava servindo o rei."', ops: [{ label: 'Dar uma casa e um pedaço de terra (300)', povoLabel: 'O rei deu casa a um veterano' }, { label: 'Dizer que o juiz decide', povoLabel: 'O rei deixou um veterano sem casa' }] },
    ],
    options: [
      { label: 'Dar a terra prometida (300)', cost: 300, povo: 2, povoLabel: 'O rei cumpriu a promessa a um soldado velho', groups: [['exercito', 'O soberano cumpre o que Teodoro prometia', 3]] },
      { label: 'Dizer que a promessa era de Teodoro', povo: -1, povoLabel: 'O rei não cumpriu a promessa de Teodoro', groups: [['exercito', 'A promessa morreu com Teodoro', -3]] },
    ],
  },
  {
    id: 'poco', familia: 'obra', face: 'campones', who: 'Gente da aldeia',
    title: 'O poço de {prov} secou',
    text: '"O poço da praça secou e a água do rio está turva. As crianças de {prov} já estão com dor de barriga."',
    mais: [
      { title: 'A fonte de {prov} está podre', text: '"A fonte da aldeia está com gosto de ferrugem e cheiro de ovo. Os velhos dizem que é castigo. Eu digo que é o curtume que abriram rio acima."', ops: [{ label: 'Pagar uma fonte nova, longe do curtume (600)', povoLabel: 'O rei deu água limpa à aldeia' }, { label: 'Mandar ferver a água', povoLabel: 'O rei mandou a aldeia ferver a água podre' }] },
      { title: 'A cisterna de {prov} rachou', text: '"A cisterna que guarda a água de chuva rachou de cima a baixo. Este ano choveu pouco, e o que choveu escorreu pela rachadura. A gente vai beber o quê, em agosto?"', ops: [{ label: 'Pagar a cisterna nova (600)', povoLabel: 'O rei deu uma cisterna à aldeia' }, { label: 'Mandar buscar água no rio', povoLabel: 'O rei mandou a aldeia buscar água no rio' }] },
      { title: 'O aqueduto velho de {prov} entupiu', text: '"O aqueduto que traz água da serra para {prov} entupiu de raiz e de lama. Alguém tem que subir e limpar, e alguém tem que pagar quem sobe."', ops: [{ label: 'Pagar quem limpa o aqueduto (600)', povoLabel: 'O rei devolveu a água da serra' }, { label: 'Mandar a aldeia subir e limpar', povoLabel: 'O rei mandou a aldeia limpar o próprio aqueduto' }] },
      { title: 'O rio de {prov} mudou de lugar', text: '"Depois da cheia, o rio mudou de leito e passou longe da aldeia. Agora a água fica a uma hora de caminhada. Um poço fundo, Majestade, e a gente não precisa andar."', ops: [{ label: 'Pagar um poço fundo (600)', povoLabel: 'O rei cavou um poço para a aldeia' }, { label: 'Mandar buscar água no rio novo', povoLabel: 'O rei mandou a aldeia andar até o rio' }] },
      { title: 'O lavadouro de {prov} entupiu', text: '"O lavadouro onde as mulheres lavam a roupa entupiu, e a água parada criou mosquito. Já tem febre de mosquito em três casas."', ops: [{ label: 'Pagar o lavadouro novo (600)', povoLabel: 'O rei refez o lavadouro' }, { label: 'Mandar lavar a roupa no rio', povoLabel: 'O rei mandou as mulheres lavarem no rio' }] },
      { title: 'O bebedouro do gado de {prov} secou', text: '"O bebedouro dos bois secou e o gado bebe na fonte das pessoas. Agora a fonte tem gosto de boi. Um bebedouro separado, Majestade, e cada um bebe no seu."', ops: [{ label: 'Pagar o bebedouro (600)', povoLabel: 'O rei separou a água do gado' }, { label: 'Mandar ferver a água da fonte', povoLabel: 'O rei mandou ferver a água com gosto de boi' }] },
    ],
    options: [
      { label: 'Pagar um poço novo (600)', cost: 600, povo: 4, povoLabel: 'O rei pagou o poço novo' },
      { label: 'Mandar ferver a água do rio', povo: 0, povoLabel: 'O rei mandou ferver a água do rio' },
    ],
  },
  {
    id: 'bruxa', face: 'clerigo', who: 'Padre da paróquia', fem: false,
    title: 'Acusam {nome} de bruxaria',
    text: '"A vaca do ferreiro morreu e o povo de {prov} diz que foi {nome}, a curandeira. Querem queimar a cabana dela."',
    mais: [
      { title: 'Acusam {nome} de secar o leite das vacas', text: '"As vacas de três casas secaram na mesma semana, e o povo de {prov} diz que foi {nome}, a parteira, que olhou torto para elas. Já pintaram uma cruz na porta dela."', ops: [{ label: 'Proteger a parteira', povoLabel: 'O rei protegeu uma parteira acusada de bruxa' }, { label: 'Entregar o caso à Ordem', povoLabel: 'O rei entregou a parteira aos padres' }, { label: 'Mandar um juiz ouvir as duas partes (200)', povoLabel: 'O rei mandou um juiz no caso da parteira' }] },
      { title: 'Acusam {nome} de trazer a chuva de pedra', text: '"Depois da chuva de pedra, acharam ervas penduradas na janela de {nome}, a viúva do moleiro. O povo de {prov} quer afogar ela no açude para ver se boia."', ops: [{ label: 'Proteger a viúva', povoLabel: 'O rei protegeu uma viúva acusada de bruxa' }, { label: 'Entregar o caso à Ordem', povoLabel: 'O rei entregou a viúva aos padres' }, { label: 'Mandar um juiz ouvir as duas partes (200)', povoLabel: 'O rei mandou um juiz no caso da viúva' }] },
      { title: 'Acusam {nome} de falar com os mortos', text: '"{nome}, a filha do coveiro de {prov}, conversa sozinha no cemitério. A menina é só triste, Majestade. Mas o povo já juntou lenha."', ops: [{ label: 'Proteger a menina', povoLabel: 'O rei protegeu a filha do coveiro' }, { label: 'Entregar o caso à Ordem', povoLabel: 'O rei entregou a menina aos padres' }, { label: 'Mandar um juiz ouvir as duas partes (200)', povoLabel: 'O rei mandou um juiz no caso da menina' }] },
      { title: 'Acusam {nome} de envenenar o poço', text: '"O poço de {prov} ficou ruim, e o povo diz que foi {nome}, a estrangeira que vende ervas. Ela fala outra língua e não vai à missa. Já quebraram a janela dela."', ops: [{ label: 'Proteger a estrangeira', povoLabel: 'O rei protegeu a estrangeira das ervas' }, { label: 'Entregar o caso à Ordem', povoLabel: 'O rei entregou a estrangeira aos padres' }, { label: 'Mandar um juiz ouvir as duas partes (200)', povoLabel: 'O rei mandou um juiz no caso do poço' }] },
      { title: 'Acusam {nome} de enfeitiçar o filho do senhor', text: '"O filho do senhor de {prov} se apaixonou por {nome}, a filha do porqueiro. O senhor diz que foi feitiço. O padre diz que foi primavera. O povo está do lado do senhor."', ops: [{ label: 'Proteger a moça', povoLabel: 'O rei protegeu a filha do porqueiro' }, { label: 'Entregar o caso à Ordem', povoLabel: 'O rei entregou a moça aos padres' }, { label: 'Mandar um juiz ouvir as duas partes (200)', povoLabel: 'O rei mandou um juiz no caso do feitiço' }] },
      { title: 'Acusam {nome} de chamar a peste', text: '"{nome} enterrou o marido com um rito antigo, de antes da Ordem, e na semana seguinte veio a febre. Em {prov}, já chamam ela de bruxa na cara."', ops: [{ label: 'Proteger a viúva', povoLabel: 'O rei protegeu a viúva do rito antigo' }, { label: 'Entregar o caso à Ordem', povoLabel: 'O rei entregou a viúva aos padres' }, { label: 'Mandar um juiz ouvir as duas partes (200)', povoLabel: 'O rei mandou um juiz no caso do rito' }] },
    ],
    options: [
      { label: 'Proteger a curandeira', povo: -1, povoLabel: 'O rei protegeu uma curandeira acusada', groups: [['igreja', 'O soberano protege quem a Ordem suspeita', -2]] },
      { label: 'Entregar o caso à Ordem', povo: 1, povoLabel: 'O rei entregou a curandeira à Ordem', groups: [['igreja', 'O soberano respeita o juízo da Ordem', 2]] },
      { label: 'Mandar um juiz ouvir as duas partes (200)', cost: 200, povo: 2, povoLabel: 'O rei mandou um juiz ouvir a curandeira e o ferreiro' },
    ],
  },
  {
    id: 'feira', familia: 'obra', face: 'mercador', who: 'Mercadores da vila',
    title: '{prov} quer uma feira nova',
    text: '"Com uma feira por mês, os mercadores de fora param aqui. Só precisamos da licença da coroa e de um pouco para as barracas."',
    mais: [
      { title: '{prov} quer um mercado coberto', text: '"Na chuva, o mercado de {prov} vira lama e a farinha molha. Um telhado de madeira, Majestade, e a gente vende o ano inteiro."', ops: [{ label: 'Dar licença e o telhado (500)', povoLabel: 'O rei cobriu o mercado' }, { label: 'Só a licença', povoLabel: 'O rei deu a licença e mais nada' }] },
      { title: '{prov} quer uma estalagem na estrada', text: '"Os tropeiros passam direto por {prov} porque não tem onde dormir. Uma estalagem e um estábulo, e eles param, comem e compram."', ops: [{ label: 'Dar licença e a madeira da estalagem (500)', povoLabel: 'O rei ajudou a abrir a estalagem' }, { label: 'Só a licença', povoLabel: 'O rei deu a licença e mais nada' }] },
      { title: '{prov} quer pesos iguais aos da capital', text: '"Em {prov} cada vendedor tem o seu peso, e ninguém confia em ninguém. Uma balança da coroa na praça, com o selo do rei, e o comércio dobra."', ops: [{ label: 'Mandar a balança da coroa e o fiscal (500)', povoLabel: 'O rei mandou a balança da coroa' }, { label: 'Só a ordem, sem balança', povoLabel: 'O rei mandou ordem e mais nada' }] },
      { title: '{prov} quer um porto de barcaças', text: '"O rio é fundo o bastante para barcaça, mas não tem onde encostar. Um atracadouro, Majestade, e o trigo de {prov} desce até a capital pela metade do preço."', ops: [{ label: 'Dar licença e o atracadouro (500)', povoLabel: 'O rei fez o atracadouro das barcaças' }, { label: 'Só a licença', povoLabel: 'O rei deu a licença e mais nada' }] },
      { title: '{prov} quer uma feira de gado', text: '"Os criadores de {prov} levam o gado três dias de estrada para vender. Uma feira de gado aqui, e quem vem de longe somos nós que recebemos."', ops: [{ label: 'Dar licença e o curral (500)', povoLabel: 'O rei abriu a feira de gado' }, { label: 'Só a licença', povoLabel: 'O rei deu a licença e mais nada' }] },
      { title: '{prov} quer um mercado de peixe', text: '"O peixe de {prov} é vendido no chão da praça, no sol. Uma banca de pedra e um poço de gelo, Majestade, e o peixe chega fresco até à serra."', ops: [{ label: 'Dar licença e as bancas (500)', povoLabel: 'O rei fez o mercado de peixe' }, { label: 'Só a licença', povoLabel: 'O rei deu a licença e mais nada' }] },
    ],
    options: [
      { label: 'Dar licença e barracas (500)', cost: 500, povo: 3, povoLabel: 'O rei deu uma feira à vila', groups: [['liga', 'O soberano abre mercados', 1]] },
      { label: 'Só a licença', povo: 1, povoLabel: 'O rei deu a licença da feira, sem ajuda' },
    ],
  },
  {
    id: 'desertor', familia: 'lei', face: 'soldado', who: 'Sargento', fem: false,
    title: 'Pegaram {nome}, desertor',
    text: '"{nome} fugiu da guarnição de {prov} para ver a mulher parir. Voltou sozinho três dias depois. O regulamento manda enforcar."',
    mais: [
      { title: 'Pegaram {nome} dormindo no posto', text: '"{nome} dormiu de vigia na muralha de {prov}, Majestade. Não aconteceu nada. Mas podia. O regulamento manda enforcar quem dorme no posto."', ops: [{ label: 'Cumprir o regulamento', povoLabel: 'O rei enforcou um soldado que dormiu no posto', chron: 'Em {prov}, {nome} foi enforcado por dormir de vigia. Nenhum soldado de lá dormiu na semana seguinte. Nem nas outras.' }, { label: 'Perdoar, porque nada aconteceu', povoLabel: 'O rei perdoou um soldado que dormiu no posto' }, { label: 'Trocar a forca por um mês de prisão', povoLabel: 'O rei trocou a forca por prisão' }] },
      { title: 'Pegaram {nome} vendendo a ração', text: '"{nome} vendia o pão da guarnição de {prov} na feira para mandar dinheiro para casa. Os outros comiam menos. O regulamento manda enforcar."', ops: [{ label: 'Cumprir o regulamento', povoLabel: 'O rei enforcou um soldado que vendia a ração', chron: 'Em {prov}, {nome} foi enforcado por vender o pão da guarnição. A família dele não recebeu mais nada.' }, { label: 'Perdoar, porque era para a família', povoLabel: 'O rei perdoou um soldado que vendia a ração' }, { label: 'Trocar a forca por um mês de prisão', povoLabel: 'O rei trocou a forca por prisão' }] },
      { title: 'Pegaram {nome} brigando com um oficial', text: '"{nome} deu um soco num oficial da guarnição de {prov}. O oficial chamou a mãe dele de coisa que não repito. O regulamento manda enforcar quem bate em oficial."', ops: [{ label: 'Cumprir o regulamento', povoLabel: 'O rei enforcou um soldado que bateu num oficial', chron: 'Em {prov}, {nome} foi enforcado por um soco. O oficial ficou com o olho roxo e o cargo.' }, { label: 'Perdoar, por causa da mãe', povoLabel: 'O rei perdoou um soldado que defendeu a mãe' }, { label: 'Trocar a forca por um mês de prisão', povoLabel: 'O rei trocou a forca por prisão' }] },
      { title: 'Pegaram {nome} jogando em serviço', text: '"{nome} perdeu o cavalo da guarnição de {prov} num jogo de dados, Majestade. O cavalo era da coroa. O regulamento manda enforcar quem perde bem do rei."', ops: [{ label: 'Cumprir o regulamento', povoLabel: 'O rei enforcou um soldado por um cavalo perdido no jogo', chron: 'Em {prov}, {nome} foi enforcado por um cavalo perdido no dado. O ganhador devolveu o cavalo na manhã seguinte.' }, { label: 'Perdoar, se o cavalo voltar', povoLabel: 'O rei perdoou um soldado jogador' }, { label: 'Trocar a forca por um mês de prisão', povoLabel: 'O rei trocou a forca por prisão' }] },
      { title: 'Pegaram {nome} fugindo com a filha do capitão', text: '"{nome} fugiu da guarnição de {prov} com a filha do capitão. Foram pegos na estrada, de mãos dadas. O capitão quer a forca, a filha quer o casamento."', ops: [{ label: 'Cumprir o regulamento', povoLabel: 'O rei enforcou um soldado apaixonado', chron: 'Em {prov}, {nome} foi enforcado na frente da filha do capitão. Ela não falou mais com o pai.' }, { label: 'Perdoar e casar os dois', povoLabel: 'O rei casou um soldado com a filha do capitão' }, { label: 'Trocar a forca por um mês de prisão', povoLabel: 'O rei trocou a forca por prisão' }] },
      { title: 'Pegaram {nome} recusando ordem', text: '"O oficial mandou {nome} queimar a casa de um devedor em {prov}, com a família dentro do quintal. Ele recusou. O regulamento manda enforcar quem recusa ordem."', ops: [{ label: 'Cumprir o regulamento', povoLabel: 'O rei enforcou um soldado que não quis queimar uma casa', chron: 'Em {prov}, {nome} foi enforcado por não queimar uma casa. A família que ele poupou foi ao enterro.' }, { label: 'Perdoar, porque a ordem era errada', povoLabel: 'O rei perdoou um soldado que recusou uma ordem errada' }, { label: 'Trocar a forca por um mês de prisão', povoLabel: 'O rei trocou a forca por prisão' }] },
    ],
    options: [
      { label: 'Cumprir o regulamento', povo: -3, povoLabel: 'O rei enforcou um soldado que foi ver o filho nascer', groups: [['exercito', 'Disciplina é disciplina', 2]], chron: 'Em {prov}, {nome} foi enforcado por deserção. Tinha voltado sozinho.' },
      { label: 'Perdoar, porque ele voltou', povo: 3, povoLabel: 'O rei perdoou um soldado que voltou sozinho', groups: [['exercito', 'Agora qualquer um foge e volta', -2]] },
      { label: 'Trocar a forca por um mês de prisão', povo: 1, povoLabel: 'O rei trocou a forca por prisão', groups: [['exercito', 'O soberano pesa a lei', 0.5]] },
    ],
  },
  {
    id: 'escola', familia: 'obra', face: 'clerigo', who: 'Irmão leigo', fem: false,
    title: 'Uma escola para as crianças de {prov}',
    text: '"Tenho sala, tenho giz e tenho paciência. Falta pão para as crianças que vêm aprender em vez de ir para o campo."',
    mais: [
      { title: 'Uma escola de ofícios em {prov}', text: '"Quero ensinar os meninos de {prov} a contar e a medir, para não serem roubados na feira. Tenho a sala. Falta pão para quem troca o campo pela lousa."', ops: [{ label: 'Pagar o pão dos meninos (350)', povoLabel: 'O rei pagou a escola de ofícios' }, { label: 'Dizer que lugar de menino é o campo', povoLabel: 'O rei disse que menino não precisa de conta' }] },
      { title: 'Livros para a escola de {prov}', text: '"A escola de {prov} tem trinta crianças e um livro, Majestade. Um só, de rezas, com as páginas soltas. Com seis livros eu faço milagre."', ops: [{ label: 'Pagar os livros (350)', povoLabel: 'O rei mandou livros para a escola' }, { label: 'Dizer que um livro basta', povoLabel: 'O rei achou que um livro bastava' }] },
      { title: 'Uma escola para as meninas de {prov}', text: '"As meninas de {prov} aprendem a contar ovos e mais nada. Eu ensinaria as letras, se as mães pudessem dispensar as filhas da roça duas horas por dia."', ops: [{ label: 'Pagar o pão das meninas (350)', povoLabel: 'O rei pagou a escola das meninas' }, { label: 'Dizer que lugar de menina é a roça', povoLabel: 'O rei disse que menina não precisa de letra' }] },
      { title: 'Uma escola de música em {prov}', text: '"Os meninos de {prov} cantam na igreja como anjos e no campo como corvos. Com pão e uma flauta para cada um, faço um coro que a capital vai querer ouvir."', ops: [{ label: 'Pagar o pão e as flautas (350)', povoLabel: 'O rei pagou o coro dos meninos' }, { label: 'Dizer que música não enche barriga', povoLabel: 'O rei achou que música não enche barriga' }] },
      { title: 'Uma escola de remédios em {prov}', text: '"Sei ervas, Majestade, e não tenho a quem ensinar. Se a coroa pagar o pão de três aprendizes, {prov} terá curandeiro quando eu morrer, que vai ser logo."', ops: [{ label: 'Pagar o pão dos aprendizes (350)', povoLabel: 'O rei pagou os aprendizes do curandeiro' }, { label: 'Dizer que remédio é coisa de físico', povoLabel: 'O rei deixou o curandeiro sem aprendiz' }] },
      { title: 'Uma escola noturna em {prov}', text: '"Os adultos de {prov} querem aprender a ler, depois do trabalho, à luz de vela. Vela custa. Se a coroa pagar as velas e um pão, eu ensino de graça."', ops: [{ label: 'Pagar as velas e o pão (350)', povoLabel: 'O rei pagou a escola da noite' }, { label: 'Dizer que adulto não aprende mais', povoLabel: 'O rei disse que adulto não aprende mais' }] },
    ],
    options: [
      { label: 'Pagar o pão das crianças (350)', cost: 350, povo: 3, povoLabel: 'O rei pagou a escola das crianças', groups: [['igreja', 'O soberano ensina os pobres', 1]] },
      { label: 'Dizer que lugar de criança é o campo', povo: -1, povoLabel: 'O rei não quis escola para os pobres' },
    ],
  },
  {
    id: 'herdeiros', face: 'campones', who: 'Irmãos',
    title: 'Os filhos de {nome} brigam pela herança',
    text: '"Nosso pai morreu sem testamento. O mais velho quer tudo, os três mais novos não querem nada dividido em migalhas. Em {prov}, ninguém se fala mais."',
    mais: [
      { title: 'Os filhos de {nome} brigam pelo moinho', text: '"Nosso pai deixou um moinho e quatro filhos. Moinho não se divide em quatro, Majestade. Em {prov}, já tem irmão dormindo com faca debaixo do travesseiro."', ops: [{ label: 'O moinho fica com o mais velho, como manda o costume', povoLabel: 'O rei deu o moinho ao mais velho' }, { label: 'Moinho de todos, lucro dividido', povoLabel: 'O rei mandou os irmãos dividirem o moinho' }] },
      { title: 'Os filhos de {nome} brigam pela vaca', text: '"Nosso pai deixou uma vaca. Só uma. O mais velho quer a vaca, o do meio quer o leite, o mais novo quer o bezerro que ainda nem nasceu. Em {prov} já fazem apostas."', ops: [{ label: 'A vaca fica com o mais velho, como manda o costume', povoLabel: 'O rei deu a vaca ao mais velho' }, { label: 'Dividir leite, bezerro e vaca', povoLabel: 'O rei dividiu a vaca entre os irmãos' }] },
      { title: 'A filha de {nome} quer a herança', text: '"Nosso pai deixou a oficina para os filhos homens, mas quem trabalhava nela era a irmã. Os irmãos nunca pegaram numa ferramenta. Ela quer a parte dela, e em {prov} ninguém sabe o que diz a lei."', ops: [{ label: 'A oficina fica com os filhos, como manda o costume', povoLabel: 'O rei deixou a oficina com os irmãos' }, { label: 'Dar à filha a parte dela', povoLabel: 'O rei deu herança a uma filha' }] },
      { title: 'Os filhos de {nome} brigam pelo barco', text: '"Nosso pai deixou um barco de pesca e três filhos. O barco só cabe dois. O que fica em terra diz que é roubo. Em {prov}, um já empurrou o outro do cais."', ops: [{ label: 'O barco fica com o mais velho, como manda o costume', povoLabel: 'O rei deu o barco ao mais velho' }, { label: 'Revezar o barco e dividir o peixe', povoLabel: 'O rei mandou os irmãos dividirem o barco' }] },
      { title: 'Os filhos de {nome} brigam pela taverna', text: '"Nosso pai deixou a taverna. O mais velho quer vender, o mais novo quer servir, e o do meio quer beber. Em {prov}, ninguém sabe mais quem manda no balcão."', ops: [{ label: 'A taverna fica com o mais velho, como manda o costume', povoLabel: 'O rei deu a taverna ao mais velho' }, { label: 'Dividir o lucro em partes iguais', povoLabel: 'O rei dividiu a taverna entre os irmãos' }] },
      { title: 'O bastardo de {nome} quer a parte dele', text: '"Nosso pai tinha outro filho, de outra mulher, e todo mundo em {prov} sabia. Agora o pai morreu e ele quer a parte dele. A lei não diz nada de filho assim."', ops: [{ label: 'Tudo para os filhos da casa, como manda o costume', povoLabel: 'O rei deixou o bastardo sem nada' }, { label: 'Dividir em partes iguais, com ele junto', povoLabel: 'O rei deu herança a um bastardo' }] },
    ],
    options: [
      { label: 'Tudo para o mais velho, como manda o costume', povo: -1, povoLabel: 'O rei deu a herança ao filho mais velho', groups: [['casa:vaelmont', 'O soberano respeita o costume', 1]] },
      { label: 'Dividir em partes iguais', povo: 2, povoLabel: 'O rei dividiu uma herança em partes iguais' },
    ],
  },
  {
    id: 'incendio', familia: 'obra', face: 'campones', who: 'Gente da rua',
    title: 'Incêndio numa rua de {prov}',
    text: '"Pegou fogo na padaria e levou nove casas. Ninguém morreu, graças à Ordem. Mas tem família dormindo na praça."',
    mais: [
      { title: 'O celeiro da aldeia pegou fogo em {prov}', text: '"Um raio caiu no celeiro da aldeia e queimou o grão de todo mundo. O inverno vem aí e as famílias de {prov} não têm o que guardar."', ops: [{ label: 'Pagar madeira e telhas (900)', povoLabel: 'O rei reconstruiu o celeiro da aldeia' }, { label: 'Abrir o celeiro real para a aldeia (200 sacas)', povoLabel: 'O rei abriu o celeiro para quem perdeu o grão' }, { label: 'Dizer que raio é coisa dos céus', povoLabel: 'O rei deixou a aldeia sem grão' }] },
      { title: 'O vento derrubou as casas de {prov}', text: '"Um vento forte arrancou os telhados de palha de meia aldeia. Tem família dormindo no curral, junto com os bichos, que pelo menos são quentes."', ops: [{ label: 'Pagar madeira e telhas (900)', povoLabel: 'O rei refez os telhados da aldeia' }, { label: 'Abrir o celeiro para quem perdeu tudo (200 sacas)', povoLabel: 'O rei abriu o celeiro para quem ficou sem teto' }, { label: 'Dizer que vento é coisa dos céus', povoLabel: 'O rei deixou a aldeia no curral' }] },
      { title: 'O fogo levou o curtume de {prov}', text: '"O curtume pegou fogo e o fogo pulou para as casas dos curtidores. Ninguém morreu. Mas sem curtume não tem trabalho, e sem trabalho não tem casa nova."', ops: [{ label: 'Pagar madeira e telhas (900)', povoLabel: 'O rei refez o curtume e as casas' }, { label: 'Abrir o celeiro para quem perdeu tudo (200 sacas)', povoLabel: 'O rei abriu o celeiro para os curtidores' }, { label: 'Dizer que o dono do curtume paga', povoLabel: 'O rei deixou os curtidores com o patrão' }] },
      { title: 'A tempestade levou o porto de {prov}', text: '"A tempestade jogou os barcos contra o cais e afundou metade. Os pescadores de {prov} estão em terra, sem barco e sem peixe."', ops: [{ label: 'Pagar madeira para barcos novos (900)', povoLabel: 'O rei refez os barcos dos pescadores' }, { label: 'Abrir o celeiro para as famílias (200 sacas)', povoLabel: 'O rei deu grão aos pescadores sem barco' }, { label: 'Dizer que o mar dá e o mar tira', povoLabel: 'O rei deixou os pescadores em terra' }] },
      { title: 'A enchente levou as casas de baixo de {prov}', text: '"O rio subiu de noite e levou as casas da parte de baixo de {prov}. As famílias estão na igreja, em cima dos bancos."', ops: [{ label: 'Pagar madeira e telhas (900)', povoLabel: 'O rei refez as casas da enchente' }, { label: 'Abrir o celeiro para quem perdeu tudo (200 sacas)', povoLabel: 'O rei deu grão a quem perdeu a casa na enchente' }, { label: 'Dizer que quem mora na beira sabe o risco', povoLabel: 'O rei deixou as famílias na igreja' }] },
      { title: 'O fogo levou a oficina dos carpinteiros de {prov}', text: '"A oficina dos carpinteiros pegou fogo, com a madeira seca de um ano inteiro. Doze famílias viviam dela. Agora vivem de pedir."', ops: [{ label: 'Pagar madeira e ferramentas (900)', povoLabel: 'O rei refez a oficina dos carpinteiros' }, { label: 'Abrir o celeiro para as famílias (200 sacas)', povoLabel: 'O rei deu grão às famílias dos carpinteiros' }, { label: 'Dizer que o mestre da oficina paga', povoLabel: 'O rei deixou os carpinteiros com o mestre' }] },
    ],
    options: [
      { label: 'Pagar madeira e telhas (900)', cost: 900, povo: 5, povoLabel: 'O rei reconstruiu a rua que pegou fogo' },
      { label: 'Abrir o celeiro para quem perdeu tudo (200 sacas)', grain: -200, povo: 3, povoLabel: 'O rei deu grão a quem perdeu a casa no fogo' },
      { label: 'Dizer que o padeiro paga', povo: -2, povoLabel: 'O rei mandou o padeiro pagar o incêndio sozinho' },
    ],
  },
  {
    id: 'peso', familia: 'lei', face: 'mercador', who: 'Fiscal do mercado', fem: false,
    title: 'Balança falsa no mercado de {prov}',
    text: '"O vendedor de sal {nome} usava pedra oca na balança. Roubou um pouco de cada um durante anos. O povo quer a cabeça dele."',
    mais: [
      { title: 'Vinho batizado no mercado de {prov}', text: '"O taverneiro {nome} punha água no vinho, metade e metade, há anos. Descobriram porque um bêbado ficou sóbrio. O povo de {prov} quer ver ele no tronco."', ops: [{ label: 'Multa pesada e os barris quebrados na praça', povoLabel: 'O rei quebrou os barris do taverneiro' }, { label: 'Expulsar ele de {prov}', povoLabel: 'O rei expulsou o taverneiro' }, { label: 'Uma advertência', povoLabel: 'O rei passou a mão na cabeça do taverneiro' }] },
      { title: 'Farinha com areia no mercado de {prov}', text: '"O moleiro {nome} misturava areia na farinha. Três dentes quebrados só este mês. O povo de {prov} quer que ele coma a própria farinha."', ops: [{ label: 'Multa pesada e a farinha jogada no rio', povoLabel: 'O rei castigou o moleiro da areia' }, { label: 'Expulsar ele de {prov}', povoLabel: 'O rei expulsou o moleiro da areia' }, { label: 'Uma advertência', povoLabel: 'O rei passou a mão na cabeça do moleiro' }] },
      { title: 'Lã molhada no mercado de {prov}', text: '"O tosquiador {nome} molhava a lã antes de pesar, para pesar mais. Os tecelões de {prov} pagaram água a preço de lã durante anos."', ops: [{ label: 'Multa pesada e a balança quebrada na praça', povoLabel: 'O rei castigou o tosquiador' }, { label: 'Expulsar ele de {prov}', povoLabel: 'O rei expulsou o tosquiador' }, { label: 'Uma advertência', povoLabel: 'O rei passou a mão na cabeça do tosquiador' }] },
      { title: 'Leite aguado no mercado de {prov}', text: '"A leiteira {nome} punha água no leite, e as crianças de {prov} cresciam magras sem saber por quê. O povo quer a balde dela virado na cabeça."', ops: [{ label: 'Multa pesada e os baldes virados na praça', povoLabel: 'O rei castigou a leiteira' }, { label: 'Expulsar ela de {prov}', povoLabel: 'O rei expulsou a leiteira' }, { label: 'Uma advertência', povoLabel: 'O rei passou a mão na cabeça da leiteira' }] },
      { title: 'Carne velha no açougue de {prov}', text: '"O açougueiro {nome} vendia carne de bicho morto de doença, salgada para esconder o cheiro. Meia rua passou mal. O povo de {prov} quer fechar o açougue com ele dentro."', ops: [{ label: 'Multa pesada e a carne queimada na praça', povoLabel: 'O rei castigou o açougueiro' }, { label: 'Expulsar ele de {prov}', povoLabel: 'O rei expulsou o açougueiro' }, { label: 'Uma advertência', povoLabel: 'O rei passou a mão na cabeça do açougueiro' }] },
      { title: 'Moeda raspada no mercado de {prov}', text: '"O cambista {nome} raspava as moedas da coroa e vendia o pó de prata. Cada moeda que passava por ele saía mais leve. O povo de {prov} quer ver as mãos dele."', ops: [{ label: 'Multa pesada e a balança quebrada na praça', povoLabel: 'O rei castigou o cambista' }, { label: 'Expulsar ele de {prov}', povoLabel: 'O rei expulsou o cambista' }, { label: 'Uma advertência', povoLabel: 'O rei passou a mão na cabeça do cambista' }] },
    ],
    options: [
      { label: 'Multa pesada e balança quebrada na praça', gain: 300, povo: 3, povoLabel: 'O rei multou o vendedor da balança falsa' },
      { label: 'Expulsar ele de {prov}', povo: 2, povoLabel: 'O rei expulsou o vendedor da balança falsa' },
      { label: 'Uma advertência', povo: -2, povoLabel: 'O rei passou a mão na cabeça do vendedor ladrão', groups: [['liga', 'O soberano não persegue mercadores', 1]] },
    ],
  },
  {
    id: 'orfaos', familia: 'obra', face: 'clerigo', who: 'Madre do orfanato', fem: true,
    title: 'O orfanato de {prov} está cheio',
    text: '"Trinta e duas crianças e camas para vinte. No inverno, elas dormem de três em três para não passar frio."',
    mais: [
      { title: 'Os órfãos da guerra em {prov}', text: '"Desde a última guerra, chegam crianças filhas de soldado que não voltou. Dezoito este ano. Elas perguntam pelo pai, Majestade, e eu digo que ele está servindo o rei."', ops: [{ label: 'Pagar camas e cobertores (450)', povoLabel: 'O rei acolheu os órfãos da guerra' }, { label: 'Mandar os maiores para aprender um ofício', povoLabel: 'O rei mandou os órfãos da guerra trabalhar' }] },
      { title: 'O orfanato de {prov} não tem roupa de inverno', text: '"Elas cresceram e as roupas não. Metade anda de pé no chão e o inverno vem aí. Lã e sapato, Majestade, e eu rezo pelo senhor o ano inteiro."', ops: [{ label: 'Pagar lã e sapatos (450)', povoLabel: 'O rei vestiu os órfãos para o inverno' }, { label: 'Mandar os maiores para aprender um ofício', povoLabel: 'O rei mandou os órfãos trabalhar em vez de vestir' }] },
      { title: 'Um bebê na porta do orfanato de {prov}', text: '"Deixaram um bebê na porta, enrolado numa manta boa, com um anel de casa nobre. Se eu ficar com ele, a casa nobre vai querer saber por quê. Se eu devolver, vai querer menos ainda."', ops: [{ label: 'Pagar a ama e o berço (450)', povoLabel: 'O rei pagou a criação de um bebê sem nome' }, { label: 'Mandar o bebê para uma família de ofício', povoLabel: 'O rei mandou o bebê para longe' }] },
      { title: 'Os gêmeos do orfanato de {prov}', text: '"Uma família quer adotar só um dos gêmeos, Majestade. O outro fica. Eu não tenho coragem de escolher qual. Se a coroa pagar o sustento do outro, a família leva os dois."', ops: [{ label: 'Pagar o sustento do outro gêmeo (450)', povoLabel: 'O rei não deixou separar dois gêmeos' }, { label: 'Mandar o outro aprender um ofício', povoLabel: 'O rei deixou separar os gêmeos' }] },
      { title: 'O orfanato de {prov} vai fechar', text: '"O senhor que pagava o orfanato morreu, e o filho dele não quer saber. No fim do mês, vinte crianças vão para a rua. Eu vou junto, Majestade, que eu não tenho outro lugar."', ops: [{ label: 'Pagar o orfanato este ano (450)', povoLabel: 'O rei salvou o orfanato' }, { label: 'Mandar os maiores para aprender um ofício', povoLabel: 'O rei espalhou os órfãos pelas oficinas' }] },
      { title: 'As meninas do orfanato de {prov}', text: '"As meninas que fazem quinze anos saem do orfanato sem nada, Majestade. Sem dote, sem ofício. Sabe onde elas acabam. Uma ajuda e eu ensino costura antes que saiam."', ops: [{ label: 'Pagar o ofício das meninas (450)', povoLabel: 'O rei deu ofício às órfãs' }, { label: 'Mandar as meninas servir em casas de família', povoLabel: 'O rei mandou as órfãs servir' }] },
    ],
    options: [
      { label: 'Pagar camas e cobertores (450)', cost: 450, povo: 3, povoLabel: 'O rei deu camas ao orfanato', groups: [['igreja', 'O soberano cuida dos órfãos', 2]] },
      { label: 'Mandar os maiores para aprender um ofício', povo: 1, povoLabel: 'O rei mandou os órfãos maiores aprender ofício' },
    ],
  },
  {
    id: 'cacada', familia: 'lei', face: 'campones', who: 'Caçador', fem: false,
    title: '{nome} caçou na mata do duque',
    text: '"Matei um cervo na mata da casa nobre de {prov}. Minha família não comia carne desde a primavera. O guarda-caça quer me ver no tronco."',
    mais: [
      { title: '{nome} pescou no lago do senhor', text: '"Pesquei quatro trutas no lago do senhor de {prov}. O lago é do tamanho de um mar e o senhor nem come peixe. O guarda quer me ver no tronco."', ops: [{ label: 'Perdoar o pescador', povoLabel: 'O rei perdoou o pescador do lago do senhor' }, { label: 'Tronco por um dia, como manda a lei', povoLabel: 'O rei pôs um pescador no tronco' }] },
      { title: '{nome} pegou lenha seca na mata do senhor', text: '"Juntei galho seco, do chão, na mata do senhor de {prov}. Galho caído, Majestade. O guarda-caça diz que até o que cai é do senhor."', ops: [{ label: 'Perdoar o lenhador', povoLabel: 'O rei perdoou quem juntou galho caído' }, { label: 'Tronco por um dia, como manda a lei', povoLabel: 'O rei pôs no tronco quem juntou galho caído' }] },
      { title: '{nome} matou um javali que atacou o filho', text: '"Um javali da mata do senhor de {prov} atacou o meu filho na roça. Matei com a foice. O guarda-caça diz que o javali era do senhor, e o meu filho, não."', ops: [{ label: 'Perdoar o pai', povoLabel: 'O rei perdoou o pai que matou o javali' }, { label: 'Tronco por um dia, como manda a lei', povoLabel: 'O rei pôs no tronco o pai que salvou o filho' }] },
      { title: '{nome} pegou mel na mata do senhor', text: '"Tirei mel de uma colmeia selvagem, numa árvore da mata do senhor de {prov}. As abelhas nem sabiam que eram dele. O guarda-caça quer me ver no tronco."', ops: [{ label: 'Perdoar o meleiro', povoLabel: 'O rei perdoou quem tirou mel da mata' }, { label: 'Tronco por um dia, como manda a lei', povoLabel: 'O rei pôs no tronco quem tirou mel' }] },
      { title: '{nome} soltou os pássaros do senhor', text: '"O senhor de {prov} prende pássaros cantores em gaiola para vender na capital. Eu abri as gaiolas, Majestade. Não roubei nada. Só abri."', ops: [{ label: 'Perdoar quem soltou os pássaros', povoLabel: 'O rei perdoou quem abriu as gaiolas' }, { label: 'Tronco por um dia, como manda a lei', povoLabel: 'O rei pôs no tronco quem soltou os pássaros' }] },
      { title: '{nome} tirou água do lago do senhor', text: '"Na seca, o único lago cheio de {prov} é o do senhor. Tirei dois baldes para a minha horta. O guarda viu e quer me ver no tronco."', ops: [{ label: 'Perdoar quem tirou água', povoLabel: 'O rei perdoou quem tirou água na seca' }, { label: 'Tronco por um dia, como manda a lei', povoLabel: 'O rei pôs no tronco quem tirou água na seca' }] },
    ],
    options: [
      { label: 'Perdoar o caçador', povo: 3, povoLabel: 'O rei perdoou um caçador pobre', groups: [['casa:esteren', 'O plebeu perdoa quem caça na nossa mata', -2]] },
      { label: 'Tronco por um dia, como manda a lei', povo: -1, povoLabel: 'O rei mandou um caçador pobre ao tronco', groups: [['casa:esteren', 'O soberano respeita nossas matas', 1]] },
    ],
  },
  {
    id: 'estrada', face: 'mercador', who: 'Carreteiros',
    title: 'Salteadores na estrada de {prov}',
    text: '"Três carroças roubadas este mês na curva do bosque. Os carreteiros já não passam por lá, e o sal chega mais caro."',
    mais: [
      { title: 'A ponte de pedágio de {prov} cobra demais', text: '"O senhor de {prov} cobra pedágio na ponte velha, que ele nem conserta. Uma moeda por roda, uma por boi, uma por gente. Os carreteiros já dão a volta de dois dias."', ops: [{ label: 'Mandar uma patrulha vigiar a ponte', povoLabel: 'O rei mandou soldados para a ponte do pedágio' }, { label: 'Pagar o conserto da ponte e acabar com o pedágio (500)', povoLabel: 'O rei acabou com o pedágio da ponte velha' }, { label: 'Dizer que a ponte é do senhor', povoLabel: 'O rei deixou o senhor cobrar o pedágio' }] },
      { title: 'Um bando nas montanhas de {prov}', text: '"Um bando de desertores tomou a passagem da serra de {prov}. Não roubam tudo: cobram um quinto, como se fossem coroa. Os carreteiros pagam, e o sal chega mais caro."', ops: [{ label: 'Mandar uma patrulha da guarnição', povoLabel: 'O rei mandou soldados para a serra' }, { label: 'Pagar uma recompensa pelo bando (500)', povoLabel: 'O rei pôs preço na cabeça do bando' }, { label: 'Dizer que cada um cuide da sua carroça', povoLabel: 'O rei deixou os carreteiros pagarem o bando' }] },
      { title: 'A estrada de {prov} não tem marco nem guarda', text: '"Na estrada de {prov} não tem marco, não tem guarda, não tem nada. Carroça que quebra fica para os lobos. Uma casa de guarda no meio do caminho, e a gente volta a passar."', ops: [{ label: 'Mandar uma patrulha da guarnição', povoLabel: 'O rei mandou soldados para a estrada' }, { label: 'Pagar a casa de guarda (500)', povoLabel: 'O rei fez uma casa de guarda na estrada' }, { label: 'Dizer que cada um cuide da sua carroça', povoLabel: 'O rei deixou a estrada sem guarda' }] },
      { title: 'Contrabandistas na estrada de {prov}', text: '"Os contrabandistas de sal passam de noite pela estrada de {prov}, sem pagar pedágio, e vendem mais barato que nós. Quem paga imposto perde para quem não paga."', ops: [{ label: 'Mandar uma patrulha da guarnição', povoLabel: 'O rei mandou soldados atrás dos contrabandistas' }, { label: 'Pagar uma recompensa por cada carga (500)', povoLabel: 'O rei pôs preço nos contrabandistas' }, { label: 'Dizer que sal barato não faz mal', povoLabel: 'O rei deixou os contrabandistas passarem' }] },
      { title: 'A ponte de corda de {prov} está podre', text: '"A ponte de corda da garganta de {prov} está podre. Uma mula caiu semana passada, com a carga. A próxima pode ser um carreteiro."', ops: [{ label: 'Mandar soldados vigiar e trocar a corda', povoLabel: 'O rei mandou soldados à ponte de corda' }, { label: 'Pagar a ponte nova (500)', povoLabel: 'O rei trocou a ponte de corda' }, { label: 'Dizer que cada um passa por sua conta', povoLabel: 'O rei deixou a ponte podre' }] },
      { title: 'Os guardas da estrada de {prov} cobram por fora', text: '"Os guardas da estrada de {prov} cobram uma moeda por carroça para não revistar. Quem não paga perde a carga na revista. Os carreteiros não sabem mais quem é o ladrão."', ops: [{ label: 'Mandar outra patrulha, de fora', povoLabel: 'O rei trocou os guardas da estrada' }, { label: 'Pagar uma recompensa por quem denunciar (500)', povoLabel: 'O rei pagou para pegar os guardas ladrões' }, { label: 'Dizer que cada um cuide da sua carroça', povoLabel: 'O rei deixou os guardas cobrarem por fora' }] },
    ],
    options: [
      { label: 'Mandar uma patrulha da guarnição', povo: 3, povoLabel: 'O rei mandou patrulha contra os salteadores', groups: [['liga', 'O soberano protege as estradas', 2], ['exercito', 'Mais estrada para patrulhar', -1]] },
      { label: 'Pagar uma recompensa pelos salteadores (500)', cost: 500, povo: 2, povoLabel: 'O rei pôs preço na cabeça dos salteadores' },
      { label: 'Dizer que cada um cuide da sua carroça', povo: -2, povoLabel: 'O rei deixou a estrada com os salteadores', groups: [['liga', 'As estradas do plebeu não são seguras', -2]] },
    ],
  },
  {
    id: 'promessa', nao: ['fome', 'caro'], face: 'campones', who: 'Romeiro', fem: false,
    title: '{nome} fez uma promessa pelo rei',
    text: '"Quando o senhor foi coroado, prometi ir a pé de {prov} até Valtheris se o pão não faltasse. Não faltou. Vim pagar a promessa e ver o seu rosto."',
    mais: [
      { title: '{nome} trouxe o primeiro queijo do ano', text: '"Prometi o primeiro queijo da cabra nova ao rei, se ela parisse viva. Pariu dois cabritos. Vim de {prov} a pé com o queijo no colo, e só comi metade no caminho."', ops: [{ label: 'Receber o romeiro e provar o queijo', povoLabel: 'O rei comeu o queijo de um romeiro' }, { label: 'Agradecer e mandar uma moeda (50)', povoLabel: 'O rei pagou o queijo com uma moeda' }] },
      { title: '{nome} acendeu uma vela pelo rei', text: '"Acendi uma vela por mês pelo senhor desde a coroação, na capela de {prov}. A vela acabou e o rei continua. Vim dizer que vou continuar acendendo, se o senhor deixar."', ops: [{ label: 'Receber o romeiro e acender uma vela com ele', povoLabel: 'O rei acendeu uma vela com um romeiro' }, { label: 'Agradecer e mandar uma moeda (50)', povoLabel: 'O rei mandou uma moeda para as velas' }] },
      { title: '{nome} quer tocar a mão do rei', text: '"Em {prov} dizem que tocar a mão do rei cura a tosse. Eu não acredito muito, Majestade. Mas andei doze dias, e a tosse já melhorou no caminho."', ops: [{ label: 'Receber o romeiro e dar a mão', povoLabel: 'O rei deu a mão a um romeiro doente' }, { label: 'Agradecer e mandar uma moeda (50)', povoLabel: 'O rei mandou uma moeda em vez da mão' }] },
      { title: '{nome} quer agradecer a cura do filho', text: '"Prometi que, se o meu filho sarasse da febre, eu vinha agradecer ao rei de joelhos. Ele sarou. Vim de {prov} de joelhos na última légua, Majestade. A outra eu vim a pé."', ops: [{ label: 'Receber o romeiro e levantar ele do chão', povoLabel: 'O rei levantou do chão um pai agradecido' }, { label: 'Agradecer e mandar uma moeda (50)', povoLabel: 'O rei mandou uma moeda a um pai agradecido' }] },
      { title: '{nome} trouxe um retrato do rei', text: '"Pintei o senhor de memória, de quando passou por {prov}. Não ficou parecido, Majestade. Mas a aldeia inteira reza na frente dele. Vim mostrar o original ao retrato."', ops: [{ label: 'Receber o pintor e posar um pouco', povoLabel: 'O rei posou para um pintor de aldeia' }, { label: 'Agradecer e mandar uma moeda (50)', povoLabel: 'O rei mandou uma moeda ao pintor' }] },
      { title: '{nome} quer contar uma história', text: '"Sou contador de histórias em {prov}, Majestade. Faço uma sobre o rei, mas não sei o fim. Vim ver o senhor de perto, para inventar direito."', ops: [{ label: 'Receber o contador e contar uma história de volta', povoLabel: 'O rei contou uma história a um contador' }, { label: 'Agradecer e mandar uma moeda (50)', povoLabel: 'O rei mandou uma moeda ao contador' }] },
    ],
    options: [
      { label: 'Receber o romeiro e dar de comer', povo: 3, povoLabel: 'O rei recebeu um romeiro que andou até a capital' },
      { label: 'Agradecer e mandar uma moeda (50)', cost: 50, povo: 2, povoLabel: 'O rei mandou uma moeda ao romeiro' },
    ],
  },
  // ---------- casos que só aparecem com a província numa situação (PROPOSTA de 30/11/2026) ----------
  {
    id: 'padeira', quando: 'caro', face: 'mercador', who: 'Padeira', fem: true,
    title: '{nome} não consegue mais vender pão',
    text: '"O trigo subiu tanto em {prov} que o pão que eu vendo ninguém compra, e o que eu não vendo eu não pago. Abra o celeiro real, Majestade, nem que seja um pouco."',
    mais: [
      { title: '{nome} vende pão de centeio a fiado', text: '"Em {prov} o trigo virou ouro, então faço pão de centeio. Agora o centeio subiu também. Vendo fiado para a vizinhança inteira e não sei mais quem me deve o quê."', ops: [{ label: 'Vender 1.500 sacas do celeiro a preço justo', povoLabel: 'O rei abriu o celeiro quando o pão subiu' }, { label: 'Dar farinha do palácio para o mês dela (150)', povoLabel: 'O rei salvou o forno de uma padeira' }, { label: 'Dizer que o preço cai sozinho', povoLabel: 'O rei deixou o pão caro' }] },
      { title: '{nome} quer baixar o pão com ordem do rei', text: '"Se o rei mandar, eu vendo o pão pela metade em {prov}. Mas o moleiro também tem que baixar, e o lavrador, e o carreteiro. Sozinha eu quebro em uma semana."', ops: [{ label: 'Vender 1.500 sacas do celeiro a preço justo', povoLabel: 'O rei abriu o celeiro quando o pão subiu' }, { label: 'Dar farinha do palácio para o mês dela (150)', povoLabel: 'O rei ajudou uma padeira a baixar o pão' }, { label: 'Dizer que o preço cai sozinho', povoLabel: 'O rei deixou o pão caro' }] },
      { title: '{nome} quer vender pão de outra província', text: '"Em {prov} o trigo subiu, mas na província vizinha não. Se a coroa me deixar trazer de lá sem pedágio, eu vendo pão pela metade."', ops: [{ label: 'Vender 1.500 sacas do celeiro a preço justo', povoLabel: 'O rei abriu o celeiro quando o pão subiu' }, { label: 'Dar farinha do palácio para o mês dela (150)', povoLabel: 'O rei ajudou uma padeira' }, { label: 'Dizer que o preço cai sozinho', povoLabel: 'O rei deixou o pão caro' }] },
    ],
    options: [
      { label: 'Vender 1.500 sacas do celeiro a preço justo', grain: -1500, gain: 1200, povo: 4, povoLabel: 'O rei abriu o celeiro quando o pão subiu', groups: [['liga', 'O soberano derrubou o preço do trigo', -1]] },
      { label: 'Dar farinha do palácio para o mês dela (150)', cost: 150, povo: 2, povoLabel: 'O rei deu farinha a uma padeira' },
      { label: 'Dizer que o preço cai sozinho', povo: -2, povoLabel: 'O rei deixou o pão caro' },
    ],
  },
  {
    id: 'maefome', familia: 'esmola', quando: 'fome', face: 'campones', who: 'Mãe', fem: true,
    title: '{nome} veio a pé pedir pão',
    text: '"Tenho quatro filhos, Majestade, e em {prov} já se come uma vez por dia. Não peço moeda. Peço pão, e que alguém em Valtheris saiba que a gente existe."',
    mais: [
      { title: '{nome} trouxe o filho magro para o rei ver', text: '"Este é o meu menino, Majestade. Tem seis anos e pesa como um de três. Em {prov} é tudo assim. Eu trouxe para o senhor ver com os próprios olhos."', ops: [{ label: 'Mandar 500 sacas do celeiro para a aldeia dela', povoLabel: 'O rei mandou pão quando faltou', chron: 'Uma mãe de {prov} trouxe o filho magro até Valtheris. Voltou com carroças de grão atrás dela.' }, { label: 'Dar comida a ela e ao menino (80)', povoLabel: 'O rei deu de comer a uma mãe com fome' }, { label: 'Dizer que a coroa está vendo o que fazer', povoLabel: 'O rei viu o menino magro e não fez nada' }] },
      { title: '{nome} pede trabalho em troca de pão', text: '"Não quero esmola, Majestade. Lavo, carrego, costuro. Em {prov} não tem trabalho que pague pão. Me dê trabalho no castelo e eu mando o pão para casa."', ops: [{ label: 'Mandar 500 sacas do celeiro para a aldeia dela', povoLabel: 'O rei mandou pão quando faltou', chron: 'Uma mãe de {prov} pediu trabalho por pão em Valtheris. Voltou com carroças de grão atrás dela.' }, { label: 'Dar trabalho a ela no castelo (80)', povoLabel: 'O rei deu trabalho a uma mãe com fome' }, { label: 'Dizer que a coroa está vendo o que fazer', povoLabel: 'O rei deixou uma mãe sem trabalho e sem pão' }] },
      { title: '{nome} quer vender o cabelo', text: '"Vim vender o meu cabelo aos fazedores de peruca da capital, Majestade. Em {prov}, é o que sobrou para vender. Passei pela porta do castelo e pensei: e se o rei me ouvir?"', ops: [{ label: 'Mandar 500 sacas do celeiro para a aldeia dela', povoLabel: 'O rei mandou pão quando faltou', chron: 'Uma mãe de {prov} veio vender o cabelo em Valtheris. Voltou com ele, e com carroças de grão atrás.' }, { label: 'Dar comida a ela e aos filhos (80)', povoLabel: 'O rei deu de comer a uma mãe com fome' }, { label: 'Dizer que a coroa está vendo o que fazer', povoLabel: 'O rei deixou uma mãe vender o cabelo' }] },
    ],
    options: [
      { label: 'Mandar 500 sacas do celeiro para a aldeia dela', grain: -500, povo: 5, povoLabel: 'O rei mandou pão quando faltou', chron: 'Uma mãe de {prov} andou até Valtheris pedindo pão. Voltou com uma carroça de trigo atrás dela.' },
      { label: 'Dar comida a ela e aos filhos (80)', cost: 80, povo: 2, povoLabel: 'O rei deu de comer a uma mãe com fome' },
      { label: 'Dizer que a coroa está vendo o que fazer', povo: -3, povoLabel: 'O rei mandou embora uma mãe com fome' },
    ],
  },
  {
    id: 'saqueados', quando: 'saque', face: 'campones', who: 'Aldeões',
    title: 'Aldeões saqueados por {rival}',
    text: '"Os {tropa} de {rival} queimaram nossos paióis e levaram as cabras. Não sobrou semente para plantar. Se a coroa não ajudar, a aldeia vai embora para a cidade."',
    mais: [
      { title: 'O moinho de {prov} foi queimado por {rival}', text: '"Os {tropa} de {rival} queimaram o moinho e quebraram a pedra. A pedra vinha da serra, de carroça, há trinta anos. Sem moinho, o grão que sobrou não vira pão."', ops: [{ label: 'Pagar a pedra e o moinho novo (800)', povoLabel: 'O rei refez o moinho queimado' }, { label: 'Perdoar os impostos da aldeia por um ano', povoLabel: 'O rei perdoou o imposto da aldeia saqueada' }, { label: 'Dizer que a guerra é assim', povoLabel: 'O rei abandonou a aldeia do moinho queimado' }] },
      { title: 'Levaram os rapazes de {prov}', text: '"Os {tropa} de {rival} levaram cinco rapazes da aldeia, para carregar o saque. Um voltou com o recado: os outros só voltam se alguém pagar."', ops: [{ label: 'Pagar o resgate dos rapazes (800)', povoLabel: 'O rei pagou o resgate dos rapazes levados' }, { label: 'Perdoar os impostos da aldeia por um ano', povoLabel: 'O rei perdoou o imposto da aldeia saqueada' }, { label: 'Dizer que a guerra é assim', povoLabel: 'O rei deixou os rapazes com o inimigo' }] },
      { title: 'Os {tropa} de {rival} levaram o gado de {prov}', text: '"Levaram as vacas, os bois e o cavalo do padre. Sem boi não tem arado, sem arado não tem trigo. A aldeia ficou com as galinhas, porque correram mais."', ops: [{ label: 'Pagar bois novos (800)', povoLabel: 'O rei deu bois novos à aldeia saqueada' }, { label: 'Perdoar os impostos da aldeia por um ano', povoLabel: 'O rei perdoou o imposto da aldeia saqueada' }, { label: 'Dizer que a guerra é assim', povoLabel: 'O rei deixou a aldeia sem gado' }] },
    ],
    options: [
      { label: 'Dar semente e telhas (800)', cost: 800, povo: 5, povoLabel: 'O rei reergueu as aldeias saqueadas', groups: [['exercito', 'A coroa cuida de quem a fronteira não protegeu', 1]] },
      { label: 'Perdoar os impostos da aldeia por um ano', povo: 3, povoLabel: 'O rei perdoou o imposto dos saqueados' },
      { label: 'Dizer que a guerra é assim', povo: -4, povoLabel: 'O rei deu as costas aos saqueados' },
    ],
  },
  {
    id: 'palicada', familia: 'obra', quando: 'fronteira', face: 'campones', who: 'Gente da fronteira',
    title: 'A aldeia de {nome} quer uma paliçada',
    text: '"Moramos a meio dia do outro lado {linha}. Todo mundo em {prov} olha para lá antes de dormir. Uma paliçada de madeira, Majestade, e a gente mesmo vigia."',
    mais: [
      { title: 'A aldeia de {nome} quer uma torre de vigia', text: '"Do alto do morro se vê o outro lado {linha} inteirinho. Uma torre de pedra, um sino, e a gente vigia por turno. Quando o sino tocar, {prov} inteira acorda."', ops: [{ label: 'Pagar a pedra e o sino (600)', povoLabel: 'O rei fez a torre de vigia da fronteira' }, { label: 'Prometer que a guarnição protege', povoLabel: 'O rei prometeu soldados em vez de torre' }, { label: 'Dizer que torre não segura exército', povoLabel: 'O rei negou a torre da fronteira' }] },
      { title: 'A aldeia de {nome} quer armas', text: '"Em {prov}, perto {linha}, a gente defende a cerca com enxada. Umas lanças e uns arcos, Majestade, e uns soldados para ensinar a segurar."', ops: [{ label: 'Pagar lanças, arcos e um sargento (600)', povoLabel: 'O rei armou a aldeia da fronteira' }, { label: 'Prometer que a guarnição protege', povoLabel: 'O rei prometeu soldados em vez de armas' }, { label: 'Dizer que lança de aldeão não segura exército', povoLabel: 'O rei negou armas à fronteira' }] },
      { title: 'A aldeia de {nome} quer um fosso', text: '"Do outro lado {linha}, eles vêm a cavalo. Um fosso fundo, Majestade, e cavalo nenhum passa de noite. A gente cava, só precisa de pá e de pão."', ops: [{ label: 'Pagar pás e pão para o fosso (600)', povoLabel: 'O rei pagou o fosso da fronteira' }, { label: 'Prometer que a guarnição protege', povoLabel: 'O rei prometeu soldados em vez de fosso' }, { label: 'Dizer que fosso não segura exército', povoLabel: 'O rei negou o fosso da fronteira' }] },
    ],
    options: [
      { label: 'Pagar a madeira e os carpinteiros (600)', cost: 600, povo: 4, povoLabel: 'O rei cercou as aldeias da fronteira' },
      { label: 'Prometer que a guarnição protege', povo: 1, povoLabel: 'O rei disse que a guarnição protege', groups: [['exercito', 'O soberano confia em nós', 1]] },
      { label: 'Dizer que paliçada não segura exército', povo: -2, povoLabel: 'O rei não quis cercar a fronteira' },
    ],
  },
  {
    id: 'mulhersoldado', familia: 'esmola', quando: 'soldo', face: 'campones', who: 'Mulher de soldado', fem: true,
    title: '{nome}, mulher de soldado, sem o soldo do marido',
    text: '"Meu marido está na guarnição de {prov} e faz meses que não vê uma moeda. Eu compro fiado, e o fiado acabou."',
    mais: [
      { title: '{nome} quer levar o marido de volta', text: '"Se a coroa não paga o meu marido, que devolva ele. Na guarnição de {prov} ele passa fome. Em casa, pelo menos, passa fome junto com a gente."', ops: [{ label: 'Pagar o soldo atrasado dele (60)', povoLabel: 'O rei pagou o soldo de um soldado' }, { label: 'Dizer que o soldo de todos vem em breve', povoLabel: 'O rei mandou a mulher do soldado esperar' }] },
      { title: '{nome} vende o cobertor do soldado', text: '"Vendi o cobertor de inverno do meu marido para comprar farinha. Ele está na guarnição de {prov} e o frio vem aí. O soldo, Majestade, é a única coisa que ele pediu."', ops: [{ label: 'Pagar o soldo atrasado dele (60)', povoLabel: 'O rei pagou o soldo de um soldado com frio' }, { label: 'Dizer que o soldo de todos vem em breve', povoLabel: 'O rei mandou a mulher do soldado esperar' }] },
      { title: '{nome} quer o soldo para o enterro', text: '"Meu marido morreu de febre na guarnição de {prov}, e o soldo de quatro meses ficou na coroa. Não tenho como enterrar ele, Majestade. Ele está lá, esperando."', ops: [{ label: 'Pagar o soldo e o enterro (60)', povoLabel: 'O rei pagou o enterro de um soldado' }, { label: 'Dizer que o soldo de todos vem em breve', povoLabel: 'O rei deixou um soldado sem enterro' }] },
    ],
    options: [
      { label: 'Pagar o soldo atrasado dele (60)', cost: 60, povo: 2, povoLabel: 'O rei pagou o soldo de um soldado', groups: [['exercito', 'O soberano pagou um dos nossos com a mão dele', 2]] },
      { label: 'Dizer que o soldo de todos vem em breve', povo: -1, povoLabel: 'O rei prometeu soldo de novo', groups: [['exercito', 'Promessa de soldo, de novo', -1]] },
    ],
  },
  {
    id: 'festa-colheita', quando: 'farto', face: 'campones', who: 'Lavradores',
    title: '{prov} convida o rei para a festa da colheita',
    text: '"O ano foi bom, Majestade. Tem trigo no paiol e cerveja no barril. A festa da colheita é no domingo, e o povo de {prov} queria ver a coroa dançar."',
    mais: [
      { title: '{prov} convida o rei para pisar a uva', text: '"A vindima foi a melhor em dez anos, Majestade. Na festa, o mais importante da aldeia pisa a primeira uva. Este ano, a aldeia de {prov} queria que fosse o rei."', ops: [{ label: 'Mandar vinho e músicos (300)', povoLabel: 'O rei mandou músicos para a vindima' }, { label: 'Mandar uma bênção e agradecer', povoLabel: 'O rei agradeceu a vindima' }] },
      { title: '{prov} quer mandar o trigo que sobrou', text: '"Sobrou trigo em {prov}, Majestade, coisa que não acontecia desde Teodoro. O povo quer mandar uma parte para o rei. O resto, se o senhor deixar, a gente vende e faz festa."', ops: [{ label: 'Mandar vinho e músicos para a festa (300)', povoLabel: 'O rei pagou a festa do trigo que sobrou' }, { label: 'Aceitar o trigo e agradecer', povoLabel: 'O rei aceitou o trigo da aldeia' }] },
      { title: '{prov} quer o rei na corrida dos carros', text: '"No fim da colheita, {prov} faz corrida de carro de boi. O vencedor ganha uma ovelha e o direito de se gabar o ano inteiro. Queríamos o rei para entregar a ovelha."', ops: [{ label: 'Mandar vinho e músicos (300)', povoLabel: 'O rei mandou vinho para a corrida dos carros' }, { label: 'Mandar uma bênção e agradecer', povoLabel: 'O rei agradeceu o convite da corrida' }] },
    ],
    options: [
      { label: 'Mandar vinho e músicos (300)', cost: 300, povo: 4, povoLabel: 'O rei mandou vinho para a festa da colheita' },
      { label: 'Mandar uma bênção e agradecer', povo: 1, povoLabel: 'O rei agradeceu a colheita' },
    ],
  },
];

/** Uma frase que quem pede acrescenta sobre a província, quando ela está numa dessas situações (3 jeitos de dizer cada uma). */
export const CONTEXTO: Record<Situacao, string[]> = {
  saque: ['E desde que {rival} passou por lá, ninguém dorme direito.', 'O senhor sabe que {rival} queimou aldeias perto da gente, não sabe?', 'Depois do saque, até o padre de {prov} dorme de porta trancada.'],
  fome: ['E não é só isso: lá em casa já se come uma vez por dia.', 'Em {prov} as crianças estão magras, Majestade.', 'Lá em {prov} já tem gente comendo o grão da semeadura.'],
  caro: ['E o pão em {prov} está pela hora da morte.', 'Com o trigo do preço que está, qualquer moeda faz falta.', 'Em {prov}, um pão custa o que custavam dois no ano passado.'],
  soldo: ['Até os soldados de {prov} andam comprando fiado, sem soldo.', 'Os soldados da guarnição pedem pão nas portas.', 'Em {prov} dizem que a coroa esqueceu de pagar os soldados.'],
  fronteira: ['E todo mundo em {prov} olha para o outro lado {linha} antes de dormir.', 'Com {rival} do outro lado, ninguém em {prov} planta sossegado.', 'Em {prov} já tem família com a trouxa pronta, por causa de {rival}.'],
  irado: ['E digo com respeito: em {prov} já falam mal da coroa nas tavernas.', 'Não sou eu que digo, mas em {prov} o povo anda bravo com a coroa.', 'Em {prov} rasgaram o último edital da coroa na praça.'],
  farto: ['Ao menos o ano foi bom e o paiol está cheio.', 'Graças aos céus, este ano não falta pão em {prov}.', 'Em {prov} o povo anda contente, e por isso vim confiante.'],
};
