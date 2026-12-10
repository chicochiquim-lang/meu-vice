"use strict";
/** Controles do mapa em português. Preferências são separadas do diário versão 1. */
var ViceMapTools;
(function (ViceMapTools) {
    const preferencesKey = 'meu-vice-map-v1';
    let preferences = ViceCore.defaultMapPreferences();
    try {
        preferences = ViceCore.readMapPreferences(JSON.parse(localStorage.getItem(preferencesKey) ?? 'null'));
    }
    catch { /* Usa padrões sem alterar o diário. */ }
    let activeGroup = '', activeSource = '', activePanel = null, progressTab = 'visited';
    let shortcutsSignature = '';
    const grid = L.layerGroup();
    function node(id) {
        const element = document.getElementById(id);
        if (!element)
            throw Error('Controle não encontrado: ' + id);
        return element;
    }
    function element(tag, content = '', className = '') {
        const result = document.createElement(tag);
        result.textContent = content;
        result.className = className;
        return result;
    }
    function button(label, action, className = '') {
        const result = element('button', label, className);
        result.type = 'button';
        result.onclick = action;
        return result;
    }
    function remember() {
        try {
            localStorage.setItem(preferencesKey, JSON.stringify(preferences));
        }
        catch {
            toast('As configurações não puderam ser salvas neste navegador.');
        }
    }
    const layout = document.querySelector('.worldLayout');
    const sidebar = document.querySelector('.worldSidebar');
    const main = document.querySelector('.worldMain');
    if (!layout || !sidebar || !main)
        throw Error('Área do mapa indisponível.');
    layout.classList.add('enhancedMap');
    const rail = element('nav', '', 'mapToolRail');
    rail.setAttribute('aria-label', 'Ferramentas do mapa');
    const toolIcons = {
        theme: 'M12 3a9 9 0 1 0 9 9c-8 4-13-1-9-9Z',
        layers: 'm2 8 10-5 10 5-10 5Z M2 12l10 5 10-5 M2 16l10 5 10-5',
        progress: 'M4 3h16v18H4Z M8 8l2 2 4-4 M8 15h8 M8 18h5',
        settings: 'M3 6h18 M3 12h18 M3 18h18 M8 3v6 M16 9v6 M10 15v6',
        explore: 'M3 4h7v7H3Z M14 4h7v7h-7Z M3 15h7v6H3Z M14 15h7v6h-7Z',
        plus: 'M12 4v16 M4 12h16', minus: 'M4 12h16',
        reset: 'M3 10a9 9 0 1 1 1 8 M3 3v7h7',
        fullscreen: 'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
        link: 'M10 14l4-4 M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0 M16 8l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0'
    };
    function railButton(label, icon, action) {
        const result = button('', action);
        result.title = label;
        result.setAttribute('aria-label', label);
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS(svg.namespaceURI, 'path');
        path.setAttribute('d', toolIcons[icon] ?? toolIcons.explore ?? '');
        svg.append(path);
        result.append(svg);
        rail.append(result);
        return result;
    }
    railButton('Alternar mapa claro ou escuro', 'theme', () => { preferences.theme = preferences.theme === 'night' ? 'day' : 'night'; applyPreferences(); remember(); });
    for (const panel of ['layers', 'progress', 'settings', 'explore']) {
        const label = { layers: 'Camadas do mapa', progress: 'Meu progresso', settings: 'Configurações do mapa', explore: 'Explorar Meu Vice' }[panel];
        railButton(label, panel, () => openPanel(activePanel === panel ? null : panel));
    }
    railButton('Aproximar mapa', 'plus', () => worldMap?.zoomIn());
    railButton('Afastar mapa', 'minus', () => worldMap?.zoomOut());
    railButton('Ver mapa inteiro', 'reset', () => node('worldReset').click());
    railButton('Tela cheia', 'fullscreen', () => node('worldFullscreen').click());
    railButton('Copiar link da visualização', 'link', () => { void copyMapLink(); });
    main.append(rail);
    const panel = element('section', '', 'mapToolsPanel');
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Painel de ferramentas');
    panel.innerHTML = '<div class="toolsPanelHeader"><h2 id="toolsPanelTitle"></h2><button id="toolsPanelClose" aria-label="Fechar ferramentas">✕</button></div>' +
        '<section id="toolsSettings" hidden><h3>Aparência dos painéis</h3><div id="toolsAppearance" class="segmented"></div><h3>Tamanho dos ícones</h3><div id="toolsMarkerSize" class="segmented"></div><label>Brilho do mapa <output id="toolsBrightnessValue">100%</output><input id="toolsBrightness" type="range" min="40" max="120" step="5"></label><p class="muted">O brilho muda a cartografia; os ícones continuam legíveis.</p><button id="toolsRestore">Restaurar configurações</button></section>' +
        '<section id="toolsLayers" hidden><h3>Cartografia comunitária</h3><div id="toolsTheme" class="segmented"></div><label class="toolsCheck"><input id="toolsShowMarkers" type="checkbox"> Mostrar locais e agrupamentos</label><label class="toolsCheck"><input id="toolsShowGrid" type="checkbox"> Grade de coordenadas</label><p class="muted">A grade aparece a partir do zoom 2. As coordenadas são do mundo do jogo.</p><h3>Ir para coordenadas</h3><div class="coordinateFields"><label>X<input id="toolsX" type="number" min="-16384" max="16384" step="any"></label><label>Y<input id="toolsY" type="number" min="-16384" max="16384" step="any"></label></div><button id="toolsGo">Localizar no mapa</button><p id="toolsCoordinateNotice" role="status" class="muted"></p></section>' +
        '<section id="toolsProgress" hidden><div class="progressTabs" role="tablist" aria-label="Tipo de progresso"><button id="toolsVisitedTab" role="tab">Encontrados</button><button id="toolsFavoritesTab" role="tab">Favoritos</button><button id="toolsCardsTab" role="tab">Coleções</button></div><label>Buscar no progresso<input id="toolsProgressSearch" type="search" placeholder="Nome ou categoria"></label><label id="toolsCollectionStatusLabel" hidden>Locais de cartas<select id="toolsCollectionStatus"><option value="all">Todos</option><option value="pending">Pendentes</option><option value="done">Encontrados</option></select></label><p id="toolsProgressNotice" class="muted"></p><div id="toolsProgressList"></div></section>' +
        '<section id="toolsExplore" hidden><p class="muted">Atalhos para o nosso catálogo e as referências do projeto.</p><div id="toolsExploreLinks" class="exploreLinks"></div></section>';
    main.append(panel);
    node('toolsPanelClose').onclick = () => openPanel(null);
    document.addEventListener('keydown', event => { if (event.key === 'Escape')
        openPanel(null); });
    const summary = element('div', '', 'mapProgressSummary');
    summary.append(button('', () => { progressTab = 'visited'; openPanel('progress'); }, 'summaryVisited'), button('', () => { progressTab = 'favorites'; openPanel('progress'); }, 'summaryFavorites'));
    const cardsSummary = button('', () => { progressTab = 'cards'; openPanel('progress'); }, 'summaryCards');
    summary.append(cardsSummary);
    sidebar.insertBefore(summary, sidebar.querySelector('.worldOptions'));
    const shortcuts = element('nav', '', 'categoryShortcuts');
    shortcuts.setAttribute('aria-label', 'Grupos de locais');
    layout.prepend(shortcuts);
    const groupLabel = element('p', '', 'activeGroupLabel');
    groupLabel.id = 'toolsActiveGroup';
    sidebar.insertBefore(groupLabel, node('worldCategories'));
    const sourceLabel = element('label', 'Fonte dos locais');
    const sourceSelect = element('select');
    sourceSelect.id = 'toolsSource';
    for (const [value, label] of [['', 'Todas as fontes'], ['gtavimap', 'GTAVIMap'], ['gtadb', 'GTADB e colaboradores'], ['gta6help', 'GTA6Help']]) {
        const option = element('option', label);
        option.value = value ?? '';
        sourceSelect.append(option);
    }
    sourceLabel.append(sourceSelect);
    sidebar.insertBefore(sourceLabel, groupLabel);
    sourceSelect.onchange = () => { activeSource = sourceSelect.value; drawWorld(); };
    const hud = element('output', 'Coordenadas do cursor', 'coordinateHud');
    main.append(hud);
    worldMap?.on('mousemove', (event) => {
        const p = ViceCore.mapToGame(event.latlng.lat, event.latlng.lng);
        hud.textContent = 'Cursor · X: ' + Math.round(p.x) + ' · Y: ' + Math.round(p.y);
    });
    worldMap?.on('zoomend', updateGrid);
    function openPanel(kind) {
        activePanel = kind;
        panel.hidden = kind === null;
        for (const [key, id] of [['settings', 'toolsSettings'], ['layers', 'toolsLayers'], ['progress', 'toolsProgress'], ['explore', 'toolsExplore']])
            node(id).hidden = key !== kind;
        const titles = { settings: 'Configurações do mapa', layers: 'Camadas do mapa', progress: 'Meu progresso', explore: 'Explorar Meu Vice' };
        node('toolsPanelTitle').textContent = kind ? titles[kind] : '';
        if (kind)
            node('worldSelection').classList.remove('hasSelection');
        if (kind === 'progress')
            renderProgress();
    }
    ViceMapTools.openPanel = openPanel;
    function segment(id, choices, selected, change) {
        const target = node(id);
        target.replaceChildren();
        for (const [value, label] of choices) {
            const option = button(label, () => change(value));
            option.setAttribute('aria-pressed', String(value === selected));
            target.append(option);
        }
    }
    function updateGrid() {
        grid.clearLayers();
        if (!worldMap || !preferences.showGrid || worldMap.getZoom() < 2) {
            grid.remove();
            return;
        }
        grid.addTo(worldMap);
        for (let coordinate = -16384; coordinate <= 16384; coordinate += 2048) {
            const style = { color: '#e4faff', weight: 1, opacity: .2, interactive: false, dashArray: '4 6' };
            grid.addLayer(L.polyline([ViceCore.gameToMap(coordinate, -16384), ViceCore.gameToMap(coordinate, 16384)], style));
            grid.addLayer(L.polyline([ViceCore.gameToMap(-16384, coordinate), ViceCore.gameToMap(16384, coordinate)], style));
        }
    }
    function applyPreferences() {
        if (!layout)
            return;
        layout.dataset.appearance = preferences.appearance;
        layout.style.setProperty('--marker-scale', { compact: '.8', standard: '1', bold: '1.25' }[preferences.markerSize]);
        if (tileTheme !== preferences.theme) {
            tileTheme = preferences.theme;
            setTiles();
        }
        const tilePane = worldMap?.getPane('tilePane');
        if (tilePane)
            tilePane.style.filter = 'brightness(' + preferences.brightness / 100 + ')';
        node('toolsBrightnessValue').textContent = preferences.brightness + '%';
        node('toolsBrightness').value = String(preferences.brightness);
        node('toolsShowMarkers').checked = preferences.showMarkers;
        node('toolsShowGrid').checked = preferences.showGrid;
        node('worldTheme').textContent = preferences.theme === 'night' ? 'Mapa claro' : 'Mapa escuro';
        segment('toolsAppearance', [['classic', 'Clássico'], ['ambient', 'Ambiente'], ['cinematic', 'Cinema']], preferences.appearance, value => { preferences.appearance = value; applyPreferences(); remember(); });
        segment('toolsMarkerSize', [['compact', 'Compacto'], ['standard', 'Padrão'], ['bold', 'Grande']], preferences.markerSize, value => { preferences.markerSize = value; applyPreferences(); remember(); });
        segment('toolsTheme', [['day', 'Claro'], ['night', 'Escuro']], preferences.theme, value => { preferences.theme = value; applyPreferences(); remember(); });
        updateGrid();
        drawWorld();
    }
    node('toolsBrightness').oninput = () => { preferences.brightness = Number(node('toolsBrightness').value); applyPreferences(); remember(); };
    node('toolsShowMarkers').onchange = () => { preferences.showMarkers = node('toolsShowMarkers').checked; applyPreferences(); remember(); };
    node('toolsShowGrid').onchange = () => { preferences.showGrid = node('toolsShowGrid').checked; applyPreferences(); remember(); };
    node('toolsRestore').onclick = () => { preferences = ViceCore.defaultMapPreferences(); applyPreferences(); remember(); };
    node('worldTheme').onclick = () => { preferences.theme = preferences.theme === 'night' ? 'day' : 'night'; applyPreferences(); remember(); };
    node('toolsGo').onclick = () => {
        const xInput = node('toolsX'), yInput = node('toolsY');
        const x = xInput.valueAsNumber, y = yInput.valueAsNumber;
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 16384 || Math.abs(y) > 16384) {
            node('toolsCoordinateNotice').textContent = 'Informe X e Y entre -16.384 e 16.384.';
            return;
        }
        worldMap?.setView(ViceCore.gameToMap(x, y), 4);
        node('toolsCoordinateNotice').textContent = 'Visualização centralizada nas coordenadas informadas.';
    };
    function renderShortcuts() {
        const groups = new Map();
        for (const location of locations)
            if (!groups.has(location.group))
                groups.set(location.group, location);
        const signature = [...groups.keys()].join('|');
        if (signature === shortcutsSignature)
            return;
        shortcutsSignature = signature;
        shortcuts.replaceChildren();
        const all = button('Todos', () => setGroup(''));
        all.title = 'Todos os grupos';
        shortcuts.append(all);
        for (const [group, location] of groups) {
            const shortcut = button('', () => setGroup(group));
            shortcut.title = groupPT[group] ?? group;
            shortcut.setAttribute('aria-label', shortcut.title);
            shortcut.dataset.group = group;
            shortcut.append(categorySymbol(location.category));
            shortcuts.append(shortcut);
        }
    }
    function setGroup(group) { activeGroup = group; drawWorld(); }
    ViceMapTools.setGroup = setGroup;
    function focusLocation(location) { openPanel(null); showLocation(location, true); }
    function renderSummary() {
        const ids = new Set(locations.map(location => 'catalog:' + location.key));
        const saved = state.items.filter(entry => ids.has(entry.id));
        const visited = saved.filter(entry => entry.done).length, favorites = saved.filter(entry => entry.favorite).length;
        summary.querySelector('.summaryVisited').textContent = '✓ ' + visited.toLocaleString('pt-BR') + ' encontrados';
        summary.querySelector('.summaryFavorites').textContent = '★ ' + favorites.toLocaleString('pt-BR') + ' favoritos';
        const cardIds = new Set(locations.filter(location => location.category.startsWith('cards-')).map(location => 'catalog:' + location.key));
        cardsSummary.textContent = 'Locais de cartas · ' + saved.filter(entry => entry.done && cardIds.has(entry.id)).length + '/' + cardIds.size;
        groupLabel.textContent = activeGroup ? 'Exibindo: ' + (groupPT[activeGroup] ?? activeGroup) : 'Todos os grupos';
        for (const shortcut of shortcuts.querySelectorAll('button'))
            shortcut.setAttribute('aria-pressed', String((shortcut.dataset.group ?? '') === activeGroup));
    }
    function renderProgress() {
        for (const [tab, id] of [['visited', 'toolsVisitedTab'], ['favorites', 'toolsFavoritesTab'], ['cards', 'toolsCardsTab']])
            node(id).setAttribute('aria-selected', String(progressTab === tab));
        node('toolsCollectionStatusLabel').hidden = progressTab !== 'cards';
        const list = node('toolsProgressList');
        list.replaceChildren();
        const saved = new Map(state.items.map(entry => [entry.id, entry]));
        const search = ViceCore.normalizeSearch(node('toolsProgressSearch').value);
        const matches = (location) => !search || ViceCore.normalizeSearch(localName(location) + ' ' + categoryName(location) + ' ' + location.near).includes(search);
        if (progressTab === 'cards') {
            node('toolsProgressNotice').textContent = 'Progresso dos locais de cartas cadastrados. Visitar um ponto não confirma obter uma carta única; este número não é o total oficial da coleção.';
            const groups = new Map(), status = node('toolsCollectionStatus').value;
            for (const location of locations.filter(location => location.category.startsWith('cards-'))) {
                if (!groups.has(location.category))
                    groups.set(location.category, []);
                groups.get(location.category).push(location);
            }
            for (const entries of groups.values()) {
                const filtered = entries.filter(location => matches(location) && (status === 'all' || (status === 'done') === !!saved.get('catalog:' + location.key)?.done));
                if (!filtered.length)
                    continue;
                const details = element('details'), first = entries[0];
                if (!first)
                    continue;
                const found = entries.filter(location => saved.get('catalog:' + location.key)?.done).length;
                details.append(element('summary', categoryName(first) + ' · ' + found + '/' + entries.length));
                for (const location of filtered)
                    details.append(button((saved.get('catalog:' + location.key)?.done ? '✓ ' : '') + localName(location), () => focusLocation(location), 'progressItem'));
                list.append(details);
            }
        }
        else {
            const entries = locations.filter(location => matches(location) && (progressTab === 'visited' ? saved.get('catalog:' + location.key)?.done : saved.get('catalog:' + location.key)?.favorite));
            node('toolsProgressNotice').textContent = entries.length + (progressTab === 'visited' ? ' locais encontrados' : ' locais favoritos') + '. Registros manuais salvos neste navegador.';
            for (const location of entries.slice(0, 200))
                list.append(button(localName(location) + ' · ' + categoryName(location), () => focusLocation(location), 'progressItem'));
            if (entries.length > 200)
                list.append(element('p', 'Use a busca para filtrar os demais locais.', 'muted'));
        }
        if (!list.children.length)
            list.append(element('p', 'Nenhum local nesta seleção.', 'muted'));
    }
    for (const [tab, id] of [['visited', 'toolsVisitedTab'], ['favorites', 'toolsFavoritesTab'], ['cards', 'toolsCardsTab']])
        node(id).onclick = () => { progressTab = tab; renderProgress(); };
    node('toolsProgressSearch').oninput = renderProgress;
    node('toolsCollectionStatus').onchange = renderProgress;
    const explore = node('toolsExploreLinks');
    for (const [label, category] of [['Veículos no mapa', 'standout-vehicles'], ['Armas únicas', 'unique-weapons'], ['Lojas de armas', 'gun-stores'], ['Animais raros', 'rare-animals']]) {
        explore.append(button(label, () => { openPanel(null); showView('catalog'); node('catalogCategory').value = category; node('catalogCategory').dispatchEvent(new Event('input')); }));
    }
    explore.append(button('Todos os locais', () => { openPanel(null); showView('catalog'); }), button('Guias e referências', () => { openPanel(null); showView('sources'); }));
    async function copyMapLink() {
        if (!worldMap)
            return;
        const point = ViceCore.mapToGame(worldMap.getCenter().lat, worldMap.getCenter().lng), url = new URL(location.href);
        url.search = '';
        url.searchParams.set('x', String(Math.round(point.x)));
        url.searchParams.set('y', String(Math.round(point.y)));
        url.searchParams.set('z', String(worldMap.getZoom()));
        try {
            await navigator.clipboard.writeText(url.href);
            toast('Link desta visualização copiado.');
        }
        catch {
            openPanel('layers');
            const input = element('input');
            input.value = url.href;
            input.readOnly = true;
            node('toolsLayers').append(input);
            input.focus();
            input.select();
            toast('Copie o endereço selecionado.');
        }
    }
    const previousFiltered = filteredWorld;
    const previousShowLocation = showLocation;
    showLocation = (location, pan = true) => { openPanel(null); previousShowLocation(location, pan); };
    const previousShowPersonalPoint = showPersonalPoint;
    showPersonalPoint = (entry, pan = false) => { openPanel(null); previousShowPersonalPoint(entry, pan); };
    filteredWorld = () => previousFiltered().filter(location => (!activeGroup || location.group === activeGroup) && (!activeSource || location.source === activeSource));
    const previousDraw = drawWorld;
    drawWorld = () => {
        previousDraw();
        if (!preferences.showMarkers)
            worldLayer?.clearLayers();
        renderShortcuts();
        renderSummary();
        if (activePanel === 'progress')
            renderProgress();
    };
    node('worldAll').addEventListener('click', () => { activeGroup = ''; activeSource = ''; sourceSelect.value = ''; drawWorld(); });
    applyPreferences();
    const params = new URLSearchParams(location.search);
    if (params.has('x') && params.has('y')) {
        const x = Number(params.get('x')), y = Number(params.get('y')), zoom = Number(params.get('z') ?? 3);
        if (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) <= 16384 && Math.abs(y) <= 16384 && zoom >= 0 && zoom <= 7)
            worldMap?.setView(ViceCore.gameToMap(x, y), zoom);
    }
    function getPreferences() { return { ...preferences }; }
    ViceMapTools.getPreferences = getPreferences;
})(ViceMapTools || (ViceMapTools = {}));
