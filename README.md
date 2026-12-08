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

## Modo Streamer

Entre na conta e abra **Menu da conta → Modo Streamer** (`/streamer`). Escolha carta individual, comparação ou partida, selecione as cartas e confira a prévia. **Mostrar na live** publica; editar cartas, posições ou participantes só altera o rascunho. O rascunho não publicado vive no painel aberto. Ao reabrir, o painel recupera a última configuração publicada e sua visibilidade.

Copie o **Link do OBS** e adicione uma fonte **Navegador** no OBS com essa URL e tamanho **1920 × 1080**. A página tem fundo transparente, não exige login e se adapta a outras dimensões. Mantenha a fonte ativa para receber atualizações. **Ocultar da live** preserva o conteúdo; **Restaurar publicação** reapresenta a última publicação sem incorporar alterações do rascunho. Regenerar o link invalida o anterior: substitua a URL no OBS.

Em **Partida**, consulte partidas ao vivo ou informe um `match_id`. A Deadlock API lista somente até 200 partidas em destaque; a ausência de uma partida não significa que terminou. Confira os dois grupos, o herói e o estado de cada vínculo. A associação usa o Steam ID administrado da carta principal e o `hero_id`, nunca o apelido. Cartas de outro herói são sinalizadas; quando há várias versões, escolha uma explicitamente. Correções manuais afetam somente seu overlay. Clique em um participante e depois em **Destacar jogador** para publicá-lo. **Mostrar este time** e **Voltar aos dois times** também publicam a seleção confirmada.

Se a partida não estiver disponível, use **Montar times manualmente** e **Adicionar participante** em cada lado (até seis). Informe a identificação e o herói e escolha a carta. Sem carta, aparece um espaço neutro, sem atributos ou OVR. Você pode mudar a ordem e a equipe dos participantes. Não há detecção automática de câmera ou encerramento da partida.

Administradores podem informar o vínculo verificado em **Editor → Carta → Steam ID** na carta principal. Aceita `account_id`, SteamID64 em texto, SteamID3, SteamID2 e URL Steam `/profiles/`. As versões usam a identidade da principal; identidades duplicadas ficam pendentes para conferência. O schema atual não conservava o campo Steam da antiga tabela `cards`, removida na migration `0002`; nenhum vínculo é inventado ou preenchido automaticamente.

### Instalação e arquitetura

- Aplicar a nova migration `0021_streamer.sql` com `npm run db:migrate` no ambiente local. Em produção, aplicar somente junto ao futuro deploy autorizado do código.
- Nenhum serviço, segredo ou dependência de runtime adicional. Usa o D1/R2 e `DEADLOCK_API_BASE` existentes.
- `streamer_overlays` guarda o token aleatório de 256 bits, revisão, visibilidade, configuração e snapshot da publicação. Escritas seguem o padrão das funcionalidades pessoais: autenticação e filtro por `user.id`. Somente o cadastro global de jogadores exige administrador.
- `/api/streamer/public/<token>` é somente leitura, não retorna dados privados da conta e usa `no-store`. Valida o token antes do ETag. O polling sequencial de 2,5 s preserva conteúdo em falhas, espera progressivamente até 30 s e limpa a apresentação ao receber 404/410.
- O snapshot contém apenas cartas e recursos selecionados; o overlay não busca o catálogo, a conta, packs ou a API externa. Alterações globais em atributos não mudam uma publicação existente até republicá-la.
- `/api/streamer/matches` consulta `/v1/matches/active` pelo backend. O cache D1 é compartilhado por 30 s, com lease entre instâncias, timeout de 8 s, espera progressiva e respeito a `Retry-After`. Heróis usam o cache existente de seis horas. Falhas e escalações incompletas são indicadas somente no painel. A publicação não é alterada pela consulta.
- Prévia e publicação validam IDs, participantes, limites e cartas existentes no servidor. A revisão evita sobrescrever alterações feitas por outra sessão. Regenerar um link não muda a configuração nem a visibilidade.

Contrato da API consultado em dezembro de 2026: [OpenAPI oficial](https://api.deadlock-api.com/openapi.json), [referência interativa](https://api.deadlock-api.com/docs). São usados `match_id`, `players[].account_id`, `hero_id`, `team_parsed` (ou `team` quando conhecido). Espectadores e participantes sem equipe confiável não são atribuídos silenciosamente a um lado.

### Verificação local

`npm run lint`, `npm run build` e `npm test` incluem os testes de autorização, publicação, Steam IDs, cache externo e polling. A conferência de navegador pode ser repetida com Playwright instalado separadamente:

```bash
npm run build
PW_DIR=/caminho/com/playwright node scripts/test-streamer-browser.mjs
```

`CHROME_PATH` opcional seleciona um Chromium já instalado. O script usa o bundle de produção, D1/R2 efêmeros, sessões separadas e partidas controladas, sem dados de produção. Capturas ficam em `.wrangler/streamer-browser/results/`. Essa conferência é em navegador; não substitui teste dentro do OBS.
