import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TABS = [
  { to: '/dashboard', label: 'Дашборд', icon: '◔' },
  { to: '/sessions', label: 'Ночи наблюдений', icon: '☾' },
  { to: '/equipment', label: 'Оборудование', icon: '⌖' },
  { to: '/profile', label: 'Профиль', icon: '✦' },
];

export function AccountLayout() {
  const { user } = useAuth();
  return (
    <div className="container account">
      <div className="account__top">
        <p className="eyebrow">Личный кабинет · {user.email}</p>
        <nav className="tabs" aria-label="Разделы кабинета">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} className="tabs__item">
              <span aria-hidden="true">{t.icon}</span>{t.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}
