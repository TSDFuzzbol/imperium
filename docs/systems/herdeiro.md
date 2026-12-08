# Sistema: o jeito dos filhos (o herdeiro que aprende vendo)

- **Estado das regras:** ideia CONFIRMADA pelo Tales (08/12/2026); eixos, pesos e números PROPOSTA
- **Estado do código:** TESTADO
- **Código:** `src/engine/systems/herdeiro.ts`; ganchos em `decrees.ts` (`exemploDoDecreto`), `agenda.ts` (brinde, boato, viagem), `cenas.ts` (viagem, pergunta), `legado.ts` (`jeitoNaCoroa`), `sim.ts` (`jeitoMensal`); tela no Quarto (`familiaBlock`)
- **Fonte de design:** `docs/systems/familia.md`, `docs/systems/legado.md`

## 1. Objetivo
O herdeiro tem personalidade, e ela se forma com o que vê o soberano fazer. O jogador percebe pelas palavras da ama, pelas perguntas da criança e pela reação da corte quando ela herda. Nunca por número.

## 4. Dados (campos opcionais em `Filho`)
`jeito` (quatro eixos de -10 a +10: mão dura/branda, lado povo/nobreza, palavra franca/astuta, ânimo ousado/cauteloso), `temperamento` (espelho, do contra, calado; sai do dia do nascimento, sem sorteio), `vistos` (as últimas 4 coisas que viu, com o texto na voz dela), `perguntou`, `marcou`.

## 5. Regras (PROPOSTA)
- Antes dos 4 anos, a criança não copia nada.
- Força do exemplo: de 1 a 2 conforme as tardes juntos (8 tardes = dobro). "Calado" copia pela metade. "Do contra", com menos de uma tarde por ano de idade, copia ao contrário pela metade.
- Pesos: ação da agenda ou cena = 1 (marcante = 2); decreto = 0,5; resposta na sala do trono = 0,25.
- Todo mês, o jeito se apaga 3% (o que não é reforçado vai sumindo).
- A partir de 3 pontos, o eixo vira frase no Quarto, e a primeira vez que o traço do herdeiro aparece vira Crônica ("A ama veio contar...").
- Na sucessão, o traço mais forte do herdeiro faz grupos reagirem (por exemplo: perto do povo agrada o povo e desagrada as casas) e sobe um ponto numa habilidade ligada a ele.

## 6. Fases da vida
Padrinho, preceptor, noivado e tarefa empurram o jeito e a corte: ver `docs/systems/linhagem.md`.

## 8. Critérios de aceitação
`tests/herdeiro.test.ts`.

## 10. Lacunas
- Com o jogador fazendo disfarce e viagem o tempo todo, os eixos de lado e ânimo chegam perto do máximo em uns dois anos.
- Irmãos não herdam o jeito na tela da coroa; quando o herdeiro sobe, os irmãos ainda somem (lacuna antiga do legado).
- Retrato de criança ainda não existe.
