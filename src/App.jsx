import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { AccountLayout } from './components/layout/AccountLayout';
import { ProtectedRoute, GuestOnlyRoute } from './components/layout/RouteGuards';
import HomePage from './pages/HomePage';

// Ленивая загрузка страниц — отдельные чанки
const AboutPage = lazy(() => import('./pages/AboutPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const ObjectDetailsPage = lazy(() => import('./pages/ObjectDetailsPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const EquipmentPage = lazy(() => import('./pages/EquipmentPage'));
const SessionsPage = lazy(() => import('./pages/SessionsPage'));
const SessionDetailsPage = lazy(() => import('./pages/SessionDetailsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const OfflinePage = lazy(() => import('./pages/OfflinePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="login" element={<GuestOnlyRoute><LoginPage /></GuestOnlyRoute>} />
        <Route path="signup" element={<GuestOnlyRoute><SignupPage /></GuestOnlyRoute>} />

        <Route path="catalog">
          <Route index element={<CatalogPage />} />
          <Route path=":objectId" element={<ObjectDetailsPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AccountLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="equipment" element={<EquipmentPage />} />
            <Route path="sessions">
              <Route index element={<SessionsPage />} />
              <Route path=":sessionId" element={<SessionDetailsPage />} />
            </Route>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="offline" element={<OfflinePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
