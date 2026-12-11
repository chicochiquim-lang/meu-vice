namespace ViceDetails {
  interface Detail { address: string; realPlace: string; tags: string[]; photo: string | null }
  export interface RegionProgress { name: string; total: number; found: number; favorites: number }
  const unknownRegion = 'Região não informada';
  let details = new Map<string, Detail>(), detailStatus: 'loading' | 'ready' | 'error' = 'loading';
  let activeRegion = '', signature = '';
  function node<T extends HTMLElement = HTMLElement>(id: string): T { return document.getElementById(id) as T; }
  function create<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = ''): HTMLElementTagNameMap[K] { const element = document.createElement(tag); element.textContent = text; element.className = className; return element; }
  export function regionOf(item: ViceCore.MapLocation): string {
    return ([item.area, item.near].join(' ').match(/\b(?:Lummox|Leonard|Kelly|Vice-Dale|Mariana) County\b/i)?.[0].replace(/county/i, 'County') ?? (item.area || item.near || '').split(',').pop()?.trim().replace(/\bVice City\b/gi, 'Vice City')) || unknownRegion;
  }
  export function regionProgress(items: readonly ViceCore.MapLocation[], diary: ViceCore.Diary): RegionProgress[] {
    const saved = new Map(diary.items.map(item => [item.id, item])), groups = new Map<string, RegionProgress>();
    for (const item of items) { const name = regionOf(item), row = groups.get(name) ?? {name, total: 0, found: 0, favorites: 0}; row.total++; const entry = saved.get('catalog:' + item.key); if (entry?.done) row.found++; if (entry?.favorite) row.favorites++; groups.set(name, row); }
    return [...groups.values()].sort((a,b) => Number(a.name === unknownRegion) - Number(b.name === unknownRegion) || a.name.localeCompare(b.name, 'pt-BR'));
  }
  const summaryButton = create('button', 'Progresso por região', 'summaryRegions'); summaryButton.id = 'regionsOpen';
  document.querySelector('.mapProgressSummary')!.append(summaryButton);
  const regionSection = create('details', '', 'regionProgress'); regionSection.id = 'regionProgress';
  const regionHeading = create('summary', 'Progresso por região');
  regionSection.append(regionHeading, create('p', 'Locais agrupados pelo condado ou pela localidade informada na fonte. Cidades e condados são grupos separados, sem inferir seus limites. Os percentuais não são a conclusão oficial do jogo.', 'muted'));
  const regionSearch = create('input'); regionSearch.type = 'search'; regionSearch.placeholder = 'Buscar região'; regionSearch.setAttribute('aria-label', 'Buscar região'); regionSection.append(regionSearch); regionSearch.oninput = () => { for (const card of regionList.querySelectorAll<HTMLElement>('.regionCard')) card.hidden = !ViceCore.normalizeSearch(card.dataset.region ?? '').includes(ViceCore.normalizeSearch(regionSearch.value)); };
  const regionList = create('div'); regionList.id = 'regionProgressList'; regionSection.append(regionList); node('toolsProgress').prepend(regionSection);
  summaryButton.onclick = () => { ViceMapTools.openPanel('progress'); regionSection.open = true; renderRegions(); regionSection.scrollIntoView({block:'nearest'}); };
  const filterLabel = create('label', 'Região'), regionFilter = create('select'); regionFilter.id = 'regionFilter'; filterLabel.append(regionFilter);
  node('toolsSource').parentElement!.after(filterLabel);
  regionFilter.onchange = () => { activeRegion = regionFilter.value; drawWorld(); };
  const oldFiltered = filteredWorld;
  filteredWorld = () => oldFiltered().filter(item => !activeRegion || regionOf(item) === activeRegion);
  node('worldAll').addEventListener('click', () => { activeRegion = ''; regionFilter.value = ''; drawWorld(); });
  function renderRegions(): void {
    const rows = regionProgress(locations, state), nextSignature = JSON.stringify(rows);
    if (signature === nextSignature) return; signature = nextSignature;
    regionFilter.replaceChildren(); const all = create('option', 'Todas as regiões'); all.value = ''; regionFilter.append(all);
    regionList.replaceChildren();
    for (const row of rows) {
      const option = create('option', row.name); option.value = row.name; regionFilter.append(option);
      const card = create('article', '', 'regionCard'), percent = Math.round(row.found / row.total * 100);
      card.dataset.region = row.name; card.hidden = !ViceCore.normalizeSearch(row.name).includes(ViceCore.normalizeSearch(regionSearch.value));
      card.append(create('h3', row.name), create('p', row.found.toLocaleString('pt-BR') + ' de ' + row.total.toLocaleString('pt-BR') + ' encontrados · ' + percent + '%'));
      const meter = create('progress'); meter.max = row.total; meter.value = row.found; meter.setAttribute('aria-label', row.name + ': ' + row.found + ' de ' + row.total + ' locais encontrados'); card.append(meter);
      card.append(create('small', (row.total - row.found).toLocaleString('pt-BR') + ' pendentes · ' + row.favorites + ' favoritos'));
      const filter = create('button', 'Ver esta região'); filter.onclick = () => { activeRegion = row.name; regionFilter.value = activeRegion; ViceMapTools.openPanel(null); drawWorld(); const visible = filteredWorld(); if (visible.length && worldMap) worldMap.fitBounds(L.latLngBounds(visible.map(item => L.latLng(ViceCore.gameToMap(item.x,item.y)))), {padding:[35,35],maxZoom:4}); };
      card.append(filter); regionList.append(card);
    }
    regionFilter.value = activeRegion;
    summaryButton.textContent = 'Progresso por região · ' + rows.filter(row => row.found > 0).length + ' exploradas';
  }
  const previousDraw = drawWorld; drawWorld = () => { previousDraw(); renderRegions(); };
  function enrich(item: ViceCore.MapLocation): void {
    const panel = node('worldSelection'); panel.querySelector('.locationEnrichment')?.remove();
    const block = create('section', '', 'locationEnrichment'), data = details.get(item.key);
    block.append(create('h4', 'Sobre este local'));
    if (item.note) block.append(create('p', item.note));
    if (data?.address) block.append(create('p', data.address, 'muted'));
    if (data?.photo) {
      const figure = create('figure'), image = create('img'); image.src = data.photo; image.alt = 'Referência visual de ' + localName(item) + ' no jogo, publicada pelo GTADB'; image.loading = 'lazy'; image.decoding = 'async'; image.width = 640; image.height = 400;
      const caption = create('figcaption', 'Imagem de referência do jogo · GTADB.ORG e colaboradores · CC BY 4.0. Pode refletir uma versão anterior do mapa.');
      image.onerror = () => { image.remove(); caption.textContent = 'A foto não carregou. Tente novamente ao reabrir a ficha.'; };
      const link = create('a', 'Abrir foto'); link.href = data.photo; link.target = '_blank'; link.rel = 'noopener noreferrer'; figure.append(image,caption,link); block.append(figure);
    } else block.append(create('p', detailStatus === 'loading' && item.source === 'gtadb' ? 'Carregando referência visual…' : detailStatus === 'error' && item.source === 'gtadb' ? 'As referências visuais estão indisponíveis no momento.' : 'Ainda não há foto cadastrada para este local.', 'muted'));
    if (data?.realPlace) { block.append(create('h4', 'Referência no mundo real'), create('p', data.realPlace), create('small', 'Associação feita pela comunidade; não confirma uma reprodução exata.', 'muted')); }
    if (data?.tags.length) { const tags = create('div', '', 'locationTags'); for (const tag of data.tags) tags.append(create('span', tag)); block.append(tags); }
    if (data) { const credit = create('a', 'Fonte das referências: GTADB · CC BY 4.0'); credit.href = 'https://github.com/rolux/gtadb.org'; credit.target = '_blank'; credit.rel = 'noopener noreferrer'; block.append(credit); }
    const before = panel.querySelector('.selectionActions'); panel.insertBefore(block, before);
  }
  const previousShow = showLocation; showLocation = (item, pan = true) => { previousShow(item, pan); enrich(item); };
  fetch('landmark-details.json?v=details1').then(response => { if (!response.ok) throw Error(); return response.json() as Promise<unknown>; }).then(raw => {
    if (!raw || typeof raw !== 'object' || !('items' in raw) || !raw.items || typeof raw.items !== 'object') throw Error();
    for (const [key,value] of Object.entries(raw.items)) {
      if (!/^gtadb:L[0-9]+$/.test(key) || !value || typeof value !== 'object') continue;
      const item = value as Record<string,unknown>;
      details.set(key, {address:typeof item.address === 'string' ? item.address.slice(0,1000) : '', realPlace:typeof item.realPlace === 'string' ? item.realPlace.slice(0,1000) : '', tags:Array.isArray(item.tags) ? item.tags.filter((tag): tag is string => typeof tag === 'string').slice(0,30) : [], photo:typeof item.photo === 'string' && /^photos\/gtadb\/L[0-9]+,ig\.jpg$/.test(item.photo) ? item.photo : null});
    }
    detailStatus = 'ready'; if (selectedLocation) enrich(selectedLocation);
  }).catch(() => { detailStatus = 'error'; if (selectedLocation) enrich(selectedLocation); });
  renderRegions(); if (selectedLocation) enrich(selectedLocation);
}
