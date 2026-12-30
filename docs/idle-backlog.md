# Cards Game: rodada de melhorias

Pedida e aprovada em 2026-12-29. Uma etapa por vez, nesta ordem.

| Etapa | Situação |
| --- | --- |
| 1. Tabela durante a run | feita, falta a pessoa testar |
| 2. Ult mais rápida | feita, falta a pessoa testar |
| 3. Cartas especiais | feita, falta a pessoa testar |
| 4. Explicação da ult e ficha no menu | feita, falta a pessoa testar |
| 5. Widget do OBS | feita, falta a pessoa testar |
| 6. Jornal e Bestiário | feita, falta a pessoa testar |
| 7. Builds | feita, falta a pessoa testar |
| 8. Revisão no celular | feita, falta a pessoa testar |
| 9. Coop de 3 | esperando a conversa com o Victor sobre a sala ao vivo |
| 10. Raid de 20 | esperando a mesma conversa |

## O que foi decidido

- **Ult:** quem luta de perto dá um dash e usa. Cura não espera ninguém se ferir, e o que sobra vira um escudo pequeno. A força total é conferida de novo com itens e árvore.
- **Cartas especiais:** sem cenário na luta (ele fica no perfil). Skin, aura própria atrás do herói e ult com visual diferente, sem força extra. Três especiais juntas aparecem todas.
- **Widget:** fundo transparente, só a rua e os bonecos, com a onda ligada por padrão. Time caído se percebe de relance. Pausado, uma tela própria.
- **Jornal:** todos os itens, no jeito da loja do Deadlock, com o que cada um faz e os números. Inimigos ficam em silhueta até o primeiro encontro.
- **Builds:** uma aba para criar, copiar um código curto, colar o de um amigo e seguir. Não entrega itens. O código fica no servidor (tabela `idle_builds`, migration 0028) e pede login para criar; ler é livre.
- **Tabela semanal:** continua a onda mais longe. Ondas do coop não contam.

### Coop de 3

- Sala criada por alguém, três pessoas, uma carta de cada, com os itens e a árvore de cada um. Uma run por vez: ou coop, ou sozinho.
- Recompensa inteira para cada um, com itens sorteados separadamente.
- Conta na jornada e abre os locais. A força dos itens fica limitada a um local acima do que a pessoa já venceu sozinha.

### Raid de 20

- Sala de 10 a 20 pessoas contra um super chefe, ajustado ao número de pessoas. Até 2 do mesmo herói.
- 10 a 14 pessoas: almas e itens. 15 a 19: mais almas, item raro garantido e Ferro Ixiano. 20: tudo isso e o Estilhaço do Maelstrom, uma vez por semana por pessoa.

## Correções depois do primeiro teste (2026-12-29)

- **Ult só de cura:** sai assim que carrega, fora da fila de um golpe por vez, e a preparação não recomeça entre ondas.
- **Joias:** caem raramente na luta, de Initiate a Ascendant. Lendária só na Forja. Repetida vira poucas almas e Ferro.
- **Herói caído:** volta em 20 segundos, mais 2 a cada queda, até 30, com metade da vida. Vencer o chefão traz todos de volta.
- **Desmanchar iguais:** só o mesmo item na mesma raridade.
- **Tempo de jogo:** aparece em Ajustes. Conta com o jogo aberto ou lutando em outra aba. Quem já jogava começa com uma estimativa.
- **Telas:** menu de cinco placas, Desistir à vista na luta, Time com um herói por vez, Oficina no Esconderijo e onda no topo do widget.

## Correções depois do segundo teste (2026-12-29)

- **Itens:** uma raridade por peça (72 peças), 12 peças e 5 relíquias lendárias com poder único. Goose para em 45% (30 ondas) e Sacrifice em 45% (15 inimigos). Peça antiga que virou outra continua na mochila, na mesma raridade.
- **Raros:** oito no total, cada um a partir de um ponto da jornada: zumbi, Jack Saltador, lobisomem, Bloody Mary, Armadura do Museu, Homem-Mariposa, Maquinista Fantasma e Múmia do Obelisco.
- **Baú de Aventura:** só enche com o site fechado.
- **Tutorial:** o treino não depende mais da animação do navegador para passar de passo.
- **Telas:** contratos na parede do Esconderijo, menu só com Ajustes, ficha nova, troca de carta com a origem do poder, e a Forja diz como conseguir Ferro e Estilhaços.

## Terceira rodada de correções (2026-12-29)

- **Habilidades:** o bônus de distrito saiu. Cada peça de Arcanist a Ascendant pode ter a própria habilidade; as de Initiate não têm. As três habilidades de distrito foram para o Arco de Caça, o Uniforme Municipal e o Colete Blindado.
- **Itens novos:** 19 relíquias (pelo menos 5 por raridade), 18 cosméticos e 6 anéis, todos de Oracle para cima nos dois últimos.
- **Contratos:** metas de 3 a 6 vezes maiores, tiradas do ritmo medido na simulação. A paga não mudou.
- **Loja:** oferta por cima da vitrine, comparação com os três heróis e aba Time.
- **Oficina:** tocar no time abre a tela Time.
- **Palavras-chave:** dicionário em `src/lib/idle/keywords.ts`, usado por `Rich`.

## Ideia em conversa: carta própria dentro do jogo

A pessoa cria uma carta com o herói favorito, que começa fraca e evolui jogando. A proposta foi lida e guardada: mexer depois.

## Para depois

- Packs para os melhores da semana: quando o jogo terminar.
- PvP e clãs: vão ser feitos, mas não agora.
- Velocidade acima de 1x: recusada.
