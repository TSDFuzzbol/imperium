# Crises com rosto

- **Estado:** direção CONFIRMADA pelo Tales em 30/11/2026 (caminho 2 de 3). Tipos, limiares, rostos e falas são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/crises.test.ts`).
- **Código:** `src/engine/systems/crises.ts` (regras, medição no fim do mês em `sim.ts`), `src/data/crises.ts` (rostos e falas), bloco "Crises no reino" no Salão (`crisesBlock` em `src/ui/app.ts`).

## Por quê
A simulação já produzia fome, motins e guarnições desfeitas, mas isso só aparecia como linha da Crônica. Jogando 3 anos, Esteren chegou a 1.200 mortes de fome por mês sem ninguém exigir nada do rei. Em Frostpunk, a crise está sempre na tela, tem cara e piora se você não age.

## Regras
- Medida no último dia de cada mês, por província. Nunca por prazo: só o estado do mundo abre, piora, melhora ou fecha uma crise.

| Tipo | Etapa 1 | Etapa 2 | Etapa 3 | Acaba quando |
|---|---|---|---|---|
| Fome | 3% dos de baixo com fome | 10% | 20% | menos de 2% por 2 meses seguidos |
| Desordem | motins | revolta | 3 meses seguidos em revolta | calma ou tensão por 2 meses |
| Guarnição | moral abaixo de 35% | abaixo de 20% | abaixo de 8% | moral 50% ou mais por 2 meses |

- **Para não afogar o Salão** (30/11/2026): a primeira etapa só vira crise se durar **dois meses seguidos** (etapas 2 e 3 abrem na hora). Fome e motins na mesma província são **uma crise só**: os motins entram na crise de fome (que sobe uma etapa enquanto houver motins), e motins já abertos viram crise de fome quando a fome chega. Sem fazer nada, o segundo ano passou de 1 a 7 crises abertas para 0 a 3 (sementes 3, 7, 11 e 21).
- **Rosto:** cada crise tem quem fale por ela. Alguém do elenco quando faz sentido (Bento na fome de Veyra, a Tia Brásia na de Valtheris, a Madre em Esteren, Ulric na guarnição de Rhovan), senão uma pessoa da província com nome (Joana Ferraz em Dornhelm, Aurélio Tear em Caldris...). Se a pessoa do elenco foi embora, entra a da província.
- **Abrir ou piorar:** linha na Crônica com a fala, Fio `crise:<id>` ligado à fome, à ordem ou à guarnição, e pausa o jogo.
- **Piorar sem nenhuma ação da coroa** desde a etapa anterior: quem fala lembra (−5, "Você não fez nada na fome de Veyra") e o povo da província também (−4).
- **Ações que contam:** distribuir grão, isentar ou taxar a província, importar grão (fome), pagar soldo e mandar tropas (desordem e guarnição), e a visita da agenda.
- **Acabar:** com ação da coroa, +6 em quem falou e +5 no povo ("A coroa ajudou na hora ruim"). Sem ação, −2 nos dois. A crise encerrada fica 60 dias na tela.
- **Na tela:** a pior crise aberta mostra o cartão (rosto, etapa, fala, respostas prontas com custo); as outras ficam numa linha que abre ao tocar. A visita gasta tardes.
- **Reação na hora (08/12/2026, PROPOSTA):** quando a coroa responde a uma crise aberta (grão, isenção, importação, tropas, soldo, visita ou, na capital, a praça), quem fala por ela reage logo, no mesmo cartão das audiências (`reagirACrise`, falas em `REACAO_CRISE`). Primeira resposta: fala da ação e, se é do elenco, +2 de estima (menos com tropas). Respostas seguintes: fala de "de novo", sem estima. Se a coroa só agiu depois de deixar piorar: fala de quem estranha a demora (contido, ou surpreso se estava ressentido). Quem é da província (fora do elenco) reage sem barra de estima, e a tela diz que a província vai contar. Imposto conta para a crise, mas não faz ninguém reagir. A praça passou a contar como ação na crise da capital (o cartão já oferecia o botão, mas ele não contava).
- Save: `World.crises` é opcional. Sem migração.

## Lacunas
- O rival tem a própria linha no Salão e ainda não vira crise com rosto.
- Êxodo ainda não é um tipo separado: aparece dentro da fome.
