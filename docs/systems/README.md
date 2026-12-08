# Especificações dos sistemas

Uma especificação por sistema, sempre no mesmo molde (`_MODELO.md`). Elas descrevem **o que o código faz hoje** e o que falta, separando o que é CONFIRMADO, PROPOSTA e PENDENTE. Os números exatos das fórmulas implementadas estão em `docs/design/ESPEC_FUNDACAO.md` §4 e §5 e no próprio código; aqui ficam as regras, as ligações e os critérios.

Antes de implementar ou mudar um sistema, a spec dele precisa ter as 10 partes preenchidas (Diretriz Mestra §9). Se faltar regra, registre a lacuna em `docs/development/PENDENCIAS.md` e peça validação ao Tales; não invente.

| Sistema | Arquivo | Regras | Código |
|---|---|---|---|
| Tempo e ciclo | [tempo.md](tempo.md) | CONFIRMADO (D4) | IMPLEMENTADO, TESTADO |
| Os Fios e a Crônica | [fios.md](fios.md) | PROPOSTA | IMPLEMENTADO, TESTADO |
| Economia | [economia.md](economia.md) | PROPOSTA | IMPLEMENTADO, parcialmente testado |
| População, humor e ordem | [populacao.md](populacao.md) | PROPOSTA | IMPLEMENTADO, parcialmente testado |
| Tesouro e guarnições | [tesouro-e-guarnicoes.md](tesouro-e-guarnicoes.md) | PROPOSTA | IMPLEMENTADO, TESTADO |
| Legitimidade | [legitimidade.md](legitimidade.md) | Direção CONFIRMADA (D9); números PROPOSTA | IMPLEMENTADO, parcialmente testado |
| O rival (sorteado; antes Karsk) | [karsk.md](karsk.md) | sorteio CONFIRMADO, resto PROPOSTA | IMPLEMENTADO, com problemas |
| Ambições do reinado | [ambicoes.md](ambicoes.md) | direção CONFIRMADA, números PROPOSTA | IMPLEMENTADO |
| Decretos e ordens | [decretos.md](decretos.md) | Base CONFIRMADA (D3) | IMPLEMENTADO, TESTADO |
| Informação: relatórios e audiências | [informacao.md](informacao.md) | PROPOSTA | IMPLEMENTADO |
| Habilidades do soberano | [habilidades.md](habilidades.md) | Nomes e testes CONFIRMADOS | IMPLEMENTADO, TESTADO |
| Forasteiros (gente nova a cada partida) | [forasteiros.md](forasteiros.md) | direção CONFIRMADA, peças PROPOSTA | IMPLEMENTADO, TESTADO |
| Acontecimentos e narrador | [acontecimentos.md](acontecimentos.md) | direção CONFIRMADA, números PROPOSTA | IMPLEMENTADO, TESTADO |
| Ecos das escolhas e gente que age | [ecos.md](ecos.md) | PROPOSTA (pedido do Tales, 03/12/2026) | IMPLEMENTADO, TESTADO |
| Dilemas de verdade (o outro lado, prévia, cobrança, teto da gratidão) | [dilemas.md](dilemas.md) | PROPOSTA (pedido do Tales, 03/12/2026) | IMPLEMENTADO, TESTADO |
| Carta do escrivão e mapa que lembra | [carta.md](carta.md) | PROPOSTA (pedido do Tales, 03/12/2026) | IMPLEMENTADO, TESTADO |
| Disputas e a palavra do rei (pedidos que se excluem, promessas, crise da palavra) | [disputas.md](disputas.md) | PROPOSTA (pedido do Tales, 03/12/2026) | IMPLEMENTADO, TESTADO |
| Quem cumpre as ordens (cumprir, atrasar, desviar, exagerar, engavetar) | [execucao.md](execucao.md) | direção CONFIRMADA (Memória Mestra 5.3), peças PROPOSTA | IMPLEMENTADO, TESTADO |
| Casamento com peso e herdeiro que cresce | [linhagem.md](linhagem.md) | ideia CONFIRMADA (08/12/2026), peças PROPOSTA | IMPLEMENTADO, TESTADO |
| Personagens e agentes | [personagens.md](personagens.md) | PENDENTE | Não existe |
| Sistemas futuros (dinastia, diplomacia, guerra, religião, IA) | [futuros.md](futuros.md) | PENDENTE | Não existe |

## Mapa das ligações (hoje)

```mermaid
flowchart LR
  Clima --> Producao[Produção]
  Producao --> Comercio[Comércio]
  Comercio --> Precos[Preços]
  Precos --> Consumo
  Consumo --> Fome
  Fome --> Humor
  Imposto[Decreto: imposto] --> Humor
  Imposto --> Tesouro
  Producao --> Tesouro
  Tesouro --> Soldo
  Soldo --> Moral[Moral das guarnições]
  Moral --> Karsk
  Humor --> Ordem[Inquietação]
  Ordem --> Comercio
  Ordem --> Producao
  Humor --> Legit[Legitimidade por grupo]
  Moral --> Legit
  Legit --> Degraus
  Degraus -->|casa em Recusa retém imposto| Tesouro
  Degraus -->|conspiração| Karsk
  Degraus -->|agitadores, sermões| Humor
  Karsk -->|saque| Fome
  Relatorios[Relatórios com atraso e erro] -.o rei vê.-> Rei((Soberano))
  Rei --> Imposto
```
