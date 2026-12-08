# Família do soberano: namoro, casamento e filhos

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026 ("também crie um sistema onde pode namorar, casar, ter filhos"). Regras, pessoas, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/familia.test.ts`, `tests/filhos.test.ts`).
- **Código:** `src/data/pretendentes.ts` (6 pessoas), `src/engine/systems/familia.ts` (regras), ações `cortejar`, `casar` e `namoro` em `src/engine/systems/agenda.ts`, cartão "Coração" no Quarto.
- **Regra do Tales para os riscos:** punição sim, mas bem dosada. Todo risco tem aviso (chance em % antes), saída e troco.

## Quem
Três alianças (Celene Avarenne, Dário de Veyr, Mirela Dorn) e três amores de gente comum (Tobias Frade, Lia Sorrel, Gaspar Reno). Cada pessoa admira uma habilidade, e é o teste dela que conta na corte. Sem restrição de gênero.

## Regras
| O quê | Como |
|---|---|
| Afeto | 0 a 100 por pessoa; começa entre 10 e 20. A tela mostra palavras (distante, curioso, interessado, encantado, apaixonado). |
| Cortejar | 1 tarde, 1 por semana. Teste da habilidade que a pessoa admira (dificuldade 8), chance na lista. Deu certo: +8. Não brilhou: +3 (o troco). |
| Ciúme | Cortejar outra pessoa durante um namoro tira 10 do afeto de quem namora. A dica avisa antes. |
| Namoro | Ao passar de 40, o soberano escolhe: **assumir** (o grupo da pessoa +3) ou **segredo** (nada muda; 15% por mês de vazar, e vazar não ofende: +1). |
| Pedido | Só com afeto 70 ou mais. Chance = afeto%. Um "ainda não" tira 5 de afeto e espera 30 dias, sem fechar a porta. |
| Casamento | Cerimônia de 2.000 coroas (sem dinheiro, cerimônia simples). O grupo da pessoa +8 (+5 na simples); as outras casas presentes −2; casamento por amor fora da capital dá +3 ao povo da capital. |
| Cônjuge | Perde 3 de afeto por mês. Abaixo de 30, briga (o grupo dele −1, crônica). Uma tarde juntos (+10) resolve. |

| Bebê a caminho | Casados, afeto 50+, menos de 4 filhos e nenhum bebê com menos de 1 ano: 12% por mês. Anunciado na crônica 9 meses antes (todos os povos +1). Casal do mesmo sexo adota: 3 meses, sem parto. |
| Parto | Escolha anunciada: parteira do castelo (grátis, 12% de parto difícil) ou médico da corte (1.500 coroas, 4%). Parto difícil **nunca mata**: se a rainha deu à luz, uma tarde a menos por semana durante 6 semanas; se foi o cônjuge, semanas de cama. |
| Nascimento | Menino ou menina; 3 nomes para escolher. O primeiro filho é o herdeiro: todos os grupos lembram (+2, povos +3). |
| Berço | Aparece no quarto enquanto houver filho com menos de 2 anos (camada `assets/salas/quarto-berco.png`). |
| Tarde com um filho | 1 tarde, 1 por semana (só aparece depois do primeiro filho). Conta o tempo junto; depois dos 3 anos, a criança aprende a habilidade em que o soberano é melhor. Fases: bebê, menino/menina (3-11), jovem (12-15), adulto. |

Save: `World.familia` é opcional. Sem migração.

## O jeito dos filhos (08/12/2026)
Cada filho forma personalidade com o que vê o soberano fazer: ver `docs/systems/herdeiro.md`.

## O casamento e as casas, e o herdeiro que cresce (08/12/2026)
Dote, pedidos da família pelo cônjuge, desfeitas da corte e os marcos do herdeiro: ver `docs/systems/linhagem.md`.

## Lacunas
- A lei de sucessão não existe: o herdeiro é o filho mais velho (PROPOSTA).
- O cônjuge ainda não fala nas audiências nem no Conselho.
- O elenco (Rosalva, Isaura…) ainda não pode ser cortejado.
