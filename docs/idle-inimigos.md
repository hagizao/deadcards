# Jogo idle: inimigos, chefões e atributos

Fonte: [Haunt, na Deadlock Wiki](https://deadlock.wiki/Haunt). As regras ficam em `src/lib/idle/foes.ts` e `engine.ts`; os desenhos, em `foeArt.ts`; os golpes, em `foeFx.ts`.

## Regras para todos

- A cor do olho diz o tier: azul-esverdeado (I), amarelo (II) e vermelho (III). Tier maior é maior, mais lento e mais forte.
- Cada acampamento tem uma espécie só, como no jogo. O pequeno é só tier I; o médio chega por volta da onda 7; o grande, da onda 24.
- Golpe forte tem preparo visível (área no chão ou luz na ponta e uma exclamação). Controle durante o preparo corta o golpe.

## Espécies

| Espécie | Tiers | Golpe forte |
| --- | --- | --- |
| Gutter Ghoul | I a III | lixo tóxico |
| Underhand | I a III | raio que varre o chão |
| Specimen | I e II | a II explode ao morrer |
| Stage Hand | I a III | raio |
| Past Dues | I e II | livros que dão sono |
| Festival Spirit | II e III | fogos |
| Slum Shroom | II e III | minas que cortam a cura pela metade |
| Barrel Mimic | II e III | carrega 4 segundos e explode |
| Crabbage Pot | I a III | espinhos |

**Raros:** o zumbi (da onda 4 em diante) levanta uma vez depois de cair; o lobisomem (da onda 14) é o mais rápido e bate sem parar. Os dois sempre deixam item.

## Lugares

Dez locais em ordem, em `places.ts`. Vencer o chefão da última onda abre o próximo. Cada local tem três famílias e um conjunto de itens que cai mais. Os desenhos ficam em `scenes.ts` e `scenesNew.ts`.

| Nº | Local | Família própria | Chefão |
| --- | --- | --- | --- |
| 1 | Esgoto da Broadway | Gutter Ghoul | Midboss |
| 2 | Times Square | Troopers | Walker |
| 3 | Estação de trem | Enxame de ratos | Jacaré Branco |
| 4 | Teatro | Stage Hand | George Frederick Cooke |
| 5 | Chinatown | Festival Spirit | Dragão do Festival |
| 6 | Haunted Lot | Slum Shroom | Diabo de Jersey |
| 7 | Avenida do Oracle | Gárgulas | Simon Pardoner |
| 8 | Docas | Crias do Adversário | O Adversário |
| 9 | Cemitério | Mortos da Lich | A Lich |
| 10 | Central Park, noite do Maelstrom | Rift Troopers | todos voltam |

## Chefões

- O chefão do local vem a cada 50 ondas, com um golpe a mais por vez, e completo na última.
- Entre eles vêm capitães: um tier III da família do local, maior e com adereço.
- Na fúria (perto de um terço da vida) ele solta o golpe final, `last` em `BOSS_PLAN`, e ele entra na roda de golpes. Vale em qualquer aparição.
- A luta acontece na arena dele (`sceneLairs.ts`); capitão e Troubadour lutam no próprio cenário. Antes disso o cenário passa por três atos (`sceneActs.ts`, limites em `ACTS_AT`).
- Walker, Lich e Patronos ficam em `foePatrons.ts`; a segunda forma é o desenho `king2` e `mother2`.
- Há um teto de dano por segundo contra chefão de local, para a luta durar o bastante para ele usar os golpes.
- **Chefão da semana:** Hidden King e Archmother, um por semana, na onda 100 de uma caçada à parte.
- **O Troubadour** é visita: aparece de surpresa em qualquer local.

## Quem ataca quem

- Os dois lados têm linhas, contadas da frente. Todo mundo bate na primeira linha de pé do outro lado, no ataque comum e no especial.
- Com dois na mesma linha, cada golpe escolhe um dos dois, metade das vezes cada um. Dupla contra dupla, cada um bate no do seu lado.
- O que vale é a linha da formação, não o lugar no palco: quem luta de perto avança e volta, mas não puxa o inimigo de outra linha.
- A setinha em cima do inimigo tem a cor do herói que mira nele.
- Inimigo que luta de perto espera a linha da frente dele cair para avançar. Quem atira de longe já atira da linha de trás.
- Golpe em área continua pegando mais gente: explosão, raio que varre, espinhos, os golpes grandes do tier III e parte dos golpes de chefão.

## Formações

**Heróis**, escolhidas antes da tentativa, com a troca de lugares livre entre os três:

| Formação | Linhas |
| --- | --- |
| 1-1-1 | Em fila: Frontline, Flex, OffCarry, Carry e Suporte, se ninguém mudar a ordem |
| 2-1 | Dois na frente, um atrás. Com um Frontline ou Flex na frente, é a que vai mais longe |
| 1-2 | Um na frente, dois atrás |

**Inimigos**, sorteadas para cada acampamento:

| Tamanho | Como vêm |
| --- | --- |
| 2 | 1-1 ou 2 |
| 3 | 1-1-1, 2-1 ou 1-2 |
| 4 | 1-1-1-1, 2-2, 1-2-1, 2-1-1 ou 1-1-2 |

O grupo anda no passo do mais lento. O raro ataca sem esperar a vez, e o chefão chama os dois ajudantes em dupla.

## Quando um herói cai

- A próxima linha assume a frente. O corpo some e a alma dele segue o time com o número de ondas que faltam.
- Ele volta com metade da vida depois de 3 ondas vencidas sem ele. Cada nova queda do mesmo herói custa uma onda a mais: 4, 5, 6.
- Vencer um chefão traz todos de volta na hora.
- Quem ficou de pé recebe 60% do dano para cada companheiro caído. Sem isso, o time durava menos que as 3 ondas.
- Com os três no chão, a tentativa acaba.

## Atributos da carta

A força vem do atributo, não do OVR. Uma Wraith na frente funciona, mas aguenta conforme a Consistência dela.

| Atributo | O que muda | Vaga que mais usa |
| --- | --- | --- |
| Consistência | vida | Frontline |
| Mira | dano e crítico do ataque comum | Carry |
| Pool | força do especial | OffCarry |
| Movimentação | ritmo dos ataques e esquiva | Flex |
| Suporte | cura e escudo | Suporte |
| Macro | recarga do especial e almas | |

A formação ainda não favorece atributos por lugar. O ponto de entrada é `FAVOR`, em `engine.ts`.
