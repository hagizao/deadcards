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

## Chefões

- **Midboss:** raio do olho no mais próximo e raízes em todos. O escudo volta sozinho; quando quebra, ele fica exposto e sofre 35% a mais por 4 segundos.
- **O Troubadour:** a última canção, em todos, e o bando de corvos.
- Nas marcas da barra ele muda: primeiro chama ajudantes, depois se enfurece.

## Quem ataca quem

- Todo inimigo, inclusive raro e chefão, bate no herói que está mais à frente na fila. Se ele cai, o próximo da fila vira o alvo.
- A fila é Frontline, Flex, OffCarry, Carry e Suporte.
- Todo herói bate no inimigo mais à frente, no ataque comum e no especial. A setinha em cima do inimigo tem a cor do herói que mira nele.
- Golpe em área continua pegando mais gente: explosão, raio que varre, espinhos, os golpes grandes do tier III e parte dos golpes de chefão.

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

A formação, que vai favorecer atributos por posição, ainda não existe. O ponto de entrada é `FAVOR`, em `engine.ts`.
