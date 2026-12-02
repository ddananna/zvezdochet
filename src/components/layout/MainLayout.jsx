import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { OfflineBanner } from './OfflineBanner';
import { Starfield } from '../sky/Starfield';
import { PageLoader } from '../ui/Feedback';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { isFirebaseConfigured } from '../../services/firebase';

export function MainLayout() {
  const { pathname } = useLocation();

  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);

  return (
    <div className="app">
      <Starfield />
      <OfflineBanner />
      <Header />
      {!isFirebaseConfigured && (
        <div className="config-banner">Firebase не настроен — вход и личные данные недоступны. Заполните <code>.env</code> по README.</div>
      )}
      <main className="main">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
