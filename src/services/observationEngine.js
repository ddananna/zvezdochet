import { limitingMagnitude } from './telescopeService';

/*
 * Модель наблюдения: предельная величина инструмента ухудшается засветкой (Бортль),
 * Луной и низкой высотой объекта. Протяжённые объекты (галактики, туманности)
 * требуют запаса по яркости из-за низкой поверхностной яркости.
 */

const BORTLE_NELM = { 1: 7.6, 2: 7.1, 3: 6.6, 4: 6.1, 5: 5.6, 6: 5.1, 7: 4.6, 8: 4.1, 9: 3.8 };
const EXTENDED = new Set(['galaxy', 'nebula', 'remnant']);

export const maxAltitude = (decDeg, latitude) => Math.round(90 - Math.abs(latitude - decDeg));

export function forecastTarget(target, { aperture, bortle, moon, seeing, latitude }) {
  const altitude = maxAltitude(target.decDeg, latitude);
  if (altitude < 5) return { chance: 0, altitude, reason: 'Не поднимается над горизонтом' };

  const skyPenalty = (7.6 - BORTLE_NELM[bortle]) * 0.8;
  const moonPenalty = (moon / 100) * 1.5;
  const altitudePenalty = altitude < 25 ? (25 - altitude) * 0.06 : 0;
  const limit = limitingMagnitude(aperture) - skyPenalty - moonPenalty - altitudePenalty;

  const extended = EXTENDED.has(target.type);
  const effective = target.magnitude
    + (extended ? 1.2 * Math.log10(Math.max(target.sizeArcmin, 1)) + 3.5 : 1);

  const margin = limit - effective + (seeing - 3) * 0.25;
  const chance = Math.round(100 / (1 + Math.exp(-1.1 * margin)));

  let reason = 'Хорошие шансы';
  if (chance < 35) reason = extended && bortle > 4 ? 'Мешает засветка' : 'Слишком тусклый для инструмента';
  else if (moonPenalty > 0.9 && chance < 70) reason = 'Мешает Луна';
  else if (altitude < 25) reason = 'Низко над горизонтом';

  return { chance: Math.min(99, chance), altitude, reason };
}

export function forecastSession(session) {
  const conditions = {
    aperture: session.telescope.aperture,
    bortle: session.bortle,
    moon: session.moon,
    seeing: session.seeing,
    latitude: session.latitude,
  };
  return session.targets.map((t) => ({ target: t, ...forecastTarget(t, conditions) }));
}

const verdictFor = (seen, quality) => {
  if (!seen) return 'Не найден';
  if (quality >= 80) return 'Отлично';
  if (quality >= 55) return 'Хорошо';
  return 'На пределе';
};

// Детерминированный ГПСЧ: повторный прогон того же плана даёт тот же результат
function seededRandom(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateSession(session) {
  const rand = seededRandom(`${session.id}:${session.date}:${session.telescopeId}`);
  const results = forecastSession(session).map(({ target, chance, altitude }) => {
    const seen = rand() * 100 < chance;
    const quality = seen ? Math.round(Math.min(100, chance * 0.6 + session.seeing * 6 + rand() * 15)) : 0;
    return { objectId: target.id, seen, quality, chance, altitude, verdict: verdictFor(seen, quality) };
  });
  const durationMin = 20 + session.targets.length * 12;
  return { results, durationMin };
}

export function summarizeResults(results = []) {
  const seen = results.filter((r) => r.seen);
  return {
    total: results.length,
    seen: seen.length,
    successRate: results.length ? Math.round((seen.length / results.length) * 100) : 0,
    avgQuality: seen.length ? Math.round(seen.reduce((s, r) => s + r.quality, 0) / seen.length) : 0,
  };
}
