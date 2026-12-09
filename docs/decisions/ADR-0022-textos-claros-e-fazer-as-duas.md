# ADR-0022: textos de fácil entendimento e "fazer as duas" quando não há conflito

**Data:** 09/12/2026 · **Estado:** CONFIRMADO pelo Tales (as duas regras); a redação nova de cada texto é PROPOSTA.

## Contexto
O Tales mandou prints de casos que não entendeu: a Casa Rhovar "quer a parte dela" (quem pede o quê?), a linha "Memória de criado", a Rosalva que "trocou a jarra de vinho" (não dizia que era veneno) e a Dama Vaelmont repetindo uma fofoca que parecia ela falando de si em 3ª pessoa. Pediu: "pode reescrever todos, tem q ser de facil entendimento". No caso da Rosalva perguntou: "pq eu n faço os dois? quero recompensar ela e prender o cara".

## Decisão
1. **Todo texto diz claro quem pede, o quê e por quê**, em ordem direta. Ironia, elipse e metáfora só depois que o fato está claro. Guia em `docs/design/ESCRITA.md`.
2. **Opções não podem ser falsamente excludentes.** Quando duas respostas não se contradizem (dinheiro, lealdade ou tempo de verdade), entra uma terceira: fazer as duas. Código: `juntar()` e `ambas()` em `src/data/eventos.ts`; as listas `AMBAS` em `src/data/eventos.ts` e `src/data/ecos.ts`.
3. A opção junta vai para o **fim** da lista de dados (o número das opções antigas não muda, e um caso aberto num salvamento continua certo) e aparece no cartão **logo depois das duas que junta** (`naOrdem()`).
4. Continua valendo ADR-0017: o botão não conta o resultado. Só o preço em coroas aparece.

## Consequências
- A linha do cartão virou "Por que isto aconteceu" + "Porque você X, na audiência de Y, em março de 1427".
- Os pensamentos viraram "Você percebe · Habilidade" e "Você lembra do tempo de <ofício>"; um herdeiro (nascido no castelo) não tem lembrança de ofício.
- Texto novo de caso deve seguir `docs/design/ESCRITA.md`.
