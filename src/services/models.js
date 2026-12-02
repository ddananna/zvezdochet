/**
 * Модели данных приложения.
 *
 * @typedef {Object} SkyObject — объект каталога Мессье (GET /api/objects.json)
 * @property {string} id            "m31"
 * @property {number} messier       31
 * @property {string} title         "M31"
 * @property {string} ngc           "NGC 224"
 * @property {string} name          собственное имя или ""
 * @property {'galaxy'|'globular'|'open'|'planetary'|'nebula'|'remnant'|'other'} type
 * @property {string} subtype       подтип галактики (S, SB, E, L, I) или ""
 * @property {string} constellation код созвездия ("And")
 * @property {number} magnitude     видимая звёздная величина
 * @property {number} distanceLy    расстояние, св. лет
 * @property {number} sizeArcmin    угловой размер, угл. минуты
 * @property {string} ra            прямое восхождение
 * @property {string} dec           склонение
 * @property {number} decDeg        склонение в градусах
 * @property {'winter'|'spring'|'summer'|'autumn'} season
 * @property {'easy'|'medium'|'hard'} difficulty
 * @property {boolean} nakedEye
 * @property {number} maxAltitude   высота кульминации на широте 43° (Алматы)
 * @property {string} description
 *
 * @typedef {Object} Telescope — users/{uid}/telescopes/{id}
 * @property {string} id
 * @property {string} name
 * @property {keyof typeof TELESCOPE_TYPES} type
 * @property {number} aperture      мм
 * @property {number} focalLength   мм
 * @property {keyof typeof MOUNTS} mount
 * @property {string} notes
 *
 * @typedef {Object} SessionResult
 * @property {string} objectId
 * @property {boolean} seen
 * @property {number} quality       0–100
 * @property {number} chance        расчётная вероятность 0–100
 * @property {string} verdict
 *
 * @typedef {Object} ObservingSession — users/{uid}/sessions/{id}
 * @property {string} id
 * @property {string} title
 * @property {string} date          YYYY-MM-DD
 * @property {string} site
 * @property {number} bortle        1–9
 * @property {number} seeing        1–5
 * @property {number} moon          0–100 %
 * @property {string} telescopeId
 * @property {{name:string, aperture:number, type:string}} telescope снимок на момент планирования
 * @property {Array<{id:string,title:string,name:string,type:string,magnitude:number,sizeArcmin:number,decDeg:number}>} targets
 * @property {'planned'|'completed'} status
 * @property {SessionResult[]} results
 * @property {number} durationMin
 *
 * @typedef {Object} Favorite — users/{uid}/favorites/{objectId}
 * @property {string} objectId
 * @property {string} title
 * @property {string} name
 * @property {string} type
 * @property {number} magnitude
 * @property {string} note
 */

export const OBJECT_TYPES = {
  galaxy: { label: 'Галактика', plural: 'Галактики', color: '#9d8cff' },
  globular: { label: 'Шаровое скопление', plural: 'Шаровые скопления', color: '#f5c46b' },
  open: { label: 'Рассеянное скопление', plural: 'Рассеянные скопления', color: '#7cc8ff' },
  planetary: { label: 'Планетарная туманность', plural: 'Планетарные туманности', color: '#5fd3a5' },
  nebula: { label: 'Диффузная туманность', plural: 'Диффузные туманности', color: '#ff7aa8' },
  remnant: { label: 'Остаток сверхновой', plural: 'Остатки сверхновых', color: '#ff9a5c' },
  other: { label: 'Звёзды и астеризмы', plural: 'Звёзды и астеризмы', color: '#c9cde0' },
};

export const GALAXY_SUBTYPES = {
  S: 'Спиральная',
  SB: 'Спиральная с перемычкой',
  E: 'Эллиптическая',
  L: 'Линзовидная',
  I: 'Неправильная',
};

export const SEASONS = { winter: 'Зима', spring: 'Весна', summer: 'Лето', autumn: 'Осень' };

export const DIFFICULTIES = { easy: 'Лёгкий', medium: 'Средний', hard: 'Сложный' };

export const CONSTELLATIONS = {
  And: 'Андромеда', Aqr: 'Водолей', Aur: 'Возничий', Cnc: 'Рак', CVn: 'Гончие Псы',
  CMa: 'Большой Пёс', Cap: 'Козерог', Cas: 'Кассиопея', Cet: 'Кит', Com: 'Волосы Вероники',
  Cyg: 'Лебедь', Dra: 'Дракон', Gem: 'Близнецы', Her: 'Геркулес', Hya: 'Гидра',
  Leo: 'Лев', Lep: 'Заяц', Lyr: 'Лира', Mon: 'Единорог', Oph: 'Змееносец',
  Ori: 'Орион', Peg: 'Пегас', Per: 'Персей', Psc: 'Рыбы', Pup: 'Корма',
  Sge: 'Стрела', Sgr: 'Стрелец', Sco: 'Скорпион', Sct: 'Щит', Ser: 'Змея',
  Tau: 'Телец', Tri: 'Треугольник', UMa: 'Большая Медведица', Vir: 'Дева', Vul: 'Лисичка',
};

export const SORT_FIELDS = {
  messier: 'Номер Мессье',
  magnitude: 'Яркость',
  distance: 'Расстояние',
  size: 'Угловой размер',
  name: 'Название',
};

export const PAGE_SIZES = [12, 24, 48];

export const TELESCOPE_TYPES = {
  refractor: 'Рефрактор',
  reflector: 'Рефлектор Ньютона',
  sct: 'Шмидт-Кассегрен',
  maksutov: 'Максутов-Кассегрен',
  binoculars: 'Бинокль',
};

export const MOUNTS = {
  altaz: 'Альт-азимутальная',
  eq: 'Экваториальная',
  dob: 'Добсон',
  goto: 'GoTo',
};

export const SEEING = { 1: 'Очень плохой', 2: 'Плохой', 3: 'Средний', 4: 'Хороший', 5: 'Отличный' };

export const BORTLE = {
  1: 'Идеально тёмное небо', 2: 'Тёмное небо', 3: 'Сельское небо', 4: 'Пригород',
  5: 'Окраина города', 6: 'Светлый пригород', 7: 'Городское небо', 8: 'Центр города', 9: 'Мегаполис',
};

export const DEFAULT_LATITUDE = 43.24;
export const MESSIER_TOTAL = 110;
