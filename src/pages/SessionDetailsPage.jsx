import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../hooks/useSessions';
import { useTelescopes } from '../hooks/useTelescopes';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { forecastSession, summarizeResults } from '../services/observationEngine';
import { BORTLE, SEEING, TELESCOPE_TYPES } from '../services/models';
import { formatDate } from '../utils/format';
import { ForecastList } from '../components/sessions/ForecastList';
import { SessionForm } from '../components/sessions/SessionForm';
import { Modal, ConfirmDialog } from '../components/ui/Modal';
import { PageLoader, ErrorState } from '../components/ui/Feedback';

export default function SessionDetailsPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const online = useOnlineStatus();
  const { profile } = useAuth();
  const { session, loading, error, reload, run, updatePlan, remove } = useSession(sessionId);
  const { telescopes } = useTelescopes();
  const [running, setRunning] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useDocumentTitle(session?.title ?? 'Сеанс');

  const forecast = useMemo(() => (session ? forecastSession(session) : []), [session]);
  const summary = useMemo(() => summarizeResults(session?.results), [session]);
  const expected = forecast.length ? Math.round(forecast.reduce((s, f) => s + f.chance, 0) / forecast.length) : 0;

  if (error?.code === 'offline' && !session) return <Navigate to="/offline" replace state={{ from: `/sessions/${sessionId}` }} />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !session) return <PageLoader label="Открываем журнал…" />;

  const completed = session.status === 'completed';

  const handleRun = async () => {
    setRunning(true);
    try {
      // пауза ради эффекта «наблюдения»
      await new Promise((r) => setTimeout(r, 1600));
      await run();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setRunning(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await remove();
      navigate('/sessions', { replace: true });
    } catch (e) {
      toast.error(e.message);
      setDeleting(false);
    }
  };

  const handleEdit = async (values, telescope) => {
    await updatePlan(values, telescope);
    setEditOpen(false);
  };

  return (
    <div className="session">
      <Link to="/sessions" className="back-link">← Все ночи</Link>

      <header className="session__hero">
        <div>
          <span className={`status status--${session.status}`}>{completed ? 'Проведена' : 'Запланирована'}</span>
          <h1>{session.title}</h1>
          <p className="muted">{formatDate(session.date)} · {session.site}</p>
        </div>
        <div className="session__actions">
          {!completed && <button type="button" className="btn btn--ghost" onClick={() => setEditOpen(true)}>Изменить план</button>}
          <button type="button" className="btn btn--danger-ghost" onClick={() => setDeleteOpen(true)}>Удалить</button>
        </div>
      </header>

      <div className="conditions">
        <div><span>Инструмент</span><b>{session.telescope.name}</b><small>{TELESCOPE_TYPES[session.telescope.type]} · {session.telescope.aperture} мм</small></div>
        <div><span>Засветка</span><b>Бортль {session.bortle}</b><small>{BORTLE[session.bortle]}</small></div>
        <div><span>Атмосфера</span><b>{SEEING[session.seeing]}</b><small>seeing {session.seeing}/5</small></div>
        <div><span>Луна</span><b>{session.moon}%</b><small>освещённость</small></div>
        <div><span>Широта</span><b>{session.latitude}°</b><small>для высоты объектов</small></div>
      </div>

      {completed ? (
        <section className="result-banner">
          <div className="result-banner__score"><strong>{summary.seen}</strong><span>из {summary.total}</span></div>
          <div>
            <h2>{summary.successRate >= 70 ? 'Отличная ночь!' : summary.successRate >= 40 ? 'Неплохой улов' : 'Небо было против'}</h2>
            <p className="muted">
              Успешность {summary.successRate}% · среднее качество {summary.avgQuality}/100 · {session.durationMin} мин у окуляра
            </p>
          </div>
        </section>
      ) : (
        <section className={`run-panel ${running ? 'is-running' : ''}`}>
          <div className="run-panel__scope" aria-hidden="true"><span /></div>
          <div>
            <h2>{running ? 'Идёт наблюдение…' : 'Готовы к наблюдению?'}</h2>
            <p className="muted">Ожидаемая успешность при этих условиях — около {expected}%. Результаты сохранятся в журнал и дашборд.</p>
          </div>
          <button type="button" className="btn btn--primary btn--lg" onClick={handleRun} disabled={running || !online}>
            {running ? 'Наблюдаем…' : online ? '✦ Провести наблюдение' : 'Нужна сеть'}
          </button>
        </section>
      )}

      <section className="panel">
        <h3 className="panel__title">{completed ? 'Результаты по целям' : 'Прогноз по целям'}</h3>
        <ForecastList forecast={forecast} results={completed ? session.results : null} />
      </section>

      <Modal open={editOpen} title="Изменить план" onClose={() => setEditOpen(false)} width={980}>
        {editOpen && (
          <SessionForm telescopes={telescopes} profile={profile} initial={session}
            onSubmit={handleEdit} onCancel={() => setEditOpen(false)} submitLabel="Сохранить план" />
        )}
      </Modal>
      <ConfirmDialog open={deleteOpen} title="Удалить ночь наблюдений?" busy={deleting}
        text="Сеанс и его результаты будут удалены, статистика пересчитается."
        onConfirm={handleDelete} onClose={() => setDeleteOpen(false)} />
    </div>
  );
}
