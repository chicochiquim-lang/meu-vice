/** Núcleo de dados do Meu Vice. O formato de backup versão 1 permanece compatível. */
namespace ViceCore {
  export interface MapPreferences {
    appearance: 'classic' | 'ambient' | 'cinematic';
    theme: 'day' | 'night'; brightness: number;
    markerSize: 'compact' | 'standard' | 'bold';
    showGrid: boolean; showMarkers: boolean;
  }
  export function defaultMapPreferences(): MapPreferences {
    return { appearance: 'classic', theme: 'day', brightness: 100,
      markerSize: 'standard', showGrid: false, showMarkers: true };
  }
  export function readMapPreferences(value: unknown): MapPreferences {
    const defaults = defaultMapPreferences();
    if (!record(value)) return defaults;
    return {
      appearance: value.appearance === 'ambient' || value.appearance === 'cinematic' ? value.appearance : 'classic',
      theme: value.theme === 'night' ? 'night' : 'day',
      brightness: finite(value.brightness) && value.brightness >= 40 && value.brightness <= 120 ? value.brightness : 100,
      markerSize: value.markerSize === 'compact' || value.markerSize === 'bold' ? value.markerSize : 'standard',
      showGrid: typeof value.showGrid === 'boolean' ? value.showGrid : false,
      showMarkers: typeof value.showMarkers === 'boolean' ? value.showMarkers : true
    };
  }
  export type ActivityType = 'Missão' | 'Coletável' | 'Veículo' | 'Local' | 'Troféu' | 'Outro';
  export interface Point { x: number; y: number }
  export interface GamePoint extends Point { accuracy?: string; checked?: string }
  export interface LegacyPoint extends Point {
    grid: string; url: string; accuracy?: string; checked?: string;
  }
  export interface Activity {
    id: string; name: string; type: ActivityType; notes: string; done: boolean;
    point: Point | null; favorite?: boolean; userNotes?: string;
    legacy?: LegacyPoint; gamePoint?: GamePoint | null;
  }
  export interface DiaryEvent { id: string; text: string; date: string }
  export interface Diary { version: 1; items: Activity[]; events: DiaryEvent[]; map: string | null }
  export interface MapLocation extends Point {
    key: string; name: string; category: string; categoryName: string;
    group: string; source: string; area: string | null; near: string | null;
    note: string | null; mapUrl: string;
  }
  export interface LocationDataset { items: MapLocation[]; updated: string }
  type RecordValue = Record<string, unknown>;
  const activityTypes: readonly string[] = ['Missão', 'Coletável', 'Veículo', 'Local', 'Troféu', 'Outro'];
  const record = (value: unknown): value is RecordValue => typeof value === 'object' && value !== null && !Array.isArray(value);
  const text = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max;
  const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
  const optionalText = (value: unknown, max: number): boolean => value === undefined || text(value, max);
  export function isPoint(value: unknown): value is Point {
    return record(value) && finite(value.x) && finite(value.y);
  }
  export function isImagePoint(value: unknown): value is Point {
    return isPoint(value) && value.x >= 0 && value.x <= 1 && value.y >= 0 && value.y <= 1;
  }
  function isGamePoint(value: unknown): value is GamePoint {
    return isPoint(value) && Math.abs(value.x) <= 16384 && Math.abs(value.y) <= 16384 &&
      record(value) && optionalText(value.accuracy, 100) && optionalText(value.checked, 100);
  }
  function isLegacyPoint(value: unknown): value is LegacyPoint {
    return isImagePoint(value) && record(value) && text(value.grid, 100) && text(value.url, 2000) &&
      optionalText(value.accuracy, 100) && optionalText(value.checked, 100);
  }
  function isActivity(value: unknown): value is Activity {
    return record(value) && text(value.id, 500) && text(value.name, 140) &&
      typeof value.type === 'string' && activityTypes.includes(value.type) && text(value.notes, 3000) &&
      typeof value.done === 'boolean' && (value.point == null || isImagePoint(value.point)) &&
      (value.favorite === undefined || typeof value.favorite === 'boolean') && optionalText(value.userNotes, 2000) &&
      (value.gamePoint == null || isGamePoint(value.gamePoint)) && (value.legacy == null || isLegacyPoint(value.legacy));
  }
  function isEvent(value: unknown): value is DiaryEvent {
    return record(value) && text(value.id, 500) && text(value.text, 4000) &&
      text(value.date, 100) && Number.isFinite(Date.parse(value.date));
  }
  export function validateDiary(value: unknown): Diary {
    if (!record(value) || value.version !== 1 || !Array.isArray(value.items) || value.items.length > 20000 ||
      !Array.isArray(value.events) || value.events.length > 1000) throw Error('Arquivo de diário inválido.');
    if (value.map != null && (!text(value.map, 4000000) ||
      !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value.map))) throw Error('Imagem do arquivo inválida.');
    if (!value.items.every(isActivity)) throw Error('Atividade inválida no arquivo.');
    if (!value.events.every(isEvent)) throw Error('Histórico inválido no arquivo.');
    // Mantém os objetos originais e campos adicionais de backups anteriores.
    return value as unknown as Diary;
  }
  export function emptyDiary(): Diary { return { version: 1, items: [], events: [], map: null }; }
  export function loadDiary(storage: Pick<Storage, 'getItem'>, key: string): Diary | null {
    const raw = storage.getItem(key);
    return raw === null ? null : validateDiary(JSON.parse(raw) as unknown);
  }
  export function persistDiary(storage: Pick<Storage, 'setItem'>, key: string, diary: Diary): void {
    storage.setItem(key, JSON.stringify(validateDiary(diary)));
  }
  /** Importação funcional: valida o resultado inteiro antes de substituir os dados da interface. */
  export function mergeDiaries(current: Diary, incoming: Diary): Diary {
    validateDiary(current); validateDiary(incoming);
    const items = new Map(current.items.map(item => [item.id, item]));
    const events = new Map(current.events.map(event => [event.id, event]));
    for (const item of incoming.items) items.set(item.id, item);
    for (const event of incoming.events) events.set(event.id, event);
    const merged: Diary = {
      version: 1, items: [...items.values()],
      events: [...events.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 1000),
      map: incoming.map || current.map || null
    };
    return validateDiary(merged);
  }
  export function gameToMap(x: number, y: number): [number, number] {
    if (!finite(x) || !finite(y)) throw Error('Coordenadas inválidas.');
    return [-(16384 - y) / 32, (x + 16384) / 32];
  }
  export function mapToGame(latitude: number, longitude: number): Point {
    if (!finite(latitude) || !finite(longitude)) throw Error('Coordenadas inválidas.');
    return { x: longitude * 32 - 16384, y: 16384 + latitude * 32 };
  }
  export function normalizeSearch(value: unknown): string {
    return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  export function oldGrid(point: Point): string {
    const column = Math.floor((point.x - .0328) / (.9356 / 9));
    const row = Math.floor((point.y - .0237) / (.9529 / 13));
    return column >= 0 && column < 9 && row >= 0 && row < 13 ?
      'ABCDEFGHIJKLM'.charAt(row) + (column + 1) : 'Fora da grade antiga';
  }
  export function safeReferenceUrl(value: unknown): string {
    if (typeof value !== 'string' || value.length > 2000) return '';
    try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; }
    catch { return ''; }
  }
  export function convertLegacy(value: unknown): Activity[] {
    if (!record(value) || !Array.isArray(value.pins) || value.pins.length > 2000 ||
      (value.me != null && !isImagePoint(value.me))) throw Error('Formato de backup antigo inválido.');
    const ids = new Set<string>();
    const items: Activity[] = value.pins.map((pin: unknown): Activity => {
      if (!isImagePoint(pin) || !record(pin) || !text(pin.id, 200) || !text(pin.name, 100) || ids.has(pin.id))
        throw Error('Ponto inválido ou repetido no backup antigo.');
      ids.add(pin.id);
      const url = safeReferenceUrl(pin.url);
      return {
        id: 'legacy:' + pin.id, name: pin.name,
        type: pin.kind === 'Missão' ? 'Missão' : ['Colecionável', 'Carta colecionável'].includes(String(pin.kind)) ? 'Coletável' : 'Local',
        notes: ['Importado do projeto Leonida', typeof pin.kind === 'string' ? pin.kind : 'Lugar',
          'Quadrante na imagem antiga: ' + oldGrid(pin), url].filter(Boolean).join('\n').slice(0, 3000),
        point: null, done: pin.done === true, gamePoint: null,
        legacy: { x: pin.x, y: pin.y, grid: oldGrid(pin), url,
          accuracy: typeof pin.accuracy === 'string' ? pin.accuracy.slice(0, 100) : 'Não registrada',
          checked: typeof pin.checked === 'string' ? pin.checked.slice(0, 100) : '' }
      };
    });
    if (isImagePoint(value.me)) items.push({
      id: 'legacy:old-player-position', name: 'Minha última posição no mapa antigo', type: 'Outro',
      notes: 'Posição marcada manualmente no projeto antigo. Não representa a posição atual no jogo.',
      point: null, done: false, gamePoint: null,
      legacy: { x: value.me.x, y: value.me.y, grid: oldGrid(value.me), url: '', accuracy: 'Posição manual antiga', checked: '' }
    });
    return items;
  }
  function isLocation(value: unknown): value is MapLocation {
    if (!isPoint(value) || !record(value)) return false;
    return text(value.key, 400) && text(value.name, 1000) && text(value.category, 100) &&
      text(value.categoryName, 200) && text(value.group, 200) && text(value.source, 100) &&
      text(value.mapUrl, 2000) && (value.area == null || text(value.area, 1000)) &&
      (value.near == null || text(value.near, 1000)) && (value.note == null || text(value.note, 10000));
  }
  export function validateLocations(value: unknown): LocationDataset {
    if (!record(value) || !Array.isArray(value.items) || !text(value.updated, 10) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value.updated) || !value.items.every(isLocation))
      throw Error('Catálogo de locais inválido.');
    const items: MapLocation[] = value.items;
    if (new Set(items.map(item => item.key)).size !== items.length) throw Error('Catálogo com identificadores repetidos.');
    return { items, updated: value.updated };
  }
}
