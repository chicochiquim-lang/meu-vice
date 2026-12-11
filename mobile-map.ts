namespace ViceMobile {
  const layout = document.querySelector<HTMLElement>('.worldLayout')!, sidebar = document.querySelector<HTMLElement>('.worldSidebar')!;
  const toggle = document.getElementById('worldPanelToggle') as HTMLButtonElement;
  document.getElementById('worldCanvas')!.style.removeProperty('position');
  const media = window.matchMedia('(max-width:999px)');
  sidebar.id = 'mobileMapFilters'; toggle.setAttribute('aria-controls',sidebar.id);
  const close = document.createElement('button'); close.type = 'button'; close.className = 'mobileCloseFilters'; close.textContent = 'Voltar ao mapa'; sidebar.prepend(close);
  function update(): void { const open = !layout.classList.contains('filtersHidden'); toggle.textContent = open ? 'Fechar filtros' : 'Filtros'; toggle.setAttribute('aria-expanded',String(open)); toggle.setAttribute('aria-label',open ? 'Fechar filtros do mapa' : 'Abrir filtros do mapa'); }
  function closeFilters(): void { layout.classList.add('filtersHidden'); update(); worldMap?.invalidateSize(); }
  close.onclick = () => { closeFilters(); toggle.focus(); };
  sidebar.addEventListener('click',event => { if (media.matches && event.target instanceof Element && event.target.closest('.mapProgressSummary button')) closeFilters(); });
  toggle.addEventListener('click',update);
  function resize(): void { if (media.matches) closeFilters(); else { layout.classList.remove('filtersHidden'); update(); } requestAnimationFrame(()=>worldMap?.invalidateSize()); }
  media.addEventListener('change',resize); resize();
}
