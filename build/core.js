"use strict";
/** Núcleo de dados do Meu Vice. O formato de backup versão 1 permanece compatível. */
var ViceCore;
(function (ViceCore) {
    function defaultMapPreferences() {
        return { appearance: 'classic', theme: 'day', brightness: 100,
            markerSize: 'standard', showGrid: false, showMarkers: true };
    }
    ViceCore.defaultMapPreferences = defaultMapPreferences;
    function readMapPreferences(value) {
        const defaults = defaultMapPreferences();
        if (!record(value))
            return defaults;
        return {
            appearance: value.appearance === 'ambient' || value.appearance === 'cinematic' ? value.appearance : 'classic',
            theme: value.theme === 'night' ? 'night' : 'day',
            brightness: finite(value.brightness) && value.brightness >= 40 && value.brightness <= 120 ? value.brightness : 100,
            markerSize: value.markerSize === 'compact' || value.markerSize === 'bold' ? value.markerSize : 'standard',
            showGrid: typeof value.showGrid === 'boolean' ? value.showGrid : false,
            showMarkers: typeof value.showMarkers === 'boolean' ? value.showMarkers : true
        };
    }
    ViceCore.readMapPreferences = readMapPreferences;
    const activityTypes = ['Missão', 'Coletável', 'Veículo', 'Local', 'Troféu', 'Outro'];
    const record = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
    const text = (value, max) => typeof value === 'string' && value.length <= max;
    const finite = (value) => typeof value === 'number' && Number.isFinite(value);
    const optionalText = (value, max) => value === undefined || text(value, max);
    function isPoint(value) {
        return record(value) && finite(value.x) && finite(value.y);
    }
    ViceCore.isPoint = isPoint;
    function isImagePoint(value) {
        return isPoint(value) && value.x >= 0 && value.x <= 1 && value.y >= 0 && value.y <= 1;
    }
    ViceCore.isImagePoint = isImagePoint;
    function isGamePoint(value) {
        return isPoint(value) && Math.abs(value.x) <= 16384 && Math.abs(value.y) <= 16384 &&
            record(value) && optionalText(value.accuracy, 100) && optionalText(value.checked, 100);
    }
    function isLegacyPoint(value) {
        return isImagePoint(value) && record(value) && text(value.grid, 100) && text(value.url, 2000) &&
            optionalText(value.accuracy, 100) && optionalText(value.checked, 100);
    }
    function isActivity(value) {
        return record(value) && text(value.id, 500) && text(value.name, 140) &&
            typeof value.type === 'string' && activityTypes.includes(value.type) && text(value.notes, 3000) &&
            typeof value.done === 'boolean' && (value.point == null || isImagePoint(value.point)) &&
            (value.favorite === undefined || typeof value.favorite === 'boolean') && optionalText(value.userNotes, 2000) &&
            (value.gamePoint == null || isGamePoint(value.gamePoint)) && (value.legacy == null || isLegacyPoint(value.legacy));
    }
    function isEvent(value) {
        return record(value) && text(value.id, 500) && text(value.text, 4000) &&
            text(value.date, 100) && Number.isFinite(Date.parse(value.date));
    }
    function validateDiary(value) {
        if (!record(value) || value.version !== 1 || !Array.isArray(value.items) || value.items.length > 20000 ||
            !Array.isArray(value.events) || value.events.length > 1000)
            throw Error('Arquivo de diário inválido.');
        if (value.map != null && (!text(value.map, 4000000) ||
            !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value.map)))
            throw Error('Imagem do arquivo inválida.');
        if (!value.items.every(isActivity))
            throw Error('Atividade inválida no arquivo.');
        if (!value.events.every(isEvent))
            throw Error('Histórico inválido no arquivo.');
        // Mantém os objetos originais e campos adicionais de backups anteriores.
        return value;
    }
    ViceCore.validateDiary = validateDiary;
    function emptyDiary() { return { version: 1, items: [], events: [], map: null }; }
    ViceCore.emptyDiary = emptyDiary;
    function loadDiary(storage, key) {
        const raw = storage.getItem(key);
        return raw === null ? null : validateDiary(JSON.parse(raw));
    }
    ViceCore.loadDiary = loadDiary;
    function persistDiary(storage, key, diary) {
        storage.setItem(key, JSON.stringify(validateDiary(diary)));
    }
    ViceCore.persistDiary = persistDiary;
    /** Importação funcional: valida o resultado inteiro antes de substituir os dados da interface. */
    function mergeDiaries(current, incoming) {
        validateDiary(current);
        validateDiary(incoming);
        const items = new Map(current.items.map(item => [item.id, item]));
        const events = new Map(current.events.map(event => [event.id, event]));
        for (const item of incoming.items)
            items.set(item.id, item);
        for (const event of incoming.events)
            events.set(event.id, event);
        const merged = {
            version: 1, items: [...items.values()],
            events: [...events.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 1000),
            map: incoming.map || current.map || null
        };
        return validateDiary(merged);
    }
    ViceCore.mergeDiaries = mergeDiaries;
    function gameToMap(x, y) {
        if (!finite(x) || !finite(y))
            throw Error('Coordenadas inválidas.');
        return [-(16384 - y) / 32, (x + 16384) / 32];
    }
    ViceCore.gameToMap = gameToMap;
    function mapToGame(latitude, longitude) {
        if (!finite(latitude) || !finite(longitude))
            throw Error('Coordenadas inválidas.');
        return { x: longitude * 32 - 16384, y: 16384 + latitude * 32 };
    }
    ViceCore.mapToGame = mapToGame;
    function normalizeSearch(value) {
        return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }
    ViceCore.normalizeSearch = normalizeSearch;
    function oldGrid(point) {
        const column = Math.floor((point.x - .0328) / (.9356 / 9));
        const row = Math.floor((point.y - .0237) / (.9529 / 13));
        return column >= 0 && column < 9 && row >= 0 && row < 13 ?
            'ABCDEFGHIJKLM'.charAt(row) + (column + 1) : 'Fora da grade antiga';
    }
    ViceCore.oldGrid = oldGrid;
    function safeReferenceUrl(value) {
        if (typeof value !== 'string' || value.length > 2000)
            return '';
        try {
            const url = new URL(value);
            return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
        }
        catch {
            return '';
        }
    }
    ViceCore.safeReferenceUrl = safeReferenceUrl;
    function convertLegacy(value) {
        if (!record(value) || !Array.isArray(value.pins) || value.pins.length > 2000 ||
            (value.me != null && !isImagePoint(value.me)))
            throw Error('Formato de backup antigo inválido.');
        const ids = new Set();
        const items = value.pins.map((pin) => {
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
        if (isImagePoint(value.me))
            items.push({
                id: 'legacy:old-player-position', name: 'Minha última posição no mapa antigo', type: 'Outro',
                notes: 'Posição marcada manualmente no projeto antigo. Não representa a posição atual no jogo.',
                point: null, done: false, gamePoint: null,
                legacy: { x: value.me.x, y: value.me.y, grid: oldGrid(value.me), url: '', accuracy: 'Posição manual antiga', checked: '' }
            });
        return items;
    }
    ViceCore.convertLegacy = convertLegacy;
    function isLocation(value) {
        if (!isPoint(value) || !record(value))
            return false;
        return text(value.key, 400) && text(value.name, 1000) && text(value.category, 100) &&
            text(value.categoryName, 200) && text(value.group, 200) && text(value.source, 100) &&
            text(value.mapUrl, 2000) && (value.area == null || text(value.area, 1000)) &&
            (value.near == null || text(value.near, 1000)) && (value.note == null || text(value.note, 10000));
    }
    function validateLocations(value) {
        if (!record(value) || !Array.isArray(value.items) || !text(value.updated, 10) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value.updated) || !value.items.every(isLocation))
            throw Error('Catálogo de locais inválido.');
        const items = value.items;
        if (new Set(items.map(item => item.key)).size !== items.length)
            throw Error('Catálogo com identificadores repetidos.');
        return { items, updated: value.updated };
    }
    ViceCore.validateLocations = validateLocations;
})(ViceCore || (ViceCore = {}));
