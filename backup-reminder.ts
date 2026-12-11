/** Local backup reminders. Confirmation means the user checked the downloaded file. */
namespace ViceBackup {
  interface BackupMeta { revision: number; confirmedRevision: number; confirmedAt: number; snoozeUntil: number }
  const storageKey = 'meu-vice-backup-reminder-v1', day = 86400000;
  let meta: BackupMeta = {revision:0, confirmedRevision:-1, confirmedAt:0, snoozeUntil:0};
  let pending: {revision:number; at:number} | null = null, snapshot = JSON.stringify(state);
  try { const raw: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null'); if (raw && typeof raw === 'object') { const value = raw as Record<string,unknown>; for (const key of ['revision','confirmedRevision','confirmedAt','snoozeUntil'] as const) { const number = value[key]; if (typeof number === 'number' && Number.isSafeInteger(number) && number >= (key === 'confirmedRevision' ? -1 : 0)) meta[key] = number; } if (meta.confirmedRevision > meta.revision) meta.confirmedRevision = -1; } } catch { /* Optional reminder metadata never changes the diary. */ }
  function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = ''): HTMLElementTagNameMap[K] { const node = document.createElement(tag); node.textContent = text; return node; }
  function remember(): boolean { try { localStorage.setItem(storageKey, JSON.stringify(meta)); return true; } catch { toast('Não foi possível guardar o lembrete. Seu diário não foi alterado.'); return false; } }
  const exportButton = document.getElementById('export') as HTMLButtonElement;
  const controls = element('section'); controls.className = 'backupReminderControls'; controls.setAttribute('aria-label','Status do backup');
  const status = element('p'), help = element('p','O diário fica neste navegador. Baixe o arquivo e confira se ele foi salvo. O lembrete volta após 7 dias ou 10 alterações, se houver mudanças.'); help.className = 'muted';
  const confirmation = element('button','Já conferi: o arquivo foi salvo'); confirmation.type = 'button'; confirmation.id = 'backupConfirm';
  const pendingHint = element('p','Confira o arquivo meu-vice-diario.json na pasta em que seu navegador salvou o download.'); pendingHint.className = 'muted';
  controls.append(status,help,pendingHint,confirmation); exportButton.closest('.backup')!.append(controls);
  const banner = element('aside'); banner.className = 'backupReminderBanner'; banner.setAttribute('aria-label','Lembrete de backup'); banner.hidden = true;
  const title = element('strong','Guarde uma cópia do seu progresso'), message = element('p','Exporte seu diário para preservar visitas, favoritos e anotações fora deste navegador.');
  const actions = element('div'), download = element('button','Exportar diário'), later = element('button','Lembrar amanhã'), bannerConfirm = element('button','Já salvei o arquivo');
  download.className = 'primary'; download.type = later.type = bannerConfirm.type = 'button'; bannerConfirm.hidden = true;
  actions.append(download,later,bannerConfirm); banner.append(title,message,actions); document.body.append(banner);
  export function shouldRemind(now: number, revision: number, confirmedRevision: number, confirmedAt: number, snoozeUntil: number, hasData: boolean): boolean {
    return hasData && revision !== confirmedRevision && now >= snoozeUntil && (confirmedAt === 0 || now - confirmedAt >= 7 * day || revision - confirmedRevision >= 10);
  }
  function render(): void {
    const hasData = state.items.length > 0 || state.events.length > 0 || !!state.map, dirty = meta.revision !== meta.confirmedRevision;
    status.textContent = meta.confirmedAt ? 'Último backup confirmado: ' + new Date(meta.confirmedAt).toLocaleString('pt-BR') + (dirty ? '. Há alterações desde essa cópia.' : '. Seu diário não mudou desde essa cópia.') : hasData ? 'Você ainda não confirmou um backup neste navegador.' : 'Seu diário está vazio. O lembrete aparece quando houver progresso para guardar.';
    confirmation.hidden = pendingHint.hidden = !pending;
    banner.hidden = !shouldRemind(Date.now(),meta.revision,meta.confirmedRevision,meta.confirmedAt,meta.snoozeUntil,hasData);
    bannerConfirm.hidden = !pending;
    message.textContent = pending ? 'O download foi solicitado. Confira se o arquivo foi salvo e confirme abaixo.' : 'Exporte seu diário para preservar visitas, favoritos e anotações fora deste navegador.';
  }
  const originalExport = exportButton.onclick;
  exportButton.onclick = event => {
    try { const revision = meta.revision, at = Date.now(); originalExport?.call(exportButton,event); pending = {revision,at}; render(); toast('Download solicitado. Confira se o arquivo foi salvo antes de confirmar o backup.'); }
    catch { toast('Não foi possível iniciar o download. Tente exportar novamente.'); }
  };
  download.onclick = () => exportButton.click();
  later.onclick = () => { meta.snoozeUntil = Date.now() + day; remember(); render(); };
  function confirm(): void {
    if (!pending) return; meta.confirmedRevision = pending.revision; meta.confirmedAt = pending.at; meta.snoozeUntil = 0; pending = null; remember(); render(); toast(meta.confirmedRevision === meta.revision ? 'Backup confirmado. Guarde o arquivo em um lugar seguro.' : 'Cópia anterior confirmada. Há novas alterações para exportar.');
  }
  confirmation.onclick = bannerConfirm.onclick = confirm;
  document.addEventListener('vice:diary-saved', () => { const next = JSON.stringify(state); if (next !== snapshot) { snapshot = next; meta.revision++; remember(); } render(); });
  window.addEventListener('focus',render); document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  render();
}
