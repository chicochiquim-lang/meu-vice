/** Additional exploration tools. Diary storage and location identities stay unchanged. */
namespace ViceExplore {
  interface Preferences { unit: 'm' | 'mi'; clock: 'real' | 'game'; style: 'gta' | 'contrast'; speed: number; ratio: number }
  interface Landmark { id: string; igCoordinates: [number, number]; color: string; count: number; iconPath?: string; done?: boolean; favorite?: boolean }
  interface FlatView { element: HTMLElement; show(): void; hide(): void; set(options: Record<string, unknown>): void; get(): {x: number; y: number; z: number}; addEventListener(name: string, callback: EventListener): void }
  const storageKey = 'meu-vice-explore-v1';
  let preferences: Preferences = {unit: 'm', clock: 'real', style: 'gta', speed: 50, ratio: 1};
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (value && typeof value === 'object') {
      const saved = value as Record<string, unknown>;
      preferences = {unit: saved.unit === 'mi' ? 'mi' : 'm', clock: saved.clock === 'game' ? 'game' : 'real', style: saved.style === 'contrast' ? 'contrast' : 'gta', speed: bounded(saved.speed, 1, 300, 50), ratio: bounded(saved.ratio, .1, 120, 1)};
    }
  } catch { /* Invalid optional settings do not affect the diary. */ }
  let dimension: '2d' | '3d' = '2d', flat: FlatView | null = null, syncing = false, measuring = false;
  const clusters = new Map<string, ViceCore.Point>();
  const points: ViceCore.Point[] = [], route = L.layerGroup().addTo(worldMap!);
  function bounded(value: unknown, min: number, max: number, fallback: number): number { return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max ? value : fallback; }
  function node<T extends HTMLElement = HTMLElement>(id: string): T { const found = document.getElementById(id); if (!found) throw Error('Controle ausente: ' + id); return found as T; }
  function remember(): void { try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { toast('Não foi possível salvar estas preferências.'); } }
  function segment(id: string, choices: ReadonlyArray<readonly [string, string]>, current: string, change: (value: string) => void): void {
    const group = node(id); group.replaceChildren();
    for (const [value, label] of choices) { const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.setAttribute('aria-pressed', String(value === current)); button.onclick = () => change(value); group.append(button); }
  }
  const settings = document.createElement('section'); settings.className = 'exploreSettings';
  settings.innerHTML = '<h3>Visualização</h3><div id="exploreDimension" class="segmented viewDimension" aria-label="Dimensão do mapa"></div><p id="explore3dNotice" class="exploreHelp">3D em perspectiva: mapa plano inclinado, sem relevo de terreno. Arraste para mover; Ctrl + arraste para girar e inclinar.</p><h3>Estilo da cartografia</h3><div id="exploreStyle" class="segmented"></div><p class="exploreHelp">As duas opções usam a mesma cartografia; Alto contraste destaca as cores.</p><h3>Distância</h3><div id="exploreUnit" class="segmented"></div><h3>Duração estimada</h3><div id="exploreClock" class="segmented"></div><label id="exploreRatioLabel" hidden>Fator do relógio do jogo<input id="exploreRatio" type="number" min="0.1" max="120" step="0.1"><small class="exploreHelp">Horas de jogo por hora real. Ajuste manual; não há fator oficial configurado.</small></label><button id="exploreMeasure">Medir percurso no mapa</button><h3>Atalhos de teclado</h3><dl class="shortcutList"><dt>F</dt><dd>Buscar local</dd><dt>D</dt><dd>Abrir medição</dd><dt>R</dt><dd>Inverter percurso</dd><dt>,</dt><dd>Configurações</dd><dt>Esc</dt><dd>Fechar painéis e parar medição</dd><dt>0–7</dt><dd>Definir zoom</dd><dt>+ / −</dt><dd>Aproximar / afastar</dd><dt>Setas</dt><dd>Mover o mapa</dd></dl>';
  node('toolsSettings').append(settings);
  const main = document.querySelector<HTMLElement>('.worldMain')!;
  const host = document.createElement('div'); host.className = 'perspectiveHost'; host.hidden = true; main.append(host);
  const note = document.createElement('p'); note.className = 'perspectiveNote'; note.textContent = '3D em perspectiva · Ctrl + arraste para girar · clique nos grupos para aproximar'; host.append(note);
  const panel = document.createElement('section'); panel.className = 'routePanel'; panel.hidden = true; panel.setAttribute('aria-label', 'Medição de percurso');
  panel.innerHTML = '<div class="titleRow"><h2>Medir percurso</h2><button id="routeClose" aria-label="Fechar medição">✕</button></div><p class="exploreHelp">Trace o caminho clicando no mapa 2D. Os segmentos são retos e não seguem ruas automaticamente.</p><div class="routeActions"><button id="routeToggle">Começar a traçar</button><button id="routeSelected">Adicionar local selecionado</button></div><div class="routeStats"><div><small>Distância traçada</small><strong id="routeDistance">—</strong></div><div><small id="routeTimeLabel">Tempo real estimado</small><strong id="routeDuration">—</strong></div></div><div class="routeSpeedRow"><label>Velocidade (km/h)<input id="routeSpeed" type="number" min="1" max="300" step="1"></label><label>Unidade<select id="routeUnits"><option value="m">Metros / km</option><option value="mi">Milhas</option></select></label></div><p class="exploreHelp">Estimativa com velocidade constante, sem trânsito ou paradas. Usa 1 unidade do mundo ≈ 1 metro.</p><ol id="routePoints"></ol><div class="routeActions"><button id="routeUndo">Desfazer ponto</button><button id="routeReverse">Inverter</button><button id="routeClear">Limpar percurso</button></div>';
  main.append(panel);
  const measureButton = document.createElement('button'); measureButton.type = 'button'; measureButton.textContent = '↔'; measureButton.title = 'Medir percurso'; measureButton.setAttribute('aria-label', 'Medir percurso'); measureButton.onclick = openMeasurement;
  document.querySelector('.mapToolRail')!.append(measureButton);
  function render(): void {
    segment('exploreDimension', [['2d', '2D'], ['3d', '3D · perspectiva']], dimension, value => setDimension(value === '3d' ? '3d' : '2d'));
    segment('exploreStyle', [['gta', 'Original GTA'], ['contrast', 'Alto contraste']], preferences.style, value => { preferences.style = value === 'contrast' ? 'contrast' : 'gta'; remember(); render(); });
    segment('exploreUnit', [['m', 'Metros / km'], ['mi', 'Milhas']], preferences.unit, value => { preferences.unit = value === 'mi' ? 'mi' : 'm'; remember(); render(); });
    segment('exploreClock', [['real', 'Tempo real'], ['game', 'Tempo de jogo']], preferences.clock, value => { preferences.clock = value === 'game' ? 'game' : 'real'; remember(); render(); });
    node('exploreRatioLabel').hidden = preferences.clock !== 'game'; node<HTMLInputElement>('exploreRatio').value = String(preferences.ratio);
    node<HTMLInputElement>('routeSpeed').value = String(preferences.speed); node<HTMLSelectElement>('routeUnits').value = preferences.unit;
    const pane = worldMap?.getPane('tilePane');
    document.querySelector<HTMLElement>('.worldLayout')!.dataset.cartographyStyle = preferences.style;
    if (pane) pane.style.filter = pane.style.filter.replace(/ contrast\(1\.35\) saturate\(0?\.6\)/g, '') + (preferences.style === 'contrast' ? ' contrast(1.35) saturate(.6)' : '');
    if (flat && pane) flat.element.style.filter = pane.style.filter;
    renderRoute();
  }
  function setMeasuring(value: boolean): void { measuring = value; node('worldCanvas').classList.toggle('measuring', value); node('routeToggle').textContent = value ? 'Pausar traçado' : 'Começar a traçar'; node('routeToggle').setAttribute('aria-pressed', String(value)); }
  function openMeasurement(): void { setDimension('2d'); ViceMapTools.openPanel(null); panel.hidden = false; setMeasuring(true); renderRoute(); }
  function addPoint(point: ViceCore.Point): void { if (points.length >= 200) { toast('Limite de 200 pontos por percurso.'); return; } if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return; points.push({...point}); renderRoute(); }
  export function pathDistance(path: ReadonlyArray<ViceCore.Point>): number { let distance = 0; for (let i = 1; i < path.length; i++) { const a = path[i - 1]!, b = path[i]!; distance += Math.hypot(b.x - a.x, b.y - a.y); } return distance; }
  export function estimateSeconds(distance: number, speed: number, ratio = 1): number { return distance / (speed / 3.6) * ratio; }
  function formatDistance(distance: number): string { return preferences.unit === 'mi' ? (distance / 1609.344).toLocaleString('pt-BR', {maximumFractionDigits: 2}) + ' mi' : distance >= 1000 ? (distance / 1000).toLocaleString('pt-BR', {maximumFractionDigits: 2}) + ' km' : Math.round(distance).toLocaleString('pt-BR') + ' m'; }
  function formatTime(seconds: number): string { const minutes = Math.max(1, Math.round(seconds / 60)); return minutes < 60 ? '≈ ' + minutes + ' min' : '≈ ' + Math.floor(minutes / 60) + ' h ' + minutes % 60 + ' min'; }
  function renderRoute(): void {
    const distance = pathDistance(points); node('routeDistance').textContent = points.length > 1 ? formatDistance(distance) : '—';
    node('routeTimeLabel').textContent = preferences.clock === 'game' ? 'Tempo de jogo · ' + preferences.ratio + '×' : 'Tempo real estimado';
    node('routeDuration').textContent = points.length > 1 ? formatTime(estimateSeconds(distance, preferences.speed, preferences.clock === 'game' ? preferences.ratio : 1)) : '—';
    node('routePoints').replaceChildren(); route.clearLayers();
    points.forEach((point, index) => { const li = document.createElement('li'); li.textContent = (index + 1) + ' · X: ' + Math.round(point.x) + ' · Y: ' + Math.round(point.y); node('routePoints').append(li); route.addLayer(L.circleMarker(ViceCore.gameToMap(point.x, point.y), {radius: 5, color: '#ffdb86', fillOpacity: 1, interactive: false})); });
    if (points.length > 1) route.addLayer(L.polyline(points.map(point => ViceCore.gameToMap(point.x, point.y)), {color: '#ffdb86', weight: 4, interactive: false}));
    for (const id of ['routeUndo', 'routeReverse', 'routeClear']) node<HTMLButtonElement>(id).disabled = !points.length;
  }
  node('routeClose').onclick = () => { panel.hidden = true; setMeasuring(false); };
  node('routeToggle').onclick = () => setMeasuring(!measuring);
  node('routeSelected').onclick = () => { if (!selectedLocation) { toast('Selecione um local do mapa primeiro.'); return; } addPoint({x: selectedLocation.x, y: selectedLocation.y}); };
  node('routeUndo').onclick = () => { points.pop(); renderRoute(); }; node('routeReverse').onclick = () => { points.reverse(); renderRoute(); }; node('routeClear').onclick = () => { points.length = 0; renderRoute(); };
  node('exploreMeasure').onclick = openMeasurement;
  node<HTMLInputElement>('routeSpeed').onchange = () => { preferences.speed = bounded(node<HTMLInputElement>('routeSpeed').valueAsNumber, 1, 300, preferences.speed); remember(); render(); };
  node<HTMLSelectElement>('routeUnits').onchange = () => { preferences.unit = node<HTMLSelectElement>('routeUnits').value === 'mi' ? 'mi' : 'm'; remember(); render(); };
  node<HTMLInputElement>('exploreRatio').onchange = () => { preferences.ratio = bounded(node<HTMLInputElement>('exploreRatio').valueAsNumber, .1, 120, preferences.ratio); remember(); render(); };
  worldMap?.on('click', (event: L.LeafletMouseEvent) => { if (measuring && !placingLegacy) addPoint(ViceCore.mapToGame(event.latlng.lat, event.latlng.lng)); });
  function refreshPins(): void {
    if (!flat || dimension !== '3d') return;
    const view = flat.get(), shown = ViceMapTools.getPreferences().showMarkers;
    const entries = new Map(state.items.map(item => [item.id, item]));
    const cells = new Map<string, ViceCore.MapLocation[]>(), size = 2400 / 2 ** view.z;
    clusters.clear();
    if (shown) for (const item of filteredWorld()) { const key = view.z >= 5 ? item.key : Math.floor(item.x / size) + ':' + Math.floor(item.y / size); const cell = cells.get(key) ?? []; cell.push(item); cells.set(key, cell); }
    const pins: Landmark[] = Array.from(cells, ([key, items]) => { const item = items[0]!; const entry = entries.get('catalog:' + item.key); const x = items.reduce((sum, item) => sum + item.x, 0) / items.length, y = items.reduce((sum, item) => sum + item.y, 0) / items.length; const id = items.length > 1 ? 'cluster:' + key : item.key; if (items.length > 1) clusters.set(id, {x, y}); return {id, igCoordinates: [x, y] as [number, number], color: items.length > 1 ? '91e7d1' : entry?.done ? 'ff79b5' : entry?.favorite ? 'ffdb86' : '91e7d1', count: items.length}; }).sort((a, b) => Math.hypot(a.igCoordinates[0] - view.x, a.igCoordinates[1] - view.y) - Math.hypot(b.igCoordinates[0] - view.x, b.igCoordinates[1] - view.y)).slice(0, 1500);
    const pinLocations = new Map(filteredWorld().map(item => [item.key, item]));
    for (const pin of pins) { if (pin.count > 1) { pin.color = 'e9c779'; continue; } const item = pinLocations.get(pin.id); if (!item) continue; const visual = categoryVisuals[item.category] ?? categoryVisuals.personal; const entry = entries.get('catalog:' + item.key); if (visual) { pin.color = visual.color.slice(1); pin.iconPath = iconPaths[visual.glyph] ?? ''; } pin.done = !!entry?.done; pin.favorite = !!entry?.favorite; }
    flat.set({landmarks: pins, currentLandmarks: pins});
  }
  function syncFlatView(): void { if (!flat || !worldMap) return; const view = flat.get(); syncing = true; worldMap.setView(ViceCore.gameToMap(view.x, view.y), view.z, {animate: false}); syncing = false; refreshPins(); }
  function setDimension(next: '2d' | '3d'): void {
    if (!worldMap || next === dimension) return;
    if (next === '3d') {
      setMeasuring(false); panel.hidden = true; host.hidden = false;
      const center = ViceCore.mapToGame(worldMap.getCenter().lat, worldMap.getCenter().lng);
      try {
        if (!flat) {
          flat = new gtadb.Map3DFlat({parentElement: host, tileRoot: 'tiles/gtadb', tileSet: 'day', v: 6, x: center.x, y: center.y, z: Math.min(6, worldMap.getZoom()), skyColor: [47, 144, 176], focused: false});
          flat.addEventListener('select', (event: Event) => { const id = (event as CustomEvent<{id: string | null}>).detail.id; const cluster = id ? clusters.get(id) : null; if (cluster && flat) { flat.set({x: cluster.x, y: cluster.y, z: Math.min(6, flat.get().z + 1)}); syncFlatView(); return; } const item = locations.find(location => location.key === id); if (item) showLocation(item, false); });
          flat.addEventListener('mapchangeend', syncFlatView);
        }
        flat.set({x: center.x, y: center.y, z: Math.min(6, worldMap.getZoom()), focused: false}); flat.show(); node('worldCanvas').style.visibility = 'hidden'; dimension = '3d'; refreshPins();
      } catch {
        flat = null; host.querySelector('#map3d')?.remove(); host.hidden = true; node('worldCanvas').style.visibility = ''; node('explore3dNotice').textContent = 'O navegador não disponibilizou WebGL. O mapa 2D continua disponível.'; toast('3D indisponível neste navegador.');
      }
    } else { const last = flat?.get(); flat?.hide(); host.hidden = true; node('worldCanvas').style.visibility = ''; dimension = '2d'; worldMap.invalidateSize(); if (last) worldMap.setView(ViceCore.gameToMap(last.x, last.y), last.z, {animate: false}); }
    render();
  }
  worldMap?.on('moveend', () => { if (dimension !== '3d' || !flat || syncing || !worldMap) return; const center = ViceCore.mapToGame(worldMap.getCenter().lat, worldMap.getCenter().lng); flat.set({x: center.x, y: center.y, z: Math.min(6, worldMap.getZoom())}); refreshPins(); });
  const beforeDraw = drawWorld; drawWorld = () => { beforeDraw(); refreshPins(); };
  node('toolsRestore').addEventListener('click', () => { preferences = {unit: 'm', clock: 'real', style: 'gta', speed: 50, ratio: 1}; setDimension('2d'); remember(); render(); });
  const tilePane = worldMap?.getPane('tilePane');
  if (tilePane) new MutationObserver(() => { if (flat) flat.element.style.filter = tilePane.style.filter; }).observe(tilePane, {attributes: true, attributeFilter: ['style']});
  const beforeShow = showLocation; showLocation = (location, pan = true) => { beforeShow(location, pan); flat?.set({selected: location.key}); };
  document.querySelectorAll('nav button').forEach(button => button.addEventListener('click', () => { if (node('worldView').hidden) { flat?.set({focused: false}); setMeasuring(false); } }));
  document.addEventListener('keydown', event => {
    const target = event.target as HTMLElement | null;
    if (node('worldView').hidden || event.altKey || event.ctrlKey || event.metaKey || target?.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target?.tagName ?? '')) return;
    let handled = true;
    if (event.key.toLowerCase() === 'f') { node<HTMLInputElement>('worldSearch').focus(); }
    else if (event.key.toLowerCase() === 'd') openMeasurement();
    else if (event.key.toLowerCase() === 'r') { points.reverse(); renderRoute(); }
    else if (event.key === ',') ViceMapTools.openPanel('settings');
    else if (event.key === 'Escape') { panel.hidden = true; setMeasuring(false); ViceMapTools.openPanel(null); document.querySelector<HTMLButtonElement>('.closeDetails')?.click(); }
    else if (/^[0-7]$/.test(event.key)) { const zoom = Number(event.key); if (dimension === '3d') flat?.set({z: Math.min(6, zoom)}); else worldMap?.setZoom(zoom); }
    else if (event.key === '+' || event.key === '=') { if (dimension === '3d' && flat) flat.set({z: Math.min(6, flat.get().z + 1)}); else worldMap?.zoomIn(); }
    else if (event.key === '-') { if (dimension === '3d' && flat) flat.set({z: Math.max(0, flat.get().z - 1)}); else worldMap?.zoomOut(); }
    else if (dimension === '2d') { const directions: Record<string, [number, number]> = {ArrowLeft: [-80, 0], a: [-80, 0], ArrowRight: [80, 0], d: [80, 0], ArrowUp: [0, -80], w: [0, -80], ArrowDown: [0, 80], s: [0, 80]}; const offset = directions[event.key]; if (offset) worldMap?.panBy(offset, {animate: false}); else handled = false; }
    else handled = false;
    if (handled) { if (dimension === '3d' && /^[0-7+=-]$/.test(event.key)) syncFlatView(); event.preventDefault(); event.stopImmediatePropagation(); }
  });
  render();
}
declare const gtadb: {Map3DFlat: new (options: Record<string, unknown>) => {element: HTMLElement; show(): void; hide(): void; set(options: Record<string, unknown>): void; get(): {x: number; y: number; z: number}; addEventListener(name: string, callback: EventListener): void}};
declare const selectedLocation: ViceCore.MapLocation | null;
declare const placingLegacy: string | null;
declare const categoryVisuals: Record<string, {glyph: string; color: string}>;
declare const iconPaths: Record<string, string>;
