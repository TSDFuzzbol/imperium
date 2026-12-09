// Acontecimentos que nascem da memória (PROPOSTA de 03/12/2026; pedido do Tales: "simulador de histórias").
// O narrador continua sorteando, mas estes só entram no baralho quando o mundo lembra de alguma coisa:
//   - escolhas do soberano que o povo, as casas, a Ordem, a Liga ou alguém do elenco ainda guardam;
//   - o passado do soberano, sorteado no começo da partida (src/data/inicio.ts);
//   - a situação de uma província no começo da partida.
// Quando o motivo existe, o acontecimento pesa bem mais que um comum, e o cartão diz de onde ele veio.
// Só dados: a regra fica em src/engine/systems/eventos.ts. Textos e números: PROPOSTA.
import type { GroupId, Motivo, PersonId, ProvId, World } from '../engine/types';
import type { Evento, Opcao, Efeito } from './eventos';

/** O segundo capítulo do passado do soberano (src/data/eventos-passado.ts): cada resposta leva a um caminho, 4 a 8 meses depois (PROPOSTA). */
const cap2 = (id: string): Efeito => ({ segue: { id, dias: [120, 240] } });

const nada = (label: string, extra: Efeito = {}): Opcao => ({ label, ...extra });
const diaDe = (w: World, f?: string) => (f ? w.facts[f]?.day : undefined) ?? w.day;
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Uma lembrança do povo da província (id da lembrança em src/engine/decrees.ts e companhia). */
function doPovo(id: string, minimo: number, texto: (peso: number) => string, bom: boolean) {
  return (w: World, p: ProvId): Motivo | null => {
    const g = w.provinces[p].grievances.find((x) => x.id === id);
    if (!g || (minimo < 0 ? g.weight > minimo : g.weight < minimo)) return null;
    return { texto: texto(g.weight), tipo: 'escolha', bom, dia: diaDe(w, g.fact), fact: g.fact };
  };
}
/** Uma lembrança de um grupo (casa, Ordem, Liga, exército). */
function doGrupo(grupo: GroupId | ((w: World) => GroupId[]), id: string, minimo: number, texto: string, bom: boolean) {
  return (w: World): Motivo | null => {
    const gs = typeof grupo === 'function' ? grupo(w) : [grupo];
    for (const gid of gs) {
      const g = w.groups[gid]?.memory.find((x) => x.id === id);
      if (g && (minimo < 0 ? g.weight <= minimo : g.weight >= minimo)) return { texto, tipo: 'escolha', bom, dia: diaDe(w, g.fact), fact: g.fact };
    }
    return null;
  };
}
/** Alguém do elenco com estima alta ou baixa: o motivo é a lembrança que mais pesa nela. Quem foi embora da corte não conta. */
export function daPessoa(id: PersonId, minimo: number) {
  return (w: World): Motivo | null => {
    if (w.people[id]?.known.includes('partiu')) return null;
    const mem = w.people[id]?.memory ?? [];
    const total = mem.reduce((a, m) => a + m.weight, 0);
    if (minimo < 0 ? total > minimo : total < minimo) return null;
    const m = [...mem].filter((x) => Math.sign(x.weight) === Math.sign(minimo)).sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0];
    if (!m) return null;
    const texto = /^Você /.test(m.label) ? `Porque ${lower(m.label)}` : `Por causa disto: ${lower(m.label)}`;
    return { texto, tipo: 'escolha', bom: minimo > 0, dia: m.day, fact: m.fact };
  };
}
/** A pessoa ocupa um cargo e mora no castelo agora (src/engine/systems/cargos.ts): não está mais na terra dela. */
export const emCargo = (w: World, id: string) => Object.values(w.cargos?.ocup ?? {}).includes(id);
/** Só na terra da pessoa, e só enquanto ela está lá. */
export const naTerra = (id: PersonId, prov: ProvId) => (w: World, p: ProvId) => p === prov && !emCargo(w, id);
const casasPresentes = (w: World) => (Object.keys(w.groups) as GroupId[]).filter((g) => g.startsWith('casa:') && w.groups[g].present);
const fronteira = (w: World, p: ProvId) => p === ({ karsk: 'rhovan', mordane: 'dornhelm', valedorn: 'caldris', edria: 'veyra', theryn: 'merovan' } as Record<string, ProvId>)[w.rival ?? 'karsk'];
const so = (...ps: ProvId[]) => (_w: World, p: ProvId) => ps.includes(p);

export const EVENTOS_MEMORIA: Evento[] = [
  // ===================== DAS ESCOLHAS DO SOBERANO =====================
  {
    id: 'm-imposto-pedras', tom: 'ruim', peso: 3, pausa: 300,
    motivo: doPovo('imposto', -5, () => 'Porque você aumentou o imposto em {prov}', false),
    face: 'tesoureiro', papel: 'Coletor de impostos de {prov}', genero: 'm',
    title: 'Apedrejaram o coletor em {prov}',
    text: '"Majestade, olhe a minha testa. Sou {nome}, coletor da coroa em {prov}. Desde o imposto novo, me recebem com pedra em toda aldeia. Ontem foi com pedra grande."',
    options: [
      { label: 'Mandar a guarda escoltar a coleta', moral: -0.03, povo: -3, povoLabel: 'O coletor do rei agora vem com soldados', gain: 600, chron: 'A coleta de {prov} passou a andar com soldados. O dinheiro chega; a simpatia, não.' },
      { label: 'Perdoar quem atirou e baixar a voz do coletor', povo: 3, povoLabel: 'O rei perdoou as pedras', grupos: [['casa', 'O soberano deixa o povo apedrejar quem cobra', -2]] },
      nada('Coletor que apanha cobra pouco', { povo: -1, povoLabel: 'O imposto continua o mesmo' }),
    ],
  },
  {
    id: 'm-imposto-feira', tom: 'bom', peso: 3, pausa: 700,
    motivo: doPovo('imposto', 4, () => 'Porque você baixou o imposto em {prov}', true),
    face: 'mercador', papel: 'Mestre das guildas de {prov}|Mestra das guildas de {prov}',
    title: '{prov} agradece o imposto menor',
    text: '"Majestade, desde que o senhor baixou o imposto, abriram nove oficinas em {prov}. Sou {nome}. As guildas juntaram um presente e querem saber se podem pendurar o seu retrato no salão delas."',
    options: [
      { label: 'Aceitar o presente (entram 1.500)', gain: 1500, povo: 1, povoLabel: 'As guildas presentearam o rei' },
      { label: 'Pedir que o presente vire pão na praça', povo: 4, povoLabel: 'O presente das guildas virou pão', chron: 'O presente das guildas de {prov} virou pão na praça, por ordem do soberano. As guildas fingiram que a ideia era delas.' },
      { label: 'Ir ao salão das guildas pendurar o retrato', povo: 3, povoLabel: 'O rei foi ao salão das guildas', grupos: [['liga', 'O soberano honra quem trabalha', 2]] },
    ],
  },
  {
    id: 'm-isencao-presente', tom: 'bom', peso: 3, pausa: 700,
    motivo: doPovo('isencao', 5, () => 'Porque você isentou {prov} do imposto', true),
    face: 'campones', papel: 'Ancião de {prov}|Anciã de {prov}',
    title: 'As aldeias de {prov} mandam um presente',
    text: '"Majestade, o ano sem imposto salvou três aldeias de {prov} de vender o gado. Sou {nome}. Trouxemos o que sobrou nos celeiros, e uma canção que as crianças fizeram. A canção é pior que o trigo."',
    options: [
      { label: 'Aceitar o trigo para o celeiro real', grain: 2500, povo: 2, povoLabel: 'O rei aceitou o nosso trigo' },
      { label: 'Devolver o trigo e ouvir a canção', povo: 5, povoLabel: 'O rei ouviu a canção das crianças', chron: 'As crianças de {prov} cantaram para o soberano no salão. Desafinaram do começo ao fim. O soberano aplaudiu de pé.' },
      nada('Agradecer e mandar de volta', { povo: 1, povoLabel: 'O rei agradeceu' }),
    ],
  },
  {
    id: 'm-pao-rapazes', tom: 'bom', peso: 3, pausa: 400,
    motivo: doPovo('pao', 5, () => 'Porque você mandou pão a {prov}', true),
    face: 'soldado', papel: 'Sargento de {prov}|Sargenta de {prov}',
    title: 'Os rapazes do pão do rei',
    text: '"Majestade, apareceram duzentos rapazes no quartel de {prov} querendo se alistar. Sou {nome}. Perguntei por quê, e todos disseram a mesma coisa: no inverno, foi o rei que mandou pão."',
    options: [
      { label: 'Alistar todos (300 para armar)', cost: 300, soldados: 200, moral: 0.03, chron: 'Duzentos rapazes de {prov} entraram na guarnição. Chamam a si mesmos de "os do pão".' },
      { label: 'Mandar metade de volta para a colheita', soldados: 100, povo: 2, povoLabel: 'O rei não tirou todos os braços da lavoura' },
      nada('Agradecer e mandar todos para casa', { povo: 1, povoLabel: 'O rei agradeceu aos rapazes' }),
    ],
  },
  {
    id: 'm-repressao-luto', tom: 'misto', peso: 4, pausa: 400,
    motivo: doPovo('repressao', -10, () => 'Porque os soldados do rei mataram gente em {prov}', false),
    face: 'campones', papel: 'Mãe de um dos mortos de {prov}', genero: 'f',
    title: 'As mães de {prov} pedem um nome na pedra',
    text: '"Meu filho morreu na praça de {prov}, Majestade, quando os soldados vieram. Sou {nome}. Não vim xingar. Vim pedir que o nome dele fique escrito numa pedra, junto com os outros."',
    options: [
      { label: 'Erguer a pedra com os nomes (600)', cost: 600, povo: 8, povoLabel: 'O rei escreveu os nomes dos nossos mortos', grupos: [['exercito', 'O soberano envergonha a tropa', -3]], chron: 'Em {prov}, uma pedra com os nomes dos mortos da praça. O soberano foi lá ler cada um.' },
      { label: 'Pagar uma pensão às famílias (1.200)', cost: 1200, povo: 5, povoLabel: 'O rei pagou pelos nossos mortos' },
      nada('Proibir o luto em público', { povo: -6, povoLabel: 'O rei proibiu chorar os nossos mortos', grupos: [['igreja', 'O soberano proibiu o luto', -3]] }),
    ],
  },
  {
    id: 'm-fome-cemiterio', tom: 'misto', peso: 3, pausa: 500,
    motivo: doPovo('mortosfome', -6, () => 'Porque {prov} enterrou mortos de fome no seu reinado', false),
    face: 'clerigo', papel: 'Padre de {prov}', genero: 'm',
    title: 'O cemitério da fome em {prov}',
    text: '"Majestade, abrimos um cemitério novo em {prov}. O velho não coube. Sou o padre {nome}. O povo quer saber se o rei vai à missa dos mortos, ou se vai mandar dizer que estava ocupado."',
    options: [
      { label: 'Ir à missa em pessoa', povo: 6, povoLabel: 'O rei chorou com a gente os mortos da fome', grupos: [['igreja', 'O soberano rezou pelos mortos da fome', 3]], chron: 'O soberano foi à missa dos mortos da fome em {prov}. Ficou até o fim, de pé, no fundo da igreja.' },
      { label: 'Mandar trigo para as famílias (800)', cost: 800, povo: 4, povoLabel: 'O rei mandou trigo às famílias dos mortos' },
      nada('Mandar dizer que estava ocupado', { povo: -4, povoLabel: 'O rei estava ocupado no dia dos nossos mortos' }),
    ],
  },
  {
    id: 'm-requisicao-esconde', tom: 'misto', peso: 3, pausa: 300,
    motivo: doPovo('requisicao', -4, () => 'Porque os soldados tomaram comida em {prov}', false),
    face: 'soldado', papel: 'Intendente da tropa em {prov}|Intendenta da tropa em {prov}',
    title: 'Em {prov}, enterram o trigo',
    text: '"Majestade, os camponeses de {prov} aprenderam: quando a tropa chega, o trigo já está enterrado no quintal. Sou {nome}. Ou a gente cava os quintais, ou os soldados comem casca."',
    options: [
      { label: 'Pagar o trigo a preço justo (900)', cost: 900, povo: 4, povoLabel: 'O rei passou a pagar pelo trigo', moral: 0.03 },
      { label: 'Mandar cavar os quintais', estoque: [['grao', 0.08]], povo: -5, povoLabel: 'Soldados cavaram nossos quintais', chron: 'Em {prov}, soldados cavaram quintal por quintal atrás de trigo enterrado. Acharam trigo. E muita raiva.' },
      nada('Soldado aguenta', { moral: -0.05 }),
    ],
  },
  {
    id: 'm-visita-pedra', tom: 'bom', peso: 3, pausa: 500,
    motivo: (w, p) => doPovo('visita', 3, () => 'Porque você esteve em {prov} em pessoa', true)(w, p) ?? doPovo('viagem', 3, () => 'Porque você passou semanas em {prov}', true)(w, p),
    face: 'campones', papel: 'Estalajadeiro de {prov}|Estalajadeira de {prov}',
    title: 'Em {prov}, já vendem a cadeira onde o rei sentou',
    text: '"Majestade, a cadeira onde o senhor sentou na minha estalagem, em {prov}, virou atração. Sou {nome}. Vem gente de longe sentar nela. Meu cunhado quer cobrar, e eu vim perguntar se pode."',
    options: [
      { label: 'Pode cobrar, com metade para a coroa (entram 300)', gain: 300, povo: 1, povoLabel: 'A cadeira do rei dá dinheiro' },
      { label: 'Pedir que a cadeira vá para a praça, de graça', povo: 4, povoLabel: 'A cadeira do rei está na praça', chron: 'Em {prov}, uma cadeira de taverna está na praça, com uma placa: "aqui sentou o soberano". Os velhos jogam damas nela.' },
      nada('Rir e dizer que era só uma cadeira', { povo: 2, povoLabel: 'O rei riu da própria cadeira' }),
    ],
  },
  {
    id: 'm-saque-milicia', tom: 'misto', peso: 4, pausa: 400, onde: fronteira,
    motivo: doPovo('saque', -8, () => 'Porque {rival} saqueou {prov} e a coroa não veio', false),
    face: 'campones', papel: 'Chefe da milícia de {prov}|Chefe da milícia de {prov}',
    title: '{prov} arma a própria milícia',
    text: '"Majestade, depois do saque, cansamos de esperar. Sou {nome}. Juntei trezentos homens com foice e lança em {prov}. Não pedimos licença. Viemos avisar."',
    options: [
      { label: 'Dar armas e soldo à milícia (700)', cost: 700, soldados: 300, povo: 4, povoLabel: 'O rei armou a nossa milícia', grupos: [['casa', 'Camponês armado não obedece a duque', -3]] },
      { label: 'Juntar a milícia à guarnição real', soldados: 200, moral: -0.02, povo: 1, povoLabel: 'A milícia virou tropa do rei' },
      nada('Proibir a milícia', { povo: -6, povoLabel: 'O rei não vem e não deixa a gente se defender' }),
    ],
  },
  {
    id: 'm-praca-cancao', tom: 'misto', peso: 3, pausa: 300, onde: so('valtheris'),
    motivo: doPovo('praca', -1, () => 'Porque você foi vaiado na praça de Valtheris', false),
    face: 'campones', papel: 'Menestrel das tavernas', genero: 'm',
    title: 'Uma canção sobre a vaia na praça',
    text: '"Majestade, eu sou {nome}, e confesso: fiz a canção da vaia. Toda taverna de Valtheris canta. Vim antes que a guarda viesse me buscar. Se for para ser preso, prefiro ser preso pelo próprio rei."',
    options: [
      { label: 'Pedir que ele cante aqui, na frente da corte', povo: 4, povoLabel: 'O rei riu da própria vaia', grupos: [['casa:vaelmont', 'O soberano deixa debochar do trono', -2]], chron: 'O menestrel cantou a canção da vaia diante da corte. O soberano pediu bis.' },
      { label: 'Pagar para ele fazer uma canção nova (200)', cost: 200, povo: 2, povoLabel: 'O rei encomendou canção nova' },
      nada('Prender o menestrel', { povo: -4, povoLabel: 'O rei prendeu quem cantou' }),
    ],
  },
  {
    id: 'm-liga-assento', tom: 'misto', peso: 3, pausa: 500, onde: so('merovan'),
    motivo: doGrupo('liga', 'credito', 5, 'Porque você pegou o crédito da Liga', false),
    face: 'mercador', papel: 'Secretário da Liga', genero: 'm',
    title: 'A Liga quer uma cadeira no Conselho',
    text: '"Majestade, a Liga emprestou quando ninguém emprestava. Sou {nome}, secretário da Liga em Merova. Os sócios acham justo ter uma cadeira no Conselho. Só para ouvir. No começo."',
    options: [
      { label: 'Dar a cadeira, só para ouvir', grupos: [['liga', 'Uma cadeira no Conselho', 8], ['casa:merrow', 'O rei pôs banqueiro no Conselho', -5]], povo: -1, povoLabel: 'Banqueiros no Conselho do rei' },
      { label: 'Recusar com um banquete (500)', cost: 500, grupos: [['liga', 'Recusou com educação', -2]] },
      nada('Recusar', { grupos: [['liga', 'O soberano recusou a cadeira', -5]] }),
    ],
  },
  {
    id: 'm-merrow-panfleto', tom: 'ruim', peso: 3, pausa: 400, onde: so('merovan'),
    motivo: doGrupo('casa:merrow', 'liga', -4, 'Porque você fez negócio com a Liga', false),
    face: 'espiao', papel: 'Informante em Merovan|Informante em Merovan',
    title: 'Panfletos em Merovan: "o rei vendido"',
    text: '"Majestade, em Merova amanhecem panfletos pregados nas portas: o soberano de Eldoria com uma coleira, e a ponta da corda na mão de um banqueiro. Sou {nome}. A tinta é cara. Alguém rico paga."',
    options: [
      { label: 'Descobrir quem paga (300)', cost: 300, risco: { pct: 55, sim: { texto: 'A tinta vinha de uma loja da Casa Merrow. O soberano mandou uma carta curta ao duque. Os panfletos pararam.', grupos: [['casa:merrow', 'O soberano nos pegou', -2]], povo: 1, povoLabel: 'Os panfletos pararam' }, nao: { texto: 'O informante sumiu com o dinheiro. Os panfletos continuam, agora com o rei de orelhas de burro.', povo: -2, povoLabel: 'O rei virou piada nos panfletos' } } },
      { label: 'Fazer panfletos de volta (200)', cost: 200, povo: 2, povoLabel: 'O rei respondeu com panfleto', grupos: [['casa:merrow', 'O soberano debocha da nossa casa', -3]] },
      nada('Ignorar os panfletos', { povo: -2, povoLabel: 'O rei vendido, dizem os panfletos' }),
    ],
  },
  {
    id: 'm-ordem-procissao', tom: 'bom', peso: 3, pausa: 700, onde: so('valtheris', 'esteren'),
    motivo: doGrupo('igreja', 'doacao', 6, 'Porque você fez doações à Ordem', true),
    face: 'clerigo', papel: 'Prior da Ordem|Priora da Ordem',
    title: 'A Ordem quer abençoar o soberano em procissão',
    text: '"Majestade, as doações do trono encheram os altares. Sou {nome}. A Ordem quer fazer uma procissão em {prov}, com o soberano na frente, de cabeça descoberta. É uma honra que Teodoro nunca teve."',
    options: [
      { label: 'Ir na procissão, de cabeça descoberta', grupos: [['igreja', 'O soberano andou na procissão', 6]], povo: 3, povoLabel: 'O rei andou com o povo na procissão', chron: 'O soberano andou na procissão de {prov}, de cabeça descoberta e sandálias. Choveu. Ninguém foi embora.' },
      { label: 'Mandar uma relíquia de ouro em seu lugar (700)', cost: 700, grupos: [['igreja', 'Uma relíquia de ouro do trono', 3]] },
      nada('Agradecer de longe', { grupos: [['igreja', 'O soberano não veio à procissão', -2]] }),
    ],
  },
  {
    id: 'm-ordem-sangue', tom: 'ruim', peso: 4, pausa: 400,
    motivo: doGrupo('igreja', 'sangue', -3, 'Porque houve sangue de fiéis nas praças', false),
    face: 'clerigo', papel: 'Pregador de {prov}', genero: 'm',
    title: 'Um pregador chama o soberano de açougueiro',
    text: '"Majestade, eu sou {nome}, e repito aqui o que disse no púlpito de {prov}: quem manda soldado matar fiel na praça não tem a bênção dos céus. Pode me prender. A igreja vai encher do mesmo jeito."',
    options: [
      { label: 'Pedir perdão em público na catedral', grupos: [['igreja', 'O soberano pediu perdão pelo sangue', 7]], povo: 3, povoLabel: 'O rei pediu perdão', chron: 'O soberano ajoelhou na catedral e pediu perdão pelos mortos das praças. O pregador, dizem, chorou.' },
      { label: 'Mandar o pregador para um mosteiro distante', grupos: [['igreja', 'O soberano exilou um pregador', -4]], povo: -2, povoLabel: 'O rei calou o pregador' },
      nada('Deixar ele pregar', { grupos: [['igreja', 'Sermões contra o trono', -2]], povo: -2, povoLabel: 'O pregador chama o rei de açougueiro' }),
    ],
  },
  {
    id: 'm-veteranos-vitoria', tom: 'misto', peso: 3, pausa: 500, onde: fronteira,
    motivo: doGrupo('exercito', 'vitoria', 3, 'Porque os seus soldados venceram na fronteira', true),
    face: 'soldado', papel: 'Veterano da fronteira|Veterana da fronteira',
    title: 'Os veteranos da vitória pedem terra',
    text: '"Majestade, vencemos por Eldoria. Sou {nome}. Os homens não querem medalha: querem um pedaço de terra em {prov} para plantar, agora que o perigo passou. Teodoro prometia e esquecia."',
    options: [
      { label: 'Dar terra da coroa aos veteranos', grupos: [['exercito', 'O soberano deu terra aos veteranos', 6], ['casa', 'Terra da fronteira para soldados', -3]], povo: 2, povoLabel: 'Os veteranos ganharam terra', chron: 'Os veteranos da vitória ganharam terra em {prov}. Plantaram trigo e uma árvore com o nome dos que não voltaram.' },
      { label: 'Pagar um prêmio em dinheiro (1.000)', cost: 1000, grupos: [['exercito', 'Prêmio pela vitória', 3]], moral: 0.04 },
      nada('A vitória já é o prêmio', { grupos: [['exercito', 'O soberano esqueceu quem venceu', -4]], moral: -0.04 }),
    ],
  },
  {
    id: 'm-banquete-casas', tom: 'misto', peso: 3, pausa: 400, onde: so('valtheris'),
    motivo: doGrupo(casasPresentes, 'banquetes', -3, 'Porque você cortou os banquetes da corte', false),
    face: 'nobre', papel: 'Mordomo de uma casa nobre|Mordoma de uma casa nobre',
    title: 'As casas fazem banquete sem o soberano',
    text: '"Majestade, perdoe trazer isto. Sou {nome}, e sirvo na casa Vaelmont. Amanhã as casas fazem um banquete no palácio deles, com músicos e cisne assado. O convite do soberano, ninguém mandou. Eu achei que o senhor devia saber."',
    options: [
      { label: 'Aparecer sem convite', grupos: [['casa:vaelmont', 'O soberano entrou sem convite no nosso banquete', -2]], povo: 3, povoLabel: 'O rei entrou de penetra na festa dos nobres', chron: 'O soberano apareceu sem convite no banquete das casas. Sentou na ponta da mesa e comeu o cisne com a mão. Ninguém ousou dizer nada.' },
      { label: 'Mandar um barril de vinho de presente (300)', cost: 300, grupos: [['casa:vaelmont', 'O soberano mandou vinho para a nossa festa', 3]] },
      nada('Deixar que festejem', { grupos: [['casa:vaelmont', 'Festejamos sem o plebeu', -1]] }),
    ],
  },
  // ===================== DA MEMÓRIA DA CORTE =====================
  {
    id: 'm-isaura-cartas', tom: 'ruim', peso: 4, pausa: 500, onde: naTerra('isaura', 'veyra'),
    motivo: daPessoa('isaura', -6),
    face: 'intendente', papel: 'Escrivão de Veyra', genero: 'm',
    title: 'Isaura lê as cartas dela em público',
    text: '"Majestade, a intendente Isaura Penhalva subiu na escada da praça de Veyrath e leu, em voz alta, cada carta que mandou ao senhor. Sou {nome}, escrivão da cidade. O povo ouviu tudo, e as datas também."',
    options: [
      { label: 'Ir a Veyra e responder em público', povo: 4, povoLabel: 'O rei veio responder em pessoa', pessoa: ['isaura', 'Você foi a Veyra responder às cartas dela', 6], chron: 'O soberano subiu na mesma escada da praça de Veyrath e respondeu às cartas de Isaura, uma por uma. Ela ouviu de braços cruzados, e no fim descruzou.' },
      { label: 'Destituir a intendente', povo: -4, povoLabel: 'O rei tirou quem avisou', pessoa: ['isaura', 'Você a tirou do cargo por dizer a verdade', -12] },
      nada('Deixar o assunto morrer', { povo: -3, povoLabel: 'As cartas sem resposta da intendente' }),
    ],
  },
  {
    id: 'm-ulric-voluntarios', tom: 'bom', peso: 4, pausa: 500, onde: naTerra('ulric', 'rhovan'),
    motivo: daPessoa('ulric', 6),
    face: 'soldado', papel: 'Cabo de Rhovan|Cabo de Rhovan',
    title: 'Os homens de Ulric dobram a guarda',
    text: '"Majestade, o capitão Ulric mandou dizer que ninguém precisou mandar. Sou {nome}. Os homens de Rhovan decidiram dobrar a guarda por conta própria, sem soldo a mais. Dizem que é pelo rei que lembrou deles."',
    options: [
      { label: 'Mandar vinho e carne para a guarnição (300)', cost: 300, moral: 0.06, pessoa: ['ulric', 'Você mandou vinho para os homens dele', 3] },
      { label: 'Escrever uma carta para ser lida aos soldados', moral: 0.04, chron: 'Em Rhovan, Ulric leu a carta do soberano para a guarnição inteira, no pátio. Alguns fingiram que era poeira no olho.' },
      nada('Agradecer pelo mensageiro', { moral: 0.02 }),
    ],
  },
  {
    id: 'm-vhalmar-enviado', tom: 'ruim', peso: 4, pausa: 500, onde: so('rhovan'),
    motivo: daPessoa('vhalmar', -6),
    face: 'espiao', papel: 'Olheiro em Rhovan|Olheira em Rhovan',
    title: 'Um enviado de {rival} jantou com o duque Vhalmar',
    text: '"Majestade, eu servi o vinho, então vi: um homem de {rival}, de capa simples e anel caro, jantou com o duque Vhalmar. Sou {nome}. Falaram baixo. O duque riu duas vezes, e o duque não ri."',
    options: [
      { label: 'Convidar o duque para uma caçada real', pessoa: ['vhalmar', 'Você o convidou para caçar ao seu lado', 6], rival: -0.02, chron: 'O soberano chamou o duque Vhalmar para caçar. Voltaram com um javali e sem dizer uma palavra sobre o jantar.' },
      { label: 'Mandar soldados vigiarem o castelo do duque', grupos: [['casa:rhovar', 'O soberano nos vigia como traidores', -6]], rival: -0.03 },
      nada('Fingir que não soube', { rival: 0.04 }),
    ],
  },
  {
    id: 'm-brasia-portao', tom: 'bom', peso: 3, pausa: 700, onde: so('valtheris'),
    motivo: daPessoa('brasia', 6),
    face: 'campones', papel: 'Ajudante da cozinha do castelo|Ajudante da cozinha do castelo',
    title: 'A Tia Brásia dá caldo no portão',
    text: '"Majestade, a Tia Brásia está dando caldo no portão do castelo, todo fim de tarde, para quem tiver fome. Sou {nome}, da cozinha. Ela diz que é em seu nome. A fila já dobra a esquina, e o mordomo quer saber quem paga."',
    options: [
      { label: 'A coroa paga o caldo (400)', cost: 400, povo: 5, povoLabel: 'O caldo do rei no portão do castelo', pessoa: ['brasia', 'Você pagou o caldo do portão', 4] },
      { label: 'Ir servir uma tarde com ela', povo: 4, povoLabel: 'O rei serviu caldo no portão', pessoa: ['brasia', 'Você serviu caldo com ela no portão', 6], chron: 'O soberano serviu caldo no portão, ao lado da Tia Brásia. Queimou a mão duas vezes. Ela disse que ele continuava desajeitado.' },
      nada('Pedir que pare, por segurança', { povo: -2, povoLabel: 'O caldo do portão acabou', pessoa: ['brasia', 'Você mandou fechar o portão', -5] }),
    ],
  },
  // ===================== DO PASSADO DO SOBERANO (capítulo 1; os seguintes estão em src/data/eventos-passado.ts) =====================
  {
    id: 'p-agiota', tom: 'misto', peso: 1, cadeia: true,
    face: 'mercador', papel: 'Agiota de Merovan', genero: 'm',
    title: 'Um agiota de Merovan cobra uma dívida antiga',
    text: '"Majestade. Ou devo dizer, freguês? Sou {nome}. Quarenta coroas, para o enterro da sua mãe, lembra? Com quinze anos de juros, a conta deu quatro mil. Fiz as contas três vezes. Trouxe o papel com a sua marca."',
    options: [
      { ...cap2('p-agiota-2-paz'), label: 'Pagar tudo e encerrar o assunto (4.000)', cost: 4000, chron: 'Um agiota de Merovan saiu do castelo com quatro mil coroas e um sorriso. Pela primeira vez em quinze anos, a dívida do enterro estava paga.' },
      { label: 'Pagar as quarenta, com um aperto de mão', risco: { pct: 55, sim: { ...cap2('p-agiota-2-paz'), texto: 'O agiota pensou, riu e aceitou. "Ninguém nunca me pagou o justo." Saiu contando a história, e o povo gostou.', povo: 3, povoLabel: 'O rei paga o que deve, nem um tostão a mais' }, nao: { ...cap2('p-agiota-2-rancor'), texto: 'O agiota recusou e espalhou em Merova que o rei não paga as dívidas. Os banqueiros ouviram.', grupos: [['liga', 'O rei não paga as próprias dívidas', -4]] } } },
      { ...cap2('p-agiota-2-rancor'), label: 'Mandar prender por usura', povo: 3, povoLabel: 'O rei prendeu um agiota', grupos: [['liga', 'O soberano prende quem cobra', -3]] },
    ],
  },
  {
    id: 'p-irmao', tom: 'misto', peso: 1, cadeia: true, nomeFixo: 'Rui',
    face: 'soldado', papel: 'Sargento de {rival}', genero: 'm',
    title: 'Seu irmão Rui atravessou a fronteira',
    text: '"Oi, irmão. Ou é Majestade, agora? Sou eu, Rui. Quinze anos em {rival}, e hoje sou sargento deles em {capital}. Vi seu rosto numa moeda e não acreditei. Atravessei {linha} de noite para te ver."',
    options: [
      { ...cap2('p-irmao-2-briga'), label: 'Acolher Rui na corte, como irmão do rei', povo: 2, povoLabel: 'O irmão do rei voltou para casa', grupos: [['exercito', 'O irmão do rei serviu ao inimigo', -3]], chron: 'Rui, o irmão perdido do soberano, voltou de {rival}. A corte desconfia. A cozinha adora ele.' },
      { label: 'Pedir que volte e conte o que vê do lado de lá', risco: { pct: 55, sim: { ...cap2('p-irmao-2-aviso'), texto: 'Rui voltou para {rival} e, a cada lua, um menino traz um bilhete dele: quantos homens, quantos cavalos, quem manda.', rival: -0.07 }, nao: { ...cap2('p-irmao-2-preso'), texto: 'Pegaram Rui com um bilhete. Ninguém sabe se está vivo. Em {capital}, dizem que o rei de Eldoria manda espiões até da própria família.', rival: 0.05 } } },
      { ...cap2('p-irmao-2-carta'), label: 'Dar dinheiro e pedir que suma (300)', cost: 300, chron: 'O soberano recebeu o irmão perdido por uma hora, deu uma bolsa e pediu que fosse embora. Rui foi. Ninguém sabe para onde.' },
    ],
  },
  {
    id: 'p-amor', tom: 'misto', peso: 1, cadeia: true,
    face: 'campones', papel: 'Amor antigo de {prov}|Amor antigo de {prov}',
    title: 'Alguém de {prov} que você deixou para trás',
    text: '"Lembra de mim? Eu esperei você três anos na porteira, em {prov}. Depois casei com o moleiro, que morreu no inverno. Sou {nome}. Não vim pedir nada. Vim ver se a coroa mudou a sua cara. Mudou um pouco."',
    options: [
      { ...cap2('p-amor-2-convite'), label: 'Pedir perdão, a sós', povo: 2, povoLabel: 'O rei não esqueceu a gente de {prov}', chron: 'Alguém de {prov} foi recebido a sós pelo soberano por uma tarde inteira. Os guardas ouviram risada e, depois, silêncio.' },
      { ...cap2('p-amor-2-convite'), label: 'Dar uma pensão para a vida toda (600)', cost: 600, povo: 3, povoLabel: 'O rei cuida de quem deixou em {prov}' },
      nada('Fingir que não lembra', { ...cap2('p-amor-2-cancao'), povo: -2, povoLabel: 'O rei fingiu não conhecer a gente de {prov}' }),
    ],
  },
  {
    id: 'p-nobre', tom: 'misto', peso: 1, cadeia: true,
    face: 'nobre', papel: 'Herdeiro de uma casa nobre', genero: 'm',
    title: 'Quem mandou açoitar você veio se ajoelhar',
    text: '"Majestade. Sou {nome}, herdeiro da {casa}. O senhor lembra de mim, eu sei, porque eu também lembro. Eu era um moleque estúpido com chicote na mão. Vim me ajoelhar antes que a corte inteira me veja fazer isso de qualquer jeito."',
    options: [
      { ...cap2('p-nobre-2-aliado'), label: 'Perdoar em público, na frente da corte', grupos: [['casa', 'O soberano perdoou o nosso herdeiro', 6]], povo: -1, povoLabel: 'O rei esqueceu o chicote dos nobres', chron: 'O herdeiro da {casa} ajoelhou diante do soberano que ele mandou açoitar anos atrás. O soberano mandou que levantasse. A corte comentou por semanas.' },
      { ...cap2('p-nobre-2-vinganca'), label: 'Fazer ele servir o vinho no banquete', grupos: [['casa', 'Nosso herdeiro serviu vinho como criado', -6]], povo: 4, povoLabel: 'O nobre do chicote serviu vinho ao rei' },
      { ...cap2('p-nobre-2-vinganca'), label: 'Cobrar a humilhação em ouro (entram 2.500)', gain: 2500, grupos: [['casa', 'O soberano cobrou a nossa vergonha', -2]] },
    ],
  },
  {
    id: 'p-crianca', tom: 'bom', peso: 1, cadeia: true,
    face: 'campones', papel: 'Rapaz de {prov}', genero: 'm',
    title: 'O menino do rio cresceu',
    text: '"Majestade, minha mãe reconheceu o senhor na moeda. Diz que foi o criado molhado que me tirou do rio, em {prov}, num inverno. Sou {nome}. Tenho dezesseis anos, e nenhum jeito de pagar uma vida. Então vim oferecer a minha."',
    options: [
      { ...cap2('p-crianca-2-guarda'), label: 'Aceitar o rapaz na guarda real', moral: 0.02, povo: 3, povoLabel: 'O menino que o rei salvou serve na guarda', chron: 'O rapaz que o soberano tirou do rio em {prov} entrou na guarda real. Pediu para ficar na porta do quarto do rei.' },
      { ...cap2('p-crianca-2-escola'), label: 'Pagar a escola dele (200)', cost: 200, povo: 4, povoLabel: 'O rei paga a escola do menino que salvou' },
      { ...cap2('p-crianca-2-escola'), label: 'Contar a história na praça', povo: 5, povoLabel: 'O rei salvou um menino do rio', chron: 'A história correu: antes da coroa, o soberano tirou um menino do rio em {prov} e foi embora molhado. Em {prov}, ninguém fala de outra coisa.' },
    ],
  },
  {
    id: 'p-padeiro', tom: 'misto', peso: 1, cadeia: true, nomeFixo: 'Mestre Gil',
    face: 'campones', papel: 'Padeiro de Valtheris', genero: 'm',
    title: 'Mestre Gil traz uma conta de pão',
    text: '"Majestade, Gil, o padeiro do pé do castelo. Eu sempre soube quem roubava o pão de cima da pilha: era o senhor, quando era criado no castelo. Fiz a conta: três anos, dois pães por semana. Trouxe a conta. E trouxe pão fresco, que esse ninguém precisa roubar."',
    options: [
      { ...cap2('p-padeiro-2-receita'), label: 'Pagar a conta com juros e rir (200)', cost: 200, povo: 4, povoLabel: 'O rei pagou o pão que roubava', chron: 'O soberano pagou a Mestre Gil o pão que roubou na infância. Com juros. A padaria pendurou a moeda na parede.' },
      { ...cap2('p-padeiro-2-receita'), label: 'Nomear Gil padeiro da casa real', povo: 3, povoLabel: 'O padeiro do pé do castelo virou padeiro real', grupos: [['casa:vaelmont', 'O padeiro dos plebeus serve a corte', -1]] },
      { label: 'Negar tudo com cara séria', risco: { pct: 50, sim: { ...cap2('p-padeiro-2-placa'), texto: 'Gil riu e foi embora. Ninguém acreditaria mesmo num padeiro.' }, nao: { ...cap2('p-padeiro-2-placa'), texto: 'Gil contou na fila do pão. Agora metade de Valtheris chama o soberano de "o rei do pão de cima".', povo: -2, povoLabel: 'O rei ladrão de pão negou' } } },
    ],
  },
  {
    id: 'p-mestre', tom: 'misto', peso: 1, cadeia: true,
    face: 'campones', papel: 'Velho mestre de ofício', genero: 'm',
    title: 'O seu velho mestre pede um favor',
    text: '"Lembra da vara com que eu batia quando você errava? Eu lembro de cada vez que precisei usar. Sou {nome}, e ensinei a você tudo o que sabia. Agora as mãos tremem e me mandaram embora do serviço. Não tenho para onde ir. Tem um canto no castelo para um velho?"',
    options: [
      { ...cap2('p-mestre-2-aprendizes'), label: 'Dar um quarto e um posto honrado (300)', cost: 300, povo: 3, povoLabel: 'O rei não esqueceu quem ensinou', chron: 'O velho mestre do soberano ganhou um quarto com janela e o título de mestre dos ofícios do castelo. Ainda anda com a vara, por costume.' },
      { ...cap2('p-mestre-2-aprendizes'), label: 'Uma pensão longe da corte (500)', cost: 500, povo: 1, povoLabel: 'O rei pagou pensão ao velho mestre' },
      nada('Lembrar da vara e dizer não', { ...cap2('p-mestre-2-rua'), povo: -3, povoLabel: 'O rei deixou o velho mestre na rua' }),
    ],
  },
  {
    id: 'p-dados', tom: 'misto', peso: 1, cadeia: true,
    face: 'soldado', papel: 'Capitão da guarnição de {prov}', genero: 'm',
    title: 'O sargento dos dados virou capitão',
    text: '"Majestade. Sou {nome}, capitão em {prov}. Faz anos, perdi cinquenta coroas para um criado num jogo de dados. Jurei que ele roubou. Hoje vejo a cara dele na moeda. Ainda acho que roubou. Mas vim pagar."',
    options: [
      { ...cap2('p-dados-2-torneio'), label: 'Perdoar a dívida e brindar com ele', moral: 0.05, grupos: [['exercito', 'O soberano bebe com os capitães', 3]], chron: 'O soberano e o capitão de {prov} brindaram à dívida perdoada. Os soldados ouviram a história e passaram a apostar no rei.' },
      { ...cap2('p-dados-2-rancor'), label: 'Cobrar as cinquenta, com juros (entram 300)', gain: 300, moral: -0.03 },
      { label: 'Jogar mais uma partida, dobro ou nada', risco: { pct: 50, sim: { ...cap2('p-dados-2-torneio'), texto: 'O soberano tirou dois seis. O capitão jogou o dado no chão e riu: "Rouba até hoje." A guarnição inteira adorou.', moral: 0.06, gain: 100 }, nao: { ...cap2('p-dados-2-torneio'), texto: 'O capitão ganhou e saiu dizendo a todo mundo que bateu o rei nos dados. A guarnição adorou mesmo assim.', moral: 0.03, cost: 100 } } },
    ],
  },
  {
    id: 'p-cancao', tom: 'misto', peso: 1, cadeia: true,
    face: 'clerigo', papel: 'Cônego da catedral', genero: 'm',
    title: 'A Ordem descobriu quem fez a canção do bispo careca',
    text: '"Majestade, sou o cônego {nome}. Um taverneiro velho jurou diante do altar: a canção do bispo careca foi feita por um criado do castelo, que hoje usa coroa. A Madre ainda não sabe. Eu vim primeiro."',
    options: [
      { label: 'Confessar e cantar a canção para a Madre', risco: { pct: 45, sim: { ...cap2('p-cancao-2-verso'), texto: 'A Madre ouviu, ficou vermelha e, no último verso, riu. "O bispo era careca mesmo." A Ordem guardou o segredo.', grupos: [['igreja', 'O soberano confessou com humildade', 3]] }, nao: { ...cap2('p-cancao-2-proibida'), texto: 'A Madre não riu. A Ordem passou a pregar contra reis que debocham dos santos.', grupos: [['igreja', 'O rei que debocha dos bispos', -6]] } } },
      { ...cap2('p-cancao-2-verso'), label: 'Doar um sino novo para o silêncio do cônego (800)', cost: 800, grupos: [['igreja', 'Um sino novo para a catedral', 3]] },
      { ...cap2('p-cancao-2-proibida'), label: 'Negar e pedir provas', grupos: [['igreja', 'O soberano mentiu diante de um cônego', -2]], povo: 2, povoLabel: 'Dizem que foi o rei que fez a canção do bispo' },
    ],
  },
  // ===================== DO COMEÇO DA PARTIDA (chegam uma vez, pela fila) =====================
  {
    id: 'i-rancor', tom: 'misto', peso: 1, cadeia: true,
    face: 'campones', papel: 'Neto de Sancho Lameiro', genero: 'm',
    title: 'O neto do enforcado pede o nome de volta',
    text: '"Majestade, sou {nome}, neto de Sancho Lameiro, que Teodoro enforcou em 1419 por pedir sal mais barato. Em {prov}, o nome dele ainda é crime. Não peço vingança. Peço que o nome dele possa ser dito."',
    options: [
      { label: 'Perdoar Sancho Lameiro em público', povo: 8, povoLabel: 'O rei devolveu o nome de Sancho Lameiro', grupos: [['casa', 'O soberano perdoou um revoltoso', -4]], chron: 'O soberano perdoou Sancho Lameiro, enforcado em 1419. Em {prov}, o nome voltou a ser dito alto, e a viúva, com noventa anos, pôde enfim chorar em público.' },
      { label: 'Pagar uma pensão à família, em silêncio (400)', cost: 400, povo: 3, povoLabel: 'O rei ajudou a família de Sancho' },
      nada('O que Teodoro fez está feito', { povo: -4, povoLabel: 'O rei novo é igual ao velho' }),
    ],
  },
  {
    id: 'i-bandido', tom: 'misto', peso: 1, cadeia: true,
    face: 'espiao', papel: 'Chefe do bando de {prov}|Chefe do bando de {prov}',
    title: 'O chefe dos bandidos de {prov} quer conversar',
    text: '"Entrei pela porta da frente, Majestade, para mostrar boa vontade. Sou {nome}, e as estradas de {prov} são minhas desde o outono. Proponho um acordo: o senhor me perdoa, e eu e os meus viramos patrulha da estrada."',
    options: [
      { label: 'Aceitar: o bando vira patrulha', soldados: 120, povo: 2, povoLabel: 'Os bandidos viraram patrulha', grupos: [['liga', 'Estradas seguras de novo', 3]], risco: { pct: 65, sim: { texto: 'Por incrível que pareça, funcionou. As estradas de {prov} nunca estiveram tão seguras, e o pedágio ilegal acabou.', povo: 3, povoLabel: 'As estradas ficaram seguras' }, nao: { texto: 'Duas semanas de patrulha e o bando sumiu com as armas da coroa e uma carroça de sal.', soldados: -120, povo: -2, povoLabel: 'O rei armou os bandidos' } } },
      { label: 'Prender o chefe aqui mesmo', povo: 3, povoLabel: 'O rei prendeu o chefe dos bandidos', grupos: [['liga', 'O soberano prendeu o bandido', 2]], chron: 'O chefe do bando de {prov} entrou no castelo pela porta da frente e saiu pela dos fundos, acorrentado.' },
      { label: 'Expulsar e dobrar a guarda nas estradas (500)', cost: 500, grupos: [['liga', 'Guarda nas estradas', 2]] },
    ],
  },
];
