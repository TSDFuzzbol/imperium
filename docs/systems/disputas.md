# Disputas e a palavra do rei

Estado: **PROPOSTA** (pedido do Tales em 03/12/2026: "sinto que as escolhas n mudam nada"; ok para "pedidos que se excluem" no mesmo dia). IMPLEMENTADO e TESTADO (`tests/disputas.test.ts`).

Código: `src/engine/systems/disputas.ts` (regras) e `src/data/disputas.ts` (as 12 disputas).

## Por quê
Medido antes: dizer sim a tudo nunca levava a uma crise, só a um cofre vazio. Faltavam pedidos que não dá para atender juntos.

## Como funciona
1. **Disputa.** A cada 30 a 50 dias (a primeira depois do dia 45), dois lados entram juntos na sala querendo a mesma coisa: o cais novo de Altamar (Liga x Avarenne), o veio de ferro (Casa Dorn x mineiros), o baldio do Rio Lento, a praça velha (Ordem x Liga), o Forte de Vhal (Exército x Rhovar), a lã de Caldris, a Mata Funda, o pedágio de Merovan, a cadeira do Conselho, o grão do celeiro, o dízimo de Veyra e a estrada real. A mesma disputa só volta depois de 400 dias.
2. **Respostas.** Dar a um lado: ele lembra +6 e o outro −5. Ou **prometer aos dois**: os dois lembram +3 agora, e a hora de cumprir chega em 28 a 45 dias. Dispensar a disputa magoa os dois.
3. **A hora de cumprir.** O cartão traz a faixa "Porque você prometeu … aos dois". Cumprir com um lado dá +5 a ele e **quebra a palavra** com o outro (−9, esquece devagar). A saída é pagar para atender os dois (3.500 a 8.000 coroas). Dispensar ou deixar vencer quebra a palavra com os dois.
4. **A palavra do rei.** Com 2 palavras quebradas no último ano, o cartão da disputa traz um cochicho da corte: "No fundo da sala, alguém cochicha que sua palavra já não vale o que valia." (sem aviso no botão, ADR-0017). Com 3, vem a crise: todos os grupos presentes lembram −6 ("A palavra do rei não vale nada"), ninguém aceita promessa por 180 dias, a Crônica registra e o jogo pausa. A saída aparece logo depois: jurar em público na catedral (3.000 coroas) tira metade da mágoa.
5. **Onde aparece.** Os botões dizem só o que o soberano faz; nada de prévia (ADR-0017). Cada palavra quebrada entra na carta do escrivão do mês e nas bandeirinhas do mapa. Tudo tem Fio e Crônica.

## Medido (3 anos, sementes 3, 7 e 11; `npx tsx tools/medir-disputas.ts 3`)
| Jeito de jogar | Palavras quebradas | Crises da palavra | Aceitação média dos grupos |
|---|---|---|---|
| Sempre a primeira opção | 0 | 0 | 27 a 37 |
| Prometer sempre | 13 a 14 | 3 | 11 a 30 |
| Escolher lados alternando | 0 | 0 | 18 a 38 |

## Calibração (tudo PROPOSTA)
Constantes no topo de `disputas.ts`: intervalo 30-50 dias, pausa 400, +6/−5, promessa +3, prazo 28-45, cumprir +5, quebrar −9, dividir +4, crise com 3 em 365 dias, −6 em todos, 180 dias sem promessa, juramento 3.000 tira metade.
