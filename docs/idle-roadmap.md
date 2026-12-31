# Cards Game: roadmap

Escrito em 2026-12-27. As cinco etapas e a versão 1.0 foram construídas até 2026-12-28.

## Como ficou

Tempos medidos em 2026-12-30, com o equilíbrio geral e a habilidade própria dos itens juntos, em horas de luta: 4 simulações de 150 h de um jogador sem erros, com Frontline, Carry e Suporte de carta mediana, itens, melhorias, árvore, joias, baú e contratos. Gente de verdade vai mais devagar.

- **Dano dos inimigos:** cada local tem a sua faixa, `hit` em `places.ts`: quanto tira o inimigo menor na primeira e na última onda. Vai de 14 a 85 no primeiro local e de 124 mil a 215 mil no último. Todo local começa 10% acima de onde o anterior parou, sem salto maior que isso. O tier 2 bate 1,7 vez isso, o tier 3 bate 3 vezes, e capitães e chefões, de 3,5 para cima.
- **Quem segura a frente:** na primeira linha, a Frontline leva 55% menos dano e o Flex, 40% (`AID.hold`). Antes, pôr a Frontline na frente era a pior ordem do time.
- **Vida dos inimigos:** cresce até o dobro na onda 300 da curva (`ARMED` em `engine.ts`), para a habilidade própria dos itens não encurtar a jornada. Chefão de local não ganha essa vida.
- **Chefões de local:** sem a vida a mais, batem de 1 a 1,25 vez o que batiam na 1.26.1 (`DUEL.atk`). Com vida em dobro, a luta passava de um minuto e quem perdia levava quase dois.
- **Cartas emprestadas:** até a coleção ter três jogadores diferentes, cartas sorteadas completam o time. O sorteio sai uma vez e fica no save (`loan`), entre as cartas principais: uma da frente, uma de dano e uma de suporte. Quem já jogava com o time de saída fica com as cartas que têm nível. Com três jogadores, só luta carta da coleção (`loan.ts`).

| Nº | Local | Ondas | Trecho da curva | Aberto em (time equilibrado, simulado) |
| --- | --- | --- | --- | --- |
| 1 | Esgoto da Broadway | 200 | 1 a 200 | início |
| 2 | Times Square | 200 | 140 a 370 | 4 h |
| 3 | Estação de trem | 200 | 290 a 455 | 10 a 12 h |
| 4 | Teatro | 200 | 385 a 540 | 12 a 15 h |
| 5 | Chinatown | 200 | 480 a 640 | 14 a 19 h |
| 6 | Haunted Lot | 300 | 570 a 725 | 21 a 31 h |
| 7 | Avenida do Oracle | 300 | 660 a 805 | 28 a 49 h |
| 8 | Docas | 300 | 745 a 870 | 38 a 65 h |
| 9 | Cemitério | 300 | 815 a 930 | 42 a 75 h |
| 10 | Central Park | 300 | 870 a 1020 | 61 a 87 h |

- **Chefão da semana:** curva de 800 a 1.349, que é a força da onda 262 do infinito, da onda 91 até o chefão. Aberto para todos desde a primeira run. Na simulação, o time de 30 h cai na 2, o de 60 h entre 21 e 32, e os de 150 h e mais, entre 54 e 64: ninguém vence ainda, e é de propósito. Almas, experiência e itens lá valem no máximo o que a pessoa já alcançou na jornada, para não virar atalho.
- **Duas vidas:** o Rei Oculto e a Arquimãe têm duas vidas em todo lugar em que aparecem. Quando a primeira acaba, a forma cai, o Patrono se refaz inteiro por 2,6 s sem levar dano e vira a segunda forma, com dois golpes novos (Pulso e Explosão do poço) e o golpe final. Cada vida é menor que a única de antes, então a luta dura quase o mesmo.
- **Funções:** o time equilibrado é o mais forte. A Frontline aguenta mais, provoca os inimigos e se cura; o Suporte cura o time todo e deixa os outros mais fortes; o Flex cobre a frente quando não há Frontline; o Carry tem o maior dano e a menor vida.
- **Inimigos com papel:** os de barra laranja caçam a retaguarda, a não ser que alguém os provoque; os de barra verde com uma cruz são curandeiros (16% dos bandos, a partir da onda 20) e dá para interromper a cura. Lobisomem, Ghoul e Spawn do tier 3 e o Simon Pardoner se curam um pouco a cada golpe.
- **Estilhaços:** o desmanche ficou cinco vezes mais raro (Archon 1 em 50.000, Oracle 1 em 12.500, Ascendant 1 em 2.500). Em 200 h ele rende por volta de um estilhaço e meio, e os lendários que caem inteiros dão os outros. O certo vem do chefão da semana.
- **Luta de chefão de local:** perto de 40 segundos (de 25 a 60), e mais no Rei Oculto, que tem duas vidas. Tem teto de dano por segundo para ele usar os golpes.

### Experiência

Até a 1.27.0 a experiência contava só o tempo de luta: de 70 a 100 por hora em qualquer local, então treinar para sempre no primeiro valia o mesmo que seguir viagem. Agora são três regras (`waveXp`, `xpAtPlace` e `xpKept`):

- **Local:** o primeiro rende ×1, o segundo ×1,21, e cada um seguinte 0,06 a mais, até ×1,69 no décimo. O infinito vai de ×1,9 a ×2,2.
- **Inimigos:** numa onda, tier 2 pesa 1,1, tier 3 e chefão 1,2 e raro 1,5. Onda de chefão continua valendo o dobro.
- **Nível do local:** rende por inteiro até o nível 30 no primeiro, 40 no segundo e assim por diante; do oitavo em diante, até o 100. Acima disso o herói perde 5% por nível, até sobrar um décimo. Vale por herói: carta nova num time forte ganha tudo.

Experiência por hora, medida em uma hora de luta por local:

| Nível do time | Local 1 | Local 2 | Local 5 | Local 7 | Local 10 | Infinito |
| --- | --- | --- | --- | --- | --- | --- |
| 19 | 65 | 72 | | | | |
| 47 | 11 | 57 | 98 | 100 | | |
| 71 | 8 | 10 | 106 | 121 | | |
| 100 | 8 | 10 | 11 | 59 | 135 | 143 |

Seguindo viagem, o nível 100 vem entre 80 e 100 h de luta sem erros (antes, perto de 110 h). Só no primeiro local, a conta dá perto de 14 h até o nível 30, 77 h até o 50 e quase 900 h até o 100. A tabela de níveis não mudou: ninguém perde nível.

### Times na simulação

Onda mais alta da curva em 30 h, em 4 simulações de cada time:

| Time | Mediana | Menor e maior |
| --- | --- | --- |
| Frontline, Carry e Suporte | 700 | 637 a 725 |
| Frontline e dois Carrys | 637 | 540 a 657 |
| Flex, Carry e Suporte | 628 | 600 a 676 |
| Duas Frontlines e um Carry | 585 | 540 a 655 |
| Três Frontlines | 542 | 529 a 550 |
| Três Suportes | 443 | 433 a 540 |
| Três Carrys | 341 | 312 a 414 |

### Modo infinito

Os dez cenários numa run só, com o chefão do lugar a cada 25 ondas; na onda 250 já apareceram os dez. Depois a volta recomeça, com a força ainda subindo, e a Arquimãe divide a vez com o Rei Oculto no décimo lugar. Abre com a jornada inteira vencida: a onda 1 tem a força da onda 250 da Noite do Maelstrom, e perto da onda 30 já passou do fim dela. Cada onda pesa mais que a anterior (`STEEP`): a força que até a 1.28 chegava na onda 1.000 agora chega perto da 200. O recorde antigo vira a onda de mesma dificuldade. No ranking da semana, fica acima de toda a jornada.

Medido com um time de 200 h que fazia 390 a 631 ondas: agora faz 122 a 166, em 22 a 37 minutos. A onda 300 bate uns 100 milhões no golpe mais fraco e é a parede de propósito.

### Itens melhores mais longe

A chance de um item comum ser de Oracle para cima cresce 6% por local: 4% no primeiro, 4,9% no quinto e 6% no décimo. No infinito vai de 6,3% a 7,7%, subindo a cada cenário. Vale também para o que os chefões soltam: o capitão, de Arcanist para cima, e o chefão do local, de Archon para cima. Uma onda comum solta item em 12% das vezes.

- A Noite do Maelstrom, que era infinita, passou a ter 300 ondas e termina no Rei Oculto.

### Versão 1.0

- **Jornada:** toda run começa escolhendo o local. "Lutar de novo", no resumo, repete o que já estava escolhido, e a miniatura não pergunta.
- **Níveis:** o 2 sai em 8 minutos, dentro da primeira run, e o 3 em 20. Do 10 em diante nada mudou.
- **Recomeço:** de graça no nível 99. Antes disso, a partir do 50, custa muitas almas.
- **Baú de aventura:** oito níveis pagos com almas, cada um com mais chance de item raro. Cheio, em 8 horas, vale perto de uma hora de luta.
- **Perfil:** fundo em tela cheia no lugar do fundo do site, cenários novos, uma moldura por chefão (só o chefão dá, nunca a loja) e cor dos textos.
- **Treino:** nove passos num palco com cortina, em que a pessoa mexe em cada coisa.
- **Resgate diário do site:** faltar um dia não zera mais a contagem.

### Trapaça

O navegador é quem luta, então o servidor confere cada gravação (`src/lib/idle/fair.ts`):

- Cada tipo de ganho tem um saldo guardado na conta, que só o tempo recarrega. Gravar muitas vezes não rende nada.
- Recorde novo pede time com força e horas de luta para ele.
- Progresso trazido do navegador para a conta vale no máximo 36 horas de relógio.
- O baú conta os minutos pelo relógio do servidor, e o ranking sobe aos poucos.

Os tetos têm folga de propósito. Em mais de duas mil horas simuladas de jogo limpo, com cartas de 70 a 99, sobrou um caso de recusa: achar três lendários em poucas horas, sorte que apareceu em duas das simulações. O jogo segue no navegador e a conta volta a gravar em algumas horas. O que sobra: quem forja um save com cuidado ainda ganha até o teto, perto do ritmo do time mais forte. Fechar isso pediria rodar a luta no servidor.

O que segue é a proposta original.

## Base medida

Um time simulado, com carta mediana, que equipa o melhor item e gasta todas as almas em melhoria. Sem lendário nem joia. É um jogador sem erros: gente de verdade vai mais devagar.

| Tempo de luta | Maior onda (3 times) | Nível |
| --- | --- | --- |
| 10 h | 303 a 385 | 12 |
| 50 h | 487 a 599 | 26 |
| 200 h | 591 a 772 | 49 |
| 700 h | 714 a 948 | 89 |

A tabela usa a curva de níveis antiga, em que o 100 pedia 1.063 h. A nova está na etapa 1.

## Etapa 1: ajustes rápidos

- Placar da semana um pouco para a direita, para o número 10 sair de cima da árvore.
- Cerca de 2 segundos entre as ondas (hoje é cerca de 1), com almas, itens e chefões por hora iguais aos de hoje.
- Itens guardados mostram tudo junto, com joias e cosméticos, e um filtro: Tudo, Armas, Cabeça, Peito, Botas, Relíquias, Joias, Cosméticos.
- Botão de teste, só no local: carta no nível 80, com os 87 pontos para gastar.
- Nível máximo 100 e subida bem mais rápida, medida em horas de luta:

| Nível | Hoje | Novo |
| --- | --- | --- |
| 10 | 8 h | 3 h |
| 50 | 246 h | 42 h |
| 80 | 667 h | 99 h |
| 100 | 1.063 h | 150 h |

## Etapa 2: locais

Dez locais, cada um mais forte que o anterior. O chefão da última onda abre o próximo.

| Nº | Local | Ondas | Cenário | Chefão | Grupo que só mora lá |
| --- | --- | --- | --- | --- | --- |
| 1 | Esgoto da Broadway | 200 | existe | Midboss (existe) | Gutter Ghoul (existe) |
| 2 | Times Square | 200 | novo | Walker | Troopers (novo) |
| 3 | Estação de trem | 200 | existe | Jacaré Branco | Enxame de ratos (novo) |
| 4 | Teatro | 200 | existe | George Frederick Cooke | Stage Hand (existe) |
| 5 | Chinatown | 200 | existe | Dragão do Festival | Festival Spirit (existe) |
| 6 | Haunted Lot | 300 | existe | Diabo de Jersey | Slum Shroom (existe) |
| 7 | Avenida do Oracle | 300 | existe | Simon Pardoner | Gárgulas (novo) |
| 8 | Docas | 300 | existe | O Adversário | Crias do Adversário (novo) |
| 9 | Cemitério | 300 | existe | A Lich | Mortos da Lich (novo) |
| 10 | Central Park, na noite do Maelstrom | infinitas | novo | todos voltam, mais fortes | Rift Troopers (variação) |

O Maelstrom é um evento, não um lugar: um eclipse que traz o sobrenatural. No primeiro, um Portal Astral se abriu no Central Park.

### Chefões

| Chefão | De onde vem | Como é | Golpes |
| --- | --- | --- | --- |
| Walker | Deadlock | autômato enorme de quatro pernas, com o olho nas mãos | raio de fogo, pisão, chuva de bolas de fogo |
| Jacaré Branco | lenda dos esgotos de Nova York | albino e cego, olhos rosados, trilho torto preso no dorso | mordida que segura um herói, rabada em todos |
| George Frederick Cooke | citado no Deadlock e lenda da cidade | ator fantasma sem cabeça, traje de rei, a cabeça na mão | atira a cabeça, que vai e volta; faz cair os refletores |
| Dragão do Festival | invenção nossa, com as lanternas de Chinatown | dragão de papel com lanternas no corpo e um olho só | rasante de fogos; toque do sino, que atordoa |
| Diabo de Jersey | citado no Deadlock e lenda de Nova Jersey | cabeça de cavalo, asas de morcego, cascos, rabo em garfo | mergulho em quem está atrás, grito que corta a cura |
| Simon Pardoner | Deadlock: visconde vampiro de Nova York | a wiki não descreve; proposta: fraque, capa e bengala | rouba vida, vira bando de morcegos |
| O Adversário | Deadlock: predador vindo do portal das profundezas | a wiki não descreve; proposta: só olhos, dentes e tentáculos saindo da água | tentáculos por linha, onda de escuridão |
| A Lich | Deadlock: mentora da Graves, hoje só uma mão cortada | proposta: a mão enorme em volta de um corpo de ossos e véu | levanta mortos, maldição em um herói |

- **Quando aparece:** nas ondas 50, 100, 150 e na última (e na 200 e 250 dos locais de 300). A cada vez ele ganha um golpe. Na última vem com toda a força.
- **No meio do caminho:** os chefões de cada 6 a 12 ondas viram capitães: um tier III da família do local, maior e com um adereço. Usam os desenhos que já existem.
- **O Troubadour**, que já existe, vira visitante: aparece de surpresa em qualquer local.

### Inimigos

As 9 famílias de hoje vêm todas do Deadlock. Cada local mistura a dele com mais duas. As novas têm três tamanhos, para o grupo de dois menores e um maior continuar.

| Família | Pequeno | Médio | Grande |
| --- | --- | --- | --- |
| Troopers | cabeça de vela, bate de perto | cabeça de lâmpada, atira | médico com estandarte, cura os outros |
| Enxame de ratos | rato que corre e morde | rato de cartola que rouba almas | flautista que fica atrás e manda os ratos; quando cai, os dois ratos dele continuam |
| Gárgulas | estátua pequena que voa | de pedra até levar o primeiro golpe | de catedral, joga pedaços da fachada |
| Crias do Adversário | polvinho de um olho que cospe | mergulhador possuído, puxa um herói com a lanterna | polvo velho do porto com uma âncora, prende a linha da frente |
| Mortos da Lich | mão que sai do chão | esqueleto que levanta uma vez | coveiro com pá e lanterna |

### Regras

- **Força:** cada local é um trecho da curva infinita que já está equilibrada. A onda 1 do local seguinte é mais fraca que o fim do anterior, para a troca não ser um muro.
- **Ritmo:** o alvo antigo (local 5 em 40 h, local 10 em 400 h) não vale mais. O medido é outro: local 5 em cerca de 16 h e local 10 em cerca de 80 h de um jogador sem erros. Se fica assim ou mais lento é decisão do Victor.
- **Cenário:** muda a cada 100 ondas (hora do dia ou mais para dentro do lugar).
- **Itens:** cada local tem um conjunto com mais chance de cair, para existir motivo de voltar.
- **Fim do local:** o time segue direto para o próximo, sem parar a luta. Quem quiser juntar um conjunto marca "ficar aqui".
- **Ranking:** compara primeiro o local e depois a onda ("Local 4, onda 130").

### Como construir

1. Piloto: Times Square completo (cenário, Walker, Troopers e a regra de avançar). Só segue depois de aprovado no jogo.
2. Estação e Teatro.
3. Chinatown e Haunted Lot.
4. Avenida e Docas.
5. Cemitério e Central Park.

### Lendas que ficam de fora

- Wendigo: citado no Deadlock, mas é parte da crença de povos indígenas.
- Cropsey e Charlie Sem Rosto: ligadas a vítimas ou pessoas reais recentes.
- Cavaleiro Sem Cabeça: repetiria o Cooke.

## Etapa 3: recomeço da carta

- **Do nível 50 em diante** a carta pode recomeçar. Ela volta ao nível 1 e devolve a árvore. Itens, almas, cosméticos e locais ficam.
- No nível 50 (42 h) ganha 1 semente; no 100 (150 h), 5. Esperar rende mais, mas quem joga pouco também chega lá.
- Cada semente dá 1% de poder para todas as cartas da conta, para sempre. Teto de 50 sementes.
- Antes de recomeçar, a tela mostra o que se perde, o que fica e o que se ganha.
- Subiu na ordem: com o nível 100 em 150 h, muita gente chega nele antes do local 10.

## Etapa 4: perfil

Peças de Initiate a Ascendant. O único lendário do perfil é um fundo; armas e peças lendárias do jogo continuam.

| Tipo | Quantidade inicial | De onde vem |
| --- | --- | --- |
| Fundo | 12 e o lendário | runs, loja e um por local vencido |
| Efeito em volta da carta | 12 | runs e loja |
| Moldura da carta | 10 | runs e loja |
| Moldura da foto | 10 | runs e loja |
| Título ao lado do nome | 36 | conquistas, nunca à venda |

- **Fundo lendário:** Maelstrom, animado. Forjado com Estilhaços do Maelstrom, como as outras peças lendárias.
- **Efeito da carta:** fica em volta e atrás. Borda e aura continuam só das cartas especiais.
- **No perfil:** uma peça de cada tipo por vez. Efeito animado para quando a pessoa pede menos movimento.
- **Vitrine do jogo no perfil:** o time em pixel art, com os itens que veste, parado no cenário do local mais longe a que chegou. Do lado: local e onda recorde, maior nível e três conquistas escolhidas. Quem visita vê e pode abrir o jogo.
- **Dados:** o que está vestido no perfil fica no save, e o servidor só mostra o que a pessoa tem. Quem nunca jogou não vê vitrine vazia; o dono vê um convite.

## Etapa 5: chefão da semana

- Aberto para todos desde 2026-12-28 (antes, só com o local 10). São 99 ondas e o chefão na 100ª. Tentativas livres.
- Os chefões são os dois Patronos do Deadlock, um por semana: o Hidden King (sombra de chifres e olhos amarelos, presa a um homem de vime em chamas) e a Archmother (máscara rachada que lembra a Estátua da Liberdade, com cristal e fogo azul).
- A primeira vitória da semana dá 1 Estilhaço do Maelstrom. As outras dão só almas.
- **Cuidado:** uma peça lendária custa 3 estilhaços, e o caminho deveria levar de 150 a 200 h. Os estilhaços do desmanche precisam ficar mais raros, na mesma medida.

## Widget para o OBS

- Ajustes › Widget para o OBS cria o link `/widget/<chave>`, que vai numa fonte Navegador do OBS. A chave é secreta, só dá leitura, e "Trocar link" desliga a antiga.
- O jogo manda uma foto da luta (perto de 5 a 15 kB) no começo, no fim, quando o time muda e a cada minuto; só de quem criou o link. O widget continua a luta sozinho a partir dela, porque o mesmo sorteio dá sempre a mesma luta. Por isso ele não para com a aba do jogo escondida atrás de outro programa.
- Com a run andando, o widget pergunta por novidade a cada 15 s; parado, a cada 5 s. A run nova aparece em até 5 s.
- Código: `src/lib/idle/live.ts` (formato), `src/lib/idle/liveRun.ts` (os dois lados), `src/views/Widget.tsx` (página), `idleWidget` em `src/idle.ts` e a tabela `idle_widgets` (migration 0027).

## De fora

| Ideia | Motivo |
| --- | --- |
| Chefão derrubado por toda a comunidade | O chefão da semana ocupa o lugar dele |
| Bestiário com bônus | Mais um número para somar; rever depois dos locais |
| Dificuldades por local | Os dez locais já são a escada |
| Guildas e temporadas | Pedem muita gente jogando |
| Troca, mercado, pacote de cartas como prêmio, aura à venda | Já recusados |
| Outros lendários no perfil | Só o fundo, por enquanto |

## Ordem

1, 2, 3, 4 e 5. Os locais vêm antes do perfil porque os fundos, a vitrine e o ranking dependem deles.

## Decidido por ele

- O fundo é o único lendário do perfil, e só do perfil.
- Recomeço no 50 e no 100.
- Nível 100 entre 100 e 200 h de luta.
- O Maelstrom é o último local e o mais difícil.

## Fontes

- [Haunts](https://deadlock.wiki/Haunt), [Walker](https://deadlock.wiki/Walker), [Troopers](https://deadlock.wiki/Trooper), [criaturas mágicas](https://deadlock.wiki/Magical_creatures), [personagens menores](https://deadlock.wiki/Minor_characters), [The Deep](https://deadlock.wiki/The_Deep), [Maelstrom](https://deadlock.wiki/Maelstrom), [Hidden King](https://deadlock.wiki/Hidden_King) e [Archmother](https://deadlock.wiki/Archmother)
- [Jacaré dos esgotos](https://en.wikipedia.org/wiki/Sewer_alligator) e [Diabo de Jersey](https://en.wikipedia.org/wiki/Jersey_Devil)
