# Jogo idle: os 44 heróis em pixel

Guia de como cada herói é desenhado e animado no jogo idle. Os 44 já estão no jogo, em `src/lib/idle/heroes/`.

**De onde veio:** aparência, altura, armas e habilidades vêm da ficha de referência e da página de cada herói na [Deadlock Wiki](https://deadlock.wiki/Heroes), vistas uma a uma em 26/12/2026. As cores foram tiradas de olho. As poses e animações (parado, ataque, especial) são do nosso jogo, baseadas nas habilidades reais. O ritmo dos tiros (rajada, automática, tiro único, chumbos por disparo) segue os dados de arma da [deadlock-api](https://api.deadlock-api.com/v1/assets/heroes).

## Regras para todos

- **Tamanho:** 19 pixels por metro, então a diferença de altura do Deadlock aparece no palco. Alguém de 1,80 m tem 34 px; hoje todos os bonecos têm quase a mesma altura. A altura não conta chapéu, chifre, asa ou mochila.
- **Direção:** o time olha para a direita. A arma ou o objeto principal fica do lado do inimigo.
- **Silhueta primeiro:** o herói tem de ser reconhecido só pela sombra. Cada ficha diz o que **não pode faltar**; o resto sai se virar ruído.
- **Cores do herói:** pele, roupa e arma são as do Deadlock, não as da carta. A cor do time fica fora do boneco, em um anel no chão.
- **Equipamento:** não troca a roupa nem a arma do herói. O conjunto aparece como brilho na arma e um detalhe pequeno. Assim o Abrams continua sendo o Abrams com qualquer item.
- **Poses:** parado (4 quadros), andando (6), ataque básico (6 a 28, conforme o ritmo da arma), especial (8 a 12), levando dano (1) e caído (2).
- **Ataque básico:** curto e legível, porque repete o tempo todo. **Especial:** é o momento do herói, com luz e partículas.
- **O que o especial faz:** é do herói, não da função da carta; os números ficam em `src/lib/idle/specials.ts`. Os 44 estão na tabela de [equilíbrio](#equilíbrio-dos-especiais).
- **Suporte de verdade:** Kelvin, Dynamo, McGinnis, Nurse Harrow, Paige e Ivy curam; Celeste e Baba ferem os inimigos e curam um pouco; Viscous protege com escudo; Rem adormece e enfraquece os inimigos. Quem só cura espera alguém se ferir.
- **Controle:** Vyper petrifica, Haze adormece e Sinclair transforma em coelho. O inimigo muda de desenho e fica parado, ou pulando, de verdade.
- **Tamanho no palco:** todos têm mais ou menos a mesma altura, contada até o topo da cabeça, sem chapéu. Só Abrams, Mo & Krill, Rat King e Billy são um pouco mais altos, e só o Rem é mais baixo. A altura em metros de cada ficha é a do Deadlock, não a do palco.
- **Carta especial:** o herói entra com a skin dele: roupa em outras cores, brilho animado no corpo, um cenário próprio atrás e partículas do tema. No golpe especial o cenário cresce e o palco inteiro entra no clima. É uma por herói (`src/lib/idle/editions/`), a mesma para toda carta especial dele, e só muda o visual. Com duas ou mais especiais no time, na luta o cenário só aparece no golpe, um por vez, e no Esconderijo e no perfil eles se revezam. O cenário fica sempre atrás de todos os bonecos, e a cor escolhida no Armário do Editor continua valendo.
- **Movimento reduzido:** sem tremor de tela e com menos partículas.

## Cabeça e costas de cada um

Quando a carta veste um chapéu ou uma peça de costas, a do herói sai. O traço quer dizer que ele não tem nada próprio ali, então nada sai. O teste `test/idleGear.test.ts` confere os 44.

- **Sai:** o que ele carrega (`pack` no desenho), o chapéu e o que sobe da cabeça, como chifre e coque (`bare` e `cap`).
- **Fica:** corpo, cabelo, rabo, casaco (menos com camisa, veja abaixo), capacete que faz as vezes do rosto (Paradox, Viscous, Dynamo) e o que está no quadril ou no ombro.
- **Camisa do equipamento:** com ela, saem a capa, o manto, o casaco solto e a gola alta do herói (`cloak` e `packCape` no desenho), senão eles ficariam por cima dela: Calico, Dynamo, Drifter, Infernus, Lady Geist, Nurse Harrow, Rat King, Seven, Sinclair, Solomon, The Doorman, Wraith e Yamato.
- **Peça nova por cima:** ela é desenhada na frente de trança, rabo e manto, senão sumiria.
- **Equipamento da mochila:** aparece em todos. O chapéu do conjunto também tira o do herói; a arma vai presa nas costas no lugar do que ele já carrega, e some se a carta veste um cosmético de costas. Só a bota não tem onde entrar na Baba (sentada) e na Vindicta (flutua).
- **Mo & Krill:** o chapéu vai no Krill e a peça das costas, no Mo.
- **Cachecol:** o do Pocket e o da Holliday só saem quando a carta veste outro cachecol.
- **No ataque:** quem usa o objeto no golpe continua usando (o barril da Holliday, o guarda-chuva da Mina).

| Herói | Costas | Cabeça |
|---|---|---|
| Abrams | — | chifres |
| Apollo | — | chifres |
| Baba | — | lenço vermelho |
| Bebop | bolsa verde | antenas |
| Billy | — | chifres de bode |
| Calico | — | coque |
| Celeste | — | chifre de unicórnio |
| Deadman Danny | os dois foguetes | capuz de aviador |
| The Doorman | — | quepe |
| Drifter | — | boina |
| Dynamo | bolsa de papéis | — |
| Graves | mochila preta | os dois coques |
| Grey Talon | aljava, flechas e a coruja | — |
| Haze | — | — |
| Holliday | barril de pólvora | chapéu de caubói |
| Infernus | — | fedora |
| Ivy | asas | boina |
| Kelvin | pedra com runas | — |
| Lady Geist | — | enfeite de folhas |
| Lash | carretel de cabo | moicano |
| McGinnis | mochila-tambor | faixa vermelha |
| Mina | guarda-chuva | — |
| Mirage | — | coque |
| Mo & Krill | — | — |
| Nurse Harrow | capa de gola alta | touca |
| Paige | — | — |
| Paradox | ampulheta | — |
| Pocket | mala | — |
| Rat King | manto vermelho | coroa |
| Rem | — | gorro de dormir |
| Seven | – | chapéu de metal |
| Shiv | — | topete |
| Silver | — | — |
| Sinclair | — | cartola |
| Solomon | — | — |
| Venator | besta de madeira | — |
| Victor | — | — |
| Vindicta | — | — |
| Violet | — | boina |
| Viscous | — | — |
| Vyper | — | — |
| Warden | — | capacete |
| Wraith | paletó nos ombros | chapéu com faixa |
| Yamato | — | — |

## Índice

| | | | |
|---|---|---|---|
| 1 Abrams | 12 Graves | 23 Mirage | 34 Sinclair |
| 2 Apollo | 13 Grey Talon | 24 Mo & Krill | 35 Solomon |
| 3 Baba | 14 Haze | 25 Nurse Harrow | 36 Venator |
| 4 Bebop | 15 Holliday | 26 Paige | 37 Victor |
| 5 Billy | 16 Infernus | 27 Paradox | 38 Vindicta |
| 6 Calico | 17 Ivy | 28 Pocket | 39 Violet |
| 7 Celeste | 18 Kelvin | 29 Rat King | 40 Viscous |
| 8 Deadman Danny | 19 Lady Geist | 30 Rem | 41 Vyper |
| 9 The Doorman | 20 Lash | 31 Seven | 42 Warden |
| 10 Drifter | 21 McGinnis | 32 Shiv | 43 Wraith |
| 11 Dynamo | 22 Mina | 33 Silver | 44 Yamato |

---

## 1. Abrams
**2,16 m · 41 px · corpo a corpo**
- **Quem é:** detetive particular durão de Nova York, preso por corrente a um livro ocultista.
- **Corpo e rosto:** enorme, ombros muito largos, pele azul que fica lilás nas mãos. Dois tocos de chifre serrados na testa, cabelo escuro penteado para trás, costeletas e cavanhaque. Cauda roxa fina.
- **Roupa:** sobretudo azul-royal comprido, gola levantada e cinto; camisa branca, gravata roxa, suspensórios, coldre de couro marrom no peito, calça cinza-escura e sapato marrom.
- **Arma e objetos:** revólver-escopeta prateado gigante com cabo de madeira. Livro de couro marrom com cantos de metal, acorrentado ao pulso.
- **Cores:** azul-royal, azul da pele, branco, marrom-couro, prata.
- **Não pode faltar:** pele azul, chifrinhos, sobretudo com gola alta e o livro pendurado na corrente.
- **Parado:** respira pesado, o livro balança na corrente e às vezes se abre sozinho.
- **Ataque básico:** escopeta de tambor: um disparo de 9 chumbos em leque, com clarão largo e coice.
- **Especial (Seismic Impact):** o livro escapa do controle, acende e sobe; ele agarra a capa e é levado junto pelo ar. Na queda, o livro bate primeiro e racha o chão, aceso em laranja.
- **Luz e partículas:** poeira e pedras no impacto; fios de energia dos inimigos para o livro quando ele se cura (Siphon Life).

## 2. Apollo
**1,86 m · 35 px · corpo a corpo, ágil**
- **Quem é:** herdeiro arrogante de Ixia, esgrimista de colégio de elite.
- **Corpo e rosto:** esguio, postura reta, pele vermelha, chifres pequenos curvos e escuros. Cabelo loiro-platinado curto com laterais raspadas escuras. Cauda longa preta com faixas bege e ponta de flecha.
- **Roupa:** blazer vermelho de colégio com lapela cinza, brasões e botões dourados; camisa branca; calça de esgrima branca acolchoada com faixa vermelha e o número 1; meias cinza, tênis branco e vermelho, uma luva branca.
- **Arma e objetos:** florete ornamentado, guarda escura em espiral e pomo vermelho. No jogo ele nunca usa a máscara de esgrima.
- **Cores:** vermelho, branco, platinado, preto, dourado.
- **Não pode faltar:** florete fino, blazer vermelho com calça branca e a cauda listrada.
- **Parado:** guarda de esgrima, mão livre nas costas, a cauda balança e ele gira o pulso com desdém.
- **Ataque básico:** duas estocadas por vez; cada uma solta uma ponta de luz vermelha em linha reta.
- **Especial (Itani Lo Sahn):** põe a máscara, a cena escurece por um instante e ele atravessa toda a fila de inimigos em um corte. Os cortes só aparecem depois que ele para.
- **Luz e partículas:** risco vermelho e branco longo; círculo mágico no chão quando recua (Disengaging Sigil).

## 3. Baba
**1,93 m no banco · 37 px, 55 px com as pernas esticadas · média distância**
- **Quem é:** a velha ranzinza dos pombos do Central Park, uma bruxa que nunca sai do banco.
- **Corpo e rosto:** idosa baixinha e gordinha, com ombros, barriga e pernas curtas penduradas no banco; nunca uma bola. Bochechas cheias, óculos redondos, pele pálida, olhos pretos com o branco amarelado, cabelo branco.
- **Roupa:** lenço vermelho na cabeça, xale roxo com gola felpuda cinza, saia marrom esfarrapada com raízes e fios. Botões dourados no xale.
- **Arma e objetos:** sentada em um banco verde de praça cujos pés de ferro são pernas de ave com garras. Bule, xícara, bengala, novelos e pombos. Arma curta de tiro rápido.
- **Cores:** verde do banco, vermelho do lenço, roxo, cinza dos pombos.
- **Não pode faltar:** a barriga cheia, o banco andando com pernas de galinha e o lenço vermelho.
- **Parado:** o banco cisca o chão, ela toma chá e um pombo fica sempre no encosto, também na corrida e no especial.
- **Ataque básico:** arremessa o chá da xícara: três jatos âmbar em leque, duas vezes, com o pires na outra mão.
- **Especial (Granny Long Legs):** as pernas do banco esticam até o alto da tela e ela pisa e chuta os inimigos lá de cima. O time se cura um pouco.
- **Luz e partículas:** penas cinza, pombos-espírito roxos, vapor do bule e fios de lã roxa.

## 4. Bebop
**1,98 m · 38 px · média distância**
- **Quem é:** robô de sucata educado e fã de jazz, montado em um ferro-velho.
- **Corpo e rosto:** muito desequilibrado: placa vermelha gigantesca no ombro da bola e ombreira amarela no lado da arma. Cabeça redonda pequena de cúpula laranja, olhos verde-água acesos e queixo amarelo.
- **Roupa:** lataria laranja-avermelhada gasta, ombreira direita amarela, cabos pretos à mostra, bermuda cáqui larga com franjas, bolsa verde nas costas, joelhos descombinados.
- **Arma e objetos:** o braço grande é uma bola de demolição com espinhos marcada com "2"; o outro abre em três pontas de luz azul.
- **Cores:** laranja-ferrugem, amarelo, preto, cáqui, azul do raio.
- **Não pode faltar:** a bola de demolição enorme e os olhos verdes.
- **Parado:** balança a cabeça no ritmo de jazz e solta vapor pelo ombro.
- **Ataque básico:** o braço abre em garfo e mantém um feixe âmbar contínuo no inimigo, que tremula na ponta.
- **Especial (Hyper Beam):** sobe com jatos roxos nos pés, carrega lá no alto e varre o chão com um feixe roxo que atravessa o palco.
- **Luz e partículas:** faíscas laranja, brilho azul no chão, gancho vermelho e preto que puxa o inimigo da fileira de trás (Grapple Arm).

## 5. Billy
**1,99 m · 38 px · corpo a corpo**
- **Quem é:** punk barulhento de corpo humano e cabeça de bode, que resolve tudo com a cabeça.
- **Corpo e rosto:** só a cabeça é de bode; mãos, braços e pernas são de gente, com pele clara. Pelo preto e marrom, barba e pescoço brancos, chifres longos curvados para trás, argolas nas orelhas e crina espetada.
- **Roupa:** jaqueta preta com espinhos e remendos, mangas dobradas, camiseta amarela rasgada, calça listrada justa e rasgada, suspensórios laranja caídos, pulseiras de espinho, botas marrons.
- **Arma e objetos:** submetralhadora pichada de vermelho, taco de madeira com ponta de metal e espinhos, garrafa verde e um bodinho de pelúcia no cinto.
- **Cores:** preto, amarelo, marrom, vermelho e um ponto de magenta no remendo.
- **Não pode faltar:** chifres grandes, crina espetada e camiseta amarela sob a jaqueta preta.
- **Parado:** bate a bota no chão no ritmo e balança a cabeça.
- **Ataque básico:** arma automática com distorção de guitarra: 8 balas seguidas que se espalham, com cápsulas.
- **Especial (Chain Gang):** joga correntes em vários inimigos, puxa todos juntos e termina com uma cabeçada (Rising Ram).
- **Luz e partículas:** elos de corrente, faíscas do taco e respingo verde da garrafa.

## 6. Calico
**1,71 m · 32 px · corpo a corpo, furtiva**
- **Quem é:** ex-assassina de aluguel que divide a alma com a gata Ava.
- **Corpo e rosto:** mulher negra, magra, cabelo preto em coque alto e redondo com anel dourado, óculos redondos que brilham em branco, brincos dourados.
- **Roupa:** casaco roxo de ombros pontudos e cauda comprida com forro vermelho, gola branca alta com broche de caveira, faixa violeta, calça azul-marinho larga presa no tornozelo, salto roxo.
- **Arma e objetos:** uma mão lilás e um braço mecânico escuro, arma curta de tiro espalhado. **Ava**, gata sphynx lilás de olhos amarelos e patas escuras.
- **Cores:** roxo, violeta, vermelho do forro, dourado, branco dos óculos.
- **Não pode faltar:** coque redondo, óculos brancos acesos e a gata ao lado.
- **Parado:** ajeita os óculos; Ava anda entre os pés dela e senta.
- **Ataque básico:** três disparos de 9 agulhas roxas em leque.
- **Especial (Leaping Slash + Ava):** vira a gata, corre por baixo dos inimigos, volta à forma humana atrás deles e gira cortando.
- **Luz e partículas:** fumaça roxa espinhosa das bombas e silhueta preta que se desfaz ao sumir.

## 7. Celeste
**1,64 m · 31 px mais o chifre · longa distância**
- **Quem é:** unicórnio de verdade, escondida como artista de circo em Coney Island.
- **Corpo e rosto:** esguia, pele clara com tatuagens circenses, chifre fino e comprido na testa. Cabelo azul e roxo em rabo lateral enorme e cacheado, preso com laço.
- **Roupa:** jaqueta preta curta caída nos ombros, corpete azul e rosa listrado, saia curta de babados rosa e brancos, meias rendadas escuras e botas pretas de salto.
- **Arma e objetos:** bastão de malabares aceso nas pontas e adagas de luz em forma de estrela, azul-gelo com centro roxo.
- **Cores:** azul-violeta, rosa, preto, azul-gelo.
- **Não pode faltar:** o chifre, o rabo de cabelo gigante e a saia rosa.
- **Parado:** na ponta dos pés, gira o bastão, e o cabelo ondula devagar.
- **Ataque básico:** rodopia o bastão e lança uma bola de luz em arco, que quica uma vez no chão até o inimigo.
- **Especial (Radiant Daggers):** flutua de braços abertos e uma chuva de adagas de luz crava no chão entre os inimigos. O time se cura um pouco.
- **Luz e partículas:** estrelas de 4 pontas, reflexos de prisma e um escudo que estoura em cacos coloridos (Dazzling Trick).

## 8. Deadman Danny
**1,88 m · 36 px · longa distância, voa**
- **Quem é:** piloto de testes e garoto-propaganda da Fairfax que já morreu muitas vezes, com o jato fundido ao corpo.
- **Corpo e rosto:** caveira com bigode fino enrolado, capuz de aviador e óculos; mãos e canelas de osso aparecendo nos rasgos.
- **Roupa:** macacão amarelo rasgado com alvo de teste de colisão no joelho, jaqueta de aviador preta com gola felpuda marrom, luva laranja, botas marrons.
- **Arma e objetos:** mochila com dois foguetes maiores que a cabeça e asas curtas de metal; lança-foguetes ligado a ela por mangueira.
- **Cores:** amarelo, preto, marrom-metal, laranja, osso.
- **Não pode faltar:** os dois foguetes nas costas, a caveira de bigode e o macacão amarelo.
- **Parado:** pose de vendedor, polegar para cima; o motor falha, tosse fumaça e ele bate nele.
- **Ataque básico:** três foguetinhos, um por vez, com fumaça e explosão pequena.
- **Especial (Close The Deal):** acende o jato, agarra um inimigo, some pelo alto da tela e volta caindo de cabeça com ele em uma explosão.
- **Luz e partículas:** fogo amarelo e laranja, fumaça, óleo e o ponteiro do manômetro no vermelho.

## 9. The Doorman
**1,90 m · 36 px · média distância**
- **Quem é:** porteiro impecável do hotel Baroness, um deus em início de carreira.
- **Corpo e rosto:** alto, magro, ombros muito retos, rosto comprido e pálido, cabelo ruivo curto.
- **Roupa:** quepe preto redondo com faixa dourada, jaqueta vinho curta com botões e galões dourados, ombros pontudos, luvas brancas, calça preta com listra dourada e sapato preto brilhante.
- **Arma e objetos:** arma presa a uma argola de chaves, sino de recepção dourado, porta dupla escura com dourado, carrinho de malas.
- **Cores:** vinho, dourado, preto, branco.
- **Não pode faltar:** quepe, uniforme vinho com botões dourados e luvas brancas.
- **Parado:** imóvel, mãos juntas; faz uma reverência curta e as chaves balançam.
- **Ataque básico:** garrucha dourada sempre na mão, sem guardar entre um tiro e outro: dois tiros pesados por vez, sem pressa, que atravessam o alvo.
- **Especial (Luggage Cart):** toca a sineta, surge o carrinho de bagagem dourado cheio de malas, ele empurra e o carrinho atropela todos os inimigos.
- **Luz e partículas:** anéis de som do sino (Call Bell), luz quente pela fresta e malas voando do carrinho.

## 10. Drifter
**2,06 m · 39 px curvado · corpo a corpo**
- **Quem é:** vampiro ancestral e selvagem, andarilho que despreza luxo e assobia canção de ninar.
- **Corpo e rosto:** grande e curvado, pele branca, cabelo preto desgrenhado caindo no rosto, orelhas pontudas e braços longos que vão ficando vermelhos até as garras.
- **Roupa:** boina verde-oliva, casaco marrom surrado com gola e forro vermelhos pontudos, camiseta branca suja de sangue, uma luva sem dedos, calça oliva rasgada e botas velhas.
- **Arma e objetos:** as próprias mãos.
- **Cores:** marrom, oliva, vermelho-sangue, branco da pele.
- **Não pode faltar:** as mãos vermelhas com garras, a gola vermelha e a boina.
- **Parado:** cheira o ar, os dedos se mexem e saem notas pequenas do assobio.
- **Andando:** corre de quatro, como um bicho.
- **Ataque básico:** duas garradas à distância: três riscos vermelhos em diagonal, uma para cada lado, formando um X.
- **Especial (Eternal Night):** o palco escurece, só ficam os olhos dele, e ele surge atrás de cada inimigo com uma patada.
- **Luz e partículas:** gotas e névoa vermelha; marca de sangue sobre o alvo (Stalker's Mark).

## 11. Dynamo
**1,84 m · 35 px, muito largo · média distância, cura**
- **Quem é:** professor simpático cujo corpo virou uma pequena estrela moribunda dentro de um traje de metal.
- **Corpo e rosto:** redondo como uma bola, cabeça pequena em forma de cápsula preta com dois pontinhos de luz como olhos. Corpo de metal azul com círculos no peito e mãos soltas do braço.
- **Roupa:** paletó de tweed marrom-alaranjado com cotoveleiras, gravata-borboleta verde, calça mostarda bufante, sapatinhos marrons, bolsa de couro cheia de papéis.
- **Arma e objetos:** pistola azul com tubo amarelo de vidro.
- **Cores:** azul-metal, marrom-tweed, mostarda, laranja do brilho interno.
- **Não pode faltar:** barriga redonda azul, cabeça preta com olhos de luz e paletó de professor.
- **Parado:** balança como joão-bobo, ajeita a gravata, e uma folha cai da bolsa.
- **Ataque básico:** três pulsos pesados de energia azul, com coice que empurra a barriga para trás.
- **Especial (Rejuvenating Aurora):** abre os braços, flutua e uma cortina de aurora verde-clara cresce em volta dele até alcançar o time, que é curado.
- **Luz e partículas:** anel laranja em volta do preto, poeira de estrelas e aura verde de cura nos aliados.

## 12. Graves
**1,66 m · 32 px · média distância, invoca**
- **Quem é:** jovem gótica, filha de advogados, que aprendeu necromancia com a mão de um lich.
- **Corpo e rosto:** pequena, pele muito branca, cabelo branco com dois coques, maquiagem preta e vermelha.
- **Roupa:** jaqueta vermelho-escura com espinhos, bottons e pulseira de tachas; camiseta preta com estampa, saia preta em camadas, meia rasgada, coturno e mochila preta.
- **Arma e objetos:** a mão decepada do lich, seca e escura. Potes de vidro com gosma verde-limão, lápide "R.I.P.".
- **Cores:** preto, vermelho-escuro, branco, verde-limão dos mortos.
- **Não pode faltar:** dois coques brancos, saia preta e a mão do lich brilhando verde.
- **Parado:** conversa com a mão, que mexe os dedos em resposta.
- **Ataque básico:** aponta a mão do lich e mantém um feixe verde ondulado puxando a alma do inimigo.
- **Especial (Ghoul):** ergue a mão do lich e um zumbi sai do chão, anda até o inimigo de braços esticados e, no choque, explode em verde.
- **Luz e partículas:** verde-limão forte, terra subindo e caveirinhas voadoras quando joga o pote.

## 13. Grey Talon
**1,55 m · 29 px, baixo e largo · longa distância**
- **Quem é:** caçador de monstros veterano, fundador da Baxter Society, que voltou da aposentadoria para vingar a família.
- **Corpo e rosto:** idoso forte e atarracado, pele morena, rosto marcado, cabelo branco comprido com trança e mechas na frente.
- **Roupa:** túnica laranja e branca cruzada, um ombro à mostra, braçadeira azul-petróleo, avental de couro marrom, calça verde-escura larga presa na canela, bolsinhas no cinto.
- **Arma e objetos:** arco branco grande, quase da altura dele, com mecanismo verde; aljava retangular preta e verde nas costas. Armadilha redonda com penas, como um filtro dos sonhos. **Rohan**, coruja-espírito verde.
- **Cores:** laranja, branco, verde-esmeralda, marrom.
- **Não pode faltar:** cabelo branco, arco enorme e a aljava verde.
- **Parado:** firme, dedo na corda; a coruja pousa no ombro e vira a cabeça.
- **Ataque básico:** puxa a flecha das costas, estica a corda até o rosto (1 quadro parado, mirando) e solta. A corda vibra e a flecha fica cravada um instante.
- **Especial (Rain of Arrows):** salta alto, plana no ar e dispara várias flechas de uma vez para baixo. No fim solta a coruja, que mergulha e explode (Guided Owl).
- **Luz e partículas:** rastro verde fino nas flechas, vento sob os pés no salto e penas verdes na explosão.

## 14. Haze
**1,73 m · 33 px · curta distância, furtiva**
- **Quem é:** agente secreta da OSIC que invade sonhos e põe alvos para dormir.
- **Corpo e rosto:** atlética, rosto escuro como sombra com olhos dourados acesos e um X dourado na testa. O cabelo preto em topete se desfaz em fumaça e lascas para trás.
- **Roupa:** camisa laranja-queimado de manga dobrada com distintivo e lenço preto, colete preto com facas presas, luvas longas pretas, calça preta bufante com listra laranja e botas de salto.
- **Arma e objetos:** duas submetralhadoras com silenciador e adaga clara.
- **Cores:** preto, laranja-queimado, dourado dos olhos.
- **Não pode faltar:** olhos dourados no rosto preto, cabelo de fumaça e as duas armas.
- **Parado:** quase não se mexe; só o cabelo solta fumaça e os olhos piscam.
- **Ataque básico:** alterna as duas submetralhadoras com silenciador: 8 balas, uma de cada lado, com clarão pequeno.
- **Especial (Sleep Dagger):** guarda as armas e arremessa uma adaga: o inimigo dorme 1,5 segundo, azulado, inclinado e soltando letras Z.
- **Luz e partículas:** nuvem de fumaça ao sumir, "z" pequeno no alvo que dormiu com a adaga.

## 15. Holliday
**1,68 m · 32 px · longa distância**
- **Quem é:** ex-xerife do interior, neta de Doc Holliday, caçando O Troubadour (que é um dos nossos chefões).
- **Corpo e rosto:** pele clara, cabelo castanho curto e bagunçado sob o chapéu.
- **Roupa:** chapéu de caubói verde-acinzentado com faixa laranja, lenço xadrez laranja comprido, jaqueta vermelho-tijolo com estrela de xerife e gola clara, camisa azul-petróleo, calça bege, botas marrons com franjas.
- **Arma e objetos:** pistola escura e compacta, do tamanho da mão e nunca com cara de arma longa; barril de pólvora nas costas, laço de luz e trampolim vermelho.
- **Cores:** tijolo, laranja, bege, marrom, amarelo do laço.
- **Não pode faltar:** chapéu, lenço laranja voando e o barril nas costas.
- **Parado:** gira o revólver no dedo e guarda; o lenço balança ao vento.
- **Ataque básico:** dois tiros certeiros de pistola, com coice alto; sopra a fumaça do cano.
- **Especial (Spirit Lasso + Powder Keg):** laça o inimigo de trás, puxa para junto dos outros, rola o barril e atira nele.
- **Luz e partículas:** laço amarelo-claro, pavio aceso, explosão laranja. Contra O Troubadour ela pode ter uma pose própria.

## 16. Infernus
**1,85 m · 35 px · média distância**
- **Quem é:** bartender de Ixia, tranquilo hoje, que passou a juventude botando fogo em tudo.
- **Corpo e rosto:** atlético, pele azul-noite quase preta, olhos em brasa. Atrás da cabeça, no lugar do cabelo, sai fogo.
- **Roupa:** chapéu fedora vermelho com faixa preta, camisa vermelha de manga dobrada, colete cinza-roxo, suspensórios, pano branco de bar no ombro, garrafas e coqueteleiras no cinto, calça escura e sapato social.
- **Arma e objetos:** a própria mão, em forma de arma.
- **Cores:** vermelho, azul-noite, laranja do fogo, branco do pano.
- **Não pode faltar:** chapéu vermelho com fogo saindo atrás e a pele azul-escura.
- **Parado:** seca um copo com o pano, o fogo da cabeça tremula.
- **Ataque básico:** aponta o dedo como revólver e solta 7 chamas em sequência; a ponta do dedo fica acesa.
- **Especial (Flame Dash + Concussive Combustion):** corre deixando o chão em chamas, para no meio dos inimigos, incha de luz e explode.
- **Luz e partículas:** chamas que ficam no chão, inimigos queimando com brasas subindo (Afterburn).

## 17. Ivy
**1,66 m · 32 px, asas até 35 px · média distância, apoio**
- **Quem é:** gárgula que ganhou vida para proteger uma menina e virou parte da família dela.
- **Corpo e rosto:** pele cor de pedra clara, orelhas enormes pontudas, focinho curto, olhos amarelos, cabelo preto comprido e de lado. Asas de morcego cor de creme e cauda longa com ponta de espinhos.
- **Roupa:** boina vinho, suspensórios e calça vinho bufante; pulsos e tornozelos cobertos de hera e espinhos; pés de garra.
- **Arma e objetos:** fuzil de madeira enrolado em trepadeira.
- **Cores:** creme-pedra, vinho, verde-folha, preto.
- **Não pode faltar:** asas abertas, orelhas grandes e boina vinho.
- **Parado:** agachada como estátua, sacode as asas e soltam folhas.
- **Ataque básico:** automática muito rápida: 10 balas verde-claras com pouco clarão.
- **Especial (Kudzu Connection):** ajoelha, encosta a mão no chão e cipós de luz correm até cada aliado: curam um pouco e aceleram os ataques do time por 4 segundos.
- **Luz e partículas:** espinhos verdes e vermelhos brotando do chão e um cipó de luz ligando ela a um aliado (Kudzu Connection).

## 18. Kelvin
**1,80 m · 34 px, muito largo · média distância, apoio**
- **Quem é:** cientista explorador que morreu congelado no Ártico e continua otimista.
- **Corpo e rosto:** corpulento, barba e cabelo ruivos volumosos, pele azulada de frio.
- **Roupa:** casaco azul grosso, pele de animal branca e cinza jogada em um ombro, calça azul, botas felpudas com grampos de gelo, bolsas de couro e frascos no cinto.
- **Arma e objetos:** nas costas, um artefato: a pedra azul-escura de runas acesas em ciano que ele agarrava quando morreu congelado. É um bloco quase reto atravessado nos ombros, de pontas cortadas, com um gancho descendo; não é bicho nem asa. Canhão curto de gelo azul e branco e granadas de vidro.
- **Cores:** azul-claro, ruivo, branco da pele, ciano aceso.
- **Não pode faltar:** barba ruiva, pele branca no ombro e a pedra azul de runas acesas nas costas.
- **Parado:** solta fumaça de frio pela boca, bate as mãos e as runas da pedra pulsam.
- **Ataque básico:** três bolas de gelo que estouram em cristais.
- **Especial (Frost Grenade):** joga uma granada de gelo no meio do time: cristais brotam do chão e a névoa fria cura todos. É a maior cura do jogo.
- **Luz e partículas:** neve, cristais, rastro de gelo sob os pés ao andar (Ice Path) e raio branco-azulado (Arctic Beam).

## 19. Lady Geist
**1,85 m · 35 px · média distância, rouba vida**
- **Quem é:** dama da alta sociedade que fez um pacto com um espírito para voltar a ser jovem.
- **Corpo e rosto:** elegante e curvilínea, pele clara, cabelo branco volumoso penteado de lado, enfeite de folhas verdes, colar de esmeralda.
- **Roupa:** vestido longo verde-esmeralda com fenda, estola enorme de pele marrom nos ombros, meia escura, salto preto e bolsinha.
- **Arma e objetos:** revólver curto de aço escuro, de tambor com 6 tiros e cabo branco. O braço direito é o espírito Oathkeeper: verde-neon, com garras.
- **Cores:** esmeralda, marrom da pele, branco, verde-neon.
- **Não pode faltar:** estola gigante, cabelo branco e o braço verde aceso.
- **Parado:** mão na cintura, o braço verde se mexe por conta própria e ela dá um tapa nele.
- **Ataque básico:** dois tiros pesados com o braço esticado e o rosto virado, sem interesse.
- **Especial (Essence Bomb):** junta a essência na mão do espírito e arremessa uma granada verde, que cai no pé do inimigo, pulsa e estoura em todos.
- **Luz e partículas:** verde-neon, bombas pretas com espinhos e estilhaços vermelhos de sangue.

## 20. Lash
**1,92 m · 36 px · média distância, salta**
- **Quem é:** estivador do porto e campeão de luta, com um ego do tamanho de um dirigível.
- **Corpo e rosto:** musculoso em V, pele clara, moicano preto curto, bigode grosso, brinco dourado e tatuagem de âncora no ombro.
- **Roupa:** regata azul, suspensórios, cinto largo com carretel de cabo nas costas, calça preta rasgada no joelho, perneiras e botas, ataduras em uma mão e manopla na outra, pano vermelho pendurado.
- **Arma e objetos:** manopla com tiro em rajada e cabos de aço usados como chicote e gancho.
- **Cores:** azul-vivo, preto, marrom-couro, dourado do cabo.
- **Não pode faltar:** bigode, regata azul e os cabos saindo da mão.
- **Parado:** mostra os músculos, beija o próprio braço e estala o pescoço.
- **Ataque básico:** a manopla dispara duas rajadas de 3 tiros.
- **Especial (Death Slam):** sobe com o gancho, prende um cabo em cada inimigo, levanta todos e bate com eles no chão.
- **Luz e partículas:** linhas douradas esticadas, poeira em onda e marca de pisão (Ground Strike).

## 21. McGinnis
**1,70 m · 32 px, larga · média distância, torres**
- **Quem é:** inventora-chefe de armas da Fairfax, mais de oficina do que de laboratório.
- **Corpo e rosto:** forte, pele clara, cabelo escuro curto e espetado preso por faixa vermelha.
- **Roupa:** camisa azul de manga dobrada, macacão jeans largo com barra virada, avental de couro amarelo, luvas grandes amarelas, botas.
- **Arma e objetos:** metralhadora giratória com alça de madeira, mochila-tambor amarela com mangueira verde. Torreta amarela de quatro patas e cilindro verde de cura.
- **Cores:** jeans, azul, amarelo-mostarda, verde espectral, vermelho.
- **Não pode faltar:** faixa vermelha, luvas amarelas e a metralhadora enorme.
- **Parado:** aperta um parafuso da arma e limpa a testa.
- **Ataque básico:** os canos giram e aceleram: a rajada começa devagar e termina contínua, com cápsulas voando.
- **Especial (Medicinal Specter):** finca no chão uma garrafa de vidro com rolha, cheia de remédio verde; o vapor sai do gargalo até cada aliado e cura o time.
- **Luz e partículas:** verde fantasma nos foguetes e na parede (Spectral Wall), fumaça e faíscas de solda.

## 22. Mina
**1,78 m · 34 px · média distância, ágil**
- **Quem é:** herdeira ambiciosa transformada em vampira depois que o noivo foi morto.
- **Corpo e rosto:** esguia, pele muito clara, cabelo chanel com franja que vai do preto ao vermelho nas pontas.
- **Roupa:** casaco azul-marinho acinturado de ombros bufantes, saia preta em pontas de asa de morcego com forro vermelho, luvas vermelhas, bolsa vermelha, meias pretas acima do joelho e botas de salto.
- **Arma e objetos:** guarda-chuva preto de forro vermelho em forma de asa e pistola prateada pequena com cabo vermelho.
- **Cores:** azul-marinho, preto, vermelho-vivo.
- **Não pode faltar:** guarda-chuva de morcego, cabelo chanel e saia em pontas.
- **Parado:** gira o guarda-chuva no ombro e olha as unhas.
- **Ataque básico:** três tiros rápidos com o guarda-chuva apoiado no ombro; de perto, corta com ele fechado (Rake).
- **Especial (Nox Nostra):** ergue o guarda-chuva, ele abre e a leva para o alto como um paraquedas ao contrário, na frente da lua vermelha; de lá os morcegos descem sobre os inimigos.
- **Luz e partículas:** morcegos vermelhos, mordida em dois pontos no alvo e ela mesma virando morcegos para desviar.

## 23. Mirage
**1,83 m · 35 px · média distância**
- **Quem é:** guarda-costas a serviço da embaixadora dos djinns, carregada em um vaso.
- **Corpo e rosto:** porte militar, pele morena clara, barba preta bem-feita, cabelo preto preso em coque pequeno.
- **Roupa:** casaca militar preta de cauda longa com debrum dourado, faixa vermelha atravessada, medalha, cinto dourado, calça branca justa em cima e botas marrons.
- **Arma e objetos:** pistola antiga de cano longo, espada curva na cintura, lamparina-vaso com pedra vermelha.
- **Cores:** preto, dourado, vermelho, branco, magenta dos escaravelhos.
- **Não pode faltar:** faixa vermelha, casaca de cauda longa e barba.
- **Parado:** posição de sentido, mão na lamparina, que acende de leve; areia passa pelos pés.
- **Ataque básico:** dois tiros de pistola antiga, com fumaça de pólvora.
- **Especial (Dust Devil):** gira, vira um tornado de areia, atravessa a fila levantando todos e se refaz do outro lado, enquanto as marcas explodem.
- **Luz e partículas:** areia marrom e dourada, escaravelhos magenta que grudam no inimigo (Fire Scarabs).

## 24. Mo & Krill
**Mo 1,70 m · 32 px, larguíssimo; Krill 0,94 m · 18 px · corpo a corpo, dupla**
- **Quem são:** contrabandistas dos túneis: Mo é uma toupeira gigante, Krill é o pequeno que fala pelos dois.
- **Corpo e rosto:** Mo tem pelo branco manchado de cinza, focinho rosa, braços até o chão e garras enormes. Krill é miúdo, pele acinzentada e cabelo escuro preso no alto.
- **Roupa:** Mo usa capacete de couro sobre os olhos, regata creme suja, corrente grossa no pescoço, luvas de couro e calça roxa com jaqueta amarrada na cintura. Krill usa roupa roxa com cinto de ferramentas.
- **Arma e objetos:** Krill leva uma arma comprida de tiro rápido; Mo usa as garras e carrega uma pá.
- **Cores:** branco sujo, roxo, marrom-couro, rosa do focinho.
- **Não pode faltar:** o tamanho de um contra o outro, o focinho rosa e as garras.
- **Parado:** Mo coça a barriga; Krill, em cima do ombro dele, vigia com a arma.
- **Ataque básico:** Krill dispara de cima do ombro: 4 tiros de 4 chumbos cada. De perto, Mo dá uma patada.
- **Especial (Burrow + Combo):** Mo cava e some, só um monte de terra anda até o inimigo; os dois saltam de baixo, Mo segura e Krill bate.
- **Luz e partículas:** terra e pedras, areia em leque (Sand Blast), círculo de energia em volta quando se cura (Scorn).

## 25. Nurse Harrow
**1,87 m · 36 px · longa distância, apoio**
- **Quem é:** enfermeira severa da ala de possessões, que guarda a dor dos pacientes em uma maleta.
- **Corpo e rosto:** alta e rígida, pele pálida, olhos com maquiagem preta que racha o rosto, cabelo ruivo-escuro armado com mecha branca.
- **Roupa:** touca de enfermeira, uniforme branco-acinzentado longo com babado, capa branca de gola altíssima e pontuda com forro verde-água, faixa vermelha no braço, botas marrons de salto.
- **Arma e objetos:** seringa-arma com líquido amarelo (verde para curar), maleta preta com símbolo dourado, frascos verde-água, jarros de sanguessugas.
- **Cores:** branco, verde-água, ruivo e amarelo; o soro fica verde quando ela cura.
- **Não pode faltar:** gola gigante pontuda, touca e a seringa.
- **Parado:** dá petelecos na seringa e uma gota cai; a maleta se mexe sozinha.
- **Ataque básico:** dois disparos de agulha em linha reta, com rastro âmbar.
- **Especial (Healing Needles):** o soro da seringa troca de amarelo para verde e ela atira três rodadas de dardos nos aliados, em arco; depois volta ao amarelo e à luta.
- **Luz e partículas:** vapor verde-água nos aliados (Wretched Vapors), sanguessugas voltando para ela com vida.

## 26. Paige
**1,54 m · 29 px · longa distância, apoio**
- **Quem é:** filha de um livreiro que tira personagens de dentro dos livros e procura o irmão desaparecido.
- **Corpo e rosto:** baixinha, pele clara, cabelo laranja preso em rabo com laço vermelho e franja, óculos.
- **Roupa:** suéter verde-limão de gola alta e mangas bufantes, jardineira-saia xadrez verde-escura, meias verdes acima do joelho, sapato marrom.
- **Arma e objetos:** pilha de livros flutuando aberta ao lado, livro vermelho com espada na capa e marcadores verdes.
- **Cores:** verde-limão, verde-escuro, laranja, vermelho do livro.
- **Não pode faltar:** cabelo laranja, tudo verde e o livro aberto flutuando.
- **Parado:** lê, vira a página, empurra os óculos e se assusta quando a luta volta.
- **Ataque básico:** passa a mão no livro e lança um orbe verde de magia com fagulhas girando em volta.
- **Especial (Rallying Charge):** sobe em uma pilha de livros, ergue um deles e uma cavalaria fantasma cruza o palco inteiro, curando o time e atropelando os inimigos.
- **Luz e partículas:** letras e folhas soltas, dragão de papel e fogo (Bookwyrm), escudo com brasão (Plot Armor).

## 27. Paradox
**1,83 m · 35 px · média distância, tempo**
- **Quem é:** integrante mascarada de uma guilda de ladrões que rouba o impossível manipulando o tempo.
- **Corpo e rosto:** no lugar da cabeça, um capacete redondo preto de borda vinho com uma ampulheta rosa acesa.
- **Roupa:** sobretudo caramelo comprido com forro vinho e gola alta, camisa branca, lenço vinho, rosa azul na lapela, short cinza com ligas, meias pretas altas, luvas pretas.
- **Arma e objetos:** ampulheta enorme de latão com areia azul nas costas, tubos azuis nos braços, carabina de latão.
- **Cores:** caramelo, preto, rosa-choque, azul-claro, latão.
- **Não pode faltar:** cabeça preta com ampulheta rosa, sobretudo e a ampulheta nas costas.
- **Parado:** congela um quadro e "pula" para a pose seguinte, como vídeo travado; a areia sobe em vez de descer.
- **Ataque básico:** rajada de 5 tiros muito rápida e uma pausa. Não é automática.
- **Especial (Kinetic Carbine + Paradoxical Swap):** ergue a parede do tempo, tudo além dela fica parado e sem cor, atira carregado e troca de lugar com o inimigo.
- **Luz e partículas:** anéis de relógio, areia azul, rastros repetidos dela mesma.

## 28. Pocket
**1,73 m · 33 px · curta distância**
- **Quem é:** Arin Fairfax, que herdaria a Fairfax Industries e vive em segredo desde que sofreu um atentado.
- **Corpo e rosto:** magro, pele clara, cabelo castanho curto e bagunçado, expressão desconfiada.
- **Roupa:** sobretudo verde-musgo grande demais, barra rasgada com forro amarelo, gola clara, cachecol laranja com franjas, gravata, luvas sem dedos, calça marrom.
- **Arma e objetos:** espingarda de alavanca com alça. Mala de couro mágica, de onde sai uma criatura-sapo verde com uma isca de luz na cabeça. Sapo de estimação.
- **Cores:** verde-musgo, laranja, marrom-couro, verde-água da isca.
- **Não pode faltar:** cachecol laranja, casaco rasgado e a mala.
- **Parado:** olha para trás; a mala treme, dois olhos aparecem na fresta e Pocket empurra a tampa.
- **Ataque básico:** um tiro de 7 chumbos de perto e a alavanca volta com um giro da arma.
- **Especial (Enchanter's Satchel):** corre até o inimigo com a mala, só lá pula para dentro, ela fecha e estoura ali mesmo com o monstro cuspindo energia.
- **Luz e partículas:** o casaco voa sozinho até o inimigo (Flying Cloak) e uma névoa verde de doença (Affliction).

## 29. Rat King
**Cerca de 2,08 m · 40 px, curvado · curta distância**
- **Quem é:** rei dos ratos de Nova York, que quer transformar Long Island na nação de Ratannia.
- **Corpo e rosto:** rato gigante e curvado, pelo cinza-escuro, barriga clara, focinho longo, orelhas rosa, mãos e pés rosados com garras e cauda comprida pelada.
- **Roupa:** coroa de espetos de cobre, manto vermelho esfarrapado em camadas como folhas, com gola de pele branca. No especial, armadura de sucata e placas nos ombros.
- **Arma e objetos:** metralhadora de cano largo com fita de balas, granadas de sucata laranja e azul, bandeira vermelha rasgada.
- **Cores:** cinza-escuro, vermelho-ferrugem, branco, cobre, rosa.
- **Não pode faltar:** focinho, coroa, manto vermelho e a cauda longa.
- **Parado:** ajeita a coroa torta; ratinhos entram e saem de baixo do manto.
- **Ataque básico:** quatro tiros, cada um com 2 projéteis, com a boca de corneta acesa.
- **Especial (Rat Swarm + Rule, Ratannia!):** finca a bandeira em um monte de sucata e uma onda de ratos corre pelo chão e sobe nos inimigos.
- **Luz e partículas:** parafusos e latas voando, faíscas quando as balas ricocheteiam na armadura.

## 30. Rem
**1,02 m · 19 px · média distância, apoio**
- **Quem é:** criança do mundo dos sonhos perdida na cidade que nunca dorme, sempre com sono.
- **Corpo e rosto:** bichinho preto, focinho pontudo, olhos brancos grandes, orelhas enormes azuis por dentro e cauda longa e fina com um tufo de pelo em ponta.
- **Roupa:** gorro de dormir azul listrado e pijama azul aberto com remendos coloridos e gola clara.
- **Arma e objetos:** travesseiro azul com estrela, vela verde em pratinho, relógio de bolso dourado. **Lil Helpers**, bolinhas pretas de gorro.
- **Cores:** azul-pijama, preto, branco dos olhos, verde da vela.
- **Não pode faltar:** ser minúsculo, o gorro azul e os olhos brancos.
- **Parado:** cochila em pé, a cabeça cai e ele acorda no susto; um ajudante cochila encostado.
- **Ataque básico:** sopra a vela e soltam-se três fogos-fátuos verdes, um por vez, que voam ondulando.
- **Especial (Naptime):** abraça o travesseiro, flutua na frente da lua, abre bem os olhos e um facho de luz passa pelos inimigos, que cochilam.
- **Luz e partículas:** estrelinhas, "z" flutuando, penas do travesseiro (Pillow Toss). Pode dormir no ombro de um aliado para curar (Tag Along).

## 31. Seven
**1,82 m · 35 px, chapéu bem largo · média distância**
- **Quem é:** cientista megalomaníaco que matou os guardas e escapou da própria execução.
- **Corpo e rosto:** capuz escuro cobre o rosto, com olhos e boca acesos em amarelo.
- **Roupa:** chapéu redondo e achatado de metal com isoladores em pé, como um disco; camiseta listrada de preso, ombreiras redondas de metal, placa no peito com número, tubos vermelhos, calça laranja de presidiário, grilhões com correntes quebradas.
- **Arma e objetos:** rifle comprido com coronha, punho e apoio de madeira, pente reto e prato de bobina em cima. Nada nas costas além dos cabos vermelhos.
- **Cores:** laranja, metal-esverdeado, vermelho dos tubos, azul-elétrico.
- **Não pode faltar:** chapéu-disco com isoladores, calça laranja e o rosto aceso.
- **Parado:** arcos elétricos pulam entre os isoladores; a corrente arrasta.
- **Ataque básico:** o fuzil de para-raios dispara duas rajadas de 3 tiros, com eletricidade em volta das balas.
- **Especial (Storm Cloud):** flutua de braços abertos, uma nuvem de tempestade cresce em volta e raios caem em todos. Nos clarões o corpo vira esqueleto preto.
- **Luz e partículas:** raios azul-brancos em zigue-zague e bola elétrica lenta que atravessa o palco (Lightning Ball).

## 32. Shiv
**1,86 m · 35 px · corpo a corpo**
- **Quem é:** ex-criminoso que caça monstros para a Baxter Society, com mais raiva do que bons modos.
- **Corpo e rosto:** atlético, pele avermelhada, costeletas fortes e topete preto enorme jogado para a frente.
- **Roupa:** camisa branca aberta de gola alta, colete de couro e facas no peito, jaqueta marrom de gola clara vestida em um lado só, calça vermelha, sapatos bege. Um braço é prótese de madeira e metal.
- **Arma e objetos:** escopeta curta e grossa de alavanca e facas de arremesso.
- **Cores:** vermelho, branco, marrom, preto do topete.
- **Não pode faltar:** topete gigante, calça vermelha e o braço mecânico.
- **Parado:** passa o pente no topete e joga uma faca para cima.
- **Ataque básico:** um tiro de 6 chumbos; de perto, corta com a faca.
- **Especial (Slice and Dice + Killing Blow):** com a raiva cheia fica vermelho, avança cortando a fila, volta e salta para executar quem está com pouca vida.
- **Luz e partículas:** riscos vermelhos, gotas e um contorno vermelho que cresce com a raiva.

## 33. Silver
**1,89 m · 36 px; lobisomem 2,22 m · 42 px · média distância e corpo a corpo**
- **Quem é:** caçadora de recompensas bagunceira que jura que controla a maldição de lobisomem.
- **Corpo e rosto:** atlética, pele clara, cabelo loiro-claro comprido e cheio, orelhas de lobo discretas e cauda peluda creme. Como lobo: pelo creme e cinza, focinho, garras pretas e tronco enorme.
- **Roupa:** jaqueta laranja-couro de manga dobrada com gola de pelo, blusa preta, coleira, jeans rasgado, algemas no cinto, botas marrons felpudas. O lobo fica com um colete rasgado e o resto do short.
- **Arma e objetos:** espingarda de alavanca com madeira e boleadeira preta.
- **Cores:** creme, laranja-couro, jeans, marrom.
- **Não pode faltar:** cabeleira clara, cauda e a transformação.
- **Parado:** apoia a arma no ombro, boceja mostrando os caninos e a cauda balança.
- **Ataque básico:** um tiro de 7 chumbos e recarga na alavanca; de perto, um chute que a empurra para trás (Boot Kick).
- **Especial (Lycan Curse):** curva-se, o corpo cresce em três quadros, uiva e luta por alguns segundos com garras rápidas. É o único herói que troca de boneco.
- **Luz e partículas:** lua clara atrás dela no uivo, tufos de pelo e riscos de garra.

## 34. Sinclair
**1,82 m · 35 px; assistente 1,68 m · 32 px · longa distância**
- **Quem são:** Henry e Savannah, um casal de mágicos com as almas presas uma à outra.
- **Corpo e rosto:** Henry tem rosto branco de boneco, bigode fino, cabelo preto e barriga de peito estufado. No palco só ele aparece; a Savannah fica fora do desenho.
- **Roupa:** cartola alta com faixa, fraque preto de cauda e gola enorme, camisa branca com medalha, calça preta, sapato marrom. Ela usa vestido longo e chapéu.
- **Arma e objetos:** varinha preta de ponta branca; coelhos. Savannah tem um revólver de luz roxa.
- **Cores:** preto, branco, roxo-fantasma.
- **Não pode faltar:** cartola, fraque de cauda e varinha.
- **Parado:** tira a cartola, olha dentro, um coelho espia.
- **Ataque básico:** gesto curto de varinha solta dois raios roxos que fazem curva.
- **Especial (Rabbit Hex):** a cartola desce sobre os inimigos e eles viram coelhos: continuam andando aos pulos com a barra de vida em cima e batem bem mais fraco.
- **Luz e partículas:** cartas, confete branco e fumaça roxa.

## 35. Solomon
**1,88 m · 36 px · longa distância, invoca peças**
- **Quem é:** enxadrista calmo do Central Park que dá bons conselhos a qualquer adversário.
- **Corpo e rosto:** homem idoso, pele vermelho-amarronzada, cabelo branco armado, barba branca, pés descalços.
- **Roupa:** casaco claro muito largo que escurece para cinza na barra, colete azul-claro, cachecol xadrez verde, calça verde-escura bufante, bolsa com peças.
- **Arma e objetos:** tabuleiro de xadrez flutuando na frente, uma mão preta com verde aceso e peças gigantes de pedra.
- **Cores:** branco-areia, verde-escuro, pedra, verde aceso.
- **Não pode faltar:** cabelo e barba brancos, casaco enorme e o tabuleiro flutuante.
- **Parado:** estuda o tabuleiro, coça a barba e move uma peça.
- **Ataque básico:** dá um peteleco em duas peças do tabuleiro, um peão e um bispo, que voam como projéteis.
- **Especial (Develop Queen):** ergue a mão, uma rainha de pedra maior que ele cai sobre os inimigos, e casas verdes acendem no chão em linha reta.
- **Luz e partículas:** casas de tabuleiro acesas, pó de pedra e duas torres que correm pelo palco e voltam (Rook Battery).

## 36. Venator
**1,89 m · 36 px · média distância**
- **Quem é:** padre Quinn Rourke, caçador do Vaticano, metódico e implacável.
- **Corpo e rosto:** forte, pele clara avermelhada, cabelo escuro curto com mechas grisalhas e barba.
- **Roupa:** batina preta de manga curta com colarinho branco, colete tático, estolas magenta com franja, saia longa com forro magenta, luvas sem dedos, coturnos de cadarço magenta, turíbulo de incenso no cinto, estacas no peito.
- **Arma e objetos:** fuzil preto com tambor e escopeta embaixo, besta de madeira nas costas, armadilha de dentes dourada com centro roxo.
- **Cores:** preto, magenta-roxo, dourado, cinza.
- **Não pode faltar:** colarinho de padre, estola magenta e a besta nas costas.
- **Parado:** beija a cruz; o incenso balança e solta fumaça.
- **Ataque básico:** rajada controlada de 6 tiros de fuzil, com o corpo firme e cápsulas caindo.
- **Especial (Ira Domini):** troca o fuzil pela besta, ajoelha e dispara três estacas; a última é sagrada e brilha em dourado.
- **Luz e partículas:** fumaça de incenso, fogo claro da granada (Consecrating Grenade) e uma cruz de luz no impacto.

## 37. Victor
**2,08 m · 40 px · curta distância, resistente**
- **Quem é:** criatura costurada de vários corpos, que acordou no necrotério sem memória e usa a dor como arma.
- **Corpo e rosto:** alto, musculoso e sem camisa, pele pálida de tons diferentes com costuras e grampos. Cabelo preto comprido e liso, maquiagem escura nos olhos. Um olho é azul e o outro castanho. Um antebraço é azul e o outro é cinza-esverdeado com ataduras. Pinos no pescoço e nos ombros.
- **Roupa:** calça preta de cintura alta com suspensórios caídos e botas pretas de fivela.
- **Arma e objetos:** pistola de rebites pequena e quadrada na mão do braço azul: quem impõe respeito é o corpo.
- **Cores:** pele pálida, preto, azul do braço, amarelo-elétrico.
- **Não pode faltar:** cabelo preto longo, ombros largos com cintura fina, peito com costuras e o braço azul.
- **Parado:** o coração falha, uma faísca salta, o corpo dá um tranco e o cabelo cai no rosto.
- **Ataque básico:** quatro rebites pesados, sem recuar.
- **Especial (Shocking Reanimation):** se cair, as partes se separam no chão, um raio desce, tudo se junta e ele levanta dando choque em volta. Sem cair, usa a Aura of Suffering.
- **Luz e partículas:** choque amarelo e azul nas costuras, que acendem mais conforme ele apanha (Pain Battery).

## 38. Vindicta
**1,70 m · 32 px, flutuando · longa distância**
- **Quem é:** fantasma de uma jovem morta nos julgamentos de Salem, em guerra contra os herdeiros do carrasco.
- **Corpo e rosto:** pele azul-clara translúcida, cabelo branco-azulado em trança grossa até as pernas, laço vermelho e pés descalços que somem.
- **Roupa:** casaco vermelho de época com gola escura e fivela grande, saia vinho-escura esfarrapada e chamuscada na barra, estacas no cinto.
- **Arma e objetos:** rifle longo preto e cobre com luneta. **Corvo** preto.
- **Cores:** vermelho, vinho-escuro, azul-fantasma, cobre.
- **Não pode faltar:** trança gigante, pele azul e o rifle maior que ela.
- **Parado:** flutua, a trança ondula como na água e o corvo pousa no cano do rifle.
- **Ataque básico:** três tiros de rifle no ar, rápidos e retos, com rastro azul longo.
- **Especial (Assassinate):** sobe, mira pela luneta (linha fina azul até o alvo), o palco silencia e um tiro atravessa tudo. Bate mais forte em quem está com pouca vida.
- **Luz e partículas:** brilho azul em volta, penas pretas, estaca com corrente que prende o alvo (Stake).

## 39. Violet
**1,73 m · 33 px · longa distância**
- **Quem é:** estudante de arte premiada, que tem medo de não deixar nenhuma obra importante.
- **Corpo e rosto:** pele clara com pingos de tinta, cabelo azul-noite em trança grossa baixa.
- **Roupa:** boina vermelha, blusa branca de mangas bufantes com fecho oriental, avental que vai do vermelho ao azul-escuro, short marrom, botas marrons, pulseira turquesa.
- **Arma e objetos:** pincel grande, quase da altura dela em pixel, com tinta roxa. Nada nas costas além da trança.
- **Cores:** vermelho, branco, azul-noite, turquesa.
- **Não pode faltar:** boina vermelha, trança azul e pincel gigante.
- **Parado:** mede o cenário com o polegar, pinta no ar e apaga.
- **Ataque básico:** sacode o pincel e atira um jato de tinta violeta.
- **Especial (Paint Bomb):** três pinceladas largas soltam três gotas deitadas, pesadas e lentas, que ondulam até o inimigo: roxa, magenta e vermelha.
- **Luz e partículas:** manchas que ficam no chão um tempo, um desenho do inimigo caindo como papel (Still Life).

## 40. Viscous
**1,84 m · 35 px · média distância, resistente**
- **Quem é:** anêmona-do-mar psíquica dentro de um traje de gosma, tentando salvar o fundo do mar.
- **Corpo e rosto:** humanoide de gel verde translúcido com ligações escuras por dentro. A cabeça é um capacete redondo de mergulho com dois olhinhos.
- **Roupa:** colarinho, luvas e botas pretas de mergulhador; o resto é gosma em forma de traje.
- **Arma e objetos:** canhão preto de gosma.
- **Cores:** verde-vivo em dois tons, preto e reflexos quase brancos.
- **Não pode faltar:** corpo verde transparente e o capacete redondo.
- **Parado:** o corpo escorre e volta à forma, bolhas sobem por dentro.
- **Ataque básico:** quatro bolas de gosma que tremem no ar e estouram no inimigo; de perto, um punho de gosma.
- **Especial (The Cube):** junta gosma entre as luvas e fecha o aliado mais ferido dentro de um cubo verde que segura dano.
- **Luz e partículas:** poças verdes, bolhas e um cubo de gel que protege um aliado (The Cube).

## 41. Vyper
**1,86 m · 35 px, inclinada · curta distância**
- **Quem é:** criminosa alegre que é presa sempre e foge sempre.
- **Corpo e rosto:** cobra verde-limão: cabeça achatada de víbora, mais larga que o pescoço, olho de fenda, presas e língua bifurcada. Pescoço curvado, barriga creme e cauda comprida.
- **Roupa:** arnês de couro marrom com bolsas no peito e bermuda marrom-avermelhada rasgada.
- **Arma e objetos:** arma longa preta de tiro muito rápido, adagas amarelas e boleadeira de luz amarela.
- **Cores:** verde-limão, branco, marrom, amarelo-veneno.
- **Não pode faltar:** cabeça de cobra com a língua para fora, pescoço curvado e cauda.
- **Parado:** balança de um lado para o outro e põe a língua para fora.
- **Ataque básico:** a mais rápida de todas: 11 balas seguidas, muito espalhadas.
- **Especial (Petrifying Bola):** gira a boleadeira, joga e o alvo vira pedra de verdade: cinza e parado por 1,4 segundo, até rachar.
- **Luz e partículas:** pingos de veneno amarelo-esverdeado, contorno cinza de pedra e poeira do deslize.

## 42. Warden
**1,96 m · 37 px · média distância, resistente**
- **Quem é:** de uma família de alquimistas guerreiros, treinado desde que nasceu para impedir o fim do mundo. Parece policial, mas não é.
- **Corpo e rosto:** troncudo, pescoço grosso, careca sob o capacete, pele clara, bigode castanho espesso e cara fechada.
- **Roupa:** capacete azul alto de guarda antigo com distintivo, casaco azul-marinho longo com botões dourados, cordão no ombro e divisas, cinto largo, luvas e botas pretas.
- **Arma e objetos:** arma preta pesada, frasco triangular de líquido azul-violeta, chaves e algemas no cinto.
- **Cores:** azul-marinho, dourado, preto, violeta da alquimia.
- **Não pode faltar:** capacete de guarda, bigode e o frasco violeta.
- **Parado:** braços cruzados, alisa o bigode e confere o relógio.
- **Ataque básico:** três tiros pesados em cadência, sem pressa.
- **Especial (Alchemical Flask):** saca um frasco azul, leva o braço para trás e arremessa como um coquetel; quebra e causa todo o dano de uma vez, sem fogo e sem poça.
- **Luz e partículas:** escudo violeta (Willpower), correntes e gaiola de luz que prendem o alvo (Binding Word).

## 43. Wraith
**1,78 m · 34 px · média distância**
- **Quem é:** dona do jogo clandestino de Nova York, intocável à base de suborno e chantagem.
- **Corpo e rosto:** mulher negra, esguia, olhar afiado, cabelo preto longo preso com enfeite dourado de espadas.
- **Roupa:** chapéu preto com faixa e pena magenta, camisa branca volumosa com gravata-borboleta, suspensórios, calça roxa justa, paletó risca de giz preto sobre os ombros, com forro magenta como capa.
- **Arma e objetos:** as mãos reais ficam nos bolsos; dois braços mecânicos de madeira fazem tudo. Metralhadora de tambor e cartas lilás.
- **Cores:** roxo, preto, magenta, branco.
- **Não pode faltar:** pena magenta, paletó como capa e os braços mecânicos com as mãos nos bolsos.
- **Parado:** um braço mecânico embaralha cartas e o outro ajeita o chapéu.
- **Ataque básico:** metralhadora automática segurada pelos braços mecânicos: 8 balas seguidas, com cápsulas. Não é em rajadas.
- **Especial (Telekinesis):** levanta o queixo, o inimigo mais forte flutua preso em luz roxa e é jogado em cima dos outros.
- **Luz e partículas:** cartas com naipes de cores próprias (copas vermelho, espadas preto, paus azul, ouros laranja), brilho roxo e sumiço em leque de cartas.

## 44. Yamato
**2,05 m · 39 px · corpo a corpo**
- **Quem é:** Kaori, que adotou o nome do irmão morto por ela e luta com a alma dele ao lado.
- **Corpo e rosto:** muito alta, pele branca, rosto fino, cabelo azul-violeta liso com rabo longo preso baixo.
- **Roupa:** armadura dourada em lâminas nos ombros e braços, garras nos dedos, faixa vermelha e cinto preto, saia plissada enorme que vai do azul ao roxo com linhas douradas, meias brancas e sandálias.
- **Arma e objetos:** espada longa curva com bainha roxa quase da altura dela, faca com gancho.
- **Cores:** azul-violeta, dourado, branco, vermelho.
- **Não pode faltar:** saia em cone azul com linhas douradas, cabelo longo e a espada enorme.
- **Parado:** mão na bainha, imóvel; só o cabelo e a saia se mexem.
- **Ataque básico:** dois cortes de espada, e de cada um sai uma lua de energia que voa deitada até o inimigo.
- **Especial (Power Slash):** recua a espada, junta energia na lâmina e dá um corte só: uma lua enorme de energia sai dela e cruza o palco inteiro.
- **Luz e partículas:** lua crescente branca no corte carregado (Power Slash), corte vermelho que cura (Crimson Slash) e gancho que a puxa até o alvo (Flying Slash).

---

## Equilíbrio dos especiais

Os números valem para qualquer função da carta e ficam em `src/lib/idle/specials.ts`. Dano em golpes comuns; cura em curas de suporte.

- Quem acerta todos bate menos em cada um; quem segura o inimigo bate menos que quem só fere; quem fere e cura faz cada coisa pela metade.
- Os grandes ultimates (Bebop, Seven, Mina, Rem, Abrams, Lash) demoram mais a voltar.
- Controle em um alvo dura até 1,5 s; em todos, até 1,2 s. Chefão fica preso no máximo 1 s, e só 0,4 s quando o controle é em grupo.
- Inimigo enfraquecido bate 60% mais fraco.
- O atributo Pool da carta aumenta a força do especial; Suporte aumenta cura e escudo; Macro encurta a recarga (veja `idle-inimigos.md`).

| Herói | Dano | Cura | Controle | Recarga |
|---|---|---|---|---|
| Abrams | 1,7 em todos | 0,5 em si | para 1 s | 9,5 s |
| Apollo | 3,1 em todos | – | – | 8,5 s |
| Baba | 1,5 em todos | 0,35 no time | para 0,4 s | 8,5 s |
| Bebop | 3,8 em todos | – | – | 10 s |
| Billy | 1,9 em todos | – | para 0,8 s | 8,5 s |
| Calico | 2,4 em todos | 0,7 em si | – | 8 s |
| Celeste | 1,6 em todos | 0,35 no time | – | 8,5 s |
| Deadman Danny | 4 no alvo + 1,1 em todos | – | para 1 s | 9 s |
| Drifter | 2,5 em todos | 0,7 em si | – | 8,5 s |
| Dynamo | – | 0,95 no time | – | 8 s |
| Graves | 6,8 no alvo | – | – | 8 s |
| Grey Talon | 3,1 em todos | – | – | 8,5 s |
| Haze | 3,3 no alvo | – | para 1,5 s | 7 s |
| Holliday | 2,4 no alvo + 1,7 em todos | – | para 0,8 s | 8 s |
| Infernus | 3,2 em todos | – | – | 9 s |
| Ivy | – | 0,5 no time | acelera o time 4 s | 8 s |
| Kelvin | – | 1,15 no time | – | 8,5 s |
| Lady Geist | 2,6 em todos | – | – | 7 s |
| Lash | 2,1 em todos | – | para 1 s | 9,5 s |
| McGinnis | – | 0,95 no time | – | 8 s |
| Mina | 3,5 em todos | – | – | 9,5 s |
| Mirage | 2,2 em todos | – | para 0,6 s | 8 s |
| Mo & Krill | 3,6 no alvo | 0,5 em si | para 1,4 s | 9 s |
| Nurse Harrow | – | 0,75 no time | – | 6,5 s |
| Paige | 1,5 em todos | 0,45 no time | – | 9 s |
| Paradox | 4,2 no alvo | – | para 1,2 s | 8 s |
| Pocket | 2,9 em todos | – | – | 8 s |
| Rat King | 2,4 em todos | – | enfraquece 1,5 s | 8,5 s |
| Rem | 0,9 em todos | – | para 1,2 s, enfraquece 5 s | 9,5 s |
| Seven | 3,7 em todos | – | – | 10 s |
| Shiv | 3,6 no alvo + 1,6 em todos (×1,8 em quem tem pouca vida) | – | – | 8,5 s |
| Silver | 4× 1,7 no alvo | 0,8 em si | – | 8,5 s |
| Sinclair | 1,6 em todos | – | enfraquece 3,2 s | 8 s |
| Solomon | 2,6 em todos | – | para 0,5 s | 8,5 s |
| The Doorman | 2,5 em todos | – | para 0,4 s | 8,5 s |
| Venator | 3× 2,8 no alvo | – | – | 8,5 s |
| Victor | 2 em todos | 1 em si | – | 8 s |
| Vindicta | 7 no alvo (×1,6 em quem tem pouca vida) | – | – | 9 s |
| Violet | 3× 2,8 no alvo | – | – | 8,5 s |
| Viscous | – | escudo de 1,25 no mais ferido | – | 8 s |
| Vyper | 3,8 no alvo | – | para 1,4 s | 7,5 s |
| Warden | 2,6 em todos | – | – | 7 s |
| Wraith | 3,2 no alvo + 1 em todos | – | para 1,2 s | 8,5 s |
| Yamato | 3,6 em todos | – | – | 9 s |

## Ordem para desenhar

1. **Teste de estilo (4 heróis):** Abrams, Grey Talon, Mo & Krill e Vindicta. São formas bem diferentes: um gigante, um arqueiro baixo, uma dupla e alguém que flutua.
2. **O resto em grupos de 8**, depois que o estilo do teste for aprovado, começando pelos heróis que mais aparecem nas cartas do site.

A aparência de alguns heróis ainda pode mudar no Deadlock. A wiki cita redesenho em andamento de Warden e Yamato.
