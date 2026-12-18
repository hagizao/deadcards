# Deadlock Cards

Cartas estilo FIFA para jogadores de Deadlock. Projeto 4fun gerenciado pelo Hagizao, sem afiliação com a Valve.

## Uso de IA

O código deste projeto foi desenvolvido com auxílio de IA. **A arte não**: ilustrações, logos e visuais das cartas são feitos por pessoas.

## Rodando local

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate
npm run dev
```

Abre em `http://localhost:5173`. Para contribuir, veja o [CONTRIBUTING.md](CONTRIBUTING.md).

## Coleção, perfil e agenda

- **Cartas que faltam:** filtra o catálogo pela posse atual. Filtros, busca, ordenação e a tela escolhida ficam salvos neste navegador, separados por conta.
- **Álbuns:** na Coleção, acompanhe cartas ativas por time, herói ou função. Abra um álbum para ver as cartas e filtrar as que faltam; o progresso acompanha resgates e trocas. O álbum, os filtros e a rolagem são lembrados nesta sessão do navegador, separados por conta. Cartas faltantes têm atalhos para desejos e trocas.
- **Desejos:** o botão de compartilhar gera `/u/<perfil>?list=wanted#trade-lists`, que abre diretamente a lista pública de desejos.
- **Agenda:** cada evento permite abrir um rascunho no Google Agenda ou baixar `.ics`. Como o catálogo informa só o início, a duração sugerida é de uma hora, ajustável na agenda. O formato segue o [RFC 5545](https://www.rfc-editor.org/rfc/rfc5545.html) e o link usa o [modelo documentado pelo Google](https://developers.google.com/workspace/calendar/api/concepts/inviting-attendees-to-events).
- **Imagem do perfil:** em Configurações, escolha um recorte da própria carta, com a arte maior no avatar. A carta completa continua no perfil. O servidor guarda só essa preferência e lê a carta atual da conta; não recebe arquivo, URL nem referência a outra carta para o avatar.

## Trocas

Entre em **Trocas** pelo menu da conta ou em **Propor troca** no perfil de outra pessoa. Informe o @, escolha uma carta sua e uma da outra coleção e confira a proposta. A primeira versão permite uma carta por uma carta, incluindo especiais e exclusivas ativas.

A escolha de cartas abre uma galeria com busca e filtro de especiais. Aceitar abre uma confirmação com as duas cartas e a outra pessoa; a transferência só acontece ao confirmar. As propostas mostram o prazo relativo e atualizam a cada 30 segundos enquanto a tela está visível, ou ao voltar para ela, sem apagar o rascunho. Um aviso abre e destaca a proposta exata, inclusive no histórico; só seus participantes podem consultá-la.

Quem recebe pode aceitar ou recusar; quem enviou pode cancelar. O prazo padrão é de 7 dias, com outra data opcional na proposta. As cartas continuam disponíveis até a aceitação, quando a posse é conferida e as duas são transferidas de uma vez. O histórico fica disponível aos participantes. Uma carta entregue pode sair novamente nos packs que a incluam.

Para começar pela carta, abra uma carta da coleção de outro perfil e clique em **Propor troca**. Destinatário e carta desejada já vêm selecionados. Quem recebe pode enviar uma **contraproposta**: a anterior é encerrada e os novos termos precisam ser aceitos pela outra pessoa.

Ao abrir uma carta na Coleção, marque **Quero esta carta** ou **Oferecer para troca**. As listas aparecem no perfil, e **Encontrar trocas** sugere combinações com interesses recíprocos. As marcas acompanham a posse: receber uma carta a remove dos desejos; entregar uma carta a remove das oferecidas. **Avisos** registra propostas, contrapropostas, resultados e vencimentos; o menu mostra os não lidos e atualiza enquanto o site está visível.
