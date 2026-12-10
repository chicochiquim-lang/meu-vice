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

A página final usa HTML, CSS e JavaScript. O núcleo TypeScript é compilado antes da publicação. Leaflet 1.9.4 acompanha o projeto em `vendor`; sua licença está em `vendor/LEAFLET-LICENSE.txt`. O mapa base é carregado de `map.stateofleonida.net/tiles/YANIS/v17`, portanto depende de internet e da disponibilidade dessa fonte.

## Créditos e termos das fontes

- Catálogo: [GTA6Help](https://gta6help.com/map/data/). Seus próprios campos e registros são CC BY 4.0; registros das fontes a seguir mantêm seus termos originais. O arquivo `locations.json` preserva a descrição das fontes e licenças.
- Locais: [GTAVIMap por jeanropke](https://jeanropke.github.io/GTAVIMap/), reutilização conforme os termos da fonte e os direitos dos proprietários do jogo.
- Edificações: [GTA VI Landmarks Data, GTADB e colaboradores](https://map.gtadb.org), CC BY 4.0.
- Cartografia: [YANIS V17 · gtadb.org e todos os colaboradores](https://gtadb.net/gta-6-map/credits/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). As imagens remotas são usadas sem alteração.
- Meu Vice acrescenta interface em português do Brasil, traduções de categorias e nomes genéricos, ícones vetoriais próprios, busca, progresso local e importação de backups. Nomes próprios e coordenadas das fontes são preservados.

Projeto independente, sem vínculo com Sony, Rockstar Games, Take-Two Interactive, GTA6Help ou Vice Mapa. Dados comunitários podem conter posições aproximadas e não garantem cobertura completa do jogo.

## Alinhamento do Yanis V17

Cartografia comunitária de 21000 × 20000 pixels, limites X de -17000 a 4000 e Y de -9000 a 11000, resolução nativa no zoom 6. Configuração pública: https://map.stateofleonida.net/data/maps/yanis.json. As imagens são usadas sem alteração, nas variantes normal e dark. A projeção do Leaflet converte as coordenadas internas existentes para esse enquadramento; as coordenadas, os identificadores e os backups continuam no formato anterior. A precisão de cada ponto continua dependendo da fonte do catálogo.
