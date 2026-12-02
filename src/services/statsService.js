import { OBJECT_TYPES, MESSIER_TOTAL } from './models';

const PERIODS = { all: null, '30': 30, '90': 90, '365': 365 };

export function filterByPeriod(sessions, period) {
  const days = PERIODS[period];
  if (!days) return sessions;
  const from = Date.now() - days * 24 * 60 * 60 * 1000;
  return sessions.filter((s) => new Date(s.date).getTime() >= from);
}

export function computeDashboard({ sessions, telescopes, favorites }) {
  const completed = sessions.filter((s) => s.status === 'completed');
  const planned = sessions.filter((s) => s.status === 'planned');

  const attempts = completed.flatMap((s) => s.results.map((r) => ({
    ...r,
    sessionId: s.id,
    telescopeId: s.telescopeId,
    telescopeName: s.telescope?.name,
    target: s.targets.find((t) => t.id === r.objectId),
  })));
  const successes = attempts.filter((a) => a.seen);
  const uniqueSeen = new Map();
  successes.forEach((a) => a.target && uniqueSeen.set(a.objectId, a.target));

  const byType = Object.keys(OBJECT_TYPES).map((type) => ({
    key: type,
    label: OBJECT_TYPES[type].plural,
    color: OBJECT_TYPES[type].color,
    value: [...uniqueSeen.values()].filter((t) => t.type === type).length,
  }));

  const telescopeMap = new Map();
  attempts.forEach((a) => {
    const row = telescopeMap.get(a.telescopeId) ?? { key: a.telescopeId, label: a.telescopeName ?? 'Инструмент', total: 0, seen: 0 };
    row.total += 1;
    if (a.seen) row.seen += 1;
    telescopeMap.set(a.telescopeId, row);
  });
  const byTelescope = [...telescopeMap.values()]
    .map((r) => ({ ...r, value: Math.round((r.seen / r.total) * 100) }))
    .sort((a, b) => b.value - a.value);

  const monthMap = new Map();
  completed.forEach((s) => {
    const key = s.date.slice(0, 7);
    monthMap.set(key, (monthMap.get(key) ?? 0) + s.results.filter((r) => r.seen).length);
  });
  const byMonth = [...monthMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([key, value]) => ({
      key,
      label: new Date(`${key}-01`).toLocaleDateString('ru-RU', { month: 'short', year: '2-digit' }),
      value,
    }));

  const minutes = completed.reduce((sum, s) => sum + (s.durationMin || 0), 0);
  const hardest = successes.reduce((best, a) => (!best || (a.target?.magnitude ?? 0) > best.target.magnitude ? a : best), null);

  return {
    completedCount: completed.length,
    plannedCount: planned.length,
    uniqueSeen: uniqueSeen.size,
    messierProgress: Math.round((uniqueSeen.size / MESSIER_TOTAL) * 100),
    successRate: attempts.length ? Math.round((successes.length / attempts.length) * 100) : 0,
    hours: Number((minutes / 60).toFixed(1)),
    telescopes: telescopes.length,
    favorites: favorites.length,
    hardest: hardest?.target ?? null,
    byType,
    byTelescope,
    byMonth,
    nextSession: [...planned].sort((a, b) => a.date.localeCompare(b.date))[0] ?? null,
  };
}

export function observationHistory(sessions, objectId) {
  return sessions
    .filter((s) => s.status === 'completed')
    .flatMap((s) => s.results
      .filter((r) => r.objectId === objectId)
      .map((r) => ({ ...r, sessionId: s.id, date: s.date, telescope: s.telescope?.name })));
}
