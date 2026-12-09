// Ecos das escolhas (PROPOSTA de 03/12/2026; pedido do Tales: "sinto que as escolhas n mudam nada").
// Uma resposta forte numa audiência planta uma semente. Semanas depois ela volta como cena, com rosto,
// com um efeito de verdade no reino e com a linha "Porque você…" dizendo qual escolha causou aquilo.
// Gente do elenco também age sozinha quando gosta muito ou pouco do soberano: faz um favor ou cobra o troco.
// Só dados: as regras ficam em src/engine/systems/ecos.ts. Todos os números e textos são PROPOSTA.
// Placeholders: {prov}, {rival}, {povo}, {casa} (casa nobre da província), {nome} (quem pediu da primeira vez).
import { juntar, type Efeito, type Opcao } from './eventos';
import type { Dispatch, PersonId } from '../engine/types';

/** De que tipo era quem pediu: define que eco pode voltar. */
export type CatEco = 'soldado' | 'mercador' | 'povo' | 'clerigo' | 'nobre';

export interface Eco {
  id: string;
  /** Tipo de gente (ecos gerais) ou a pessoa do elenco que age (favor ou troco). */
  de: CatEco | PersonId;
  bom: boolean;
  face: Dispatch['face'];
  papel: string; // quem traz a notícia (nos ecos gerais); 'Sargento|Sargenta' = forma masculina|feminina
  title: string;
  text: string;
  /** O que já aconteceu quando a notícia chega: estado de verdade, com Fio. */
  efeito: Efeito;
  options: Opcao[];
}

export const CAT_DA_FACE: Record<Dispatch['face'], CatEco> = {
  soldado: 'soldado', mercador: 'mercador', tesoureiro: 'mercador', campones: 'povo', intendente: 'povo', espiao: 'povo', clerigo: 'clerigo', nobre: 'nobre',
};

const nada = (label: string, extra: Efeito = {}): Opcao => ({ label, ...extra });

export const ECOS: Eco[] = [
  // ===================== SOLDADOS =====================
  {
    id: 'sold-linha', de: 'soldado', bom: true, face: 'soldado', papel: 'Sargento da guarnição de {prov}',
    title: 'Os homens de {prov} seguraram a linha',
    text: '"Majestade, uma patrulha de {rival} tentou passar pelo vau na semana passada. Os homens não recuaram um passo. Disseram que o senhor cumpriu o que prometeu a eles, e que agora era a vez deles cumprirem."',
    efeito: { moral: 0.1, rival: -0.04, grupos: [['exercito', 'Os homens de {prov} lembram de quem cumpriu', 4]], chron: 'A guarnição de {prov} segurou uma patrulha de {rival} no vau. Nos quartéis, o nome do soberano virou brinde.' },
    options: [
      { label: 'Mandar uma pipa de vinho ao quartel (600)', cost: 600, moral: 0.05, grupos: [['exercito', 'O soberano mandou vinho ao quartel', 3]] },
      nada('Agradecer por carta, com o selo real', { moral: 0.02 }),
    ],
  },
  {
    id: 'sold-voltam', de: 'soldado', bom: true, face: 'soldado', papel: 'Cabo da guarnição de {prov}|Cabo da guarnição de {prov}',
    title: 'Desertores voltam a {prov}',
    text: '"Cento e cinquenta homens que tinham largado a lança voltaram ao quartel, Majestade. Ouviram falar do senhor na estrada. Pedem para servir de novo."',
    efeito: { soldados: 150, moral: 0.04, chron: 'Cento e cinquenta desertores voltaram ao quartel de {prov}, atraídos pelo que se diz do soberano.' },
    options: [
      { label: 'Perdoar e devolver às fileiras', grupos: [['exercito', 'O soberano perdoou quem voltou', 3]] },
      { label: 'Aceitar, mas com um mês sem soldo', gain: 900, moral: -0.03 },
    ],
  },
  {
    id: 'sold-desertam', de: 'soldado', bom: false, face: 'soldado', papel: 'Sargento da guarnição de {prov}',
    title: 'Homens de {prov} passaram para {rival}',
    text: '"Na lua nova, Majestade, uns duzentos homens atravessaram para o lado de {rival}. Levaram as lanças e saíram falando mal do senhor."',
    efeito: { soldados: -200, moral: -0.08, rival: 0.05, grupos: [['exercito', 'Desertores de {prov} falam mal do soberano', -4]], chron: 'Duzentos soldados de {prov} desertaram para {rival}.' },
    options: [
      { label: 'Pagar um prêmio a quem ficou (2.000)', cost: 2000, moral: 0.12, grupos: [['exercito', 'O soberano premiou quem ficou', 5]] },
      { label: 'Pregar na porta: desertor é traidor', moral: 0.03, povo: -1, povoLabel: 'O rei ameaça os próprios soldados' },
      nada('Deixar como está'),
    ],
  },
  {
    id: 'sold-saque', de: 'soldado', bom: false, face: 'campones', papel: 'Lavrador de {prov}|Lavradora de {prov}',
    title: 'Soldados levaram o grão de {prov}',
    text: '"Os soldados entraram na aldeia de noite, Majestade, e levaram o que tinha no paiol. Disseram que o rei não paga, então a aldeia paga."',
    efeito: { estoque: [['grao', -0.06]], povo: -4, povoLabel: 'Soldados do rei saquearam o paiol', chron: 'Soldados de {prov} saquearam paióis das aldeias.' },
    options: [
      { label: 'Indenizar as aldeias (1.500)', cost: 1500, povo: 5, povoLabel: 'O rei pagou o paiol saqueado' },
      { label: 'Punir o capitão em público', povo: 3, povoLabel: 'O rei puniu quem saqueou', grupos: [['exercito', 'O soberano humilhou um capitão', -3]] },
      nada('Deixar como está', { povo: -1, povoLabel: 'Ninguém pagou o paiol' }),
    ],
  },

  // ===================== MERCADORES =====================
  {
    id: 'merc-bau', de: 'mercador', bom: true, face: 'mercador', papel: 'Mercador de {prov}|Mercadora de {prov}',
    title: 'Um baú chega de {prov}',
    text: '"Os mercadores de {prov} mandam este baú, Majestade. Dentro tem prata e um bilhete: \'Para o rei que ouviu os mercadores.\'"',
    efeito: { gain: 4000, grupos: [['liga', 'O soberano ouve o comércio', 3]], chron: 'Os mercadores de {prov} mandaram um baú de prata à Coroa, de presente.' },
    options: [
      nada('Aceitar e mandar agradecer'),
      { label: 'Devolver metade para consertar o porto', gain: -2000, povo: 3, povoLabel: 'O rei devolveu o presente para o porto', grupos: [['liga', 'O soberano não é ganancioso', 3]] },
    ],
  },
  {
    id: 'merc-rota', de: 'mercador', bom: true, face: 'mercador', papel: 'Mestre de caravana|Mestra de caravana',
    title: 'Caravanas voltam a {prov}',
    text: '"As caravanas que tinham mudado de estrada voltaram a passar por {prov}, Majestade. Dizem que agora se faz negócio com o rei."',
    efeito: { gain: 2500, estoque: [['tecido', 0.1], ['sal', 0.1]], chron: 'As caravanas voltaram a {prov}. Os mercados encheram e o pedágio rendeu.' },
    options: [
      nada('Que venham mais'),
      { label: 'Baixar o pedágio por um mês para atrair outras', gain: -800, grupos: [['liga', 'O soberano facilita a estrada', 4]] },
    ],
  },
  {
    id: 'merc-portas', de: 'mercador', bom: false, face: 'campones', papel: 'Padeiro de {prov}|Padeira de {prov}',
    title: 'Os armazéns de {prov} fecharam',
    text: '"Os grandes mercadores trancaram os armazéns, Majestade. Dizem que, se o rei não ouve, eles também não vendem. O pão já subiu."',
    efeito: { estoque: [['grao', -0.05]], povo: -3, povoLabel: 'Os armazéns fecharam por birra com o rei', grupos: [['liga', 'O soberano não ouve o comércio', -4]], chron: 'Os mercadores de {prov} trancaram os armazéns. O pão subiu.' },
    options: [
      { label: 'Mandar um emissário com desculpas (1.200)', cost: 1200, grupos: [['liga', 'O soberano mandou desculpas', 5]] },
      { label: 'Abrir os armazéns com a guarda', estoque: [['grao', 0.05]], povo: 2, povoLabel: 'O rei abriu os armazéns à força', grupos: [['liga', 'A guarda arrombou nossos armazéns', -5]] },
      nada('Esperar que reabram sozinhos'),
    ],
  },
  {
    id: 'merc-taxa', de: 'mercador', bom: false, face: 'tesoureiro', papel: 'Coletor do porto|Coletora do porto',
    title: 'A guilda de {prov} atrasou a taxa',
    text: '"A guilda de {prov} não pagou a taxa deste mês, Majestade. Mandaram dizer que pagam quando o rei lembrar que eles existem."',
    efeito: { gain: -3000, chron: 'A guilda de {prov} reteve a taxa do mês por birra com o soberano.' },
    options: [
      { label: 'Cobrar com a guarda', gain: 2500, grupos: [['liga', 'A coroa cobrou com lanças', -4]] },
      { label: 'Receber o chefe da guilda para um jantar (400)', cost: 400, gain: 3000, grupos: [['liga', 'O soberano nos recebeu', 2]] },
      nada('Deixar passar'),
    ],
  },

  // ===================== POVO =====================
  {
    id: 'povo-carroca', de: 'povo', bom: true, face: 'campones', papel: 'Carroceiro de {prov}|Carroceira de {prov}',
    title: 'Uma carroça de grão chega de {prov}',
    text: '"A aldeia juntou o que sobrou da colheita, Majestade, e mandou para o celeiro do rei. Amarraram uma fita com o seu brasão na roda."',
    efeito: { grain: 1500, povo: 3, povoLabel: 'A aldeia deu grão ao rei que a ouviu', chron: 'Uma aldeia de {prov} mandou uma carroça de grão ao celeiro real, de presente.' },
    options: [
      { label: 'Distribuir na praça de Valtheris', grain: -1500, grupos: [['povo:valtheris', 'O rei repartiu o presente de {prov}', 3]] },
      nada('Guardar no celeiro real'),
    ],
  },
  {
    id: 'povo-festa', de: 'povo', bom: true, face: 'campones', papel: 'Estalajadeiro de {prov}|Estalajadeira de {prov}',
    title: '{prov} faz uma festa com o seu nome',
    text: '"Majestade, a praça de {prov} virou festa. Assaram um porco e cantaram uma música sobre o senhor. A letra é ruim, mas é carinhosa."',
    efeito: { povo: 5, povoLabel: 'Festa em nome do rei', grupos: [['casa', 'O povo de {prov} ama o soberano', 2]], chron: 'Festa na praça de {prov} em nome do soberano.' },
    options: [
      { label: 'Mandar um barril de vinho (500)', cost: 500, povo: 3, povoLabel: 'O rei mandou vinho para a festa' },
      nada('Agradecer de longe'),
    ],
  },
  {
    id: 'povo-aviso', de: 'povo', bom: true, face: 'campones', papel: 'Pastor de {prov}|Pastora de {prov}',
    title: 'Um aviso chega de {prov}',
    text: '"Vi dois forasteiros contando as torres de {prov} de madrugada, Majestade. Falavam do jeito de {rival}. Corri até aqui porque o senhor ouve gente como eu."',
    efeito: { rival: -0.04, chron: 'Um pastor de {prov} denunciou batedores de {rival}. Foram presos antes de voltar.' },
    options: [
      { label: 'Dar uma bolsa ao pastor (300)', cost: 300, povo: 3, povoLabel: 'O rei paga quem avisa' },
      nada('Agradecer e mandar de volta'),
    ],
  },
  {
    id: 'povo-boneco', de: 'povo', bom: false, face: 'campones', papel: 'Lavrador de {prov}|Lavradora de {prov}',
    title: 'Queimaram um boneco seu em {prov}',
    text: '"Fizeram um boneco de palha com coroa de lata, Majestade, e queimaram na praça de {prov}. Eu não fui. Mas assisti."',
    efeito: { povo: -5, povoLabel: 'Queimaram o boneco do rei', grupos: [['casa', 'O povo de {prov} zomba do soberano', -2]], chron: 'Em {prov}, o povo queimou um boneco do soberano na praça.' },
    options: [
      { label: 'Mandar o arauto prometer ajuda', povo: 3, povoLabel: 'O arauto do rei veio ouvir' },
      { label: 'Prender os cabeças', povo: -3, povoLabel: 'O rei prendeu quem zombou', grupos: [['exercito', 'O soberano mostrou pulso', 1]] },
      nada('Fingir que não soube'),
    ],
  },
  {
    id: 'povo-coletor', de: 'povo', bom: false, face: 'tesoureiro', papel: 'Coletor de {prov}|Coletora de {prov}',
    title: '{prov} esconde a colheita do coletor',
    text: '"As aldeias de {prov} enterraram o grão e juram que não colheram nada, Majestade. Dizem que o rei não tem tempo para eles, então eles não têm grão para o rei."',
    efeito: { gain: -2500, chron: 'As aldeias de {prov} esconderam a colheita do coletor real.' },
    options: [
      { label: 'Perdoar e esquecer a cobrança', povo: 4, povoLabel: 'O rei perdoou a colheita escondida' },
      { label: 'Mandar soldados cavar os paióis', gain: 2000, povo: -5, povoLabel: 'Soldados cavaram nossos paióis' },
      nada('Deixar para o ano que vem'),
    ],
  },
  {
    id: 'povo-cancao', de: 'povo', bom: false, face: 'campones', papel: 'Menestrel de {prov}|Menestrel de {prov}',
    title: 'Uma canção contra o rei corre {prov}',
    text: '"Tem uma música nova nas tavernas de {prov}, Majestade. Fala de um rei que não recebe ninguém. O povo canta e ri."',
    efeito: { povo: -3, povoLabel: 'A canção do rei que não abre a porta', grupos: [['povo:valtheris', 'Cantam a música do rei que não ouve', -2]], chron: 'Uma canção zombando do soberano corre as tavernas de {prov}.' },
    options: [
      { label: 'Pagar o menestrel para mudar a letra (200)', cost: 200, povo: 4, povoLabel: 'O rei riu da própria canção' },
      { label: 'Proibir a canção', povo: -4, povoLabel: 'O rei proibiu uma canção' },
      nada('Deixar cantarem'),
    ],
  },

  // ===================== CLERO =====================
  {
    id: 'cler-missa', de: 'clerigo', bom: true, face: 'clerigo', papel: 'Pároco de {prov}|Prioresa de {prov}',
    title: '{prov} reza pelo rei',
    text: '"Em todas as missas de {prov}, Majestade, agora se reza pelo soberano. Fui eu que mandei. Achei que o senhor merecia."',
    efeito: { grupos: [['igreja', 'O soberano ouviu a Ordem', 5]], povo: 2, povoLabel: 'O padre reza pelo rei', chron: 'As igrejas de {prov} passaram a rezar pelo soberano em toda missa.' },
    options: [
      { label: 'Mandar velas para as igrejas (500)', cost: 500, grupos: [['igreja', 'O soberano mandou velas', 3]] },
      nada('Agradecer'),
    ],
  },
  {
    id: 'cler-celeiro', de: 'clerigo', bom: true, face: 'clerigo', papel: 'Irmão do mosteiro de {prov}|Irmã do mosteiro de {prov}',
    title: 'O mosteiro de {prov} abre o celeiro',
    text: '"O abade mandou abrir o celeiro do mosteiro para as aldeias, Majestade. Disse que, se o rei ajuda, Deus não pode ficar atrás."',
    efeito: { estoque: [['grao', 0.05]], povo: 3, povoLabel: 'O mosteiro repartiu o grão', chron: 'O mosteiro de {prov} abriu o celeiro para as aldeias.' },
    options: [nada('Mandar agradecer ao abade', { grupos: [['igreja', 'O soberano agradeceu o mosteiro', 2]] }), nada('Não dizer nada')],
  },
  {
    id: 'cler-sermao', de: 'clerigo', bom: false, face: 'clerigo', papel: 'Sacristão de {prov}|Sacristã de {prov}',
    title: 'Sermão contra o rei em {prov}',
    text: '"Domingo, o padre de {prov} disse no sermão que o trono do senhor não tem a bênção de Deus, Majestade. Ninguém cochilou. Foi a primeira vez."',
    efeito: { grupos: [['igreja', 'Sermão contra o soberano', -4]], povo: -3, povoLabel: 'O padre pregou contra o rei', chron: 'Em {prov}, o padre pregou contra o soberano.' },
    options: [
      { label: 'Doar à Ordem (2.000)', cost: 2000, grupos: [['igreja', 'O soberano fez as pazes com a Ordem', 7]] },
      { label: 'Mandar um recado duro ao padre', grupos: [['igreja', 'O soberano ameaçou um padre', -3]], povo: 1 },
      nada('Ignorar'),
    ],
  },
  {
    id: 'cler-sinos', de: 'clerigo', bom: false, face: 'campones', papel: 'Sineiro de {prov}|Sineira de {prov}',
    title: 'Os sinos de {prov} ficaram mudos',
    text: '"No dia do rei, Majestade, os sinos de {prov} não tocaram. O padre disse que a corda arrebentou. Mas são quatro sinos, e as quatro cordas arrebentaram no mesmo dia."',
    efeito: { grupos: [['igreja', 'Os sinos calaram para o soberano', -3]], povo: -2, povoLabel: 'Os sinos não tocaram para o rei', chron: 'Os sinos de {prov} não tocaram no dia do soberano.' },
    options: [
      { label: 'Ir à missa de {prov} em pessoa', grupos: [['igreja', 'O soberano veio à missa', 4]], povo: 2, povoLabel: 'O rei veio rezar com a gente' },
      { label: 'Mandar cordas novas (100)', cost: 100, povo: 1, povoLabel: 'O rei mandou cordas para os sinos' },
      nada('Ignorar'),
    ],
  },

  // ===================== NOBRES =====================
  {
    id: 'nob-cavaleiros', de: 'nobre', bom: true, face: 'nobre', papel: 'Escudeiro da {casa}|Escudeira da {casa}',
    title: 'A {casa} manda cavaleiros',
    text: '"Meu senhor manda duzentos cavaleiros para a guarnição de {prov}, Majestade, pagos pela casa. Diz que o rei tratou a {casa} com honra."',
    efeito: { soldados: 200, grupos: [['casa', 'O soberano honrou a casa', 3]], chron: 'A {casa} mandou duzentos cavaleiros à guarnição de {prov}, às custas dela.' },
    options: [nada('Aceitar e mandar um brinde'), { label: 'Mandar de volta com honra', soldados: -200, grupos: [['casa', 'O soberano não precisa dos nossos homens', 4]] }],
  },
  {
    id: 'nob-adianta', de: 'nobre', bom: true, face: 'nobre', papel: 'Mordomo da {casa}|Mordoma da {casa}',
    title: 'A {casa} paga o imposto antes do prazo',
    text: '"A {casa} vai pagar já o imposto deste ano, antes do prazo, Majestade. Meu senhor diz que gosta de pagar a um rei que cumpre a palavra."',
    efeito: { gain: 5000, chron: 'A {casa} adiantou à Coroa os impostos do ano.' },
    options: [nada('Aceitar'), { label: 'Aceitar e perdoar um décimo', gain: -500, grupos: [['casa', 'O soberano perdoou um décimo', 4]] }],
  },
  {
    id: 'nob-boato', de: 'nobre', bom: false, face: 'nobre', papel: 'Pajem da {casa}|Dama de companhia da {casa}',
    title: 'A {casa} espalha boatos',
    text: '"Nos jantares da {casa} contam que o senhor não sabe usar garfo, Majestade, e que lava os próprios pés, como um criado. Riem do senhor pelas costas."',
    efeito: { grupos: [['casa', 'A casa ri do soberano', -5], ['igreja', 'Boatos sobre os modos do soberano', -1]], chron: 'A {casa} espalha boatos sobre os modos do soberano.' },
    options: [
      { label: 'Convidar o chefe da casa para jantar (800)', cost: 800, grupos: [['casa', 'O soberano nos chamou à mesa', 6]] },
      { label: 'Rir junto em público', povo: 2, povoLabel: 'O rei ri de si mesmo', grupos: [['casa', 'O soberano não se ofendeu', 2]] },
      nada('Ignorar'),
    ],
  },
  {
    id: 'nob-atraso', de: 'nobre', bom: false, face: 'tesoureiro', papel: 'Coletor real em {prov}|Coletora real em {prov}',
    title: 'A {casa} atrasa o imposto',
    text: '"A {casa} não pagou o imposto que deve à Coroa, Majestade. A desculpa é que o caminho até Valtheris ficou mais longo desde que o senhor virou rei. Querem mostrar que não gostam do senhor."',
    efeito: { gain: -4000, chron: 'A {casa} reteve a parte da Coroa deste mês.' },
    options: [
      { label: 'Cobrar com a guarda', gain: 3000, grupos: [['casa', 'O soberano mandou lanças cobrar', -4]] },
      { label: 'Mandar uma carta de próprio punho', grupos: [['casa', 'O soberano escreveu de próprio punho', 3]] },
      nada('Deixar passar'),
    ],
  },

  // ===================== GENTE DO ELENCO QUE AGE (favor e troco) =====================
  {
    id: 'ulric-favor', de: 'ulric', bom: true, face: 'soldado', papel: '',
    title: 'Ulric traz um batedor de {rival}',
    text: '"Pegamos um batedor de {rival} no vau, Majestade. Os homens fizeram isso sem ninguém mandar. Disseram que foi pelo senhor. Eu só vim entregar."',
    efeito: { rival: -0.04, grupos: [['exercito', 'Os homens de Ulric lembram do soberano', 3]], chron: 'Ulric Daskar trouxe à corte um batedor de {rival} preso no vau.' },
    options: [
      { label: 'Interrogar o batedor', rival: -0.03, pessoa: ['ulric', 'Você confiou o prisioneiro a ele', 2] },
      { label: 'Trocar o batedor por prata', gain: 1500 },
    ],
  },
  {
    id: 'ulric-troco', de: 'ulric', bom: false, face: 'soldado', papel: '',
    title: 'Ulric deixou passar contrabando',
    text: '"Vou ser franco, Majestade, já que o senhor não foi franco comigo. Os homens deixaram passar pelo vau uns carroções de contrabando de {rival}. Eu não mandei, mas também não impedi."',
    efeito: { rival: 0.04, moral: -0.05, grupos: [['exercito', 'Ulric fala mal do soberano nos quartéis', -3]], chron: 'Contrabando de {rival} passou pelo vau sob os olhos da guarnição de Ulric.' },
    options: [
      { label: 'Pagar um prêmio aos homens (2.000)', cost: 2000, moral: 0.1, pessoa: ['ulric', 'Você pagou os homens dele', 6] },
      { label: 'Ameaçar com a forca', moral: -0.05, pessoa: ['ulric', 'Você o ameaçou com a forca', -5] },
      nada('Ouvir e calar'),
    ],
  },
  {
    id: 'isaura-favor', de: 'isaura', bom: true, face: 'intendente', papel: '',
    title: 'Isaura guardou grão escondido',
    text: '"Fiz o que achei que o senhor faria, Majestade: guardei duas mil sacas de grão num moinho velho, sem contar a ninguém. Agora conto ao senhor."',
    efeito: { grain: 2000, chron: 'Isaura Penhalva entregou ao celeiro real duas mil sacas que guardou escondidas.' },
    options: [nada('Mandar para o celeiro real'), { label: 'Deixar em Veyra para o inverno', grain: -2000, estoque: [['grao', 0.04]], povo: 3, povoLabel: 'O grão ficou em Veyra' }],
  },
  {
    id: 'isaura-troco', de: 'isaura', bom: false, face: 'intendente', papel: '',
    title: 'Isaura mandou cópia das cartas à Casa de Veyr',
    text: '"Mandei à Casa de Veyr cópia de todas as cartas em que avisei o senhor sobre o grão, Majestade. Se faltar pão, todos vão saber que o senhor foi avisado e não fez nada."',
    efeito: { grupos: [['casa', 'A intendente mostrou as cartas que o rei ignorou', -4]], povo: -2, povoLabel: 'O rei ignorou os avisos da intendente', chron: 'Isaura Penhalva mandou à Casa de Veyr cópia dos avisos que o soberano ignorou.' },
    options: [
      { label: 'Pedir desculpas e ouvir as contas', pessoa: ['isaura', 'Você pediu desculpas e ouviu as contas', 6] },
      { label: 'Mandar que ela se cale', pessoa: ['isaura', 'Você mandou ela se calar', -5], povo: -2, povoLabel: 'O rei calou a intendente' },
    ],
  },
  {
    id: 'teseu-favor', de: 'teseu', bom: true, face: 'mercador', papel: '',
    title: 'Teseu traz os navios de Aurel',
    text: '"Capitão! Quer dizer, Majestade. Doze navios de Aurel atracaram em Altamar esta semana. Eu contei a eles que aqui o rei cuida do comércio do mar."',
    efeito: { gain: 3500, estoque: [['tecido', 0.1]], chron: 'Doze navios de Aurel atracaram em Altamar, trazidos por Teseu Marravel.' },
    options: [{ label: 'Brindar com os capitães', grupos: [['casa:avarenne', 'O soberano brindou no porto', 3]] }, { label: 'Cobrar a taxa cheia deles', gain: 1500, pessoa: ['teseu', 'Você cobrou caro dos navios que ele trouxe', -2] }],
  },
  {
    id: 'teseu-troco', de: 'teseu', bom: false, face: 'mercador', papel: '',
    title: 'Teseu levou a frota para outro porto',
    text: '"Os donos dos navios votaram, Majestade, e eu não consegui segurar: metade da frota vai descarregar em Marévia, fora do reino, até o senhor voltar a cuidar de Altamar."',
    efeito: { gain: -3000, povo: -3, povoLabel: 'A frota foi embora de Altamar', chron: 'Metade da frota de Altamar foi descarregar em outro porto.' },
    options: [{ label: 'Prometer rever a tarifa', pessoa: ['teseu', 'Você prometeu rever a tarifa', 5] }, nada('Deixar ir')],
  },
  {
    id: 'lisandro-favor', de: 'lisandro', bom: true, face: 'mercador', papel: '',
    title: 'Lisandro apostou no senhor',
    text: '"Apostei com metade da Liga que o senhor duraria um ano no trono, Majestade. Ganhei. Achei justo dividir com o senhor: quatro mil coroas, de presente."',
    efeito: { gain: 4000, chron: 'Lisandro Quell ganhou uma aposta sobre o reinado e deu metade à Coroa.' },
    options: [{ label: 'Apostar de volta (500)', cost: 500, pessoa: ['lisandro', 'Você apostou com ele', 4] }, nada('Agradecer')],
  },
  {
    id: 'lisandro-troco', de: 'lisandro', bom: false, face: 'mercador', papel: '',
    title: 'A Liga cobra uma taxa nova',
    text: '"A Liga criou uma taxa nova sobre as dívidas da Coroa, Majestade: quatro mil coroas, porque acha arriscado emprestar ao senhor. Apostei que o senhor não ia gostar. Ganhei de novo."',
    efeito: { gain: -4000, chron: 'A Liga Mercantil cobrou da Coroa uma taxa de risco.' },
    options: [nada('Pagar e sorrir'), { label: 'Mandar revisar as contas da Liga', gain: 2000, grupos: [['liga', 'O soberano desconfiou das nossas contas', -4]] }],
  },
  {
    id: 'clemencia-favor', de: 'clemencia', bom: true, face: 'clerigo', papel: '',
    title: 'A Madre manda rezar pelo senhor',
    text: '"Pedi a todas as casas da Ordem que rezem pelo senhor, Majestade. Ainda não é a bênção da Ordem. Mas é um começo."',
    efeito: { grupos: [['igreja', 'A Madre pediu orações pelo soberano', 6]], chron: 'A Madre Clemência pediu a toda a Ordem que reze pelo soberano.' },
    options: [{ label: 'Ir à missa da Madre', grupos: [['igreja', 'O soberano foi à missa', 3]] }, { label: 'Mandar velas (500)', cost: 500, grupos: [['igreja', 'O soberano mandou velas', 2]] }],
  },
  {
    id: 'clemencia-troco', de: 'clemencia', bom: false, face: 'clerigo', papel: '',
    title: 'A Madre pregou contra o senhor',
    text: '"Falei no sermão o que penso, Majestade: que um rei sem a bênção de Deus não ouve ninguém. Quando o senhor se recusou a me ouvir, me deu razão."',
    efeito: { grupos: [['igreja', 'A Madre pregou contra o soberano', -6]], povo: -2, povoLabel: 'A Madre pregou contra o rei', chron: 'A Madre Clemência pregou contra o soberano.' },
    options: [
      { label: 'Doar à Ordem (3.000)', cost: 3000, grupos: [['igreja', 'O soberano doou à Ordem', 8]] },
      { label: 'Pedir perdão em público', pessoa: ['clemencia', 'Você pediu perdão em público', 6] },
      nada('Ignorar'),
    ],
  },
  {
    id: 'otaviano-favor', de: 'otaviano', bom: true, face: 'tesoureiro', papel: '',
    title: 'Otaviano achou dinheiro esquecido',
    text: '"Revirei os livros de Teodoro, Majestade, e achei cinco mil coroas numa conta que ninguém lembrava. Eu podia ter ficado quieto. Não fiquei."',
    efeito: { gain: 5000, chron: 'Otaviano Lume achou cinco mil coroas esquecidas numa conta de Teodoro III.' },
    options: [nada('Guardar no cofre'), { label: 'Dar a ele um prêmio (500)', cost: 500, pessoa: ['otaviano', 'Você premiou a honestidade dele', 4] }],
  },
  {
    id: 'otaviano-troco', de: 'otaviano', bom: false, face: 'tesoureiro', papel: '',
    title: 'As contas de Otaviano não fecham',
    text: '"Houve um pequeno erro nas contas, Majestade: sumiram cinco mil coroas. Acontece. E acontece mais quando o rei não confia no tesoureiro."',
    efeito: { gain: -5000, chron: 'Cinco mil coroas sumiram das contas de Otaviano Lume.' },
    options: [{ label: 'Mandar o Pardal revirar os livros', gain: 3000, pessoa: ['otaviano', 'Você mandou vigiar as contas dele', -4] }, nada('Aceitar o erro')],
  },
  {
    id: 'brasia-favor', de: 'brasia', bom: true, face: 'campones', papel: '',
    title: 'Tia Brásia levou sopa à praça',
    text: '"Levei as sobras do castelo para a praça e disse que foi o senhor que mandou. Não foi. Mas pode passar a ser, se o senhor quiser."',
    efeito: { povo: 4, povoLabel: 'Sopa do castelo na praça', chron: 'A Tia Brásia levou a sopa do castelo à praça, em nome do soberano.' },
    options: [{ label: 'Mandar mil sacas do celeiro para a sopa', grain: -1000, povo: 4, povoLabel: 'O rei mandou grão para a sopa da praça' }, { label: 'Agradecer na cozinha', pessoa: ['brasia', 'Você agradeceu na cozinha', 3] }],
  },
  {
    id: 'brasia-troco', de: 'brasia', bom: false, face: 'campones', papel: '',
    title: 'Tia Brásia diz que você mudou',
    text: '"Disse na feira que o menino que eu conheci mudou depois que virou rei. Não menti, Majestade. Ou menti?"',
    efeito: { povo: -4, povoLabel: 'A cozinheira diz que o rei mudou', chron: 'A Tia Brásia diz pela cidade que o soberano esqueceu de onde veio.' },
    options: [{ label: 'Descer à cozinha e pedir desculpas', pessoa: ['brasia', 'Você desceu à cozinha e pediu desculpas', 7] }, nada('Ignorar')],
  },
  {
    id: 'pardal-favor', de: 'pardal', bom: true, face: 'campones', papel: '',
    title: 'O Pardal pegou um ladrão',
    text: '"Peguei o copeiro enchendo o bolso de colher de prata, Majestade! Segui ele três noites. Ninguém manda em mim, mas pelo senhor eu vigio quem for preciso."',
    efeito: { gain: 1500, chron: 'O Pardal pegou um copeiro roubando a prataria do castelo.' },
    options: [{ label: 'Dar uma moeda de prata a ele (50)', cost: 50, pessoa: ['pardal', 'Você pagou o recado', 3] }, { label: 'Prometer que ele vai aprender a ler', pessoa: ['pardal', 'Você prometeu ensiná-lo a ler', 5] }],
  },
  {
    id: 'pardal-troco', de: 'pardal', bom: false, face: 'campones', papel: '',
    title: 'O Pardal vendeu seus recados',
    text: '"A Dama Vaelmont paga melhor, Majestade. Contei a ela uns segredos do senhor antes de contar ao senhor. Desculpa. Mas não muito."',
    efeito: { grupos: [['casa:vaelmont', 'Vaelmont leu os recados do soberano', -3]], chron: 'O Pardal vendeu recados do soberano à Casa Vaelmont.' },
    options: [{ label: 'Dar a ele um trabalho de verdade', pessoa: ['pardal', 'Você deu um trabalho a ele', 6] }, { label: 'Mandar embora da sala', pessoa: ['pardal', 'Você o expulsou da sala', -4] }],
  },
  {
    id: 'rosalva-favor', de: 'rosalva', bom: true, face: 'campones', papel: '',
    title: 'Rosalva salvou você de um vinho envenenado',
    text: 'Rosalva quase não fala, então mostra. Põe na mesa a jarra de vinho que ia para o seu jantar e, do lado, uma raiz amarga, que é veneno. Depois aponta para a ala dos criados da Casa Vaelmont. Ela viu o copeiro de lá pôr a raiz no seu vinho e trocou a jarra antes que você bebesse. Não pede nada em troca, mas você sabe que a filha dela está doente.',
    efeito: { grupos: [['casa:vaelmont', 'Alguém de Vaelmont foi pego com veneno', -2]], chron: 'Rosalva trocou uma jarra de vinho envenenada antes de chegar à mesa do soberano.' },
    options: [{ label: 'Pagar o remédio da filha dela (300)', cost: 300, pessoa: ['rosalva', 'Você pagou o remédio da filha', 6] }, { label: 'Mandar prender o copeiro de Vaelmont', grupos: [['casa:vaelmont', 'O soberano prendeu um criado nosso', -3]] }],
  },
  {
    id: 'rosalva-troco', de: 'rosalva', bom: false, face: 'campones', papel: '',
    title: 'Rosalva contou seus segredos à Casa Vaelmont',
    text: 'Rosalva passa pela sala sem olhar para o trono. Depois, os criados da Casa Vaelmont aparecem sabendo o que o senhor disse no quarto. Foi ela quem contou.',
    efeito: { grupos: [['casa:vaelmont', 'Vaelmont sabe o que o soberano disse no quarto', -4]], chron: 'O que o soberano disse no quarto chegou aos criados de Vaelmont.' },
    options: [{ label: 'Chamar Rosalva e perguntar da filha', pessoa: ['rosalva', 'Você perguntou da filha dela', 5] }, nada('Fechar mais as portas')],
  },
  {
    id: 'bento-favor', de: 'bento', bom: true, face: 'campones', papel: '',
    title: 'Três Moinhos manda grão',
    text: '"A aldeia juntou o que sobrou, Majestade. Mil e duzentas sacas. Disseram: o rei não esqueceu da gente, então a gente não esquece do rei."',
    efeito: { grain: 1200, povo: 3, povoLabel: 'Três Moinhos deu grão ao rei', chron: 'Três Moinhos mandou mil e duzentas sacas ao celeiro real.' },
    options: [nada('Guardar no celeiro'), { label: 'Mandar ferramentas novas para a aldeia (400)', cost: 400, povo: 3, povoLabel: 'O rei mandou ferramentas a Três Moinhos' }],
  },
  {
    id: 'bento-troco', de: 'bento', bom: false, face: 'campones', papel: '',
    title: 'Três Moinhos escondeu a colheita',
    text: '"Escondemos a colheita do fiscal, Majestade. Eu mesmo cavei o buraco. Se o rei não cuida da aldeia, a aldeia cuida de si mesma."',
    efeito: { gain: -2000, povo: -2, povoLabel: 'Três Moinhos não confia no rei', chron: 'Três Moinhos escondeu a colheita do fiscal real.' },
    options: [{ label: 'Perdoar e prometer ajuda', pessoa: ['bento', 'Você perdoou a colheita escondida', 5] }, { label: 'Mandar o fiscal cavar', gain: 1500, pessoa: ['bento', 'Você mandou cavar o paiol da aldeia', -5] }],
  },
  {
    id: 'vhalmar-favor', de: 'vhalmar', bom: true, face: 'nobre', papel: '',
    title: 'O duque mandou cavaleiros à fronteira',
    text: '"Mandei trezentos dos meus cavaleiros para o vau, à minha custa. Não é carinho, Majestade. É que o senhor me tratou com o respeito que um duque merece."',
    efeito: { soldados: 300, rival: -0.04, chron: 'O Duque Vhalmar mandou trezentos cavaleiros à fronteira de Rhovan, à custa dele.' },
    options: [nada('Aceitar com honra'), { label: 'Dar a ele o comando do vau', grupos: [['casa:rhovar', 'O soberano confiou o vau ao duque', 5]], pessoa: ['vhalmar', 'Você deu a ele o comando do vau', 4] }],
  },
  {
    id: 'vhalmar-troco', de: 'vhalmar', bom: false, face: 'nobre', papel: '',
    title: 'O duque fechou a estrada de Rhovan',
    text: '"Fechei a estrada de Rhovan, Majestade. Digo que é para obras. As obras vão durar até o senhor aprender a tratar um duque com respeito."',
    efeito: { gain: -3000, rival: 0.03, grupos: [['casa:rhovar', 'O duque desafiou o soberano', -2]], chron: 'O Duque Vhalmar fechou a estrada de Rhovan. Os pedágios da Coroa pararam.' },
    options: [
      { label: 'Ir a Rhovan falar com ele de igual para igual', pessoa: ['vhalmar', 'Você foi falar com ele de igual para igual', 6] },
      { label: 'Mandar a guarda abrir a estrada', gain: 2000, grupos: [['casa:rhovar', 'A guarda real abriu a estrada à força', -5]] },
    ],
  },
  {
    id: 'ysolene-favor', de: 'ysolene', bom: true, face: 'nobre', papel: '',
    title: 'A Dama Vaelmont defendeu o senhor',
    text: '"Ontem, no salão, um nobre da Casa Avarenne riu do senhor. Eu ri mais alto, dele. A corte entendeu que quem zombar do senhor vai ser zombado."',
    efeito: { grupos: [['casa:vaelmont', 'A Dama defendeu o soberano no salão', 4], ['casa:avarenne', 'Vaelmont humilhou um Avarenne pelo soberano', 2]], chron: 'A Dama Vaelmont defendeu o soberano diante da corte.' },
    options: [{ label: 'Convidá-la para a mesa do rei', pessoa: ['ysolene', 'Você a sentou na mesa do rei', 4] }, nada('Agradecer com um aceno')],
  },
  {
    id: 'ysolene-troco', de: 'ysolene', bom: false, face: 'nobre', papel: '',
    title: 'A Dama Vaelmont riu do senhor',
    text: '"Contei no salão a história do rei que era criado no castelo, Majestade, para a corte rir do senhor. Foi um sucesso. Pediram para eu contar de novo."',
    efeito: { grupos: [['casa:vaelmont', 'A Dama ri do soberano', -4], ['casa:avarenne', 'A corte ri do soberano', -2], ['casa:deveyr', 'A corte ri do soberano', -2]], chron: 'A Dama Vaelmont fez a corte rir do soberano.' },
    options: [
      { label: 'Rir junto e contar a parte melhor', povo: 2, povoLabel: 'O rei não tem vergonha de onde veio', pessoa: ['ysolene', 'Você riu junto dela', 3] },
      { label: 'Tirá-la do salão do trono por um mês', grupos: [['casa:vaelmont', 'O soberano expulsou a Dama do salão', -4]] },
    ],
  },
];

/** Respostas que não se contradizem: o soberano pode fazer as duas (Tales, 09/12/2026, "pq eu n faço os dois?").
 *  [primeira, segunda, texto do botão]. A opção junta entra logo depois das duas. */
const AMBAS: Record<string, [number, number, string]> = {
  'sold-desertam': [0, 1, 'Premiar quem ficou e pregar o aviso na porta (2.000)'],
  'sold-saque': [0, 1, 'Indenizar as aldeias e punir o capitão (1.500)'],
  'ulric-favor': [0, 1, 'Interrogar o batedor e depois trocá-lo por prata'],
  'pardal-favor': [0, 1, 'Dar a moeda e prometer que ele vai aprender a ler (50)'],
  'rosalva-favor': [0, 1, 'Pagar o remédio da filha dela e prender o copeiro (300)'],
  'clemencia-favor': [0, 1, 'Ir à missa da Madre e mandar velas (500)'],
  'clemencia-troco': [0, 1, 'Doar à Ordem e pedir perdão em público (3.000)'],
  'cler-sinos': [0, 1, 'Ir à missa e mandar cordas novas (100)'],
  'cler-sermao': [0, 1, 'Doar à Ordem e mandar um recado duro ao padre (2.000)'],
};
for (const e of ECOS) {
  const a = AMBAS[e.id];
  if (a) e.options.splice(Math.max(a[0], a[1]) + 1, 0, juntar(a[2], e.options[a[0]], e.options[a[1]]));
}

export const ECO: Record<string, Eco> = Object.fromEntries(ECOS.map((e) => [e.id, e]));
