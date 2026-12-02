import { Link } from 'react-router-dom';

export function Spinner({ size = 22, label }) {
  return (
    <span className="spinner-wrap" role="status">
      <span className="spinner" style={{ width: size, height: size }} />
      {label && <span className="spinner-label">{label}</span>}
    </span>
  );
}

export function PageLoader({ label = 'Наводим телескоп…' }) {
  return (
    <div className="page-loader">
      <div className="orbit"><span className="orbit__planet" /></div>
      <p>{label}</p>
    </div>
  );
}

export function CardSkeleton({ count = 6 }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className="card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton--art" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line short" />
    </div>
  ));
}

const ERROR_TITLES = {
  404: 'Объект за горизонтом',
  400: 'Неверный запрос',
  offline: 'Нет связи с Землёй',
  forbidden: 'Доступ закрыт',
};

export function ErrorState({ error, onRetry, compact = false }) {
  const code = error?.code;
  return (
    <div className={`state state--error ${compact ? 'state--compact' : ''}`}>
      <div className="state__icon">⚠</div>
      <h3>{ERROR_TITLES[code] ?? 'Что-то пошло не так'}</h3>
      <p>{error?.message ?? 'Неизвестная ошибка'}</p>
      <div className="state__actions">
        {onRetry && code !== 404 && code !== 400 && (
          <button type="button" className="btn btn--primary" onClick={onRetry}>Повторить</button>
        )}
        {(code === 404 || code === 400) && <Link to="/catalog" className="btn btn--ghost">В каталог</Link>}
      </div>
    </div>
  );
}

export function EmptyState({ icon = '✦', title, text, action }) {
  return (
    <div className="state state--empty">
      <div className="state__icon">{icon}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action && <div className="state__actions">{action}</div>}
    </div>
  );
}
