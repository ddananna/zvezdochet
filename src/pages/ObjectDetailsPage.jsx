import { useMemo } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useSessions } from '../hooks/useSessions';
import { getObjectById, getRelatedObjects } from '../services/catalogApi';
import { OBJECT_TYPES, SEASONS, DIFFICULTIES, GALAXY_SUBTYPES } from '../services/models';
import { maxAltitude } from '../services/observationEngine';
import { observationHistory } from '../services/statsService';
import { formatDistance, formatMagnitude, formatSize, formatDate } from '../utils/format';
import { ObjectArt } from '../components/sky/ObjectArt';
import { ObjectCard } from '../components/catalog/ObjectCard';
import { FavoriteButton } from '../components/catalog/FavoriteButton';
import { PageLoader, ErrorState } from '../components/ui/Feedback';

function History({ objectId }) {
  const { sessions, loading } = useSessions();
  const history = useMemo(() => observationHistory(sessions, objectId), [sessions, objectId]);
  if (loading) return null;
  return (
    <section className="panel">
      <h3 className="panel__title">Ваши наблюдения</h3>
      {history.length === 0 ? <p className="muted">Вы ещё не наблюдали этот объект.</p> : (
        <ul className="history">
          {history.map((h) => (
            <li key={`${h.sessionId}-${h.objectId}`}>
              <Link to={`/sessions/${h.sessionId}`}>{formatDate(h.date)}</Link>
              <span className="muted">{h.telescope}</span>
              <span className={`verdict verdict--${h.seen ? 'seen' : 'missed'}`}>{h.verdict}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function ObjectDetailsPage() {
  const { objectId } = useParams();
  const location = useLocation();
  const { isAuthenticated, profile } = useAuth();

  const { data: object, loading, error, reload } = useFetch(
    (signal) => getObjectById(objectId, { signal }),
    `object:${objectId}`,
  );
  const related = useFetch(
    (signal) => getRelatedObjects(object, { signal }),
    `related:${object?.id}`,
    { enabled: Boolean(object) },
  );
  useDocumentTitle(object ? `${object.title} ${object.name}` : 'Объект');

  const backTo = `/catalog${location.state?.from ?? ''}`;

  if (error?.code === 'offline') return <Navigate to="/offline" replace state={{ from: location.pathname }} />;
  if (error) return <div className="container page"><ErrorState error={error} onRetry={reload} /></div>;
  if (loading && object?.id !== objectId) return <PageLoader label="Наводим телескоп…" />;
  if (!object) return null;

  const type = OBJECT_TYPES[object.type];
  const altitude = maxAltitude(object.decDeg, profile.latitude);
  const facts = [
    ['Тип', object.subtype ? `${GALAXY_SUBTYPES[object.subtype]} галактика` : type.label],
    ['Каталог NGC/IC', object.ngc],
    ['Созвездие', object.constellationName],
    ['Видимый блеск', formatMagnitude(object.magnitude)],
    ['Расстояние', formatDistance(object.distanceLy)],
    ['Угловой размер', formatSize(object.sizeArcmin)],
    ['Прямое восхождение', object.ra],
    ['Склонение', object.dec],
    ['Лучший сезон', SEASONS[object.season]],
    ['Сложность', DIFFICULTIES[object.difficulty]],
    ['Макс. высота', altitude > 0 ? `${altitude}° на широте ${profile.latitude}°` : 'Не восходит'],
    ['Невооружённым глазом', object.nakedEye ? 'Да' : 'Нет'],
  ];

  return (
    <div className="container page details">
      <Link to={backTo} className="back-link">← Назад к каталогу</Link>

      <div className="details__hero">
        <div className="details__art" style={{ '--glow': type.color }}>
          <ObjectArt object={object} />
        </div>
        <div className="details__info">
          <span className="type-tag" style={{ '--tag': type.color }}>{type.label}</span>
          <h1><span className="details__number">{object.title}</span> {object.name || type.label}</h1>
          <p className="lead">{object.description}</p>
          <div className="details__actions">
            <FavoriteButton object={object} withLabel />
            {isAuthenticated
              ? <Link to={`/sessions?add=${object.id}`} className="btn btn--primary">☾ Добавить в план ночи</Link>
              : <Link to="/login" state={{ from: location.pathname }} className="btn btn--ghost">Войдите, чтобы планировать</Link>}
          </div>
        </div>
      </div>

      <dl className="facts">
        {facts.map(([k, v]) => (
          <div key={k} className="facts__item"><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>

      {isAuthenticated && <History objectId={object.id} />}

      <section className="section">
        <h2 className="section__title">Похожие объекты</h2>
        <div className="grid grid--cards">
          {related.data?.map((o) => <ObjectCard key={o.id} object={o} backTo={location.state?.from} />)}
        </div>
      </section>
    </div>
  );
}
