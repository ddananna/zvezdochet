import { Link, useLocation } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Страница не найдена');
  const { pathname } = useLocation();
  return (
    <div className="container page lost">
      <div className="lost__planet" aria-hidden="true"><span>404</span></div>
      <h1>Эта страница за горизонтом событий</h1>
      <p className="muted">Адрес <code>{pathname}</code> не найден ни в одном каталоге.</p>
      <div className="state__actions">
        <Link to="/" className="btn btn--primary">На главную</Link>
        <Link to="/catalog" className="btn btn--ghost">В каталог</Link>
      </div>
    </div>
  );
}
