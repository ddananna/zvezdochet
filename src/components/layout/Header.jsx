import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { initials } from '../../utils/format';
import { Logo } from './Logo';

const NAV = [
  { to: '/', label: 'Главная', end: true },
  { to: '/catalog', label: 'Каталог' },
  { to: '/about', label: 'О проекте' },
];

export function Header() {
  const { user, isAuthenticated, initializing } = useAuth();
  const { redMode, toggleRedMode } = usePreferences();
  const online = useOnlineStatus();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="brand" aria-label="Звездочёт — на главную">
          <Logo />
          <span>Звездочёт</span>
        </Link>

        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="Основная навигация">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="nav__link">{item.label}</NavLink>
          ))}
          {isAuthenticated && <NavLink to="/dashboard" className="nav__link">Кабинет</NavLink>}
          <div className="nav__mobile-auth">
            {!isAuthenticated && !initializing && (
              <>
                <Link to="/login" className="btn btn--ghost">Войти</Link>
                <Link to="/signup" className="btn btn--primary">Регистрация</Link>
              </>
            )}
          </div>
        </nav>

        <div className="header__actions">
          <span className={`net-dot ${online ? 'is-online' : 'is-offline'}`} title={online ? 'Онлайн' : 'Офлайн'}>
            <span />{online ? 'онлайн' : 'офлайн'}
          </span>
          <button type="button" className={`icon-btn ${redMode ? 'is-active' : ''}`} onClick={toggleRedMode}
            title="Красный ночной режим — бережёт ночное зрение" aria-pressed={redMode}>
            ☾
          </button>
          {initializing ? <span className="avatar avatar--ghost" />
            : isAuthenticated ? (
              <Link to="/profile" className="user-chip" title="Профиль">
                <span className="avatar">{initials(user.displayName)}</span>
                <span className="user-chip__name">{user.displayName}</span>
              </Link>
            ) : (
              <div className="header__auth">
                <Link to="/login" className="btn btn--ghost btn--sm">Войти</Link>
                <Link to="/signup" className="btn btn--primary btn--sm">Регистрация</Link>
              </div>
            )}
          <button type="button" className="burger" onClick={() => setOpen((v) => !v)} aria-label="Меню" aria-expanded={open}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}
