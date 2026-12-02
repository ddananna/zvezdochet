import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Logo size={24} />
          <span>Звездочёт · 110 объектов Мессье в вашем кармане</span>
        </div>
        <nav className="footer__links">
          <Link to="/catalog">Каталог</Link>
          <Link to="/about">О проекте</Link>
          <Link to="/dashboard">Кабинет</Link>
        </nav>
        <span className="muted">© {new Date().getFullYear()} · Ясного неба!</span>
      </div>
    </footer>
  );
}
