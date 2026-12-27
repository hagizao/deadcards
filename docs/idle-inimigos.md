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

Cada chefão vencido leva o time ao próximo lugar; depois do último, volta ao primeiro. O desenho de cada um fica em `scenes.ts`.

| Lugar | Quem mora lá |
| --- | --- |
| Esgoto da Broadway | Gutter Ghoul, Underhand, Specimen |
| Estação de trem | Past Dues, Gutter Ghoul, Underhand, Specimen |
| Teatro | Stage Hand, Past Dues, Festival Spirit, Underhand |
| Chinatown | Festival Spirit, Stage Hand, Gutter Ghoul, Barrel Mimic |
| Haunted Lot | Slum Shroom, Barrel Mimic, Crabbage Pot, Gutter Ghoul |
| Avenida do Oracle | Stage Hand, Past Dues, Underhand, Barrel Mimic |
| Cemitério | Gutter Ghoul, Slum Shroom, Crabbage Pot, Festival Spirit |
| Docas | Barrel Mimic, Underhand, Specimen, Crabbage Pot |

## Chefões

- **Midboss:** raio do olho no mais próximo e raízes em todos. O escudo volta sozinho; quando quebra, ele fica exposto e sofre 35% a mais por 4 segundos.
- **O Troubadour:** a última canção, em todos, e o bando de corvos.
- Nas marcas da barra ele muda: primeiro chama ajudantes, depois se enfurece.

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
| 2-1 | Dois na frente, um atrás |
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
- Quem ficou de pé recebe 30% do dano para cada companheiro caído. Sem isso, o time durava menos que as 3 ondas.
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
