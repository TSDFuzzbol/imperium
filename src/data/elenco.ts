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
}

export const PEOPLE_DATA: Record<PersonId, PersonData> = {
  ulric: {
    id: 'ulric', name: 'Ulric Daskar', short: 'o Meia-Orelha', role: 'Capitão da guarnição de Rhovan', prov: 'rhovan', face: 'soldado', female: false, age: 47,
    group: 'exercito', wants: 'O soldo dos homens em dia', fears: 'Que os homens desertem para Karsk', links: ['vhalmar'],
    lines: {
      first: ['Majestade. Ulric Daskar, de Rhovan. A orelha que falta ficou do outro lado do Dorn.'],
      good: ['Os homens ainda falam da prata que o senhor mandou, Majestade.', 'Voltei, Majestade. Desta vez com menos raiva.'],
      bad: ['De novo eu, Majestade. Da última vez saí daqui de mãos vazias.', 'Os homens perguntam se o senhor lembra de Rhovan. Eu não sei o que responder.'],
    },
  },
  isaura: {
    id: 'isaura', name: 'Isaura Penhalva', short: 'a intendente', role: 'Intendente de Veyra', prov: 'veyra', face: 'intendente', female: true, age: 41,
    wants: 'Grão guardado antes de agosto', fears: 'Ser culpada pela fome', links: ['bento'],
    lines: {
      first: ['Isaura Penhalva, intendente de Veyra. Trago números, Majestade, e nenhum é bom.'],
      good: ['Da última vez o senhor me ouviu. Por isso volto antes que seja tarde.'],
      bad: ['Eu avisei uma vez, Majestade. Fica registrado que avisei de novo.', 'Não vim por gosto. Vim porque Veyra não pode esperar outra vez.'],
    },
  },
  teseu: {
    id: 'teseu', name: 'Teseu Marravel', short: 'o armador', role: 'Mestre dos armadores de Altamar', prov: 'altamar', face: 'mercador', female: false, age: 52,
    group: 'casa:avarenne', wants: 'Tarifa menor no porto', fears: 'Ver os navios irem para outros portos', links: [],
    lines: {
      first: ['Teseu Marravel, de Altamar. Quarenta navios, Majestade, e metade deles parados.'],
      good: ['Altamar brindou ao seu nome, Majestade. Venho pedir pouco.'],
      bad: ['Altamar ainda espera a resposta que o senhor não deu.', 'Nos cais já dizem que o rei novo não sabe ler o mar.'],
    },
  },
  lisandro: {
    id: 'lisandro', name: 'Lisandro Quell', short: 'o banqueiro', role: 'Banqueiro da Liga Mercantil', prov: 'merovan', face: 'mercador', female: false, age: 58,
    group: 'liga', wants: 'A Coroa devendo à Liga', fears: 'Perder os privilégios', links: ['otaviano'],
    lines: {
      first: ['Lisandro Quell, da Liga. Conheci Teodoro por trinta anos. Ele nunca recusou uma boa oferta.'],
      good: ['Negócios bons fazem amigos, Majestade. Somos amigos.'],
      bad: ['A Liga tem memória longa, Majestade. É o que faz dela um banco.'],
    },
  },
  clemencia: {
    id: 'clemencia', name: 'Madre Clemência de Vey', short: 'a madre', role: 'Voz da Ordem da Fé na corte', prov: 'esteren', face: 'clerigo', female: true, age: 63,
    group: 'igreja', wants: 'A Ordem dentro do governo', fears: 'Um soberano sem unção fazendo leis', links: [],
    lines: {
      first: ['Clemência, do Mosteiro de Vey. Venho em nome dos que rezam, e eles não têm pressa nenhuma.'],
      good: ['A Ordem lembra da sua generosidade nas orações da manhã.'],
      bad: ['A Ordem esperou, Majestade. A paciência também é um sacramento, mas tem fim.'],
    },
  },
  otaviano: {
    id: 'otaviano', name: 'Otaviano Lume', short: 'o tesoureiro', role: 'Tesoureiro herdado de Teodoro III', prov: 'valtheris', face: 'tesoureiro', female: false, age: 60,
    wants: 'Manter o cargo', fears: 'Que descubram as dívidas dele com a Liga', links: ['lisandro'],
    lines: {
      first: ['Otaviano Lume, tesoureiro. Servi Teodoro por vinte anos. As contas, Majestade, não perdoam ninguém.'],
      good: ['O senhor ouviu meu conselho uma vez. Ouça mais uma.'],
      bad: ['Eu sei que o senhor desconfia de mim. Os números não mudam por isso.'],
    },
  },
  brasia: {
    id: 'brasia', name: 'Tia Brásia', short: 'a Tia Brásia', role: 'Cozinheira do castelo, amiga antiga', prov: 'valtheris', face: 'campones', female: true, age: 57,
    group: 'povo:valtheris', rede: true, wants: 'Que o soberano não esqueça de onde veio', fears: 'Ser mandada embora do castelo', links: ['pardal', 'rosalva'],
    lines: {
      first: ['Olha só quem está de coroa. Trouxe caldo, que coroa não enche barriga.'],
      good: ['Você ainda come o meu caldo. Então ainda é você.'],
      bad: ['Pensei que tinha esquecido o caminho da cozinha.', 'Da outra vez me deixaram na porta. Voltei mesmo assim.'],
    },
  },
  pardal: {
    id: 'pardal', name: 'Pardal', short: 'o Pardal', role: 'Menino de recados do castelo (Tomé)', prov: 'valtheris', face: 'campones', female: false, age: 12,
    rede: true, wants: 'Subir na vida', fears: 'Apanhar de um nobre', links: ['brasia'],
    lines: {
      first: ['Me chamam de Pardal, Majestade. Levo recado para o castelo inteiro.'],
      good: ['Desde aquele dia ninguém mais encosta em mim.'],
      bad: ['Eu achei que o senhor era dos nossos.'],
    },
  },
  rosalva: {
    id: 'rosalva', name: 'Rosalva', short: 'a Muda', role: 'Lavadeira do castelo, a que ouve tudo', prov: 'valtheris', face: 'campones', female: true, age: 38,
    rede: true, wants: 'Pagar o remédio da filha', fears: 'Ser pega escutando atrás das portas', links: ['brasia'],
    lines: {
      first: ['Me chamam de Muda porque não falo. Mas ouço, Majestade. Ouço muito.'],
      good: ['Minha filha está melhor. Eu não esqueço quem ajudou.'],
      bad: ['Da última vez falei e ninguém quis ouvir. Vou falar de novo, mais baixo.'],
    },
  },
  bento: {
    id: 'bento', name: 'Bento Cardo', short: 'o Bento de Três Moinhos', role: 'Camponês de Três Moinhos, em Veyra', prov: 'veyra', face: 'campones', female: false, age: 44,
    group: 'povo:veyra', rede: true, wants: 'Que a aldeia coma no inverno', fears: 'A fome e o fiscal', links: ['isaura'],
    lines: {
      first: ['Bento Cardo, de Três Moinhos. A aldeia juntou o dinheiro da viagem para eu vir.'],
      good: ['Em Três Moinhos o seu nome se diz com respeito, Majestade.'],
      bad: ['Voltei a pé, Majestade. A aldeia não tinha mais dinheiro para a carroça.', 'Disseram em casa que o rei novo esqueceu da gente.'],
    },
  },
  vhalmar: {
    id: 'vhalmar', name: 'Duque Vhalmar Rhovar', short: 'o duque de Rhovan', role: 'Chefe da Casa Rhovar, que não veio à coroação', prov: 'rhovan', face: 'nobre', female: false, age: 55,
    group: 'casa:rhovar', wants: 'Autonomia militar para Rhovan', fears: 'Um plebeu mandando nos soldados dele', links: ['ulric'],
    lines: { first: ['O duque não veio. Mandou dizer que Rhovan sempre se defendeu sozinha.'], good: ['O duque manda saudações. Curtas, mas manda.'], bad: ['O duque mandou dizer que não esquece desfeitas.'] },
  },
  ysolene: {
    id: 'ysolene', name: 'Dama Ysolène Vaelmont', short: 'a Dama Vaelmont', role: 'Chefe da Casa Vaelmont, a mais forte na corte', prov: 'valtheris', face: 'nobre', female: true, age: 46,
    group: 'casa:vaelmont', wants: 'Influência sobre o soberano', fears: 'Ser trocada por gente de baixo', links: [],
    lines: { first: ['A Dama Vaelmont sorri para o senhor do outro lado do salão.'], good: ['A Dama Vaelmont lembra quem honra os seus.'], bad: ['A Dama Vaelmont lembra quem prefere criados a nobres.'] },
  },
};
