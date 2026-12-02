import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSessions } from '../hooks/useSessions';
import { useTelescopes } from '../hooks/useTelescopes';
import { useFavorites } from '../hooks/useFavorites';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { computeDashboard, filterByPeriod } from '../services/statsService';
import { summarizeResults } from '../services/observationEngine';
import { MESSIER_TOTAL } from '../services/models';
import { formatDate, pluralize } from '../utils/format';
import { StatCard, BarList, ColumnChart, ProgressRing } from '../components/ui/Charts';
import { PageLoader, ErrorState, EmptyState } from '../components/ui/Feedback';

const PERIODS = { all: 'Всё время', 30: '30 дней', 90: '3 месяца', 365: 'Год' };

export default function DashboardPage() {
  useDocumentTitle('Дашборд');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [period, setPeriod] = useState('all');
  const sessionsState = useSessions();
  const telescopesState = useTelescopes();
  const { favorites } = useFavorites();

  const periodSessions = useMemo(() => filterByPeriod(sessionsState.sessions, period), [sessionsState.sessions, period]);
  const stats = useMemo(() => computeDashboard({
    sessions: periodSessions,
    telescopes: telescopesState.telescopes,
    favorites,
  }), [periodSessions, telescopesState.telescopes, favorites]);

  if (sessionsState.loading && !sessionsState.sessions.length) return <PageLoader label="Считаем звёзды…" />;
  if (sessionsState.error) return <ErrorState error={sessionsState.error} onRetry={sessionsState.reload} />;

  const recent = periodSessions.filter((s) => s.status === 'completed').slice(0, 5);

  return (
    <div className="dashboard">
      <header className="page-header page-header--row">
        <div>
          <h1>Привет, {user.displayName}!</h1>
          <p className="muted">
            {stats.nextSession
              ? <>Ближайшая ночь: <Link to={`/sessions/${stats.nextSession.id}`}>{stats.nextSession.title}</Link>, {formatDate(stats.nextSession.date)}</>
              : 'Запланированных ночей нет — самое время выбрать цели.'}
          </p>
        </div>
        <div className="segmented" role="group" aria-label="Период">
          {Object.entries(PERIODS).map(([k, v]) => (
            <button key={k} type="button" className={period === k ? 'is-active' : ''} onClick={() => setPeriod(k)}>{v}</button>
          ))}
        </div>
      </header>

      <div className="dashboard__top">
        <div className="panel dashboard__ring">
          <ProgressRing value={stats.messierProgress} label="марафон Мессье" />
          <p><b>{stats.uniqueSeen}</b> из {MESSIER_TOTAL} объектов найдено</p>
          <Link to="/catalog" className="link-arrow">Найти следующий →</Link>
        </div>
        <div className="grid grid--stats">
          <StatCard label="Проведено ночей" value={stats.completedCount} hint={`запланировано: ${stats.plannedCount}`} />
          <StatCard label="Успешность" value={stats.successRate} suffix="%" hint="найдено / попыток" accent="var(--green)" />
          <StatCard label="Часов под небом" value={stats.hours} suffix=" ч" accent="var(--violet)" />
          <StatCard label="Инструментов" value={stats.telescopes} hint={`в избранном: ${stats.favorites}`} accent="var(--blue)" />
          <StatCard label="Самый тусклый трофей" value={stats.hardest ? stats.hardest.title : '—'}
            hint={stats.hardest ? `${stats.hardest.magnitude}ᵐ · ${stats.hardest.name || 'без имени'}` : 'пока нет'} accent="var(--pink)" />
        </div>
      </div>

      <div className="grid grid--2">
        <section className="panel">
          <h3 className="panel__title">Найденные объекты по типам</h3>
          <p className="panel__hint">Нажмите на тип, чтобы открыть его в каталоге</p>
          <BarList data={stats.byType} onSelect={(d) => navigate(`/catalog?type=${d.key}`)}
            emptyText="Проведите первую ночь наблюдений — здесь появится статистика." />
        </section>
        <section className="panel">
          <h3 className="panel__title">Успешность по инструментам</h3>
          <p className="panel__hint">Доля найденных целей</p>
          <BarList data={stats.byTelescope.map((t) => ({ ...t, color: 'linear-gradient(90deg, var(--accent), var(--violet))' }))}
            unit="%" onSelect={() => navigate('/equipment')} />
        </section>
        <section className="panel">
          <h3 className="panel__title">Находки по месяцам</h3>
          <ColumnChart data={stats.byMonth} />
        </section>
        <section className="panel">
          <h3 className="panel__title">Последние ночи</h3>
          {recent.length === 0 ? (
            <EmptyState icon="☾" title="Пока пусто" action={<Link to="/sessions" className="btn btn--primary btn--sm">Запланировать</Link>} />
          ) : (
            <ul className="recent">
              {recent.map((s) => {
                const sum = summarizeResults(s.results);
                return (
                  <li key={s.id}>
                    <Link to={`/sessions/${s.id}`} className="recent__row">
                      <span><b>{s.title}</b><small>{formatDate(s.date)} · {s.telescope?.name}</small></span>
                      <span className="recent__score">{sum.seen}/{sum.total}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="muted small">Всего за период: {pluralize(periodSessions.length, ['сеанс', 'сеанса', 'сеансов'])}</p>
        </section>
      </div>
    </div>
  );
}
