import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFavorites } from '../hooks/useFavorites';

export default function OfflinePage() {
  useDocumentTitle('Нет сети');
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { favorites } = useFavorites();
  const from = state?.from ?? '/catalog';

  return (
    <div className="container page offline-page">
      <div className="offline-page__icon" aria-hidden="true">☁</div>
      <h1>{online ? 'Связь вернулась' : 'Облачность: связь потеряна'}</h1>
      <p className="muted">
        {online
          ? 'Можно вернуться туда, где вы остановились.'
          : 'Эти данные ещё не сохранены на устройстве. Ранее открытые страницы каталога, избранное и личный кабинет работают офлайн.'}
      </p>
      <div className="state__actions">
        <button type="button" className="btn btn--primary" disabled={!online} onClick={() => navigate(from, { replace: true })}>
          {online ? 'Повторить' : 'Ждём сеть…'}
        </button>
        <Link to="/" className="btn btn--ghost">На главную</Link>
      </div>
      {favorites.length > 0 && (
        <section className="panel offline-page__favs">
          <h3 className="panel__title">Доступно без сети: избранное</h3>
          <div className="chips">
            {favorites.map((f) => <Link key={f.objectId} to={`/catalog/${f.objectId}`} className="chip">{f.title} {f.name}</Link>)}
          </div>
        </section>
      )}
    </div>
  );
}
