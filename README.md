# Meu Vice — mapa e diário de jogo

Aplicativo estático para PC, em português do Brasil. Mapa interativo, 10.254 locais de uma base comunitária, 99 categorias, ícones, favoritos, anotações e progresso manual.

Site: https://chicochiquim-lang.github.io/meu-vice/

## Controles do mapa

- Barra de ferramentas: camadas, configurações, progresso, atalhos, zoom, tela cheia e link para a visualização atual.
- Aparências Clássico, Ambiente e Cinema; cartografia clara ou escura, brilho e ícones compactos, padrão ou grandes.
- Grade de coordenadas a partir do zoom 2, indicação das coordenadas do cursor e navegação para X/Y informados.
- Atalhos por grupo e filtro por fonte; painel de encontrados e favoritos com busca.
- Coleções mostram **locais de cartas cadastrados**, separados por categoria. Não são um inventário de cartas únicas, e visitar um ponto não confirma obter uma carta.

As preferências ficam em `meu-vice-map-v1`, separadas do diário `meu-vice-v1`. A grade e os links usam o sistema de coordenadas já adotado pelo mapa. O progresso continua manual e local. Não foi adicionada sincronização por conta nem cartografias com alinhamento não verificado.

## Desenvolvimento com TypeScript

A migração é gradual. O núcleo `core.ts` usa TypeScript em modo estrito e reúne os tipos de atividades, backups e locais, validação de dados externos, armazenamento, mesclagem de diários, importação do projeto antigo e conversão de coordenadas. A interface do mapa continua em JavaScript e usa esse núcleo compilado.

```sh
npm ci
npm run typecheck
npm test
npm run build
```

O compilador gera `build/core.js`, carregado antes da interface. Esse arquivo é versionado para manter a publicação atual do GitHub Pages pela branch `main`, sem exigir um servidor. Depois de alterar `core.ts`, compile e envie tanto a fonte quanto o JavaScript gerado. Não edite `build/core.js` diretamente.

Os testes cobrem compatibilidade dos backups versão 1, favoritos, notas, visitas, importação antiga, rejeição de arquivos inválidos e a conversão das 10.254 coordenadas. A chave do navegador continua `meu-vice-v1`; os dados existentes permanecem no mesmo endereço.

## Publicar no GitHub Pages

1. Crie o repositório `meu-vice` na sua conta GitHub. No plano gratuito, use um repositório público.
2. Envie os arquivos desta pasta para a raiz do repositório, mantendo a pasta `vendor`.
3. Em **Settings → Pages**, escolha **Deploy from a branch**, branch **main** e pasta **/(root)**. Salve.
4. Aguarde o GitHub confirmar a publicação. O endereço esperado, se publicado na conta chicochiquim-lang, é `https://chicochiquim-lang.github.io/meu-vice/`.

Este pacote não é confirmação de publicação. Não inclui `.git`, credenciais, configuração privada de hospedagem nem backups pessoais.

## Transferir seu progresso

Antes de trocar de endereço, no app antigo abra **Conexões → Exportar diário**. No novo endereço, use **Conexões → Importar diário**. O armazenamento do navegador é separado por endereço; o novo site não lê automaticamente o progresso do antigo.

Não envie seus backups pessoais para o repositório. O site publicado será acessível ao público; o progresso pessoal continua armazenado no navegador de cada visitante, sem sincronização pela nuvem ou conexão com PSN/PS5.

## Dependências e funcionamento

A página final usa HTML, CSS e JavaScript. O núcleo TypeScript é compilado antes da publicação. Leaflet 1.9.4 acompanha o projeto em `vendor`; sua licença está em `vendor/LEAFLET-LICENSE.txt`. O mapa base é carregado de arquivos locais em `tiles/gtadb/day`, portanto depende de internet e da disponibilidade dessa fonte.

## Créditos e termos das fontes

- Catálogo: [GTA6Help](https://gta6help.com/map/data/). Seus próprios campos e registros são CC BY 4.0; registros das fontes a seguir mantêm seus termos originais. O arquivo `locations.json` preserva a descrição das fontes e licenças.
- Locais: [GTAVIMap por jeanropke](https://jeanropke.github.io/GTAVIMap/), reutilização conforme os termos da fonte e os direitos dos proprietários do jogo.
- Edificações: [GTA VI Landmarks Data, GTADB e colaboradores](https://map.gtadb.org), CC BY 4.0.
- Cartografia: [GTA VI Map Tiles · gtadb.org e todos os colaboradores](https://github.com/rolux/gtadb.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). As imagens remotas são usadas sem alteração.
- Meu Vice acrescenta interface em português do Brasil, traduções de categorias e nomes genéricos, ícones vetoriais próprios, busca, progresso local e importação de backups. Nomes próprios e coordenadas das fontes são preservados.

Projeto independente, sem vínculo com Sony, Rockstar Games, Take-Two Interactive, GTA6Help ou Vice Mapa. Dados comunitários podem conter posições aproximadas e não garantem cobertura completa do jogo.

## Base Leonida do GTADB e publicação

A cartografia day vem de rolux/gtadb.org, revisão 12a297d7fabe492437eb124c4fb9388a9ca7b432, diretório maps/tiles/6/day. São 31.022 JPEGs (86.207.248 bytes), zoom nativo 0 a 6. Os arquivos originais não são modificados; a opção Escurecido aplica brilho via CSS. Dados/imagens sob CC BY 4.0, com atribuição a gtadb.org e todos os colaboradores. Não há requisições de imagens aos servidores do GTADB.

O fluxo .github/workflows/pages.yml testa o núcleo, baixa a revisão fixa pelo GitHub, valida contagem e tamanho, prepara somente arquivos públicos e publica o artefato no GitHub Pages. Configure Settings → Pages → Source como GitHub Actions. Nunca inclua backups pessoais. O manifesto público tiles/gtadb/source.json registra a origem e a revisão.

Para preparar localmente, faça checkout dessa revisão em uma pasta separada com mapas/tiles/6/day (diretório real: maps/tiles/6/day) e LICENSE-DATA e execute npm ci, npm test e node prepare-pages.cjs CAMINHO_DO_CHECKOUT. A pasta _site precisa estar ausente. O diário continua em meu-vice-v1, e os identificadores e coordenadas são preservados. As posições comunitárias mantêm as limitações das fontes.

## Exploração e revisão do GTADB

Incluídos: visualização 3D em perspectiva plana baseada no Map3DFlat (MIT), desenho manual de percursos, desfazer/inverter/limpar, metros/km ou milhas, tempo estimado por velocidade constante e atalhos. A conversão para tempo de jogo é um fator configurado pelo usuário, sem assumir uma relação oficial do relógio. O estilo Alto contraste é um filtro da cartografia GTA original.

O código adaptado está em vendor/gtadb-map3dflat.js, com a licença em vendor/GTADB-LICENSE.txt. Alterações: tiles locais day, tamanho do contêiner, foco de teclado e cores. O 3D é um plano em perspectiva, sem altimetria. Quando WebGL não está disponível, permanece em 2D. Pins de 3D usam cores de progresso e mostram até 1.500 locais próximos; os ícones detalhados continuam em 2D.

Revisão da fonte 12a297d7fabe492437eb124c4fb9388a9ca7b432: 6.049 registros de landmarks, 5.951 com coordenadas. Dos 5.044 IDs GTADB já presentes no Meu Vice, todos foram localizados na fonte; 2.066 possuem referência de endereço real e 2.404 possuem etiquetas. Existem 913 IDs adicionais com coordenadas, ainda não integrados. A pasta de fotos tem 4.711 arquivos; disponibilidade e licença individual devem ser preservadas numa futura importação seletiva.

Prioridades recomendadas: enriquecer fichas com etiquetas, contraparte real e fotos hospedadas localmente; revisar os 913 novos pontos; ampliar a busca por identificador e etiquetas. API de elevação, geocodificação e mapa estático requer um servidor Flask/Pillow e arquivos api/data excluídos do repositório. A camada gtadb,1 também está excluída pelo .gitignore da fonte. Não há base disponível nessa cópia para rotas automáticas por ruas ou relevo 3D. Esses serviços não foram ativados.

## Fichas e progresso por região

As fichas exibem observações do catálogo, imagem de referência do jogo quando disponível, contraparte real e etiquetas do GTADB. prepare-landmarks.cjs cruza somente os IDs existentes com a revisão fixa da fonte e publica 2.743 JPEGs originais (488.716.382 bytes), sem hotlinking. Os créditos e o link CC BY 4.0 aparecem em cada ficha. Ausência de foto e falha de carregamento têm estados próprios. As referências da comunidade não confirmam reprodução exata nem posição definitiva.

Progresso por região usa o condado explicitamente informado em area/near; na ausência dele, usa a localidade final do endereço informado. Cidades e condados permanecem grupos distintos, sem inferir limites ou equivalência geográfica. São 70 grupos no catálogo atual, incluindo Região não informada (446 locais sem área). O painel inclui busca por região. As contagens usam todo o catálogo e as visitas/favoritos atuais, independentes dos filtros; os percentuais não são a conclusão oficial do jogo. O filtro de região combina com categoria, fonte, busca e estado. Mostrar tudo remove o filtro de região. O diário e os backups versão 1 mantêm seus identificadores.

## Lembrete de backup local

O app mostra um lembrete quando há dados e nenhum backup confirmado; depois, volta após 7 dias ou 10 alterações, se o diário mudou. Lembrar amanhã adia por 24 horas. Exportar solicita o download JSON versão 1 existente; o app só registra uma cópia como confirmada depois que a pessoa informa ter conferido o arquivo salvo. O status fica em Conexões. Metadados do lembrete ficam em meu-vice-backup-reminder-v1, separados do diário e dos backups. O app não confirma automaticamente o destino do download e não envia o diário para a nuvem.

## Mapa no celular

A navegação do mapa tem largura própria para não herdar o menu principal em telas pequenas. Até 999 px, o mapa inicia com filtros recolhidos; Filtros e Voltar ao mapa abrem e fecham o painel. A navegação principal desliza horizontalmente. Os painéis de detalhes, configurações e medição têm altura limitada e rolagem interna. Preferências e progresso permanecem os mesmos.
