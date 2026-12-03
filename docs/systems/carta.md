# A carta do escrivão e o mapa que lembra

**Estado:** IMPLEMENTADO e TESTADO (`tests/carta.test.ts`). Regras e textos são **PROPOSTA** (03/12/2026).
**Pedido do Tales (03/12/2026):** "sinto que as escolhas n mudam nada". É o PR 3 de 3 ("o mundo muda na tela"), depois dos ecos (`ecos.md`) e dos dilemas (`dilemas.md`).
**Código:** `src/engine/systems/carta.ts` (a carta), `src/ui/app.ts` (`renderCarta`, `ecosDaProv`), `src/ui/map.ts` (bandeirinhas).

## Regras (PROPOSTA)
1. **Carta do mês.** No fim de cada mês, o escrivão compara o reino com a foto do mês anterior e escreve até 6 linhas, nesta ordem:
   - as escolhas que voltaram no mês (ecos e cobranças), com o "Porque você…";
   - os grupos cuja aceitação mudou 5 pontos ou mais, com a lembrança mais forte do mesmo lado como porquê;
   - as províncias que mudaram de ânimo (calma, tensa, motins, revolta), com a queixa ou alegria mais forte do povo.
2. **A carta para o tempo.** Quando chega uma carta com linhas, o jogo pausa e abre a folha "O que suas escolhas fizeram em <mês>". "Seguir reinando" fecha. A primeira carta só tira a foto; carta sem linhas não aparece.
3. **Bandeirinhas no mapa.** No Reino, cada província onde uma escolha voltou nos últimos 60 dias ganha uma bandeirinha: verde se foi favor, vinho se foi troco.
4. **"Suas escolhas aqui".** A folha da província lista os três últimos ecos e cobranças que aconteceram ali, com o porquê.
5. Enquanto uma folha está aberta, o cartão de reação fica escondido atrás dela (antes cobria o texto).

## O que não está bom ainda
- O porquê dos grupos às vezes é uma lembrança que não é escolha do jogador ("Um dos nossos no trono").
- As bandeirinhas são pequenas no mapa de 390 px; servem de sinal, não de leitura.
- Os cômodos isométricos ainda não mudam com as escolhas (só a tesouraria, com o cofre).
