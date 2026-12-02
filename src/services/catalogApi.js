import { ApiError, delay, randomLatency } from './apiUtils';
import { OBJECT_TYPES, SEASONS, DIFFICULTIES, CONSTELLATIONS, SORT_FIELDS, PAGE_SIZES } from './models';

/*
 * Fake API каталога. Данные лежат в /api/objects.json (кэшируется Service Worker'ом),
 * а поиск, фильтры, сортировка и пагинация выполняются здесь, как на сервере.
 */

const DATA_URL = '/api/objects.json';
const CACHE_TTL = 5 * 60 * 1000;

let datasetPromise = null;
const responseCache = new Map();

function loadDataset() {
  if (!datasetPromise) {
    datasetPromise = fetch(DATA_URL)
      .then((res) => {
        if (!res.ok) throw new ApiError('Сервер каталога вернул ошибку', res.status);
        return res.json();
      })
      .catch((error) => {
        datasetPromise = null;
        if (!navigator.onLine) throw new ApiError('Нет подключения к сети', 'offline');
        throw error instanceof ApiError ? error : new ApiError('Каталог временно недоступен', 'network');
      });
  }
  return datasetPromise;
}

const pick = (value, allowed) => (allowed.includes(value) ? value : '');

export function normalizeQuery(params = {}) {
  const page = Math.max(1, parseInt(params.page, 10) || 1);
  const size = PAGE_SIZES.includes(Number(params.size)) ? Number(params.size) : PAGE_SIZES[0];
  const maxMag = Number(params.maxMag);
  return {
    q: String(params.q ?? '').trim().toLowerCase().slice(0, 60),
    type: pick(params.type, Object.keys(OBJECT_TYPES)),
    season: pick(params.season, Object.keys(SEASONS)),
    con: pick(params.con, Object.keys(CONSTELLATIONS)),
    difficulty: pick(params.difficulty, Object.keys(DIFFICULTIES)),
    maxMag: Number.isFinite(maxMag) && maxMag > 0 ? maxMag : null,
    nakedEye: params.nakedEye === 'true' || params.nakedEye === true,
    sort: pick(params.sort, Object.keys(SORT_FIELDS)) || 'messier',
    order: params.order === 'desc' ? 'desc' : 'asc',
    page,
    size,
  };
}

// «м31» на кириллице тоже должно находить M31
const normalizeText = (s) => s.toLowerCase().replace(/м/g, 'm').replace(/\s+/g, '');

function matchesSearch(obj, q) {
  if (!q) return true;
  const needle = normalizeText(q);
  const haystack = normalizeText(
    [obj.title, obj.ngc, obj.name, obj.typeLabel, obj.constellationName].join(' '),
  );
  return haystack.includes(needle) || obj.name.toLowerCase().includes(q);
}

const SORTERS = {
  messier: (a, b) => a.messier - b.messier,
  magnitude: (a, b) => a.magnitude - b.magnitude,
  distance: (a, b) => a.distanceLy - b.distanceLy,
  size: (a, b) => a.sizeArcmin - b.sizeArcmin,
  name: (a, b) => (a.name || a.typeLabel).localeCompare(b.name || b.typeLabel, 'ru') || a.messier - b.messier,
};

function runQuery(all, p) {
  const filtered = all.filter((o) =>
    matchesSearch(o, p.q)
    && (!p.type || o.type === p.type)
    && (!p.season || o.season === p.season)
    && (!p.con || o.constellation === p.con)
    && (!p.difficulty || o.difficulty === p.difficulty)
    && (p.maxMag === null || o.magnitude <= p.maxMag)
    && (!p.nakedEye || o.nakedEye));

  const sorted = [...filtered].sort(SORTERS[p.sort]);
  if (p.order === 'desc') sorted.reverse();

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / p.size));
  const page = Math.min(p.page, totalPages);
  const start = (page - 1) * p.size;

  return {
    items: sorted.slice(start, start + p.size).map(toListItem),
    total,
    page,
    pageSize: p.size,
    totalPages,
  };
}

// В списке отдаём укороченную модель, полная — только в details
function toListItem(o) {
  const { description, ra, dec, raHours, ...rest } = o;
  return rest;
}

/** GET /objects?q=&type=&season=&con=&difficulty=&maxMag=&nakedEye=&sort=&order=&page=&size= */
export async function getObjects(params, { signal } = {}) {
  const query = normalizeQuery(params);
  const key = JSON.stringify(query);
  const cached = responseCache.get(key);
  if (cached && Date.now() - cached.time < CACHE_TTL) return cached.data;

  await delay(randomLatency(), signal);
  const all = await loadDataset();
  const data = runQuery(all, query);
  responseCache.set(key, { time: Date.now(), data });
  return data;
}

/** GET /objects/:id */
export async function getObjectById(id, { signal } = {}) {
  if (!/^m\d{1,3}$/i.test(String(id))) {
    throw new ApiError('Некорректный идентификатор объекта', 400);
  }
  await delay(randomLatency(200, 500), signal);
  const all = await loadDataset();
  const found = all.find((o) => o.id === id.toLowerCase());
  if (!found) throw new ApiError(`Объект ${id.toUpperCase()} не найден в каталоге`, 404);
  return found;
}

/** GET /objects/:id/related */
export async function getRelatedObjects(object, { signal } = {}) {
  await delay(randomLatency(200, 450), signal);
  const all = await loadDataset();
  return all
    .filter((o) => o.id !== object.id && (o.type === object.type || o.constellation === object.constellation))
    .sort((a, b) => Number(b.constellation === object.constellation) - Number(a.constellation === object.constellation)
      || Math.abs(a.magnitude - object.magnitude) - Math.abs(b.magnitude - object.magnitude))
    .slice(0, 4)
    .map(toListItem);
}

/** GET /meta — счётчики для фильтров и главной */
export async function getCatalogMeta({ signal } = {}) {
  await delay(randomLatency(150, 350), signal);
  const all = await loadDataset();
  const count = (key) => all.reduce((acc, o) => ({ ...acc, [o[key]]: (acc[o[key]] || 0) + 1 }), {});
  return {
    total: all.length,
    byType: count('type'),
    bySeason: count('season'),
    byConstellation: count('constellation'),
    nakedEye: all.filter((o) => o.nakedEye).length,
  };
}
