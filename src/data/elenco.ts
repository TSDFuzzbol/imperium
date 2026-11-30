// O elenco mínimo (PROPOSTA de 29/11/2026; nomes revistos a pedido do Tales).
// Doze pessoas com nome, objetivo, medo e memória do que o soberano fez com elas.
// Só dados: as regras ficam em src/engine/systems/elenco.ts.
import type { Dispatch, GroupId, PersonId, ProvId } from '../engine/types';

export interface PersonData {
  id: PersonId;
  name: string; // nome completo, como aparece no cartão
  short: string; // como os outros falam dela
  role: string; // cargo ou lugar no mundo
  prov: ProvId;
  face: Dispatch['face'];
  female: boolean;
  age: number;
  group?: GroupId; // o grupo que escuta o que ela diz do soberano
  rede?: true; // rede dos de baixo
  wants: string;
  fears: string;
  links: PersonId[]; // quem fica sabendo do que o soberano fez com ela
  /** Primeira frase, conforme a memória: primeira vez, voltou grata, voltou ressentida. */
  lines: { first: string[]; good: string[]; bad: string[] };
  /** Como cobra quando ficou de fora da semana: {quem} vira quem foi recebido no lugar (com artigo). Sem isto, usa as frases formais. */
  passed?: string;
  back?: string; // como a pessoa volta depois de ficar de fora uma vez, sem acusar ninguém (PROPOSTA)
}

export const PEOPLE_DATA: Record<PersonId, PersonData> = {
  ulric: {
    id: 'ulric', name: 'Ulric Daskar', short: 'o Meia-Orelha', role: 'Capitão da guarnição de Rhovan', prov: 'rhovan', face: 'soldado', female: false, age: 47,
    back: 'Fiquei de fora semana passada. Na fronteira a gente aprende a esperar, mas o soldo não espera.',
    group: 'exercito', wants: 'O soldo dos homens em dia', fears: 'Que os homens desertem para Karsk', links: ['vhalmar'],
    lines: {
      first: ['Majestade. Ulric Daskar, de Rhovan. A orelha que falta ficou do outro lado do Dorn.'],
      good: ['Os homens ainda falam da prata que o senhor mandou, Majestade.', 'Voltei, Majestade. Desta vez com menos raiva.', 'Em Rhovan brindaram ao seu nome. Com cerveja ruim, mas brindaram.', 'Majestade. O senhor cumpriu da outra vez. Venho porque confio, não porque preciso.', 'Os homens perguntaram se eu ia ver o rei. Eu disse que ia ver um amigo de Rhovan.'],
      bad: ['De novo eu, Majestade. Da última vez saí daqui de mãos vazias.', 'Os homens perguntam se o senhor lembra de Rhovan. Eu não sei o que responder.', "Fiz três dias de estrada para ouvir 'espere' outra vez?", 'Majestade. Vou ser curto, porque da última vez o senhor não teve tempo.', 'Do outro lado do Dorn, Majestade, ninguém faz um capitão esperar na porta.'],
    },
  },
  isaura: {
    id: 'isaura', name: 'Isaura Penhalva', short: 'a intendente', role: 'Intendente de Veyra', prov: 'veyra', face: 'intendente', female: true, age: 41,
    back: 'Trouxe as mesmas contas da semana passada, Majestade. Só estão mais pesadas.',
    wants: 'Grão guardado antes de agosto', fears: 'Ser culpada pela fome', links: ['bento'],
    lines: {
      first: ['Isaura Penhalva, intendente de Veyra. Trago números, Majestade, e nenhum é bom.'],
      good: ['Da última vez o senhor me ouviu. Por isso volto antes que seja tarde.', 'Trouxe as contas da estação, Majestade. Desta vez o senhor vai gostar de uma linha ou outra.', 'Em Veyra já dizem que o rei lê relatório. Ninguém acreditava.', 'Majestade. Volto cedo porque da última vez cedo funcionou.'],
      bad: ['Eu avisei uma vez, Majestade. Fica registrado que avisei de novo.', 'Não vim por gosto. Vim porque Veyra não pode esperar outra vez.', 'Mandei três cartas. Esta é a quarta, só que de pé, na sua frente.', 'Se faltar pão, Majestade, vão perguntar quem sabia. Eu sabia, e disse.', 'Guardei cópia de tudo que mandei ao senhor. Por via das dúvidas.'],
    },
  },
  teseu: {
    id: 'teseu', name: 'Teseu Marravel', short: 'o armador', role: 'Mestre dos armadores de Altamar', prov: 'altamar', face: 'mercador', female: false, age: 52,
    back: 'Os navios não esperam maré, mas eu esperei o senhor. Volto ao assunto.',
    group: 'casa:avarenne', wants: 'Tarifa menor no porto', fears: 'Ver os navios irem para outros portos', links: [],
    lines: {
      first: ['Teseu Marravel, de Altamar. Quarenta navios, Majestade, e metade deles parados.'],
      good: ['Altamar brindou ao seu nome, Majestade. Venho pedir pouco.', 'Os cais estão cheios, Majestade. Cheios de navio, que é o melhor tipo de cheio.', 'Trouxe vinho de Aurel para a sua mesa. Os capitães mandaram dizer obrigado.', 'Majestade. Desta vez venho com uma ideia, não com uma queixa.'],
      bad: ['Altamar ainda espera a resposta que o senhor não deu.', 'Nos cais já dizem que o rei novo não sabe ler o mar.', 'Três navios foram para Marévia na semana passada. Não voltam.', 'Os armadores me mandaram de novo. Eu disse que não adiantava. Insistiram.', 'Majestade. O mar não espera, e eu já esperei demais.'],
    },
  },
  lisandro: {
    id: 'lisandro', name: 'Lisandro Quell', short: 'o banqueiro', role: 'Banqueiro da Liga Mercantil', prov: 'merovan', face: 'mercador', female: false, age: 58,
    back: 'Não cobro juros pela espera, Majestade. Desta vez.',
    group: 'liga', wants: 'A Coroa devendo à Liga', fears: 'Perder os privilégios', links: ['otaviano'],
    lines: {
      first: ['Lisandro Quell, da Liga. Conheci Teodoro por trinta anos. Ele nunca recusou uma boa oferta.'],
      good: ['Negócios bons fazem amigos, Majestade. Somos amigos.', 'A Liga fala bem do senhor nas mesas de Merova. Isso vale ouro, literalmente.', 'Majestade. Vim só conversar. Banqueiro também conversa, às vezes.', 'O senhor tem faro para acordo. Teodoro demorou dez anos para ter.'],
      bad: ['A Liga tem memória longa, Majestade. É o que faz dela um banco.', 'Os juros sobem quando a confiança desce. É aritmética, não rancor.', 'Majestade. Volto com a mesma oferta e menos paciência.', 'Em Merova já perguntam se a coroa sabe contar.', 'Eu sorrio, Majestade, mas o livro de contas não sorri.'],
    },
  },
  clemencia: {
    id: 'clemencia', name: 'Madre Clemência de Vey', short: 'a madre', role: 'Voz da Ordem da Fé na corte', prov: 'esteren', face: 'clerigo', female: true, age: 63,
    back: 'A Ordem tem paciência, e eu também. Mas a paciência também é contada.',
    group: 'igreja', wants: 'A Ordem dentro do governo', fears: 'Um soberano sem unção fazendo leis', links: [],
    lines: {
      first: ['Clemência, do Mosteiro de Vey. Venho em nome dos que rezam, e eles não têm pressa nenhuma.'],
      good: ['A Ordem lembra da sua generosidade nas orações da manhã.', 'Os irmãos de Vey acenderam uma vela pelo senhor. Uma das grandes.', 'Majestade. Volto com bênção, e com um pedido pequeno, como deve ser.', 'Dizem nos mosteiros que o senhor ouve. É raro num trono.'],
      bad: ['A Ordem esperou, Majestade. A paciência também é um sacramento, mas tem fim.', 'Rezei pelo senhor. Não sei se adiantou.', 'Os altares estão frios, Majestade. Os fiéis notam.', 'Volto porque é meu dever, não porque fui bem recebida.', 'O senhor me fez esperar como se espera um mendigo. A Ordem não é mendiga.'],
    },
  },
  otaviano: {
    id: 'otaviano', name: 'Otaviano Lume', short: 'o tesoureiro', role: 'Tesoureiro herdado de Teodoro III', prov: 'valtheris', face: 'tesoureiro', female: false, age: 60,
    back: 'As contas que eu trouxe semana passada ainda estão aqui. Infelizmente, todas.',
    wants: 'Manter o cargo', fears: 'Que descubram as dívidas dele com a Liga', links: ['lisandro'],
    lines: {
      first: ['Otaviano Lume, tesoureiro. Servi Teodoro por vinte anos. As contas, Majestade, não perdoam ninguém.'],
      good: ['O senhor ouviu meu conselho uma vez. Ouça mais uma.', 'As contas fecharam melhor do que eu esperava. Não se acostume.', 'Majestade. Trouxe só uma folha, desta vez. Uma folha boa.', 'Teodoro nunca lia os números. O senhor lê. Isso me assusta um pouco.'],
      bad: ['Eu sei que o senhor desconfia de mim. Os números não mudam por isso.', 'Majestade, eu só faço as contas. Quem gasta é a coroa.', 'Da última vez o senhor fingiu não ouvir. O cofre ouviu.', 'Volto com os mesmos números. Eles não ficaram mais bonitos esperando.', 'Há quem diga que sou o problema. Há quem diga muita coisa.'],
    },
  },
  brasia: {
    id: 'brasia', name: 'Tia Brásia', short: 'a Tia Brásia', role: 'Cozinheira do castelo, amiga antiga', prov: 'valtheris', face: 'campones', female: true, age: 57,
    back: 'Esquentei o caldo de novo. Senta, que agora é a minha vez.',
    group: 'povo:valtheris', rede: true, wants: 'Que o soberano não esqueça de onde veio', fears: 'Ser mandada embora do castelo', links: ['pardal', 'rosalva'],
    passed: 'Você recebeu {quem} e eu fiquei na porta com o caldo esfriando.',
    lines: {
      first: ['Olha só quem está de coroa. Trouxe caldo, que coroa não enche barriga.'],
      good: ['Você ainda come o meu caldo. Então ainda é você.', 'A cozinha inteira mandou um beijo. O ajudante mandou dois.', 'Guardei a casca do pão do jeito que você gosta. Não conta pra ninguém.', 'Senta aí. Rei também cansa. Teodoro cansava e fingia que não.'],
      bad: ['Pensei que tinha esquecido o caminho da cozinha.', 'Da outra vez me deixaram na porta. Voltei mesmo assim.', 'O caldo esfriou esperando da última vez. Este eu trouxe tampado.', 'Os meninos da cozinha perguntam se você ainda é dos nossos. Eu digo que sim. Por enquanto.', 'Coroa pesa, eu sei. Mas não pesa tanto que não dê pra descer uma escada.'],
    },
  },
  pardal: {
    id: 'pardal', name: 'Pardal', short: 'o Pardal', role: 'Menino de recados do castelo (Tomé)', prov: 'valtheris', face: 'campones', female: false, age: 12,
    back: 'Voltei! O guarda disse que hoje eu entro.',
    rede: true, wants: 'Subir na vida', fears: 'Apanhar de um nobre', links: ['brasia'],
    passed: 'Eu vi {quem} entrar. Fiquei no corredor até o guarda me mandar embora.',
    lines: {
      first: ['Me chamam de Pardal, Majestade. Levo recado para o castelo inteiro.'],
      good: ['Desde aquele dia ninguém mais encosta em mim.', 'Os pajens agora me chamam de Pardal do Rei. Eu finjo que não gosto.', 'Trouxe um recado e uma fofoca. O recado primeiro, né?', 'Majestade! Corri a escada toda. Duas vezes, porque esqueci o recado.'],
      bad: ['Eu achei que o senhor era dos nossos.', 'Os outros meninos riram de mim. Disseram que rei não liga pra pardal.', 'Trouxe o recado. Só o recado, desta vez.', 'Eu ainda corro rápido, Majestade. Só não sei mais pra quem.'],
    },
  },
  rosalva: {
    id: 'rosalva', name: 'Rosalva', short: 'a Muda', role: 'Lavadeira do castelo, a que ouve tudo', prov: 'valtheris', face: 'campones', female: true, age: 38,
    back: 'Esperei a semana inteira, Majestade. E enquanto esperava, ouvi coisas que o senhor vai querer saber.',
    rede: true, wants: 'Pagar o remédio da filha', fears: 'Ser pega escutando atrás das portas', links: ['brasia'],
    passed: 'Esperei atrás da porta enquanto {quem} falava. Ouvi tudo, aliás.',
    lines: {
      first: ['Me chamam de Muda porque não falo. Mas ouço, Majestade. Ouço muito.'],
      good: ['Minha filha está melhor. Eu não esqueço quem ajudou.', 'Lavei a capa do senhor com sabão bom. Ninguém pediu. Eu quis.', 'Ouvi mais coisa. Conto porque o senhor sabe guardar.', 'A febre passou. A menina já canta. Baixinho, como a mãe.'],
      bad: ['Da última vez falei e ninguém quis ouvir. Vou falar de novo, mais baixo.', 'Atrás das portas, Majestade, também se ouve quem nos esquece.', 'Não vim pedir. Vim avisar. Depois não diga que a Muda não falou.', 'Quase não vim. A menina disse que eu devia.'],
    },
  },
  bento: {
    id: 'bento', name: 'Bento Cardo', short: 'o Bento de Três Moinhos', role: 'Camponês de Três Moinhos, em Veyra', prov: 'veyra', face: 'campones', female: false, age: 44,
    back: 'Fiquei mais uns dias em Valtheris, dormindo no estábulo. Valeu a pena se o senhor me ouvir hoje.',
    group: 'povo:veyra', rede: true, wants: 'Que a aldeia coma no inverno', fears: 'A fome e o fiscal', links: ['isaura'],
    passed: 'Andei três dias até Valtheris, Majestade, e {quem} passou na minha frente.',
    lines: {
      first: ['Bento Cardo, de Três Moinhos. A aldeia juntou o dinheiro da viagem para eu vir.'],
      good: ['Em Três Moinhos o seu nome se diz com respeito, Majestade.', 'As crianças brincam de rei agora. O rei delas sempre manda pão.', 'A aldeia mandou um queijo. Não é grande, mas é o melhor que a gente tinha.', 'Majestade. Desta vez a carroça veio cheia de gente querendo agradecer.'],
      bad: ['Voltei a pé, Majestade. A aldeia não tinha mais dinheiro para a carroça.', 'Disseram em casa que o rei novo esqueceu da gente.', 'O moinho do meio parou. Ninguém tem grão pra moer.', 'Enterrei o filho do vizinho no mês passado. Vim porque ele não pode vir.', 'Majestade, eu não sei falar bonito. Só sei que estamos com fome.'],
    },
  },
  vhalmar: {
    id: 'vhalmar', name: 'Duque Vhalmar Rhovar', short: 'o duque de Rhovan', role: 'Chefe da Casa Rhovar, que não veio à coroação', prov: 'rhovan', face: 'nobre', female: false, age: 55,
    back: 'Um duque esperando na antessala. Em Rhovan vão rir disso por um ano. Vamos ao assunto.',
    group: 'casa:rhovar', wants: 'Autonomia militar para Rhovan', fears: 'Um plebeu mandando nos soldados dele', links: ['ulric'],
    lines: {
      first: ['Vhalmar Rhovar, duque de Rhovan. Não vim para me curvar. Vim para ver de perto quem Teodoro escolheu.'],
      good: ['O senhor tratou Rhovan com respeito. Rhovan não esquece isso, nem o contrário.', 'Vim pessoalmente, Majestade. Isso não acontece com qualquer rei.', 'Meus homens falam bem do senhor. Eu ainda estou decidindo.', 'Majestade. Rhovan e a coroa podem se entender, afinal.'],
      bad: ['Rhovan sempre se defendeu sozinha, Majestade. Parece que vai continuar assim.', 'Lembro de cada desfeita. É um defeito de família.', 'Um duque não espera na antessala como um mercador. Hoje eu esperei.', 'Meu avô ajoelhou para Teodoro II. Eu ainda não decidi se ajoelho para alguém.'],
    },
  },
  ysolene: {
    id: 'ysolene', name: 'Dama Ysolène Vaelmont', short: 'a Dama Vaelmont', role: 'Chefe da Casa Vaelmont, a mais forte na corte', prov: 'valtheris', face: 'nobre', female: true, age: 46,
    back: 'Esperar me deu tempo de pensar melhor no que vou pedir. O senhor vai gostar menos.',
    group: 'casa:vaelmont', wants: 'Influência sobre o soberano', fears: 'Ser trocada por gente de baixo', links: [],
    lines: {
      first: ['Ysolène Vaelmont. Minha casa serve a este trono há nove gerações, Majestade. Eu sirvo a quem souber usá-la.'],
      good: ['A Casa Vaelmont lembra quem honra os seus, Majestade.', 'Que prazer, Majestade. A corte comenta como o senhor aprende depressa.', 'Trouxe um conselho de presente. Nós, os Vaelmont, damos conselhos como outros dão anéis.', 'O senhor tem gosto, Majestade. Para alguém de onde o senhor veio, é admirável.'],
      bad: ['A Casa Vaelmont lembra quem prefere criados a nobres.', 'Majestade. Eu não costumo pedir duas vezes. Hoje abro uma exceção.', 'A corte inteira viu o senhor me deixar esperando. A corte inteira.', 'Nove gerações, Majestade. O senhor está na primeira.'],
    },
  },
};
