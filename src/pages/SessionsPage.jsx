import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSessions } from '../hooks/useSessions';
import { useTelescopes } from '../hooks/useTelescopes';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getObjectById } from '../services/catalogApi';
import { summarizeResults } from '../services/observationEngine';
import { BORTLE } from '../services/models';
import { formatDate, pluralize } from '../utils/format';
import { SessionForm } from '../components/sessions/SessionForm';
import { Modal } from '../components/ui/Modal';
import { CardSkeleton, EmptyState, ErrorState, Spinner } from '../components/ui/Feedback';

const FILTERS = { all: 'Все', planned: 'Запланированы', completed: 'Проведены' };

export default function SessionsPage() {
  useDocumentTitle('Ночи наблюдений');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const addId = searchParams.get('add');
  const status = FILTERS[searchParams.get('status')] ? searchParams.get('status') : 'all';
  const { profile } = useAuth();
  const { sessions, loading, error, reload, plan } = useSessions();
  const { telescopes, loading: scopesLoading } = useTelescopes();
  const [formOpen, setFormOpen] = useState(Boolean(addId));

  // ?add=m42 — пришли со страницы объекта: подставляем его в план
  const prefill = useFetch((signal) => getObjectById(addId, { signal }), `prefill:${addId}`, { enabled: Boolean(addId) });

  const visible = useMemo(
    () => (status === 'all' ? sessions : sessions.filter((s) => s.status === status)),
    [sessions, status],
  );

  const closeForm = () => {
    setFormOpen(false);
    if (addId) setSearchParams((p) => { const n = new URLSearchParams(p); n.delete('add'); return n; }, { replace: true });
  };

  const handlePlan = async (values, telescope) => {
    const created = await plan(values, telescope);
    navigate(`/sessions/${created.id}`);
  };

  const setStatus = (key) => setSearchParams((p) => {
    const n = new URLSearchParams(p);
    if (key === 'all') n.delete('status'); else n.set('status', key);
    return n;
  });

  return (
    <div>
      <header className="page-header page-header--row">
        <div>
          <h1>Ночи наблюдений</h1>
          <p className="muted">Планируйте цели, проводите наблюдения и копите находки</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setFormOpen(true)}>☾ Новая ночь</button>
      </header>

      <div className="segmented segmented--left" role="group" aria-label="Статус">
        {Object.entries(FILTERS).map(([k, v]) => (
          <button key={k} type="button" className={status === k ? 'is-active' : ''} onClick={() => setStatus(k)}>{v}</button>
        ))}
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!error && loading && <div className="grid grid--cards"><CardSkeleton count={3} /></div>}
      {!error && !loading && visible.length === 0 && (
        <EmptyState icon="☾" title={status === 'all' ? 'Ещё ни одной ночи' : 'Нет сеансов с таким статусом'}
          text="Выберите цели в каталоге и запланируйте первую ночь под звёздами."
          action={<button type="button" className="btn btn--primary" onClick={() => setFormOpen(true)}>Запланировать</button>} />
      )}

      <div className="grid grid--cards">
        {!loading && visible.map((s) => {
          const sum = summarizeResults(s.results);
          return (
            <Link key={s.id} to={`/sessions/${s.id}`} className="card session-card">
              <div className="session-card__top">
                <span className={`status status--${s.status}`}>{s.status === 'completed' ? 'Проведена' : 'План'}</span>
                <span className="muted">{formatDate(s.date)}</span>
              </div>
              <h3>{s.title}</h3>
              <p className="muted">{s.site} · {s.telescope?.name}</p>
              <div className="session-card__targets">
                {s.targets.slice(0, 6).map((t) => <span key={t.id} className="mini-chip">{t.title}</span>)}
                {s.targets.length > 6 && <span className="mini-chip">+{s.targets.length - 6}</span>}
              </div>
              <div className="session-card__foot">
                <span>Бортль {s.bortle} · {BORTLE[s.bortle]}</span>
                {s.status === 'completed'
                  ? <b className="accent">{sum.seen}/{sum.total} найдено</b>
                  : <span>{pluralize(s.targets.length, ['цель', 'цели', 'целей'])}</span>}
              </div>
            </Link>
          );
        })}
      </div>

      <Modal open={formOpen} title="Новая ночь наблюдений" onClose={closeForm} width={980}>
        {scopesLoading || prefill.loading ? <Spinner label="Готовим форму…" /> : (
          <SessionForm telescopes={telescopes} profile={profile}
            initial={prefill.data ? { targets: [prefill.data], title: `Охота за ${prefill.data.title}` } : null}
            onSubmit={handlePlan} onCancel={closeForm} />
        )}
      </Modal>
    </div>
  );
}
