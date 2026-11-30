# Família do soberano: namoro e casamento

- **Estado:** ideia CONFIRMADA pelo Tales em 30/11/2026 ("também crie um sistema onde pode namorar, casar, ter filhos"). Regras, pessoas, textos e números são PROPOSTA. IMPLEMENTADO e TESTADO (`tests/familia.test.ts`). Filhos: PENDENTE (próximo PR).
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

Save: `World.familia` é opcional. Sem migração.

## Lacunas
- Filhos, berço no quarto e herdeiro: próximo PR.
- O cônjuge ainda não fala nas audiências nem no Conselho.
- O elenco (Rosalva, Isaura…) ainda não pode ser cortejado.
