# DESIGN.md · Deadlock Cards

> Se este arquivo e o código discordarem, o código vale até a pessoa decidir. Anote o conflito em Perguntas abertas.

## Produto
Cartas estilo FIFA para jogadores de Deadlock. Projeto 4fun do Hagizao, sem afiliação com a Valve. Telas: Home, Times, Tier List, Coleção, Comparar, Perfil, Resgatar, Editor (admin). O visual é o produto.
Tarefa principal: achar e mostrar uma carta (a sua ou a do streamer) (assumido).

## Público e voz
Quem assiste a stream do Hagizao e chega pela Twitch. Voz curta, de comunidade, sem formalidade (assumido). Português, inglês e espanhol, todo texto via i18n.

## Clima
Palavras: colecionável, emoção de abrir pacote, carta que dá vontade de mostrar.
Nunca parecer: cassino ou loja de pacotes (moedas, "compre agora", contador de oferta); site genérico feito por IA (degradê roxo, brilho em tudo, emoji nos rótulos); site oficial da Valve (nada que sugira afiliação).

## Marca
Fonte do design system: `src/index.css` (tokens `@theme`, `noir-glass`, `noir-glass-strong`) e `src/styles/cards.css` (efeitos das cartas); o guia em `public/design/` (servido em `/design/`) espelha esses arquivos (ver `design-sync.json`).
- Cores: tokens do Panorama do Deadlock: `dl-text` #ffefd7 (offWhite), `dl-black` #10130d (offBlack), degradê `dl-bevel` #373d45 → #4d5860 (hover #4c5561 → #6c7d88). Telas em `zinc`; estados em `red`, `emerald`, `amber`.
- Fontes: VALVE Oracle no texto, VALVE Pulp (`font-display`) nos títulos.
- Movimento: `--ease-out` cubic-bezier(0.23, 1, 0.32, 1); botões encolhem para 0.97 no clique.
- A arte das cartas é feita por pessoas, não por IA.

## Referências
- Cartas do FIFA (Ultimate Team), a principal: pegar a carta em si (OVR grande no canto, posição, atributos em grade, moldura que muda por raridade). Evitar: os menus do FUT (assumido, não confirmado).
- Marvel Snap: pegar a arte saindo da moldura (3D/parallax ao inclinar), as variantes da mesma carta (artes e acabamentos diferentes) e a coleção com progresso. Evitar: moeda e loja na interface (pela regra de "nunca parecer cassino").

## Restrições
- Funciona a 375 px sem scroll horizontal e em desktop largo; alvo de toque de 44 px no celular.
- Foco visível, `hover`/`active`/`disabled` em todo controle, `alt` nas imagens.
- Movimento com propósito, UI < 300 ms, só `transform`/`opacity` quando der, respeitando `prefers-reduced-motion`.
- Tema escuro apenas (assumido).
- Regras completas de estilo em `AGENTS.md`, seção Visual.

## Registro de decisões
- 2026-11-17 — Público principal: quem assiste a stream do Hagizao — é quem chega pela Twitch.
- 2026-11-17 — FIFA pesa mais que Marvel Snap como referência — a carta estilo FUT é a identidade do site.
- 2026-11-17 — Design system já existe no código (`src/index.css`, `src/styles/cards.css`); estender, não renomear.
- 2026-11-17 — Importado para o guia HTML em `public/design/` (`/design/`, fora da navegação): tokens, Card (6 raridades), pill, primaryBtn, field e noir-glass. Os demais componentes ficam só no código — eles são desenhados quando uma tela precisar deles.
- 2026-11-17 — Home = opção A, "vitrine em leque": cartas em destaque no topo, depois uma entrada por área (Times, Tier List, Coleção, Comparar, Resgatar) e o top 4 do ranking com "Ver os N times" — quem chega da stream vê as cartas primeiro e acha cada área sem caçar abas. Escolhida entre 3 direções (B: duas colunas; C: carta do dia).
- 2026-11-17 — As cartas em destaque são escolhidas pelo admin (até 5, Editor › Aparência); sem escolha, a Home mostra as 5 maiores OVR — a vitrine nunca fica vazia.
- 2026-11-17 — O leque só existe a partir de `xl`; abaixo disso a vitrine rola na horizontal começando pela carta principal, sem rotação — 5 cartas não cabem lado a lado em telas menores.
- 2026-11-17 — O carrossel de heróis saiu da Home; a imagem da capa (`homeHero`) virou o fundo da vitrine.
- 2026-11-17 — Header = opção A: abaixo de `lg` as 5 áreas ficam numa barra fixa embaixo (ícone + nome) e o topo mostra só marca, idioma e conta; a partir de `lg` as áreas são abas de texto e só a ativa tem a pílula clara — no celular todas as áreas ficam visíveis e ao alcance do polegar, e no desktop sobra um único destaque. Escolhida entre 3 direções (B: menu em folha; C: abas em formato de carta).
- 2026-11-17 — A marca aparece sempre como "Cardslock" (o "CL" do celular saiu) e o Editor saiu das abas para o menu da conta — é ferramenta de admin e libera espaço para as áreas.
- 2026-11-17 — Ícones novos no `Icon`: `shield` (Times), `bars` (Tier List), `cards` (Coleção), `versus` (Comparar), `ticket` (Resgatar).
- 2026-11-24 — Pack = maleta de contrabando, aberta em estágios (chegada → 2 travas arrastadas → tampa → dossiê → carta) — respostas do dono: suspense do FIFA, arrastar, rara longa e comum curta, explosão nas raras, som caprichado, pensado para a stream.
- 2026-11-24 — Walkout só para 88+ (S e SS), corte fixo — bate com as faixas de raridade.
- 2026-11-24 — Walkout igual ao FIFA: a cena escurece e entra uma pista por vez, com fade (região → posição → time), antes da carta — pedido do usuário; substitui o dossiê com carimbos.
- 2026-11-24 — Cada tipo de pack tem cor/material próprios e o nome grande na fita da tampa — resposta 3A/4A do dono.
- 2026-11-24 — Nada de dinheiro, ficha ou moeda na maleta, e um aviso "Packs são grátis e nunca serão vendidos" — "contrabando" não pode virar cassino.
- 2026-11-24 — Na maleta, a luz da raridade sai da carta (halo, feixes e poeira); o interior e a espuma ficam pretos — o plano de luz chapado deixava tudo branco.
- 2026-11-24 — Maleta em 3D (three.js) aprovada e no app (`src/lib/packCase.ts`, carregado só ao abrir um pack) — o conceito em `explorations/packs/d-maleta-3d.html` agradou; sem WebGL2 a carta abre direto, e máquina lenta perde o bloom.
- 2026-11-25 — Pack tem dois modos de pool: "Por time" ou "Cartas escolhidas"; no segundo só as marcadas saem e os times deixam de valer — resposta 1A do dono, é o modelo mais fácil de entender e a prévia de chances continua exata.
- 2026-11-25 — Carta exclusiva e carta inativa (fora do elenco) entram no pack só se marcadas a dedo; herói jogado aposentado nunca — resposta 2 do dono; aposentado já não pode ser dado por código.
- 2026-11-25 — Escolha de cartas abre num modal (`<dialog>` nativo, fecha com Esc, clique fora ou "Pronto") com uma grade de blocos clicáveis (arte, OVR na cor da raridade, nome, herói · tipo · time, check quando marcada), com busca, chips de tipo e raridade e "Mostrar inativas" — pedido do dono: nada de `<select>` nativo, e o modal porque a grade dentro do formulário ficava apertada (quem rola é o contêiner, não a grade, senão as linhas se sobrepõem). Ao trocar para "Cartas escolhidas" a grade já vem com o pool que saía por time, para nada mudar até mexer.
- 2026-11-25 — Ícone novo no `Icon`: `check`.
- 2026-11-27 — Home nova, pensada para quem não conhece o competitivo (pedido do dono: acolhedora, sem cara de loja e sem "ao vivo"): palco 3D com as cartas em destaque em arco (a ativa no centro; ao lado quem é o jogador: time, região, função explicada, herói de assinatura e dois pontos fortes) → boas-vindas (3 passos para quem chega; progresso da coleção para quem entrou) → "Como ler uma carta" (carta real numerada + atributos e raridades explicados) → "Quem faz o quê" (as 5 funções com os 3 maiores OVR de cada) → "Chegaram agora" → ranking dos times → Explore. Substitui a vitrine em leque. Código em `src/views/home/`.
- 2026-11-27 — O palco gira sozinho a cada 7 s, pausa com mouse ou foco e para de vez quando a pessoa escolhe uma carta; sem autoplay com reduced motion.

- 2026-11-27 — Fundo do site = "ritual de longe" (`src/lib/ritualBackdrop.ts`): redemoinho achatado sobre uma cidade art déco, olho com sigilo, feixe até a torre, almas subindo e relâmpagos raros, na cor da aba; véu escuro por cima para o texto ler bem — escolhido entre 4 protótipos (`explorations/fundos/`). Substitui a imagem de fundo do Editor, que saiu.
- 2026-11-27 — Linguagem art déco: título de seção com leque, losango e linha (`deco-title`); perfil como dossiê (foto 3×4 carimbada, número da ficha em `font-typewriter`, arte do herói da carta atrás na cor da raridade, "almas recolhidas", conquistas em insígnias escalonadas, favoritas numa vitrine iluminada); Comparar com os lados Âmbar e Safira, as cores dos dois times do jogo.

- 2026-11-27 — Cada título de seção tem o seu símbolo déco (relógio no Calendário, olho em Como ler uma carta, torre em Quem faz o quê, estrela em Chegaram agora, pódio no Ranking, arco nas boas-vindas, losango no Explore, leque e chama em Âmbar e Safira); título sem símbolo próprio fica sem — pedido do dono: o mesmo leque em todo lugar ficou repetitivo. O fundo ganhou mais cor da aba (halo largo, traços e horizonte tingidos, véu 55%).
- 2026-11-28 — O fundo ritual passou a ser um vídeo em loop (`public/ritual/`, 10 s, WebM com MP4 de reserva e pôster), porque o canvas desenhado a cada quadro ocupava a thread principal (240 a 310 ms por segundo) e o site travava no Chrome e no Firefox. O vídeo é gravado em cinza médio e a cor da aba entra por cima em CSS (`mix-blend-color`); com reduced motion fica só o pôster. A animação original continua salva em `src/lib/ritualBackdrop.ts`, sem mudança, e é a fonte do vídeo: mudou o motor, regrave com `npm run ritual:render` — pedido do dono: não perder a animação antiga.
- 2026-11-28 — Perfil de artista: o fundo animado e a arte atrás da ficha ficam em grafite, sem cor (opção A); o rosa fica só no carimbo, no pincel e no curtir — o degradê rosa → fúcsia ficava vibrante demais e brigava com as cartas. Escolhida entre 3 direções (B: um tom só de rosa apagado; C: grafite com luz rosa atrás da vitrine).
- 2026-12-03 — Enviar arte ganha a seção "Prioridades", logo abaixo da abertura e sem aba própria: rostos dos heróis do Deadlock (lista do deadlock.wiki, fixa em `src/lib/neededHeroes.ts`) com a prioridade só na borda — rosa (urgente), âmbar (precisando), zinco (normal) — e uma legenda de pontos. Quem não é admin vê só os marcados, do mais urgente ao normal, e a seção some quando não há pedido; o admin vê todos em ordem alfabética, apagados quando sem pedido, e toca para trocar (sem pedido → normal → precisando → urgente → sem pedido). Pedido do dono: algo simples e menos destacado que uma aba.
- 2026-12-03 — Acabamento da maleta por pack: 6 materiais (couro, couro preto, aço escovado, madeira, dourado, caixa militar), cor do corpo, do metal e do papel e carimbo opcional — a maleta é a "badge" do pack; o mesmo acabamento vale no inventário, na faixa e na abertura 3D.
- 2026-12-03 — Resgate diário sem perdão de falta e sem nada à venda (nem recuperar sequência) — sequência é hábito, não pressão; "Packs são grátis e nunca serão vendidos" aparece na própria faixa.
- 2026-12-03 — Aviso de última chance em tom calmo, sem cronômetro nem cor de alarme — urgência artificial puxa o site para o lado de cassino.
- 2026-12-03 — Conquistas de sequência contam pelo recorde, não pela sequência atual — quebrar a sequência não tira o que a pessoa já conquistou.
- 2026-12-03 — Trilha do resgate diário vira uma estrada de maletas (um ponto por dia, a maleta de verdade em cada marco; no celular rola de lado e abre no "hoje") — a barra lisa não deixava contar os dias nem ver o que cada marco dá; escolhida entre grade, próximo trecho e trilha.
- 2026-12-03 — Editor com barra lateral de seções em grupos (Cartas, Packs e prêmios, Comunidade, Site) que recolhe como no app do Claude, e packs numa lista com a maleta, na ordem da jornada — 11 abas soltas e packs em chips iguais às abas não deixavam ver seção e item como níveis diferentes; escolhida entre barra lateral, grupos com subabas e busca.
- 2026-12-09 — Cartas de grade (Coleção, elencos e o futuro álbum) ficam "calmas": só reflexo, metal da borda, pulso do anel e 4 partículas, que a placa de vídeo anima sem redesenhar; moldura desenhada, partículas completas e arte animada voltam com o mouse, o foco ou, no celular, com a carta no meio da tela. A sombra 3D e o brilho da raridade ficam numa camada parada atrás da carta. Com muitas cartas o site caía para ~60 FPS com quadros de 55 ms; agora fica no teto — perder a vida das grades por inteiro era o custo estético que o dono não queria.
- 2026-12-09 — Modo leve automático pelos quadros por segundo medidos (abaixo de 45 por 4 s), em dois degraus: grades sem partículas e sombra leve; depois grades paradas e vidro sem desfoque. Quem tem computador bom não perde nada; medidor só para admin com Alt+Shift+F.
- 2026-12-09 — Arte animada vira vídeo no Editor: MP4 para GIF opaco, WebM com transparência para a camada da frente (o GIF fica de reserva para Safari e iPhone), e o admin escolhe o quadro de capa que as grades mostram.
- 2026-12-09 — A otimização da arte animada (GIF ou WebP) é automática, sem janela de comparação: o envio no Editor já converte, e ao abrir o Editor as cartas antigas são convertidas em fila com o andamento no topo. A capa (o quadro parado das grades) se escolhe depois, em "Escolher capa da arte", percorrendo o vídeo. O dono pediu para não ser consultado a cada carta; vídeo que não sai menor mantém o original.
- 2026-12-12 — Efeito "Mínimo" quer dizer nada se mexendo sozinho: cartas, arte animada, moldura e o fundo do ritual (vídeo vira o pôster parado), sem desfoque em lugar nenhum; a carta só ganha vida com o mouse em cima. O site já abre nele quando o navegador está sem aceleração gráfica, e o corte automático passa a valer também para quem roda lento desde o começo (abaixo de 27 FPS). Sem placa de vídeo o site ficava em 7–10 FPS mesmo no Mínimo de antes, porque o fundo em vídeo com mistura de cor era redesenhado no processador a cada quadro.
- 2026-12-26 — Protótipo do jogo idle em `/idle`, fora da navegação e com progresso só no navegador — serve para sentir o ritmo antes de fechar itens, recompensas e servidor.
- 2026-12-26 — Jogo idle: palco em pixel art, com nome do chefão e avisos por cima na tipografia do site; heróis ao lado no desktop e abaixo no celular — a luta é o centro da tela e o resto continua sendo Cardslock.
- 2026-12-26 — Jogo idle: equipamento só muda no acampamento, quando o time cai (a volta automática que existia aqui saiu, ver abaixo) — continua sendo idle, sem pedir escolha no meio da luta.
- 2026-12-26 — Jogo idle: os bonecos em pixel são desenhados por código e provisórios; a arte final é dos artistas do site. Só carta especial tem luz e fagulhas no palco, sem vulto atrás de quem corre.
- 2026-12-26 — Jogo idle: cada carta vira o herói do Deadlock dela, com roupa, arma e golpes próprios (guia em `docs/idle-herois.md`); o time aparece só no anel do chão e o equipamento só no brilho da arma — a silhueta do herói é o que se reconhece primeiro. Os especiais saem em sequência, para cada um ter a sua vez.
- 2026-12-26 — Jogo idle: todo herói atira de longe; quem luta de perto chega e troca para o golpe corpo a corpo. Um especial por vez no palco e uma habilidade só em cada especial — dá para ver o que cada um faz.
- 2026-12-26 — Jogo idle: tentativas longas, em geral acima de uma hora, sempre começando na onda 1 — a pessoa não precisa voltar ao site a cada 15 minutos.
- 2026-12-26 — Jogo idle: cada arma atira no ritmo real do Deadlock (rajada, automática, tiro único ou feixe) e com o projétil do herói — quem joga reconhece o herói também pelo jeito de atirar.
- 2026-12-26 — Jogo idle: o especial é do herói, em qualquer função da carta, e dez deles são suportes de verdade (cura, escudo ou enfraquecer); pedra, sono, coelho e escudo mudam o desenho de quem sofre o efeito — dá para ler a luta sem texto.
- 2026-12-26 — Jogo idle: cada herói tem dano, cura, controle e recarga próprios; time sem suporte cai antes, e chefão nunca fica preso mais de 1 segundo — escolher heróis importa, mas nenhum é obrigatório nem trava a luta.
- 2026-12-26 — Jogo idle: inimigos são os Haunts dos camps do Deadlock, uma espécie por acampamento e com a cor do olho dizendo o tier; zumbi e lobisomem são visitas raras (guia em `docs/idle-inimigos.md`) — quem joga reconhece o lugar e sente a dificuldade subir.
- 2026-12-26 — Jogo idle: a barra do chefão é desenhada em pixels dentro do palco, com o nome na fonte do jogo pixelada, marcas de mudança de fase e o golpe que vem — faz parte da luta; a versão para leitor de tela continua no HTML.
- 2026-12-26 — Jogo idle: a força vem do atributo específico da carta, não do OVR, e pesa mais na vaga que o cobra — qualquer herói pode ir em qualquer vaga, com resultado diferente.
- 2026-12-26 — Jogo idle: os dois lados batem em quem está mais à frente; só golpe em área alcança os outros — dá para entender a luta de relance, e quem vai na frente vira uma escolha importante.
- 2026-12-26 — Jogo idle: três formações escolhidas no acampamento e inimigos também em formação; a mira segue a linha, não o lugar no palco — a posição vira uma decisão, e dá para prever quem apanha.
- 2026-12-26 — Jogo idle: quem cai deixa uma alma com o número de ondas até voltar, e quem fica de pé resiste mais — perder um herói vira tensão, não o fim da tentativa.
- 2026-12-26 — Jogo idle: a página inteira é em pixel art, com moldura, botões e textos próprios (`pixel-panel`, `pixel-slot`, `pixel-btn`) nas cores do site — o jogo e o que está em volta dele são uma coisa só. A carta em destaque continua no visual normal: ela é a arte.
- 2026-12-26 — Jogo idle: texto em uma fonte pixel desenhada para ler bem; a do Deadlock pixelada fica só em títulos e números grandes — encolhida, ela não se lia. Sempre em múltiplos do tamanho de origem (11 e 14 px).
- 2026-12-26 — Jogo idle: onda, lugar, vida, carga do especial, recorde, almas e tentativa ficam dentro do palco, para ele já servir de widget; na página a janela é inteira e o teto rasgado é só do widget.
- 2026-12-26 — Jogo idle: oito lugares do Deadlock, um novo a cada chefão — vencer o chefão leva a algum lugar.
- 2026-12-26 — Jogo idle: na formação cada herói é a carta dele em miniatura, que abre em destaque no clique; mover e trocar são botões. A mochila é uma grade com tudo à vista e uma seta no que melhora o herói escolhido.
- 2026-12-26 — Jogo idle: o time caído espera a pessoa clicar em "Voltar à luta"; a volta automática em 20 s saiu — quem decide a hora de voltar é a pessoa.
- 2026-12-26 — Jogo idle: as cores da página saem do cinza: petróleo com latão nos painéis, couro na mochila, topo de cada ficha na cor da carta e fundo do item na cor da raridade — cada área se acha de relance e o equipamento não some no escuro. Botão travado troca de cor em vez de ficar transparente, para continuar legível.
- 2026-12-26 — Jogo idle: o palco tem moldura de latão em pixel, com uma pedra de alma em cada canto e a maçã amaldiçoada no alto — é a peça principal da página e o único painel com enfeite. Recorde, almas e tentativa ficam em placas com ícone e número grande, alinhadas com os heróis.
- 2026-12-26 — Jogo idle: a moldura trabalhada e as placas do palco saíram; ficou um filete de latão, e onda, heróis e números soltos sobre uma faixa lisa — com enfeite demais a tela ficava poluída. A luta é o único lugar cheio de cor.
- 2026-12-26 — Jogo idle: petróleo é a base de tudo; dourado só no que está escolhido, no poder e no botão principal; verde-alma só nas almas; couro da mochila, cor das cartas e raridades em tom baixo — as cores vivas competiam entre si.
- 2026-12-26 — O jogo entra no menu como "Cards Game", o primeiro item, num botão em pixel art vermelho e dourado com a maçã (dourado quando aberto); no celular é o primeiro da barra, com o nome curto "Game" — pedido do dono: tem que chamar mais atenção que as outras áreas.
- 2026-12-26 — Na página do jogo o ritual dá lugar a uma Nova York de noite em pixel art, com a maçã mordida como lua, a torre com o feixe de almas, nuvens e estrelas, tudo sob um véu escuro; parado com movimento reduzido e no efeito mínimo.
- 2026-12-26 — Jogo idle: o filete fino com quadradinhos nos cantos vale para todos os painéis da página (`pixel-panel`): dourado no palco e no herói escolhido, petróleo nos outros e couro na mochila — uma moldura só para a página inteira.
- 2026-12-27 — Jogo idle, disposição: no desktop, luta e formação de um lado, time e mochila do outro, para ver os três heróis e os itens sem rolar. A formação fica recolhida numa barra; os atributos aparecem só no herói escolhido (a vida já está no palco); a mochila mostra só o que serve no espaço escolhido, com "Ver tudo" — antes tudo ficava aberto e longe do que se usa junto.
- 2026-12-27 — Jogo idle: durante a luta, a ficha do item mostra uma linha de aviso no lugar dos botões travados.
- 2026-12-27 — Jogo idle, disposição (troca a de duas colunas): no desktop o jogo toma a largura toda e quase toda a altura da janela; time com mochila e formação ficam em duas abas presas à borda, que abrem uma gaveta por cima dele — pedido do dono: o jogo é o principal, o resto aparece quando se clica. No celular continua tudo empilhado.
- 2026-12-27 — Palco largo: abre mais cenário dos dois lados sem mudar as distâncias da luta; os números vão para o canto de cima e embaixo fica só a faixa dos heróis.
- 2026-12-27 — Botão "Cards Game": uma miniatura da janela do jogo (cidade de noite, lua, filete dourado com cantos), no lugar do botão vermelho com brilho, que o dono achou feio.
- 2026-12-27 — Botão "Cards Game" vira letreiro solto, sem caixa: "Cards" grande sobre a maçã e "Game" pequeno, verde-alma, pendurado embaixo — o dono achou a miniatura com moldura grande demais.
- 2026-12-27 — Jogo idle: a contagem de tentativas saiu. No palco ficam o recorde e as almas que a pessoa tem ao todo (número inteiro, sobe a cada abate); o que a run rendeu aparece só no resumo.
- 2026-12-27 — Jogo idle: quando o time cai, abre o resumo da run: almas ganhas, itens, abates, tempo, dano, cura e dano recebido por herói (coroa no maior de cada) e os quatro melhores itens.
- 2026-12-27 — Jogo idle: as abas Time e Formação são ícone grande com nome embaixo, na moldura dos painéis; a de formação mostra a forma atual.
- 2026-12-27 — Jogo idle: botão de desistir (bandeira) com confirmação; a run encerra e itens, almas e recorde ficam. Engrenagem abre as configurações: tela cheia, som, volume, menos efeitos e recomeçar do zero. Time e Formação seguem abas próprias, para não ficarem a dois cliques.
- 2026-12-27 — Jogo idle: sons sintetizados no estilo de console antigo, sem música. Só tocam depois do primeiro clique, e golpes repetidos têm intervalo mínimo.
- 2026-12-27 — Jogo idle: a formação é desenhada com três silhuetas de herói, a da frente mais clara, em vez de quadradinhos.
- 2026-12-27 — Jogo idle: desistir custa metade das almas ganhas na run; itens e recorde ficam. O menu de abas recolhe numa seta, e a música (composta em código, 170 s em laço) tem volume próprio.
- 2026-12-27 — Jogo idle: a aura de cada carta vem do personagem, nunca da borda ou da arte dela (fogo só no Infernus). Em carta comum ela é discreta; em especial, inteira.
- 2026-12-27 — Editor: o Armário do Cards Game, no formulário da carta, troca cores de roupa, cabelo e pele, chapéu, rosto, costas e aura, com prévia animada. A escolha fica na própria carta.
- 2026-12-27 — Jogo idle: o poder de cada herói fica no palco, em dourado com uma espada: ao lado do nome no palco largo e em linha própria no estreito, para 4 dígitos nunca cortarem o nome. De 10 mil em diante vira "10k".
- 2026-12-27 — Jogo idle: a aura passa a vir da borda da carta, uma para cada borda e nas cores dela, e só existe em carta especial. Substitui a aura por personagem; sem escolha à mão no Editor, para carta e boneco nunca discordarem.
- 2026-12-27 — Jogo idle: cabeça, rosto e costas viram cosméticos (71 peças) que caem nas runs, com raridade e um poder pequeno. A chance é por item que cai, de 1 em 60 (Initiate) a 1 em 10.000 (Eternus). Ficam numa coleção fora da mochila, um de cada; repetido vira almas. O que falta aparece em silhueta, com a chance escrita.
- 2026-12-27: Cards Game, níveis por carta: sem limite, os três heróis do time ganham igual (mesmo caídos) e desistir não tira. Nível 10 em 8 h de luta, 100 em cerca de 1.040 h. O OVR da carta nunca muda; o nível é só do jogo.
- 2026-12-27: Cards Game, árvore de habilidades: um mapa radial que nasce da maçã, seis braços com os atributos da carta, cada um na sua cor. A forma do nó diz o tipo (quadrado pequeno, octógono médio e grande, engrenagem final, losango ponte) e o brilho diz o estado (aprendido, dá para aprender, fechado). Os dois poderes finais de um braço se excluem e têm preço escrito, para mudar o jeito de jogar em vez de só somar.
- 2026-12-27: Cards Game, Miniatura: a janela por cima dos outros programas usa o teto rasgado, que é só dela; a página continua retangular. Um palco por vez: com a miniatura aberta, a página mostra um aviso no lugar.
- 2026-12-27: Cards Game, time caído: título e ícone da aba, um som curto e, com permissão pedida só por botão, um aviso do computador por queda. Nada recomeça sozinho.
- 2026-12-27: Cards Game, progresso na conta: com login, uma linha discreta diz que está salvo. Dois progressos diferentes ou o jogo aberto em outro lugar param a luta e pedem uma escolha.
- 2026-12-27: Cards Game, Esconderijo: o jogo abre num telhado que é o menu entre uma run e outra. A macieira abre as habilidades, o time abre equipamento e formação, o carrinho abre a loja, e o único botão dourado começa a run. Uma run no meio continua de onde parou. Pedido do dono: um menu completo antes de lutar.
- 2026-12-27: Cards Game, Loja de Curiosidades: segue a Curiosity Shop do Deadlock (vagão com letreiro de lâmpadas, neon verde, caldeira e o busto de turbante), desenhada em código e com falas próprias. Oito ofertas por dia, iguais para todos, que trocam à meia-noite de Brasília. Só almas do jogo, sem dinheiro nem sorteio pago: é vitrine com preço, nunca cassino.
- 2026-12-27: Cards Game, preços: a peça Eternus custa 3,5 milhões de almas, de 165 a 195 horas de quem só junta, e cada oferta de joia ou cosmético tem 0,8% de chance de ser uma (perto de um dia em cada vinte).
- 2026-12-27: Cards Game, joias: 28 colares e 28 anéis, um de cada por herói, vendidos só na loja. Cada um é uma frase "quando isto, faz aquilo", para dar vontade de combinar com o herói; a silhueta mostra os que faltam.
- 2026-12-27: Cards Game, árvore: saíram as bolinhas azuis em volta dos nós. Cada bifurcação tem dois lados com efeitos diferentes e o mesmo valor em pontos, e não há duas habilidades iguais em seguida.
- 2026-12-27: Cards Game, loja com quatro ofertas (um colar, um anel, um cosmético e um equipamento), a pedido do dono. A chance de Eternus por oferta dobrou para 1,6%, para continuar perto de um dia em cada vinte.
- 2026-12-27: Cards Game, melhoria de equipamento: cada nível custa 8% a mais que o anterior e o preço de partida subiu cerca de onze vezes, porque a arma subia rápido demais.
- 2026-12-27: Cards Game, placas do Esconderijo: no desktop os botões são peças do cenário (placa de tábuas, letreiro de lâmpadas e cavalete), e não botões por cima dele. No celular continuam embaixo da cena, para o dedo.
- 2026-12-27: Cards Game, loja e árvore trocam o painel azul liso por material: viga de madeira com lâmpadas no alto, armário com nichos de veludo na loja, céu noturno e couro na árvore, e papel para a ficha do que foi escolhido. O dono achou o azul liso feio.
- 2026-12-27: Cards Game, item raro na loja: o enfeite cresce com a raridade. Oracle ganha luz em leque, Ascendant moldura na cor dela e estrelas, Eternus um brilho que corre pela moldura. As três primeiras ficam lisas, para o raro se destacar. Com movimento reduzido, tudo fica parado.
- 2026-12-27: Cards Game, abas Time e Formação seguem os materiais da loja: armário de madeira com uma placa por herói e o escolhido de corpo inteiro na vitrine, já vestido; mochila e coleções em couro com a ficha em papel; formação em cima de um mapa de papel.
- 2026-12-27: Cards Game, menu lateral: placas de madeira penduradas em corrente, cada uma com uma janelinha no material da tela que ela abre (couro, mapa, céu noturno, veludo). A aberta ganha moldura de latão.
- 2026-12-27: Cards Game, barra dos heróis: placas de madeira com veludo na cor do time, foto sem número por cima e o nível à direita. O dano saiu da barra; clicar no herói abre uma ficha em papel com ataque, habilidade secundária, defesa, efeitos e o que ele fez na run, tirados das contas da luta.
- 2026-12-27: Cards Game, abaixo do desktop o palco e o Esconderijo nunca passam da altura da janela, e em tela cheia o botão de começar a run fica sempre à vista.
- 2026-12-27: Cards Game, Miniatura: sai o teto rasgado, porque o navegador não deixa a janela ser transparente nem esconder a barra dela. Onda, lugar, recorde e almas ficam uma vez e meia maiores que o resto. Substitui a decisão do rasgado.
- 2026-12-27: Cards Game, Baú de Aventura: com o time parado ou o site fechado ele enche em 8 h, até 10 itens, e vale metade do que a luta daria. Não dá experiência: nível só vem da luta. Fica desenhado no Esconderijo, ao lado da macieira.
- 2026-12-27: Cards Game, contratos e conquistas: três contratos por dia, iguais para todos, pagos só em almas. Sem sequência de dias que se perde, e contrato pronto e esquecido é pago sozinho. Pedido do dono: nada de pack de carta como prêmio.
- 2026-12-27: Cards Game, ranking da semana: vale a maior onda, e recomeça na segunda-feira. É um letreiro no fundo do Esconderijo com os dez primeiros e, embaixo, a posição de quem está olhando. Quem não tem @ público aparece com o primeiro nome e a inicial do último. A lista usa a letra da página, não a do cenário, para caber inteira.
- 2026-12-27: Cards Game, mochila: com o time lutando dá para trancar, desmanchar e preparar trocas, que acontecem sozinhas quando a run acaba. Desmanchar por raridade nunca leva relíquia, item trancado nem peça melhor que a do time.
- 2026-12-27: Cards Game, Esconderijo em zonas: macieira à esquerda, placar e time no meio, carrinho à direita. As placas de baixo se apoiam na mesma linha do chão, e "Começar a run" fica no centro, embaixo do time, sem cobrir ninguém. O baú tem placa com o nome e fica na frente da loja; a hora da troca virou placa no balcão. Com o menu recolhido, o cenário usa a largura toda. No celular os botões são blocos de dois em dois.
- 2026-12-27: Cards Game, treino da primeira visita: sete passos em que a pessoa faz cada coisa uma vez, com uma fala curta do Mercador por vez. É um ensaio à parte, que não mexe no progresso. Dá para pular e para rever nas Configurações. Outra aba, miniatura e site fechado mostram os mesmos três fatos, com sinal e palavra, para comparar.
- 2026-12-27: Cards Game, resposta ao ponteiro no Esconderijo: cada lugar reage dentro do próprio desenho, aos poucos (200 ms) e sem mudar de tamanho. Macieira balança e solta folhas, baú entreabre a tampa, loja acende as lâmpadas. Com menos movimento, só a luz muda. No treino, clicar na cena faz a próxima coisa, "Pular" passa um passo só, e a habilidade é escolhida na árvore de verdade.
- 2026-12-27: Cards Game, reset da árvore: sempre pago em almas e com um preço só para todas as cartas, que sobe a cada reset (10, 20, 40, 60, 90, 125 mil...). A conta é quadrática: quem gasta uns 30% do que ganha paga 3 em 25 h, 5 em 60 h e 10 em 200 h. Trocar por uma build guardada conta como reset. Até o nível 10 é de graça e não encarece. Antes de pagar, a tela mostra o preço do próximo. Pedido do dono.

## Perguntas abertas
- Celular fraco aguenta a maleta 3D? Hoje ela cai para 1x pixel e sem bloom quando os primeiros quadros passam de 25 ms; falta testar num aparelho real.
- A tarefa principal é achar e mostrar a sua carta ou a do streamer? (assumido) A Home mostra o progresso da coleção para quem entrou, mas ainda não a "sua carta".
- A maioria acessa pelo celular (vindo do chat da Twitch) ou pelo desktop (com a stream aberta)?
- Do FIFA, evitar os menus do FUT? (assumido)
- Tema claro algum dia, ou só escuro? (assumido: só escuro)
- Voz: brincadeira de comunidade ou neutra? (assumido: comunidade)
- Tokens duplicados: `platinum-*` (cards.css) têm os mesmos valores de `zinc-100/300/400`. Unificar?
- Cores de estado (erro, sucesso, destaque) viram tokens no `@theme`?
- Raridade e região só existem em TS e em classes. Viram tokens CSS?
- `pill` e `field` não têm estado desabilitado no código; o guia propõe opacidade 50%.
